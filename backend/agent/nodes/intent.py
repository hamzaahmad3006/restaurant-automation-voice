import json
from typing import Dict, Any
from .common import (
    groq,
    voice,
    COMPLAINT_FORM_BY_SESSION,
    ISSUE_PROMPTED_BY_SESSION,
    ORDERED_BY_SESSION,
    find_menu_item,
    resolve_menu_item,
    has_greeting,
    is_yes_response,
    LAST_INTENT_BY_SESSION,
    LAST_REFERENCED_ITEM_BY_SESSION
)

async def detect_intent(state: Dict[str, Any]):
    messages = state["messages"]
    user_input = messages[-1]["content"]
    user_lower = user_input.lower()
    session_id = state.get("session_id", "default")
    
    if len(user_lower.strip()) < 3:
        msg = "I'm sorry, I didn't catch that clearly. Could you please repeat again?"
        audio = await voice.generate_speech(msg)
        return {
            "intent": "general",
            "response": msg,
            "audio_url": audio
        }

    if COMPLAINT_FORM_BY_SESSION.get(session_id):
        return {"intent": "complaint_collect"}

    if has_greeting(user_input):
        return {"intent": "greeting"}

    if ISSUE_PROMPTED_BY_SESSION.get(session_id):
        complaint_keywords = ["complain", "complaint", "issue", "problem", "masla", "shikayat", "delay", "kharab"]
        if any(k in user_lower for k in complaint_keywords):
            ISSUE_PROMPTED_BY_SESSION.pop(session_id, None)
            return {"intent": "complaint_prompt"}
        if "order" in user_lower or "menu" in user_lower:
            ISSUE_PROMPTED_BY_SESSION.pop(session_id, None)
            return {"intent": "menu"}
        return {"intent": "issue_prompt"}

    # --- LLM Classifier ---
    from .common import supabase
    db_prompt = supabase.get_config("system_prompt")
    
    if db_prompt:
        prompt_template = db_prompt
    else:
        import os
        prompt_path = os.path.join(os.path.dirname(__file__), "../prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                prompt_template = f.read()
        except:
            prompt_template = """You are an intent classifier for a restaurant chatbot.
The user is interacting with the chatbot. Your task is to classify the user's intent based on their message and the current context.
Respond with a JSON object containing a single key "intent" and its value.

Context: {context}
User: {user_input}

Choose ONE intent from this list:
- menu: User wants to see the menu or items.
- order: User wants to add an item to their order.
- price: User asks for the price of a specific item.
- total: User wants to know their current bill or what's in their cart.
- checkout: User wants to finish/place/finalize their order.
- order_confirm: (High Priority if checkout is pending) User said Yes/No to placing the order.
- delivery: General delivery questions.
- delivery_too_long: User is complaining about slow delivery.
- complaint: User wants to register a general complaint.
- knowledge: User is asking about restaurant info, owner, social media, timing, or location.
- thanks: User is saying thank you.
- general: Anything else (greetings, unrelated talk)."""

    is_checkout_pending = state.get("checkout_pending", False)
    context_str = "Awaiting order confirmation (Yes/No)" if is_checkout_pending else "General conversation"
    
    prompt = prompt_template.replace("{context}", context_str).replace("{user_input}", user_input)

    response = await groq.get_chat_completion([{"role": "user", "content": prompt}], json_mode=True)
    
    try:
        llm_output = json.loads(response)
        intent = llm_output.get("intent", "general")
    except (json.JSONDecodeError, AttributeError):
        intent = "general"

    allowed_intents = {"menu", "order", "remove", "price", "total", "delivery", "delivery_too_long", "checkout", "order_confirm", "thanks", "complaint", "knowledge", "greeting"}
    if intent in allowed_intents:
        if intent == "menu":
            resolved = await resolve_menu_item(user_input)
            if resolved:
                intent = "order"
            
        if intent == "knowledge":
            resolved = await resolve_menu_item(user_input)
            if resolved:
                LAST_REFERENCED_ITEM_BY_SESSION[session_id] = resolved
                if any(k in user_lower for k in ["price", "cost", "rupees", "how much", "kitne"]):
                    intent = "price"
                elif LAST_INTENT_BY_SESSION.get(session_id) == "price":
                    intent = "price"
                elif not any(k in user_lower for k in ["do you have", "hai", "available"]):
                    intent = "order"
            
        if intent == "price":
            item = await find_menu_item(user_input)
            if item:
                LAST_REFERENCED_ITEM_BY_SESSION[session_id] = item
            LAST_INTENT_BY_SESSION[session_id] = "price"
            return {"intent": "price", "item_name": item}
            
        LAST_INTENT_BY_SESSION[session_id] = intent
        return {"intent": intent}

    return {"intent": "general"}
