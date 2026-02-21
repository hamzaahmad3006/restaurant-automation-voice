from fastapi import APIRouter
from pydantic import BaseModel
from controllers.config_controller import ConfigController

router = APIRouter()

class PromptUpdate(BaseModel):
    prompt: str

class KnowledgeUpdate(BaseModel):
    knowledge: str

@router.get("/prompt")
async def get_prompt():
    return await ConfigController.get_prompt_logic()

@router.get("/knowledge")
async def get_knowledge():
    return await ConfigController.get_knowledge_logic()

@router.post("/prompt")
async def update_prompt(data: PromptUpdate):
    return await ConfigController.update_prompt_logic(data.prompt)

@router.post("/knowledge")
async def update_knowledge(data: KnowledgeUpdate):
    return await ConfigController.update_knowledge_logic(data.knowledge)
