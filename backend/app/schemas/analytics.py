from typing import Any

from pydantic import BaseModel


class ClassCountItem(BaseModel):
    label: str
    count: int
    color: str


class ModelBenchmarkItem(BaseModel):
    model_name: str
    architecture: str
    avg_latency_ms: float
    mAP_50_95: float
    fps: float
    parameters_million: float
    recommended_use_case: str


class LatencyTrendItem(BaseModel):
    task: str
    avg_ms: float
    p95_ms: float


class AnalyticsDashboardResponse(BaseModel):
    total_images_processed: int
    total_objects_detected: int
    total_ocr_words_read: int
    avg_pipeline_latency_ms: float
    ocr_accuracy_percentage: float
    gpu_utilization_simulated: float
    class_distribution: list[ClassCountItem]
    model_benchmarks: list[ModelBenchmarkItem]
    task_latency_breakdown: list[LatencyTrendItem]
    daily_trend: list[dict[str, Any]]
