from fastapi import HTTPException
from typing import List, Optional
from pydantic import BaseModel
from services.supabase_service import SupabaseService

class MenuItemCreate(BaseModel):
    name: str
    price_cents: int
    category: str
    description: Optional[str] = None
    is_available: bool = True
    currency: str = "PKR"

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    price_cents: Optional[int] = None
    category: Optional[str] = None
    description: Optional[str] = None
    is_available: Optional[bool] = None

class MenuController:
    supabase = SupabaseService()
    DEFAULT_RESTAURANT_ID = "e7f9b6ae-8223-4c3e-9d54-1a2b3c4d5e6f"

    @classmethod
    async def get_menu_items(cls, category: Optional[str] = None, available: Optional[bool] = None, search: Optional[str] = None):
        try:
            query = cls.supabase.client.table("menu_items").select("*").eq("restaurant_id", cls.DEFAULT_RESTAURANT_ID)
            
            if category:
                query = query.eq("category", category)
            if available is not None:
                query = query.eq("is_available", available)
            if search:
                query = query.ilike("name", f"%{search}%")
            
            query = query.order("category").order("name")
            response = query.execute()
            
            return {"items": response.data}
        except Exception as e:
            print(f"Error fetching menu items: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def create_menu_item(cls, item: MenuItemCreate):
        try:
            data = {
                "restaurant_id": cls.DEFAULT_RESTAURANT_ID,
                **item.dict()
            }
            response = cls.supabase.client.table("menu_items").insert(data).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=500, detail="Failed to create menu item")
        except Exception as e:
            print(f"Error creating menu item: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def update_menu_item(cls, item_id: str, item: MenuItemUpdate):
        try:
            data = {k: v for k, v in item.dict().items() if v is not None}
            if not data:
                raise HTTPException(status_code=400, detail="No fields to update")
            
            response = cls.supabase.client.table("menu_items").update(data).eq("id", item_id).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=404, detail="Menu item not found")
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error updating menu item: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def delete_menu_item(cls, item_id: str):
        try:
            response = cls.supabase.client.table("menu_items").delete().eq("id", item_id).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return {"message": "Menu item deleted successfully"}
            raise HTTPException(status_code=404, detail="Menu item not found")
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error deleting menu item: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def toggle_availability(cls, item_id: str, is_available: bool):
        try:
            response = cls.supabase.client.table("menu_items").update({"is_available": is_available}).eq("id", item_id).execute()
            
            if response.data:
                cls.supabase.bump_settings_version()
                return response.data[0]
            raise HTTPException(status_code=404, detail="Menu item not found")
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error toggling availability: {e}")
            raise HTTPException(status_code=500, detail=str(e))
