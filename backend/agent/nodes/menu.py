import json
from typing import Dict, Any
from .common import (
    groq,
    supabase,
    voice,
    RECOMMENDED_BY_SESSION,
    ORDERED_BY_SESSION,
    CURRENT_ORDER_ID_BY_SESSION,
    find_menu_item,
    get_price_for_item,
    resolve_menu_item,
    merge_items,
    is_yes_response,
    settings_resolver,
    LAST_ORDERED_ITEM_BY_SESSION,
    LAST_REFERENCED_ITEM_BY_SESSION
)

async def handle_order(state: Dict[str, Any]):
    messages = state["messages"]
    user_input = messages[-1]["content"]
    session_id = state.get("session_id", "default")

    # Check if restaurant is open
    is_open = await settings_resolver.is_restaurant_open()
    if not is_open:
        msg = "Sorry, we're currently closed. Please check back during our operating hours!"
        audio = await voice.generate_speech(msg)
        return {"response": msg, "audio_url": audio, "order_items": []}

    menu = await settings_resolver.get_menu()
    menu_names = [item.get("name") for item in menu]
    
    prompt = f"""
    Menu Items: {menu_names}
    Extract menu items and quantities from: "{user_input}"
    
    Rules:
    1. If the user asks for a category specifically (e.g. 'all burgers', 'every chicken item'), list every matching item.
    2. If the user mentions a generic item that matches multiple specific items (e.g. 'Burger' matches 'Chicken Burger' and 'Beef Burger') but does NOT say 'all' or 'both', identify it as ambiguous.
    
    Return as JSON:
    {{
      "items": [{{ "name": "Exact Name", "quantity": 1 }}],
      "ambiguous": [{{ "name": "Generic Name", "matches": ["Match 1", "Match 2"] }}]
    }}
    """

    print(f"[ORDER] Starting handle_order for: {user_input}", flush=True)
    try:
        response = await groq.get_chat_completion([{"role": "user", "content": prompt}], json_mode=True)
        data = json.loads(response)
        items = data.get("items", [])
        ambiguous = data.get("ambiguous", [])
        print(f"[ORDER] LLM extracted items: {items}, ambiguous: {ambiguous}", flush=True)
    except Exception as e:
        print(f"[ORDER] LLM extraction failed: {e}", flush=True)
        items = []
        ambiguous = []

    if ambiguous and not items:
        matches = ambiguous[0].get("matches", [])
        if matches:
            options = ", or ".join(matches)
            msg = f"We have multiple types of {ambiguous[0].get('name')}: {options}. Which one would you like?"
            audio = await voice.generate_speech(msg)
            return {"response": msg, "audio_url": audio}

    if not items:
        canonical = await resolve_menu_item(user_input)
        if canonical:
            print(f"[ORDER] Fallback resolved: {canonical}", flush=True)
            items = [{"name": canonical, "quantity": 1, "price": await get_price_for_item(canonical)}]
        else:
            recommended = RECOMMENDED_BY_SESSION.get(session_id)
            last_item = LAST_ORDERED_ITEM_BY_SESSION.get(session_id)
            referenced_item = LAST_REFERENCED_ITEM_BY_SESSION.get(session_id)
            
            followup_keywords = ["one more", "another", "same", "ek aur", "plus one", "extra", "wohi", "that", "same"]
            addition_keywords = ["add", "cart", "place", "dal do", "rakh do", "kr do"]
            
            if last_item and any(k in user_input.lower() for k in followup_keywords):
                print(f"[ORDER] Context fallback (last ordered): {last_item}", flush=True)
                items = [{
                    "name": last_item,
                    "quantity": 1,
                    "price": await get_price_for_item(last_item)
                }]
            elif referenced_item and any(k in user_input.lower() for k in addition_keywords):
                print(f"[ORDER] Context fallback (referenced): {referenced_item}", flush=True)
                items = [{
                    "name": referenced_item,
                    "quantity": 1,
                    "price": await get_price_for_item(referenced_item)
                }]
            elif recommended:
                rec_followup = ["recommended", "suggested", "best", "special", "wo", "that", "same"]
                if recommended.lower() in user_input.lower() or any(k in user_input.lower() for k in rec_followup):
                    print(f"[ORDER] Recommended fallback: {recommended}", flush=True)
                    items = [{
                        "name": recommended,
                        "quantity": 1,
                        "price": await get_price_for_item(recommended)
                    }]

    if items:
        print(f"[ORDER] Processing {len(items)} items", flush=True)
        valid_items = []
        for item in items:
            raw_name = item.get("name", "")
            canonical = await resolve_menu_item(raw_name)
            if not canonical:
                continue
            quantity = item.get("quantity", 1)
            valid_items.append({
                "name": canonical,
                "quantity": quantity,
                "price": await get_price_for_item(canonical)
            })
        
        if valid_items:
            items = valid_items
            current_order_id = CURRENT_ORDER_ID_BY_SESSION.get(session_id)
            try:
                if current_order_id:
                    print(f"[ORDER] Updating existing order: {current_order_id}", flush=True)
                    order_res = supabase.get_order(current_order_id)
                    existing = order_res.data[0] if getattr(order_res, "data", None) else None
                    existing_items = existing.get("items") if existing else []
                    if isinstance(existing_items, str):
                        try:
                            existing_items = json.loads(existing_items)
                        except Exception:
                            existing_items = []
                    merged_items = await merge_items(existing_items, items)
                    total_price = 0
                    for item in merged_items:
                        total_price += item.get("price", 0) * item.get("quantity", 1)
                    supabase.update_order_items(current_order_id, merged_items, total_price)
                else:
                    print(f"[ORDER] Creating new order in Supabase", flush=True)
                    created = supabase.add_order(items)
                    if getattr(created, "data", None):
                        CURRENT_ORDER_ID_BY_SESSION[session_id] = created.data[0]["id"]
                        print(f"[ORDER] New order ID: {created.data[0]['id']}", flush=True)
            except Exception as e:
                print(f"[ORDER] Supabase error: {e}", flush=True)

            order_map = ORDERED_BY_SESSION.setdefault(session_id, {})
            for item in items:
                name = item.get("name")
                quantity = item.get("quantity", 1)
                if name:
                    order_map[name] = order_map.get(name, 0) + max(quantity, 1)
            
            item_names = [i['name'] for i in items]
            LAST_ORDERED_ITEM_BY_SESSION[session_id] = item_names[-1]
            LAST_REFERENCED_ITEM_BY_SESSION[session_id] = item_names[-1]
            msg = f"Got it! I've added {', '.join(item_names)} to your order. Anything else you'd like to add?"
        else:
            print("[ORDER] All extracted items were invalid (not on menu)", flush=True)
            msg = "I'm sorry, I couldn't find those items on our menu. Would you like to hear the menu instead?"
    else:
        print("[ORDER] No items found, checking general ordering intent", flush=True)
        order_keywords = ["order", "something", "items", "kuch", "mangna", "buy"]
        if any(k in user_input.lower() for k in order_keywords):
            menu_preview = ', '.join(menu_names[:5])
            msg = f"Sure! We have {menu_preview}, and many more delicious options. What can I get for you?"
        else:
            msg = "I'm sorry, I didn't quite catch that. Would you like to see the menu?"

    print(f"[ORDER] Final message: {msg}", flush=True)
    try:
        audio = await voice.generate_speech(msg)
    except Exception as e:
        print(f"[ORDER] Voice generation error: {e}", flush=True)
        audio = ""

    return {
        "response": msg,
        "audio_url": audio,
        "order_items": items
    }

async def handle_remove(state: Dict[str, Any]):
    messages = state["messages"]
    user_input = messages[-1]["content"]
    session_id = state.get("session_id", "default")
    
    print(f"[REMOVE] Starting handle_remove for: {user_input}", flush=True)

    menu = await settings_resolver.get_menu()
    menu_names = [item.get("name") for item in menu]
    
    prompt = f"""
    Menu Items: {menu_names}
    The user wants to remove items from their order. 
    Extract the items they mentioned for REMOVAL from: "{user_input}"
    Return as JSON list of names (exact names from Menu Items) under 'removals' key.
    Example: {{"removals": ["Beef Burger"]}}
    """

    try:
        response = await groq.get_chat_completion([{"role": "user", "content": prompt}], json_mode=True)
        removals = json.loads(response).get("removals", [])
        print(f"[REMOVE] LLM found removals: {removals}", flush=True)
    except Exception as e:
        print(f"[REMOVE] LLM extraction failed: {e}", flush=True)
        removals = []

    canonical_removals = []
    for r in removals:
        c = await resolve_menu_item(r)
        if c:
            canonical_removals.append(c)

    if not canonical_removals:
        msg = "I'm sorry, I couldn't identify which items you want to remove. Can you please specify?"
        audio = await voice.generate_speech(msg)
        return {"response": msg, "audio_url": audio}

    order_map = ORDERED_BY_SESSION.get(session_id, {})
    removed_actual = []
    
    for item in canonical_removals:
        if item in order_map:
            order_map.pop(item)
            removed_actual.append(item)

    if removed_actual:
        current_order_id = CURRENT_ORDER_ID_BY_SESSION.get(session_id)
        if current_order_id:
            try:
                order_res = supabase.get_order(current_order_id)
                existing = order_res.data[0] if getattr(order_res, "data", None) else None
                existing_items = existing.get("items") if existing else []
                if isinstance(existing_items, str):
                    existing_items = json.loads(existing_items)
                
                new_items = [i for i in existing_items if i.get("name") not in removed_actual]
                
                total_price = sum(i.get("price", 0) * i.get("quantity", 1) for i in new_items)
                supabase.update_order_items(current_order_id, new_items, total_price)
                print(f"[REMOVE] Updated Supabase order {current_order_id}", flush=True)
            except Exception as e:
                print(f"[REMOVE] Supabase sync error: {e}", flush=True)

        msg = f"Done! I've removed {', '.join(removed_actual)} from your order. What else can I do for you?"
    else:
        msg = "I don't see those items in your current order. Would you like to check your total cart?"

    print(f"[REMOVE] Final message: {msg}", flush=True)
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_menu(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    
    menu = await settings_resolver.get_menu()
    menu_names = [item.get("name") for item in menu]
    recommended_item = menu_names[0] if menu_names else "our special"
    RECOMMENDED_BY_SESSION[session_id] = recommended_item

    items_text = ", ".join(menu_names)
    msg = f"We have {items_text}. Recommended: {recommended_item}."
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio,
        "recommended_item": recommended_item
    }

async def handle_price(state: Dict[str, Any]):
    user_input = state["messages"][-1]["content"]
    session_id = state.get("session_id", "default")
    
    menu = await settings_resolver.get_menu()
    menu_names = [item.get("name") for item in menu]
    

    matches = [name for name in menu_names if user_input.lower() in name.lower() or name.lower() in user_input.lower()]
    
    if len(matches) > 1:
        exact_match = next((m for m in matches if m.lower() == user_input.lower()), None)
        if not exact_match:
            options = ", or ".join(matches)
            msg = f"We have multiple options for {user_input}: {options}. Which one did you want to know the price of?"
            audio = await voice.generate_speech(msg)
            return {"response": msg, "audio_url": audio}
        else:
            item_name = exact_match
    else:
        item_name = state.get("item_name") or await resolve_menu_item(user_input)

    if not item_name:
        items_text = ", ".join(menu_names[:10])
        msg = f"I'm sorry, I couldn't find that item on our menu. We have {items_text}, and more. Which one would you like to know the price for?"
    else:
        price = await get_price_for_item(item_name)
        msg = f"The price for {item_name} is {price} Rupees."
        LAST_REFERENCED_ITEM_BY_SESSION[session_id] = item_name

    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_more_items(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    ordered = ORDERED_BY_SESSION.get(session_id, {})
    
    menu = await settings_resolver.get_menu()
    menu_names = [item.get("name") for item in menu]
    remaining = [item for item in menu_names if item not in ordered]
    
    if not remaining:
        msg = "You've already selected all items from the menu."
    else:
        items_text = ", ".join(remaining)
        msg = f"Menu: {items_text}."

    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_total(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    order_map = ORDERED_BY_SESSION.get(session_id, {})
    if not order_map:
        msg = "Your cart is empty right now. Would you like to see the menu?"
    else:
        items_list = []
        total_price = 0
        for name, quantity in order_map.items():
            price = await get_price_for_item(name)
            total_price += price * quantity
            items_list.append(f"{quantity} {name}")
        
        items_str = ", ".join(items_list)
        msg = f"Currently, you have {items_str} in your cart. The total is {total_price} Rupees."

    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_delivery(state: Dict[str, Any]):
    msg = "Our delivery service typically takes about 30 to 45 minutes. Is there anything else you'd like to know?"
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_delivery_too_long(state: Dict[str, Any]):
    msg = "I'm very sorry about the wait. We're experiencing a high volume of orders right now, so it might take 30 to 45 minutes. Would you like to proceed with your order or make any changes?"
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }

async def handle_checkout(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    order_map = ORDERED_BY_SESSION.get(session_id, {})
    
    if not order_map:
        msg = "Your cart is empty. What would you like to order?"
        audio = await voice.generate_speech(msg)
        return {"response": msg, "audio_url": audio, "checkout_pending": False}

    items_list = [f"{q} {n}" for n, q in order_map.items()]
    summary = " and ".join(items_list) if len(items_list) <= 2 else ", ".join(items_list[:-1]) + ", and " + items_list[-1]
    
    total_price = 0
    for name, quantity in order_map.items():
        price = await get_price_for_item(name)
        total_price += price * quantity
    
    msg = f"Alright, here's your order summary: {summary}. The total comes to {total_price} Rupees. Please note that we only accept Cash on Delivery. Should I go ahead and place this order for you?"
    audio = await voice.generate_speech(msg)
    
    return {
        "response": msg,
        "audio_url": audio,
        "checkout_pending": True
    }

async def handle_order_confirm(state: Dict[str, Any]):
    session_id = state.get("session_id", "default")
    user_input = state["messages"][-1]["content"].lower()
    
    if is_yes_response(user_input) or any(k in user_input for k in ["yes", "yeah", "yup", "haan", "han", "ji", "place it", "sure", "ok"]):
        order_map = ORDERED_BY_SESSION.get(session_id, {})
        if not order_map:
            return await handle_menu(state)
        else:
            items_list = [f"{q} {n}" for n, q in order_map.items()]
            summary = " and ".join(items_list) if len(items_list) <= 2 else ", ".join(items_list[:-1]) + ", and " + items_list[-1]
            msg = f"Fantastic! Your order for {summary} has been placed. It should arrive in about 30 to 45 minutes. Thank you for choosing us!"
            ORDERED_BY_SESSION.pop(session_id, None)
            CURRENT_ORDER_ID_BY_SESSION.pop(session_id, None)
            LAST_ORDERED_ITEM_BY_SESSION.pop(session_id, None)
    else:
        order_map = ORDERED_BY_SESSION.get(session_id, {})
        if not order_map:
            msg = "No problem at all! Feel free to ask if you'd like to hear the menu or order something later."
        else:
            msg = "No problem. I haven't placed the order. What would you like to change or adjust?"
    
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio,
        "checkout_pending": False
    }

async def handle_thanks(state: Dict[str, Any]):
    msg = "My pleasure! Have a great day."
    audio = await voice.generate_speech(msg)
    return {
        "response": msg,
        "audio_url": audio
    }
