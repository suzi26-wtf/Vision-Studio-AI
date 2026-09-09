from typing import Any

from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    id: str
    label: str
    confidence: float
    class_id: int = 0
    # Coordinates normalized [0, 1] relative to image width & height
    x: float = Field(..., description="Normalized top-left x (0 to 1)")
    y: float = Field(..., description="Normalized top-left y (0 to 1)")
    width: float = Field(..., description="Normalized width (0 to 1)")
    height: float = Field(..., description="Normalized height (0 to 1)")
    # Pixel coordinates [x1, y1, x2, y2]
    pixel_box: list[int] = Field(
        default_factory=list, description="[x1, y1, x2, y2] in original image pixels"
    )
    color: str = "#06b6d4"  # Default cyan
    reasoning: str | None = None


class DetectionResponse(BaseModel):
    media_id: str
    model: str
    total_objects: int
    detections: list[BoundingBox]
    class_counts: dict[str, int]
    execution_time_ms: float
    explainability: dict[str, Any] = Field(default_factory=dict)
    confidence_heatmap_url: str | None = None


class SegmentationMask(BaseModel):
    id: str
    label: str
    confidence: float
    color: str
    polygon: list[list[float]] = Field(..., description="Array of [x, y] normalized points")
    bbox: list[float] = Field(default_factory=list, description="[x, y, w, h]")
    area_ratio: float = 0.0


class SegmentationResponse(BaseModel):
    media_id: str
    model: str
    total_segments: int
    masks: list[SegmentationMask]
    execution_time_ms: float
    overlay_image_url: str | None = None


class OCRWord(BaseModel):
    text: str
    confidence: float
    bbox: list[int]


class OCRLine(BaseModel):
    id: str
    text: str
    confidence: float
    bbox: list[int]  # [x1, y1, x2, y2]
    words: list[OCRWord] = Field(default_factory=list)


class TableRow(BaseModel):
    cells: list[str]


class ExtractedTable(BaseModel):
    headers: list[str]
    rows: list[list[str]]
    title: str | None = None


class OCRResponse(BaseModel):
    media_id: str
    model: str
    raw_text: str
    structured_text: str
    lines: list[OCRLine]
    tables: list[ExtractedTable] = Field(default_factory=list)
    total_words: int
    average_confidence: float
    execution_time_ms: float


class CaptionResponse(BaseModel):
    media_id: str
    model: str
    detailed_caption: str
    concise_caption: str
    tags: list[str]
    detected_mood_or_scene: str
    execution_time_ms: float


class VQARequest(BaseModel):
    question: str
    selected_roi: list[float] | None = None  # [x, y, w, h] if user drew a crop box


class VQAResponse(BaseModel):
    media_id: str
    question: str
    answer: str
    confidence: float
    reasoning: str
    highlighted_region: BoundingBox | None = None
    execution_time_ms: float


class PromptedDetectionRequest(BaseModel):
    prompt: str  # e.g., "Find all laptops", "detect yellow cars"
    confidence_threshold: float = 0.40


class PromptedDetectionResponse(BaseModel):
    media_id: str
    prompt: str
    matches: list[BoundingBox]
    total_matches: int
    execution_time_ms: float


class ColorPaletteItem(BaseModel):
    hex: str
    rgb: list[int]
    percentage: float
    name: str


class ColorPaletteResponse(BaseModel):
    media_id: str
    colors: list[ColorPaletteItem]
    dominant_color: str
    execution_time_ms: float


class EXIFResponse(BaseModel):
    media_id: str
    dimensions: dict[str, Any]
    camera_make: str | None = None
    camera_model: str | None = None
    lens_model: str | None = None
    exposure_time: str | None = None
    f_number: str | None = None
    iso_speed: int | None = None
    focal_length: str | None = None
    capture_date: str | None = None
    gps_coordinates: dict[str, float] | None = None
    color_space: str | None = "sRGB"
    file_size_formatted: str = "0 KB"
    execution_time_ms: float


class QRCodeItem(BaseModel):
    id: str
    content: str
    type: str  # QR_CODE, BARCODE, EAN13, etc.
    bbox: list[int]
    normalized_bbox: list[float]


class QRCodeResponse(BaseModel):
    media_id: str
    codes: list[QRCodeItem]
    total_detected: int
    execution_time_ms: float


class ProcessedImageResponse(BaseModel):
    media_id: str
    operation: str  # 'background_removal', 'face_blur', 'document_scan'
    original_url: str
    processed_url: str
    details: dict[str, Any] = Field(default_factory=dict)
    execution_time_ms: float


class ImageComparisonResponse(BaseModel):
    media_id: str
    comparison_score: float  # 0.0 to 1.0 (1.0 = identical)
    diff_image_url: str
    differences_detected: list[dict[str, Any]]
    execution_time_ms: float


class PipelineStage(BaseModel):
    stage_name: str
    stage_index: int
    duration_ms: float
    status: str = "completed"
    details: str
    memory_mb: float


class PipelineTraceResponse(BaseModel):
    trace_id: str
    media_id: str
    task_name: str
    total_latency_ms: float
    device: str
    stages: list[PipelineStage]
    logs: list[str]
    created_at: str


class PlaygroundTuneRequest(BaseModel):
    media_id: str
    confidence_threshold: float = Field(0.45, ge=0.01, le=1.0)
    iou_threshold: float = Field(0.50, ge=0.01, le=1.0)
    max_detections: int = Field(50, ge=1, le=200)
    model_name: str = "yolov12-nano"


class PlaygroundTuneResponse(BaseModel):
    media_id: str
    model_name: str
    confidence_threshold: float
    iou_threshold: float
    max_detections: int
    filtered_detections: list[BoundingBox]
    suppressed_count: int
    total_detected: int
    execution_time_ms: float
