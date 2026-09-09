from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.api.v1.vision import _get_asset_bytes
from backend.app.database import get_db
from backend.app.schemas.analytics import ModelBenchmarkItem
from backend.app.schemas.vision import (
    PlaygroundTuneRequest,
    PlaygroundTuneResponse,
)
from backend.app.services.analytics_service import analytics_service
from backend.app.services.cv_engine import cv_engine

router = APIRouter(prefix="/playground", tags=["AI Playground"])


@router.post("/tune", response_model=PlaygroundTuneResponse)
async def tune_hyperparameters(
    payload: PlaygroundTuneRequest,
    db: AsyncSession = Depends(get_db),
):
    asset, image_bytes = await _get_asset_bytes(payload.media_id, db)
    det_resp = cv_engine.detect_objects(
        media_id=payload.media_id,
        image_bytes=image_bytes,
        confidence_threshold=payload.confidence_threshold,
        iou_threshold=payload.iou_threshold,
        max_detections=payload.max_detections,
    )

    suppressed = det_resp.explainability.get("suppressed_overlapping", 0)

    return PlaygroundTuneResponse(
        media_id=payload.media_id,
        model_name=payload.model_name,
        confidence_threshold=payload.confidence_threshold,
        iou_threshold=payload.iou_threshold,
        max_detections=payload.max_detections,
        filtered_detections=det_resp.detections,
        suppressed_count=suppressed,
        total_detected=len(det_resp.detections),
        execution_time_ms=det_resp.execution_time_ms,
    )


@router.get("/benchmarks", response_model=list[ModelBenchmarkItem])
async def get_model_benchmarks():
    return analytics_service.get_dashboard_metrics().model_benchmarks
