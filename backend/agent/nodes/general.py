import os
from typing import Dict, Any
from .common import groq, voice, ORDERED_BY_SESSION, settings_resolver

async def handle_greeting(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    order_map = ORDERED_BY_SESSION.get(session_id, {})
    
    settings = await settings_resolver.resolve()
    restaurant_name = settings.get("restaurant", {}).get("name", "Foodie Hub")
    
    is_open = await settings_resolver.is_restaurant_open()
    
    if order_map:
        msg = f"Hello again! I'm still keeping track of your order at {restaurant_name}. Is there anything else you'd like to add or change?"
    elif not is_open:
        msg = f"Hello! Welcome to {restaurant_name}. We are currently closed and not accepting new orders, but I can still help you with menu information or general questions!"
    else:
        msg = f"Hello! Welcome to {restaurant_name}. I'm your AI assistant today. How can I help you? You can ask about our menu, place an order, or check our delivery timings!"
    
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_knowledge(state: Dict[str, Any]):
    user_input = state["messages"][-1]["content"]
    
    from .common import supabase
    db_kb = supabase.get_config("knowledge_base")
    
    if db_kb:
        kb_content = db_kb
    else:
        kb_path = os.path.join(os.path.dirname(__file__), "../knowledge.txt")
        try:
            with open(kb_path, "r", encoding="utf-8") as f:
                kb_content = f.read()
        except Exception as e:
            kb_content = "Restaurant info not available."

    is_open = await settings_resolver.is_restaurant_open()
    status_text = "OPEN" if is_open else "CLOSED (Not accepting orders right now)"

    prompt = f"""
    You are a friendly and professional restaurant assistant for a premium dining place.
    Current Restaurant Status: {status_text}
    
    Answer the user's question using the Knowledge Base provided below.
    
    TONE & STYLE:
    - Be conversational and polite.
    - Keep answers concise but not robotic (use full sentences).
    - If the user asks if you are open, use the 'Current Restaurant Status' above.
    - If the answer isn't in the knowledge base, politely say you're not sure but can help with the menu or orders.
    
    Knowledge Base:
    {kb_content}
    
    User Question: {user_input}
    Answer:
    """
    
    response = await groq.get_chat_completion([{"role": "user", "content": prompt}])
    audio = await voice.generate_speech(response)
    
    return {
        "response": response,
        "audio_url": audio
    }
