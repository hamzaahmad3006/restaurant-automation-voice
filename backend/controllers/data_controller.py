import json
from fastapi import HTTPException
from services.supabase_service import SupabaseService

class DataController:
    supabase = SupabaseService()

    @classmethod
    async def get_cart_logic(cls):
        try:
            response = cls.supabase.get_cart()
            return {"items": response.data}
        except Exception as e:
            return {"error": str(e), "items": []}

    @classmethod
    async def get_tickets_logic(cls):
        try:
            response = cls.supabase.get_tickets()
            return {"tickets": response.data}
        except Exception as e:
            return {"error": str(e), "tickets": []}

    @classmethod
    async def remove_order_item_logic(cls, order_id: str, item_name: str):
        try:
            order_res = cls.supabase.get_order(order_id)
            if not order_res.data:
                raise HTTPException(status_code=404, detail="Order not found")
            order = order_res.data[0]
            items = order.get("items") or []
            if isinstance(items, str):
                try:
                    items = json.loads(items)
                except Exception:
                    items = []
            item_name_lower = item_name.lower()
            removed = False
            new_items = []
            for item in items:
                if not removed and item.get("name", "").lower() == item_name_lower:
                    removed = True
                    continue
                new_items.append(item)
            if not removed:
                raise HTTPException(status_code=404, detail="Item not found in order")
            total_price = 0
            for item in new_items:
                price = item.get("price", 10)
                quantity = item.get("quantity", 1)
                total_price += price * quantity
            updated = cls.supabase.update_order_items(order_id, new_items, total_price)
            return {"order": updated.data[0] if updated.data else None}
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @classmethod
    async def cancel_order_logic(cls, order_id: str):
        try:
            updated = cls.supabase.cancel_order(order_id)
            return {"order": updated.data[0] if updated.data else None}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
