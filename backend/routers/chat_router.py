from fastapi import APIRouter
from pydantic import BaseModel
from controllers.chat_controller import ChatController

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    session_id: str

@router.post("/")
async def chat(request: ChatRequest):
    return await ChatController.chat_logic(request.message, request.session_id)
