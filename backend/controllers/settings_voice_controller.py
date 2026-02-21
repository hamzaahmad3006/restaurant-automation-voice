from fastapi import HTTPException
from typing import Optional
from pydantic import BaseModel
from services.supabase_service import SupabaseService

class VoiceSettingsUpdate(BaseModel):
    cartesia_voice_id: Optional[str] = None
    stability: Optional[float] = None
    similarity_boost: Optional[float] = None
    background_music_url: Optional[str] = None

class SettingsVoiceController:
    supabase = SupabaseService()
    DEFAULT_RESTAURANT_ID = "e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f"

    @classmethod
    async def get_voice_settings(cls):
        try:
            response = cls.supabase.client.table("voice_settings").select("*").eq("restaurant_id", cls.DEFAULT_RESTAURANT_ID).execute()
            
            if response.data:
                return response.data[0]
            
            return {
                "cartesia_voice_id": "21m00Tcm4TlvDq8ikWAM",
                "stability": 0.50,
                "similarity_boost": 0.50,
                "background_music_url": None
            }
        except Exception as e:
            print(f"Error fetching voice settings: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def update_voice_settings(cls, settings: VoiceSettingsUpdate):
        try:
            data = {k: v for k, v in settings.dict().items() if v is not None}
            if not data:
                raise HTTPException(status_code=400, detail="No fields to update")
            
            response = cls.supabase.client.table("voice_settings").upsert({
                "restaurant_id": cls.DEFAULT_RESTAURANT_ID,
                **data
            }).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=500, detail="Failed to update voice settings")
        except Exception as e:
            print(f"Error updating voice settings: {e}")
            raise HTTPException(status_code=500, detail=str(e))
