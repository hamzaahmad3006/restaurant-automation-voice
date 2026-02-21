import traceback
from fastapi import HTTPException
from agent.graph import create_agent_graph
from agent.nodes.common import ORDERED_BY_SESSION
from services.settings_resolver import settings_resolver

class ChatController:
    agent = create_agent_graph()

    @classmethod
    async def chat_logic(cls, message: str, session_id: str):
        try:
            # Initialize state
            initial_state = {
                "messages": [{"role": "user", "content": message}],
                "session_id": session_id,
                "intent": "general",
                "order_items": [],
                "complaint_data": {},
                "response": "",
                "audio_url": "",
                "recommended_item": "",
                "item_name": ""
            }
            
            final_state = await cls.agent.ainvoke(initial_state)
            
            order_map = ORDERED_BY_SESSION.get(session_id, {})
            
            settings = await settings_resolver.resolve()
            menu = settings.get("menu", [])
            price_map = {item.get("name"): (item.get("price_cents", 0) // 100) for item in menu}
            
            order_items = []
            for name, qty in order_map.items():
                order_items.append({
                    "name": name,
                    "quantity": qty,
                    "price": price_map.get(name, 0)
                })
            
            return {
                "response": final_state.get("response", "I'm not sure how to help with that."),
                "audio_url": final_state.get("audio_url"),
                "intent": final_state.get("intent"),
                "order_items": order_items
            }
        except Exception as e:
            print("Chat error:", e)
            print(traceback.format_exc())
            raise HTTPException(status_code=500, detail=str(e))
