import uuid
from typing import Dict, Any
from .common import supabase, voice, COMPLAINT_FORM_BY_SESSION

async def handle_complaint(state: Dict[str, Any], name: str, email: str, description: str):
    ticket_id = f"TCK-{uuid.uuid4().hex[:6].upper()}"

    supabase.add_complaint(description, ticket_id)

    msg = f"Registered. Ticket: {ticket_id}. We'll email {email}."
    audio = await voice.generate_speech(msg)

    return {
        "response": msg,
        "audio_url": audio,
        "complaint_data": {"ticket_id": ticket_id, "description": description}
    }

async def handle_issue_prompt(state: Dict[str, Any]):
    msg = "Order or Complaint?"
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_complaint_prompt(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    COMPLAINT_FORM_BY_SESSION[session_id] = {"step": "name"}
    msg = "Your name?"
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_complaint_collect(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    form = COMPLAINT_FORM_BY_SESSION.get(session_id, {"step": "name"})
    step = form.get("step", "name")
    user_input = state["messages"][-1]["content"].strip()

    if step == "name":
        form["name"] = user_input
        form["step"] = "email"
        COMPLAINT_FORM_BY_SESSION[session_id] = form
        msg = "Email address?"
        audio = await voice.generate_speech(msg)
        return {"response": msg, "audio_url": audio}

    if step == "email":
        form["email"] = user_input
        form["step"] = "description"
        COMPLAINT_FORM_BY_SESSION[session_id] = form
        msg = "Describe your complaint."
        audio = await voice.generate_speech(msg)
        return {"response": msg, "audio_url": audio}

    description = user_input
    name = form.get("name", "Customer")
    email = form.get("email", "your email")
    COMPLAINT_FORM_BY_SESSION.pop(session_id, None)
    return await handle_complaint(state, name, email, description)
