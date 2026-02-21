import re
from typing import Dict, List, Any, Optional
from services.groq_service import GroqService
from services.supabase_service import SupabaseService
from services.voice_service import VoiceService
from services.settings_resolver import settings_resolver

groq = GroqService()
supabase = SupabaseService()
voice = VoiceService()

# Removed hardcoded menu - now using SettingsResolver for dynamic data

RECOMMENDED_BY_SESSION: Dict[str, str] = {}
ORDERED_BY_SESSION: Dict[str, Dict[str, int]] = {}
CURRENT_ORDER_ID_BY_SESSION: Dict[str, str] = {}
ISSUE_PROMPTED_BY_SESSION: Dict[str, bool] = {}
COMPLAINT_PENDING_BY_SESSION: Dict[str, bool] = {}
COMPLAINT_FORM_BY_SESSION: Dict[str, Dict[str, str]] = {}
LAST_ORDERED_ITEM_BY_SESSION: Dict[str, str] = {}
LAST_INTENT_BY_SESSION: Dict[str, str] = {}
LAST_REFERENCED_ITEM_BY_SESSION: Dict[str, str] = {}

async def find_menu_item(text: str) -> str:
    """Find a menu item by searching text against live menu."""
    text_lower = text.lower()
    menu = await settings_resolver.get_menu()
    for item in menu:
        item_name = item.get("name", "")
        if item_name.lower() in text_lower:
            return item_name
    return ""

async def get_price_for_item(name: str) -> int:
    """Get price for an item from live menu."""
    menu = await settings_resolver.get_menu()
    for item in menu:
        if item.get("name", "").lower() == name.lower():
            return item.get("price_cents", 0) // 100  
    return 10  

async def resolve_menu_item(name: str) -> str:
    """Resolve user input to canonical menu item name using fuzzy matching."""
    if not name:
        return ""
    
    name_lower = name.lower()
    menu = await settings_resolver.get_menu()
    
    # First pass: exact substring match
    for item in menu:
        item_name = item.get("name", "")
        if item_name.lower() in name_lower or name_lower in item_name.lower():
            return item_name
    
    # Second pass: keyword matching (e.g., "biryani" -> "Chicken Biryani")
    for item in menu:
        item_name = item.get("name", "")
        item_words = item_name.lower().split()
        if any(word in name_lower for word in item_words if len(word) >= 3):
            return item_name
    
    # Fallback: use find_menu_item
    return await find_menu_item(name)

async def merge_items(existing_items: List[Dict[str, Any]], new_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Merge existing and new order items, combining quantities for duplicates."""
    merged: Dict[str, Dict[str, Any]] = {}
    for item in existing_items:
        name = item.get("name")
        if not name:
            continue
        merged[name] = {
            "name": name,
            "quantity": item.get("quantity", 1),
            "price": item.get("price", await get_price_for_item(name))
        }
    for item in new_items:
        name = item.get("name")
        if not name:
            continue
        if name in merged:
            merged[name]["quantity"] += item.get("quantity", 1)
        else:
            merged[name] = {
                "name": name,
                "quantity": item.get("quantity", 1),
                "price": item.get("price", await get_price_for_item(name))
            }
    return list(merged.values())

def tokenize_words(text: str) -> List[str]:
    return re.findall(r"[a-z']+", text.lower())

def has_greeting(text: str) -> bool:
    words = tokenize_words(text)
    greeting_words = {"hello", "hi", "hey", "assalam", "salam", "aoa", "assalamu", "yo", "head", "heads", "up"}
    if any(word in greeting_words for word in words):
        
        user_text = " ".join(words)
        if "head up" in user_text or "heads up" in user_text or any(w in {"hello", "hi", "hey", "yo", "assalam", "salam"} for w in words):
            return True
    if "Ø§Ù„Ø³Ù„Ø§Ù…" in text:
        return True
    return False

def is_yes_response(text: str) -> bool:
    words = tokenize_words(text)
    if not words:
        return False
    yes_words = {"yes", "yeah", "yup", "haan", "han", "ji"}
    return all(word in yes_words for word in words)
