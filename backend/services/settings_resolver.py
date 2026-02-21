import time
from typing import Dict, Any, Optional
from services.supabase_service import SupabaseService

class SettingsResolver:
 
    def __init__(self, ttl_seconds: int = 60):
        self.cache: Dict[str, Dict[str, Any]] = {}
        self.ttl = ttl_seconds
        self.supabase = SupabaseService()
        self.DEFAULT_RESTAURANT_ID = "e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f"
        self.last_version: Optional[str] = None
        self.last_check_time: float = 0
        self.check_interval: int = 2

    async def _get_current_version(self) -> str:
        try:
            response = self.supabase.client.table("configs").select("value").eq("key", "settings_version").single().execute()
            if response.data:
                return response.data["value"]
        except Exception as e:
            print(f"Error fetching settings version: {e}")
        return str(time.time())

    async def _is_cache_valid(self, restaurant_id: str) -> bool:
        """Check if cache is valid based on version and TTL"""
        if restaurant_id not in self.cache:
            return False
        
        cache_entry = self.cache[restaurant_id]
        
        now = time.time()
        if (now - self.last_check_time) < self.check_interval:
            return True 
        current_version = await self._get_current_version()
        self.last_check_time = now
        
        if self.last_version != current_version:
            self.last_version = current_version
            return False 
            
        return True

    def invalidate(self, restaurant_id: str = None):
        """Manually invalidate cache"""
        if restaurant_id is None:
            restaurant_id = self.DEFAULT_RESTAURANT_ID
        if restaurant_id in self.cache:
            del self.cache[restaurant_id]
        self.last_version = None

    async def resolve(self, restaurant_id: Optional[str] = None) -> Dict[str, Any]:
        """Resolve all settings for a restaurant with version-aware caching."""
        if restaurant_id is None:
            restaurant_id = self.DEFAULT_RESTAURANT_ID

        if await self._is_cache_valid(restaurant_id):
            cached = self.cache[restaurant_id]
            return {
                "restaurant": cached["restaurant"],
                "menu": cached["menu"],
                "voice": cached["voice"],
                "ai": cached["ai"]
            }

        print(f"[Resolver] Cache miss or version update for {restaurant_id}. Fetching...")
        
        try:
            restaurant_response = self.supabase.client.table("restaurants").select("*").eq("id", restaurant_id).execute()
            restaurant = restaurant_response.data[0] if restaurant_response.data else {}

            menu_response = self.supabase.client.table("menu_items").select("*").eq("restaurant_id", restaurant_id).eq("is_available", True).execute()
            menu = menu_response.data if menu_response.data else []

            # Fetch voice settings
            voice_response = self.supabase.client.table("voice_settings").select("*").eq("restaurant_id", restaurant_id).execute()
            voice = voice_response.data[0] if voice_response.data else {}

            # Fetch AI settings
            ai_response = self.supabase.client.table("ai_settings").select("*").eq("restaurant_id", restaurant_id).execute()
            ai = ai_response.data[0] if ai_response.data else {}

            # Cache the results
            self.cache[restaurant_id] = {
                "restaurant": restaurant,
                "menu": menu,
                "voice": voice,
                "ai": ai,
                "_timestamp": time.time()
            }
            
            # Update last known version to prevent immediate re-fetch
            if not self.last_version:
                self.last_version = await self._get_current_version()

            return self.cache[restaurant_id]

        except Exception as e:
            print(f"Error resolving settings for restaurant {restaurant_id}: {e}")
            return {
                "restaurant": {"is_open": True, "name": "Foodie Hub"},
                "menu": [],
                "voice": {"cartesia_voice_id": "f786b574-daa5-4673-aa0c-cbe3e8534c02"},
                "ai": {"model_key": "llama-3.1-70b-versatile", "temperature": 0.20}
            }

    async def get_menu(self, restaurant_id: Optional[str] = None) -> list:
        data = await self.resolve(restaurant_id)
        return data.get("menu", [])

    async def is_restaurant_open(self, restaurant_id: Optional[str] = None) -> bool:
        data = await self.resolve(restaurant_id)
        return data.get("restaurant", {}).get("is_open", True)

settings_resolver = SettingsResolver()