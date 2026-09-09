from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.v1.api import api_router
from backend.app.api.v1.media import ensure_sample_assets
from backend.app.core.config import settings
from backend.app.database import AsyncSessionLocal, init_db
from backend.app.services.sample_data import create_sample_images


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    samples_dir = Path(settings.SAMPLES_DIR)
    create_sample_images(samples_dir)
    async with AsyncSessionLocal() as session:
        await ensure_sample_assets(session)
    yield
    # Shutdown


app = FastAPI(
    title="Vision Studio AI API",
    description="Enterprise AI Vision Workspace for Detection, OCR, Captioning & Visual Understanding",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS if isinstance(settings.CORS_ORIGINS, list) else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routes
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "online",
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
        "device": settings.DEVICE,
    }


@app.get("/", tags=["Health"])
async def root():
    return {
        "message": "Welcome to Vision Studio AI - Enterprise Computer Vision & Multimodal Platform",
        "docs": "/docs",
        "health": "/health",
    }
