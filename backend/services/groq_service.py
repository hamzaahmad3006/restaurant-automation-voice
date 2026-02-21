import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

class GroqService:
    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    async def get_chat_completion(self, messages: list, json_mode: bool = False):
        response = self.client.chat.completions.create(
            messages=messages,
            model=self.model,
            response_format={"type": "json_object"} if json_mode else None
        )
        return response.choices[0].message.content
