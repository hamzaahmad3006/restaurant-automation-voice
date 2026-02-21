from fastapi import HTTPException
from typing import Optional
from pydantic import BaseModel
from services.supabase_service import SupabaseService

class AISettingsUpdate(BaseModel):
    model_key: Optional[str] = None
    temperature: Optional[float] = None

class SettingsAIController:
    supabase = SupabaseService()
    DEFAULT_RESTAURANT_ID = "e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f"

    @classmethod
    async def get_ai_settings(cls):
        try:
            response = cls.supabase.client.table("ai_settings").select("*").eq("restaurant_id", cls.DEFAULT_RESTAURANT_ID).execute()
            
            if response.data:
                return response.data[0]
            
            return {
                "model_key": "llama-3.1-70b-versatile",
                "temperature": 0.20
            }
        except Exception as e:
            print(f"Error fetching AI settings: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def update_ai_settings(cls, settings: AISettingsUpdate):
        try:
            data = {k: v for k, v in settings.dict().items() if v is not None}
            if not data:
                raise HTTPException(status_code=400, detail="No fields to update")
            
            response = cls.supabase.client.table("ai_settings").upsert({
                "restaurant_id": cls.DEFAULT_RESTAURANT_ID,
                **data
            }).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=500, detail="Failed to update AI settings")
        except Exception as e:
            print(f"Error updating AI settings: {e}")
            raise HTTPException(status_code=500, detail=str(e))
