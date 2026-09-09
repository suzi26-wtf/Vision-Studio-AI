from fastapi import APIRouter

from backend.app.api.v1.analytics import router as analytics_router
from backend.app.api.v1.media import router as media_router
from backend.app.api.v1.playground import router as playground_router
from backend.app.api.v1.vision import router as vision_router

api_router = APIRouter()
api_router.include_router(media_router)
api_router.include_router(vision_router)
api_router.include_router(playground_router)
api_router.include_router(analytics_router)
