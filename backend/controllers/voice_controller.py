import os
import requests
from fastapi import Response, HTTPException

class VoiceController:
    @staticmethod
    async def generate_voice_logic(text: str):
        try:
            api_key = os.getenv("ELEVEN_API_KEY")
            voice_id = "21m00Tcm4TlvDq8ikWAM"
            url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
            
            headers = {
                "xi-api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg"
            }
            
            data = {
                "text": text,
                "model_id": "eleven_monolingual_v1",
                "voice_settings": {
                    "stability": 0.5,
                    "similarity_boost": 0.5
                }
            }
            
            response = requests.post(url, json=data, headers=headers)
            
            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail="ElevenLabs API error")
                
            return Response(content=response.content, media_type="audio/mpeg")
        except Exception as e:
            print(f"Voice Controller Error: {e}")
            raise HTTPException(status_code=500, detail=str(e))
