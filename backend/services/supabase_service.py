import os
import datetime
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

class SupabaseService:
    def __init__(self):
        url: str = os.getenv("SUPABASE_URL")
        key: str = os.getenv("SUPABASE_KEY")
        if not url or not key:
            print("WARNING: Supabase URL or Key missing in .env")
        self.client: Client = create_client(url, key)

    def add_order(self, items: list):
        total_price = sum([(item.get("price", 10)) * item.get("quantity", 0) for item in items])
        data = {
            "items": items,
            "total_price": total_price,
            "status": "pending",
            "created_at": str(datetime.datetime.now())
        }
        return self.client.table("orders").insert(data).execute()

    def add_complaint(self, description: str, ticket_id: str):
        data = {
            "description": description,
            "ticket_id": ticket_id,
            "status": "open",
            "created_at": str(datetime.datetime.now())
        }
        return self.client.table("complaints").insert(data).execute()

    def get_cart(self):
        return self.client.table("orders").select("*").order("created_at", desc=True).execute()

    def get_tickets(self):
        return self.client.table("complaints").select("*").order("created_at", desc=True).execute()

    def get_order(self, order_id: str):
        return self.client.table("orders").select("*").eq("id", order_id).execute()

    def update_order_items(self, order_id: str, items: list, total_price: float):
        data = {
            "items": items,
            "total_price": total_price
        }
        return self.client.table("orders").update(data).eq("id", order_id).execute()

    def cancel_order(self, order_id: str):
        return self.client.table("orders").update({"status": "cancelled"}).eq("id", order_id).execute()

    def get_config(self, key: str) -> str:
        try:
            res = self.client.table("configs").select("value").eq("key", key).single().execute()
            if res.data:
                return res.data.get("value", "")
        except Exception as e:
            print(f"Error fetching config {key}: {e}")
        return ""

    def update_config(self, key: str, value: str):
        try:
            return self.client.table("configs").upsert({"key": key, "value": value}, on_conflict="key").execute()
        except Exception as e:
            print(f"Error updating config {key}: {e}")
            raise e

    def bump_settings_version(self):
        """Trigger a global settings refresh signal"""
        try:
            return self.client.rpc("bump_settings_version", {}).execute()
        except Exception as e:
            import time
            return self.update_config("settings_version", str(time.time()))

    def log_audit_event(self, restaurant_id: str, actor_id: str, entity_type: str, entity_id: str, action: str, before: dict = None, after: dict = None):
        """Log a settings change for auditing"""
        try:
            data = {
                "restaurant_id": restaurant_id,
                "actor_user_id": actor_id,
                "entity_type": entity_type,
                "entity_id": str(entity_id),
                "action": action,
                "before": before,
                "after": after,
                "created_at": str(datetime.datetime.now())
            }
            return self.client.table("settings_audit_log").insert(data).execute()
        except Exception as e:
            print(f"Error logging audit event: {e}")
