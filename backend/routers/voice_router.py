from fastapi import APIRouter
from pydantic import BaseModel
from controllers.voice_controller import VoiceController

router = APIRouter(prefix="/api/voice")

class VoiceRequest(BaseModel):
    text: str

@router.post("/")
async def generate_voice_post(request: VoiceRequest):
    """Handles POST requests for TTS (used by useChat.ts)"""
    return await VoiceController.generate_voice_logic(request.text)

@router.get("/")
async def generate_voice_get(text: str):
    """Handles GET requests for TTS (used by VoiceService.generate_speech)"""
    return await VoiceController.generate_voice_logic(text)
