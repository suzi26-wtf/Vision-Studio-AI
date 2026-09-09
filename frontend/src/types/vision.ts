export interface MediaAsset {
  id: string;
  filename: string;
  original_name: string;
  mime_type: string;
  file_size_bytes: number;
  width: number;
  height: number;
  aspect_ratio: string;
  is_sample: number;
  sample_category?: string;
  description?: string;
  url: string;
  created_at: string;
}

export interface BoundingBox {
  id: string;
  label: string;
  confidence: number;
  class_id: number;
  x: number; // normalized 0 to 1
  y: number; // normalized 0 to 1
  width: number; // normalized 0 to 1
  height: number; // normalized 0 to 1
  pixel_box: number[]; // [x1, y1, x2, y2]
  color: string;
  reasoning?: string;
}

export interface DetectionResponse {
  media_id: string;
  model: string;
  total_objects: number;
  detections: BoundingBox[];
  class_counts: Record<string, number>;
  execution_time_ms: number;
  explainability: {
    nms_iou_threshold: number;
    confidence_threshold: number;
    raw_proposals_evaluated: number;
    suppressed_overlapping: number;
    dominant_classes: string[];
  };
  confidence_heatmap_url?: string;
}

export interface SegmentationMask {
  id: string;
  label: string;
  confidence: number;
  color: string;
  polygon: [number, number][]; // normalized [x, y]
  bbox: number[];
  area_ratio: number;
}

export interface SegmentationResponse {
  media_id: string;
  model: string;
  total_segments: number;
  masks: SegmentationMask[];
  execution_time_ms: number;
  overlay_image_url?: string;
}

export interface OCRLine {
  id: string;
  text: string;
  confidence: number;
  bbox: number[]; // [x1, y1, x2, y2]
  words: {
    text: string;
    confidence: number;
    bbox: number[];
  }[];
}

export interface ExtractedTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface OCRResponse {
  media_id: string;
  model: string;
  raw_text: string;
  structured_text: string;
  lines: OCRLine[];
  tables: ExtractedTable[];
  total_words: number;
  average_confidence: number;
  execution_time_ms: number;
}

export interface CaptionResponse {
  media_id: string;
  model: string;
  detailed_caption: string;
  concise_caption: string;
  tags: string[];
  detected_mood_or_scene: string;
  execution_time_ms: number;
}

export interface VQAResponse {
  media_id: string;
  question: string;
  answer: string;
  confidence: number;
  reasoning: string;
  highlighted_region?: BoundingBox;
  execution_time_ms: number;
}

export interface PromptedDetectionResponse {
  media_id: string;
  prompt: string;
  matches: BoundingBox[];
  total_matches: number;
  execution_time_ms: number;
}

export interface ProcessedImageResponse {
  media_id: string;
  operation: 'background_removal' | 'face_blur' | 'document_scan';
  original_url: string;
  processed_url: string;
  details: Record<string, any>;
  execution_time_ms: number;
}

export interface ColorPaletteItem {
  hex: string;
  rgb: number[];
  percentage: number;
  name: string;
}

export interface ColorPaletteResponse {
  media_id: string;
  colors: ColorPaletteItem[];
  dominant_color: string;
  execution_time_ms: number;
}

export interface EXIFResponse {
  media_id: string;
  dimensions: { width: number; height: number; aspect_ratio: string };
  camera_make?: string;
  camera_model?: string;
  lens_model?: string;
  exposure_time?: string;
  f_number?: string;
  iso_speed?: number;
  focal_length?: string;
  capture_date?: string;
  gps_coordinates?: { latitude: number; longitude: number };
  color_space?: string;
  file_size_formatted: string;
  execution_time_ms: number;
}

export interface QRCodeItem {
  id: string;
  content: string;
  type: string;
  bbox: number[];
  normalized_bbox: number[];
}

export interface QRCodeResponse {
  media_id: string;
  codes: QRCodeItem[];
  total_detected: number;
  execution_time_ms: number;
}

export interface PipelineStage {
  stage_name: string;
  stage_index: number;
  duration_ms: number;
  status: string;
  details: string;
  memory_mb: number;
}

export interface PipelineTraceResponse {
  trace_id: string;
  media_id: string;
  task_name: string;
  total_latency_ms: number;
  device: string;
  stages: PipelineStage[];
  logs: string[];
  created_at: string;
}

export interface ModelBenchmarkItem {
  model_name: string;
  architecture: string;
  avg_latency_ms: number;
  mAP_50_95: number;
  fps: number;
  parameters_million: number;
  recommended_use_case: string;
}

export interface AnalyticsDashboardResponse {
  total_images_processed: number;
  total_objects_detected: number;
  total_ocr_words_read: number;
  avg_pipeline_latency_ms: number;
  ocr_accuracy_percentage: number;
  gpu_utilization_simulated: number;
  class_distribution: { label: string; count: number; color: string }[];
  model_benchmarks: ModelBenchmarkItem[];
  task_latency_breakdown: { task: string; avg_ms: number; p95_ms: number }[];
  daily_trend: { day: string; inferences: number; avg_latency: number }[];
}

export interface LayerVisibility {
  boundingBoxes: boolean;
  segmentationMasks: boolean;
  ocrSpans: boolean;
  confidenceHeatmap: boolean;
  vqaRegion: boolean;
  splitComparison: boolean;
}
