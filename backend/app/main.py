from __future__ import annotations

import logging
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import parse, pathway

logger = logging.getLogger(__name__)

app = FastAPI(title="SkillGrid API", version="1.0.0")

frontend_url = os.getenv("FRONTEND_URL", "").strip()
allowed_origins = ["http://localhost:3000"]
if frontend_url and frontend_url not in allowed_origins:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(parse.router)
app.include_router(pathway.router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "SkillGrid API"}


# Add this route to prevent cold start issues on Render free tier
@app.get("/ping")
async def ping():
    return {"status": "alive", "service": "SkillGrid API"}


@app.get("/")
def root() -> dict[str, str]:
    return {
        "service": "SkillGrid API",
        "status": "ok",
        "docs": "/docs",
        "health": "/health",
    }


@app.on_event("startup")
async def validate_config() -> None:
    from app.core.config import settings

    if not settings.GROQ_API_KEY or settings.GROQ_API_KEY == "your_groq_api_key_here":
        print("❌ ERROR: GROQ_API_KEY is not set! LLM calls will fail.")
        print("Get your free key at: https://console.groq.com")
    else:
        print(f"✅ GROQ_API_KEY loaded: {settings.GROQ_API_KEY[:8]}...")
    print(f"✅ Frontend URL: {settings.FRONTEND_URL}")


@app.on_event("startup")
def on_startup() -> None:
    logger.info("SkillGrid API started")
