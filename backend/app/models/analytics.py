import uuid
from datetime import UTC, datetime

from sqlalchemy import JSON, Column, DateTime, Float, Integer, String

from backend.app.database import Base


class AnalyticsMetric(Base):
    __tablename__ = "analytics_metrics"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    metric_type = Column(
        String(50), nullable=False
    )  # 'daily_summary', 'model_benchmark', 'class_frequency'
    metric_name = Column(String(100), nullable=False)
    count_value = Column(Integer, default=0)
    float_value = Column(Float, default=0.0)
    metadata_json = Column(JSON, nullable=True)
    recorded_at = Column(DateTime, default=lambda: datetime.now(UTC))
