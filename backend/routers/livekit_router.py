from fastapi import APIRouter
from pydantic import BaseModel
from controllers.livekit_controller import LiveKitController

router = APIRouter()

class TokenRequest(BaseModel):
    room_name: str
    participant_name: str

@router.post("/token")
async def get_token(request: TokenRequest):
    return await LiveKitController.get_token_logic(request.room_name, request.participant_name)
