import uuid
from datetime import UTC, datetime

from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, String, Text

from backend.app.database import Base


class VisionRecord(Base):
    __tablename__ = "vision_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    media_id = Column(String(36), ForeignKey("media_assets.id"), nullable=False, index=True)
    task_type = Column(
        String(50), nullable=False
    )  # 'detection', 'segmentation', 'ocr', 'caption', 'vqa', etc.
    model_name = Column(String(100), nullable=False)
    execution_time_ms = Column(Float, nullable=False, default=0.0)
    confidence_threshold = Column(Float, nullable=True)
    iou_threshold = Column(Float, nullable=True)
    results_json = Column(JSON, nullable=False)
    summary_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(UTC))
