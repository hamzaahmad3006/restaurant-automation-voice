import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import chat_router, data_router, voice_router, livekit_router, config_router, settings_router

app = FastAPI(title="AI Order & Complaint System")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(chat_router.router, prefix="/api/chat", tags=["Chat"])
app.include_router(data_router.router, prefix="/api", tags=["Data"])
app.include_router(voice_router.router, tags=["Voice"])
app.include_router(livekit_router.router, prefix="/api/livekit", tags=["LiveKit"])
app.include_router(config_router.router, prefix="/api/config", tags=["Config"])
app.include_router(settings_router.router, prefix="/api/settings", tags=["Settings"])

@app.get("/")
async def root():
    return {"message": "AI Assistant API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
