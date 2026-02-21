from fastapi import APIRouter
from typing import Optional
from controllers.menu_controller import MenuController, MenuItemCreate, MenuItemUpdate
from controllers.restaurant_controller import RestaurantController, RestaurantProfileUpdate, RestaurantStatusUpdate
from controllers.settings_voice_controller import SettingsVoiceController, VoiceSettingsUpdate
from controllers.settings_ai_controller import SettingsAIController, AISettingsUpdate

router = APIRouter()

# ==================== MENU ENDPOINTS ====================

@router.get("/menu-items")
async def get_menu_items(
    category: Optional[str] = None,
    available: Optional[bool] = None,
    search: Optional[str] = None
):
    """Get all menu items with optional filters"""
    return await MenuController.get_menu_items(category, available, search)

@router.post("/menu-items")
async def create_menu_item(item: MenuItemCreate):
    """Create a new menu item"""
    return await MenuController.create_menu_item(item)

@router.patch("/menu-items/{item_id}")
async def update_menu_item(item_id: str, item: MenuItemUpdate):
    """Update an existing menu item"""
    return await MenuController.update_menu_item(item_id, item)

@router.delete("/menu-items/{item_id}")
async def delete_menu_item(item_id: str):
    """Delete a menu item"""
    return await MenuController.delete_menu_item(item_id)

@router.patch("/menu-items/{item_id}/availability")
async def toggle_availability(item_id: str, is_available: bool):
    """Toggle menu item availability"""
    return await MenuController.toggle_availability(item_id, is_available)

# ==================== RESTAURANT PROFILE ENDPOINTS ====================

@router.get("/restaurant-profile")
async def get_restaurant_profile():
    """Get restaurant profile information"""
    return await RestaurantController.get_restaurant_profile()

@router.patch("/restaurant-profile")
async def update_restaurant_profile(profile: RestaurantProfileUpdate):
    """Update restaurant profile"""
    return await RestaurantController.update_restaurant_profile(profile)

@router.patch("/restaurant-status")
async def update_restaurant_status(status: RestaurantStatusUpdate):
    """Update restaurant open/closed status"""
    return await RestaurantController.update_restaurant_status(status)

# ==================== VOICE SETTINGS ENDPOINTS ====================

@router.get("/voice-settings")
async def get_voice_settings():
    """Get current voice settings (Cartesia)"""
    return await SettingsVoiceController.get_voice_settings()

@router.patch("/voice-settings")
async def update_voice_settings(settings: VoiceSettingsUpdate):
    """Update voice settings including background music"""
    return await SettingsVoiceController.update_voice_settings(settings)

# ==================== AI SETTINGS ENDPOINTS ====================

@router.get("/ai-settings")
async def get_ai_settings():
    """Get current AI brain settings"""
    return await SettingsAIController.get_ai_settings()

@router.patch("/ai-settings")
async def update_ai_settings(settings: AISettingsUpdate):
    """Update AI model and temperature settings"""
    return await SettingsAIController.update_ai_settings(settings)
