import asyncio
import logging
import os
import time
from dotenv import load_dotenv

# Load env
load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

from livekit import agents, rtc
from livekit.agents import JobContext, WorkerOptions, cli, llm, AgentSession, types as agent_types
from livekit.agents.voice import Agent
from livekit.plugins import deepgram, elevenlabs
from services.settings_resolver import settings_resolver
from agent.graph import create_agent_graph

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("voice-assistant")

# Initialize the LangGraph agent (global, once)
print("\n" + "=" * 40, flush=True)
print("--- Initializing LangGraph Agent ---", flush=True)
try:
    agent_graph = create_agent_graph()
    print("LangGraph agent initialized successfully", flush=True)
except Exception as e:
    print(f"CRITICAL ERROR: Failed to initialize LangGraph agent: {e}", flush=True)
    raise
print("=" * 40 + "\n", flush=True)


class LangGraphLLM(llm.LLM):
    def __init__(self, room_name: str | None = None, room: rtc.Room | None = None):
        super().__init__()
        self._room_name = room_name or "unknown"
        self._room = room
        self.last_transcript_ts: float | None = None
        self.last_llm_ts: float | None = None

    def chat(
        self,
        *,
        chat_ctx: llm.ChatContext,
        tools: list[llm.Tool] | None = None,
        conn_options: agent_types.APIConnectOptions = agent_types.DEFAULT_API_CONNECT_OPTIONS,
        parallel_tool_calls: agent_types.NotGivenOr[bool] = agent_types.NOT_GIVEN,
        tool_choice: agent_types.NotGivenOr[llm.ToolChoice] = agent_types.NOT_GIVEN,
        extra_kwargs: agent_types.NotGivenOr[dict[str, object]] = agent_types.NOT_GIVEN,
    ) -> llm.LLMStream:
        _ = (parallel_tool_calls, tool_choice, extra_kwargs)
        return LangGraphLLMStream(
            self,
            chat_ctx=chat_ctx,
            tools=tools or [],
            conn_options=conn_options,
        )


class LangGraphLLMStream(llm.LLMStream):
    def __init__(
        self,
        llm_inst: llm.LLM,
        *,
        chat_ctx: llm.ChatContext,
        tools: list[llm.Tool],
        conn_options: agent_types.APIConnectOptions,
    ):
        super().__init__(llm_inst, chat_ctx=chat_ctx, tools=tools, conn_options=conn_options)

    def _last_user_message(self) -> str:
        for item in reversed(self._chat_ctx.items):
            if getattr(item, "type", None) == "message" and getattr(item, "role", None) == "user":
                text = getattr(item, "text_content", None)
                if text:
                    return text
        return ""

    async def _run(self) -> None:
        user_msg = self._last_user_message()

        print(f"\n[BACKEND] Captured Speech: '{user_msg}'", flush=True)
        print(f"[BACKEND] LangGraphLLMStream._run() called", flush=True)
        start_ts = time.monotonic()

        try:
            initial_state = {
                "messages": [{"role": "user", "content": user_msg}],
                "session_id": f"livekit_{getattr(self._llm, '_room_name', 'unknown')}",
                "intent": "general",
                "order_items": [],
                "complaint_data": {},
                "response": "",
                "audio_url": "",
                "recommended_item": "",
                "item_name": "",
                "checkout_pending": False,
            }
            print(f"[BACKEND] Invoking LangGraph agent...", flush=True)
            final_state = await agent_graph.ainvoke(initial_state)
            response_text = final_state.get("response", "I'm listening.")
            llm_ms = (time.monotonic() - start_ts) * 1000.0
            transcript_ts = getattr(self._llm, "last_transcript_ts", None)
            if transcript_ts is not None:
                e2e_ms = (time.monotonic() - transcript_ts) * 1000.0
                print(f"[LATENCY] Transcript->LLM response: {e2e_ms:.0f} ms", flush=True)
            print(f"[LATENCY] LLM compute: {llm_ms:.0f} ms", flush=True)
            print(f"[BACKEND] AI Response: '{response_text}'", flush=True)

            # --- Real-time Order Updates ---
            try:
                from agent.nodes.common import ORDERED_BY_SESSION
                session_id = f"livekit_{self._llm._room_name}"
                order_map = ORDERED_BY_SESSION.get(session_id, {})
                print(f"[BACKEND] Real-time session_id: {session_id}, order_map items: {len(order_map)}", flush=True)
                
                # Convert order_map to a list for the UI
                # Use the global settings_resolver singleton
                settings = await settings_resolver.resolve()
                menu = settings.get("menu", [])
                
                # Create a map for quick price lookup
                price_map = {item.get("name"): (item.get("price_cents", 0) // 100) for item in menu}
                
                order_data = []
                for name, qty in order_map.items():
                    order_data.append({
                        "name": name,
                        "quantity": qty,
                        "price": price_map.get(name, 0)
                    })
                
                if self._llm._room:
                    import json
                    update_msg = json.dumps({
                        "type": "order_update",
                        "items": order_data
                    })
                    print(f"[BACKEND] Sending order update: {update_msg}", flush=True)
                    await self._llm._room.local_participant.publish_data(
                        update_msg.encode("utf-8"),
                        reliable=True
                    )
            except Exception as e:
                print(f"[BACKEND ERROR] Failed to send order update: {e}", flush=True)

        except Exception as e:
            print(f"[BACKEND ERROR] LangGraph: {e}", flush=True)
            import traceback
            traceback.print_exc()
            response_text = "I'm having a bit of trouble."

        setattr(self._llm, "last_llm_ts", time.monotonic())
        chunk = llm.ChatChunk(
            id=f"langgraph_{int(time.time() * 1000)}",
            delta=llm.ChoiceDelta(role="assistant", content=response_text),
        )
        print(f"[BACKEND] Sending response chunk to TTS: '{response_text}'", flush=True)
        try:
            self._event_ch.send_nowait(chunk)
            print(f"[BACKEND] Response chunk sent to event channel", flush=True)
        except Exception as e:
            print(f"[BACKEND ERROR] Failed to send chunk to event channel: {e}", flush=True)
        print(f"[BACKEND] Response chunk process completed", flush=True)


async def entrypoint(ctx: JobContext):
    print(f"\n[SESSION START] Room: {ctx.room.name}", flush=True)

    # --- Keys check ---
    dg_key = os.getenv("DEEPGRAM_API_KEY")
    if not dg_key:
        print("[CRITICAL] DEEPGRAM_API_KEY is missing!", flush=True)
        return

    eleven_key = os.getenv("ELEVEN_API_KEY")
    if not eleven_key:
        print("[CRITICAL] ELEVEN_API_KEY is missing!", flush=True)
        return

    # --- STT (Deepgram) ---
    try:
        stt = deepgram.STT()  # reads DEEPGRAM_API_KEY from env
        print("[DEBUG] Deepgram STT initialized", flush=True)
    except Exception as e:
        print(f"[CRITICAL] Deepgram STT init failed: {e}", flush=True)
        return



    # --- Connect to room ---
    print("Connecting to room...", flush=True)
    await ctx.connect(auto_subscribe=agents.AutoSubscribe.AUDIO_ONLY)

    print(f"Agent ID: {ctx.room.local_participant.identity}", flush=True)

    print("Waiting for participant...", flush=True)
    await ctx.wait_for_participant()
    print("[READY] Participant joined", flush=True)

    greeting_text = "Hello! How can I help you today?"

    # --- LLM instance ---
    llm_inst = LangGraphLLM(room_name=ctx.room.name, room=ctx.room)


    # --- Agent Session ---
    current_session: AgentSession | None = None
    current_participant_identity: str | None = None
    session_done = asyncio.Event()

    is_session_active = False
    pending_greet = False

    @ctx.room.on("data_received")
    def on_data_received(data_packet):
        nonlocal is_session_active, pending_greet, current_session
        try:
            message = data_packet.data.decode("utf-8").strip().lower()
        except Exception as e:
            print(f"[DATA] Failed to decode message: {e}", flush=True)
            return

        if message != "greet":
            return

        print(f"[DATA] Received greet trigger. Session active: {is_session_active}", flush=True)

        if not is_session_active:
            pending_greet = True
            print("[DATA] Deferring greet until session is active.", flush=True)
            return

        if not current_session:
            print("[DATA] Skipping greet because session is not initialized.", flush=True)
            return

        print(f"[DATA] Attempting to say: '{greeting_text}'", flush=True)
        try:
            current_session.say(greeting_text, allow_interruptions=True)
            print("[DATA] session.say() called successfully", flush=True)
        except Exception as e:
            print(f"[DATA ERROR] Failed to say greeting: {e}", flush=True)

    @ctx.room.on("participant_disconnected")
    def on_participant_disconnected(participant):
        nonlocal is_session_active, pending_greet, current_participant_identity
        if current_participant_identity and participant.identity == current_participant_identity:
            print(f"[SESSION] Participant disconnected: {participant.identity}", flush=True)
            is_session_active = False
            pending_greet = False
            session_done.set()

    while True:
        print("Waiting for participant...", flush=True)
        participant = await ctx.wait_for_participant()
        current_participant_identity = participant.identity
        print(f"[READY] Participant joined: {participant.identity}", flush=True)

        session_done.clear()
        
        # --- Fetch voice settings for this session ---
        print(f"[SESSION] Fetching voice settings for {participant.identity}", flush=True)
        settings = await settings_resolver.resolve()
        v_settings = settings.get("voice", {})
        allowed_tts_voices = {
            "21m00Tcm4TlvDq8ikWAM",  
            "EXAVITQu4vr4xnSDxMaL",  
            "ErXwobaYiN019PkySvjV",  
            "AZnzlk1XvdvUeBnXmlld", 
            "MF3mGyEYCl7XYWbV9V6O",  
        }
        raw_voice_id = v_settings.get("cartesia_voice_id") or os.getenv("ELEVENLABS_VOICE_ID")
        if raw_voice_id and raw_voice_id not in allowed_tts_voices:
            print(f"[WARN] Invalid TTS voice '{raw_voice_id}'. Falling back to Rachel.", flush=True)
            raw_voice_id = None
        voice_id = raw_voice_id or "21m00Tcm4TlvDq8ikWAM"
        
        try:
            tts = elevenlabs.TTS(voice_id=voice_id)
            print(f"[SESSION] ElevenLabs TTS initialized (voice={voice_id})", flush=True)
        except Exception as e:
            print(f"[ERROR] TTS init failed for session: {e}. Using fallback.", flush=True)
            tts = elevenlabs.TTS(voice_id="21m00Tcm4TlvDq8ikWAM")
        
        # --- Create Assistant for this session ---
        assistant = Agent(
            instructions="You are a helpful restaurant assistant. Help users with their orders.",
            llm=llm_inst,
            stt=stt,
            tts=tts,
        )
        
        current_session = AgentSession(
            llm=llm_inst,
            stt=stt,
            tts=tts,
            turn_detection="stt",
            min_endpointing_delay=0.2,
            max_endpointing_delay=1.2,
        )

        @current_session.on("user_started_speaking")
        def on_user_start():
            print("[VAD] User started speaking", flush=True)

        @current_session.on("user_stopped_speaking")
        def on_user_stop():
            print("[VAD] User stopped speaking", flush=True)

        @current_session.on("user_input_transcribed")
        def on_transcribed(ev):
            print(f"[STT] User said: '{ev.transcript}' (final={ev.is_final})", flush=True)
            if ev.is_final:
                llm_inst.last_transcript_ts = time.monotonic()

        @current_session.on("agent_speech_started")
        def on_speech_start():
            print("[TTS] Agent started speaking", flush=True)
            if llm_inst.last_llm_ts is not None:
                tts_ms = (time.monotonic() - llm_inst.last_llm_ts) * 1000.0
                print(f"[LATENCY] LLM->TTS start: {tts_ms:.0f} ms", flush=True)

        @current_session.on("agent_speech_stopped")
        def on_speech_stop():
            print("[TTS] Agent stopped speaking", flush=True)

        @current_session.on("error")
        def on_err(e):
            print(f"[SESSION ERROR] {e}", flush=True)

        @current_session.on("state_changed")
        def on_state_change(state):
            print(f"[SESSION STATE] {state}", flush=True)

        try:
            print("[READY] Starting agent session...", flush=True)
            await current_session.start(assistant, room=ctx.room)
            is_session_active = True
            print("[READY] Agent session running.", flush=True)

            await asyncio.sleep(1.0)
            if pending_greet:
                print(f"[DATA] Sending deferred greet: '{greeting_text}'", flush=True)
                try:
                    current_session.say(greeting_text, allow_interruptions=True)
                    pending_greet = False
                except Exception as e:
                    print(f"[DATA ERROR] Failed to send deferred greet: {e}", flush=True)
        except Exception as e:
            print(f"[CRITICAL] Agent session start failed: {e}", flush=True)
            is_session_active = False
            pending_greet = False
            continue

        await session_done.wait()
        current_participant_identity = None
        current_session = None

    done = asyncio.Event()

    async def _on_shutdown(reason=None):
        nonlocal is_session_active, pending_greet, current_participant_identity, current_session
        print(f"[SHUTDOWN] reason={reason}", flush=True)
        is_session_active = False
        pending_greet = False
        current_participant_identity = None
        current_session = None
        done.set()

    ctx.add_shutdown_callback(_on_shutdown)
    await done.wait()


async def accept_all_jobs(job_request):
    print(f"[JOB] Accept request for room: {job_request.room.name}", flush=True)
    await job_request.accept()


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            agent_name="restaurant-voice-assistant",
            request_fnc=accept_all_jobs,
        )
    )
