from fastapi import APIRouter
from pydantic import BaseModel
from controllers.data_controller import DataController

router = APIRouter()

class RemoveItemRequest(BaseModel):
    item_name: str

@router.get("/cart")
async def get_cart():
    return await DataController.get_cart_logic()

@router.get("/tickets")
async def get_tickets():
    return await DataController.get_tickets_logic()

@router.patch("/orders/{order_id}/items/remove")
async def remove_order_item(order_id: str, payload: RemoveItemRequest):
    return await DataController.remove_order_item_logic(order_id, payload.item_name)

@router.patch("/orders/{order_id}/cancel")
async def cancel_order(order_id: str):
    return await DataController.cancel_order_logic(order_id)
