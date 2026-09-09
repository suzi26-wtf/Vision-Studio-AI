import uuid
from datetime import UTC, datetime

from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, String

from backend.app.database import Base


class PipelineExecutionTrace(Base):
    __tablename__ = "pipeline_execution_traces"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    media_id = Column(String(36), ForeignKey("media_assets.id"), nullable=True, index=True)
    task_name = Column(String(100), nullable=False)
    status = Column(String(30), nullable=False, default="completed")  # completed, failed, running
    total_latency_ms = Column(Float, nullable=False, default=0.0)
    device = Column(String(50), nullable=False, default="cpu")
    stages = Column(
        JSON, nullable=False
    )  # List of stage metrics: name, duration_ms, memory_mb, details
    logs = Column(JSON, nullable=True)  # Timestamped log lines
    created_at = Column(DateTime, default=lambda: datetime.now(UTC))
