import os
from fastapi import HTTPException
from livekit import api

class LiveKitController:
    @staticmethod
    async def get_token_logic(room_name: str, participant_name: str):
        api_key = os.getenv("LIVEKIT_API_KEY")
        api_secret = os.getenv("LIVEKIT_API_SECRET")

        if not api_key or not api_secret:
            raise HTTPException(status_code=500, detail="LiveKit credentials not configured")

        print(f"[LiveKit] Token request: room={room_name} participant={participant_name}", flush=True)

        # Generate token
        token = api.AccessToken(api_key, api_secret) \
            .with_identity(participant_name) \
            .with_name(participant_name) \
            .with_grants(api.VideoGrants(
                room_join=True,
                room=room_name,
                can_publish=True,
                can_subscribe=True,
                can_update_own_metadata=True,
                agent=True
            ))
        
        jwt_token = token.to_jwt()
        print(f"[LiveKit] Token issued: room={room_name} participant={participant_name}", flush=True)
        return {"token": jwt_token}
