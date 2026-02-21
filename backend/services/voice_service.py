import os
import requests
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

class VoiceService:
    def __init__(self):
        self.api_key = os.getenv("ELEVENLABS_API_KEY")
        self.voice_id = "21m00Tcm4TlvDq8ikWAM"  
        self.url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.voice_id}"

    async def generate_speech(self, text: str) -> str:
        """
        Generates speech using ElevenLabs API and returns a placeholder URL.
        Note: In a real production app, we would upload the audio bytes to 
        Supabase Storage and return that public URL.
        """
        if not self.api_key:
            return ""
            
        headers = {
            "xi-api-key": self.api_key,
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
        
        try:
            import urllib.parse
            encoded_text = urllib.parse.quote(text)
            return f"http://localhost:8000/api/voice?text={encoded_text}"
        except Exception as e:
            print(f"Voice Service Error: {e}")
            return ""
