from fastapi import HTTPException
from typing import Optional
from pydantic import BaseModel
from services.supabase_service import SupabaseService

class RestaurantProfileUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None

class RestaurantStatusUpdate(BaseModel):
    is_open: bool

class RestaurantController:
    supabase = SupabaseService()
    DEFAULT_RESTAURANT_ID = "e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f"

    @classmethod
    async def get_restaurant_profile(cls):
        try:
            response = cls.supabase.client.table("restaurants").select("*").eq("id", cls.DEFAULT_RESTAURANT_ID).execute()
            
            if response.data:
                return response.data[0]
            raise HTTPException(status_code=404, detail="Restaurant not found")
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error fetching restaurant profile: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def update_restaurant_profile(cls, profile: RestaurantProfileUpdate):
        try:
            data = {k: v for k, v in profile.dict().items() if v is not None}
            if not data:
                raise HTTPException(status_code=400, detail="No fields to update")
            
            response = cls.supabase.client.table("restaurants").update(data).eq("id", cls.DEFAULT_RESTAURANT_ID).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=404, detail="Restaurant not found")
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error updating restaurant profile: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def update_restaurant_status(cls, status: RestaurantStatusUpdate):
        try:
            response = cls.supabase.client.table("restaurants").update({"is_open": status.is_open}).eq("id", cls.DEFAULT_RESTAURANT_ID).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=404, detail="Restaurant not found")
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error updating restaurant status: {e}")
            raise HTTPException(status_code=500, detail=str(e))
