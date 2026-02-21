import os
from fastapi import HTTPException
from agent.nodes.common import supabase

class ConfigController:
    @staticmethod
    async def get_prompt_logic():
        prompt = supabase.get_config("system_prompt")
        if not prompt:
            PROMPT_FILE = os.path.join(os.path.dirname(__file__), "../agent/prompt.txt")
            if os.path.exists(PROMPT_FILE):
                with open(PROMPT_FILE, "r", encoding="utf-8") as f:
                    prompt = f.read()
        return {"prompt": prompt}

    @staticmethod
    async def get_knowledge_logic():
        knowledge = supabase.get_config("knowledge_base")
        if not knowledge:
            KNOWLEDGE_FILE = os.path.join(os.path.dirname(__file__), "../agent/knowledge.txt")
            if os.path.exists(KNOWLEDGE_FILE):
                with open(KNOWLEDGE_FILE, "r", encoding="utf-8") as f:
                    knowledge = f.read()
        return {"knowledge": knowledge}

    @staticmethod
    async def update_prompt_logic(prompt_text: str):
        try:
            supabase.update_config("system_prompt", prompt_text)
            PROMPT_FILE = os.path.join(os.path.dirname(__file__), "../agent/prompt.txt")
            with open(PROMPT_FILE, "w", encoding="utf-8") as f:
                f.write(prompt_text)
            return {"message": "Prompt updated in DB and file successfully"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @staticmethod
    async def update_knowledge_logic(knowledge_text: str):
        try:
            supabase.update_config("knowledge_base", knowledge_text)
            KNOWLEDGE_FILE = os.path.join(os.path.dirname(__file__), "../agent/knowledge.txt")
            with open(KNOWLEDGE_FILE, "w", encoding="utf-8") as f:
                f.write(knowledge_text)
            return {"message": "Knowledge Base updated in DB and file successfully"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
