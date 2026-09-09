# API Documentation - Vision Studio AI

The Vision Studio AI REST API is built with FastAPI and follows the OpenAPI 3.1 specification.

Base URL: `http://localhost:8000/api/v1`

---

## 1. Health Endpoints

### `GET /health`
Returns system status, active environment, and inference device.

**Response**:
```json
{
  "status": "online",
  "app": "Vision Studio AI",
  "version": "1.0.0",
  "environment": "development",
  "device": "cpu"
}
```

---

## 2. Media Asset Endpoints

### `GET /api/v1/media`
Lists all media assets (user uploads + curated presets).

### `POST /api/v1/media/upload`
Uploads an image via `multipart/form-data`.

**Form Parameter**:
- `file`: Image binary (JPEG, PNG, WebP)

**Response**:
```json
{
  "id": "e26350ca-4a08-4475-83d8-c62eab426934",
  "filename": "e26350ca.jpg",
  "original_name": "sample.jpg",
  "mime_type": "image/jpeg",
  "file_size_bytes": 142850,
  "width": 800,
  "height": 600,
  "url": "/api/v1/media/e26350ca/file",
  "created_at": "2026-09-09T14:30:00Z"
}
```

### `GET /api/v1/media/{media_id}/file`
Streams the raw image binary.

---

## 3. Vision Inference Endpoints

### `POST /api/v1/vision/detect/{media_id}`
Executes YOLOv12 object detection with Non-Maximum Suppression.

**Query Parameters**:
- `confidence_threshold` (float, default: `0.45`)
- `iou_threshold` (float, default: `0.50`)
- `max_detections` (int, default: `50`)

**Response**:
```json
{
  "media_id": "e26350ca",
  "model": "YOLOv12-VisionX (COCO-Engine)",
  "total_objects": 4,
  "detections": [
    {
      "id": "det-1",
      "label": "Car / Vehicle",
      "confidence": 0.94,
      "class_id": 2,
      "x": 0.15,
      "y": 0.35,
      "width": 0.25,
      "height": 0.22,
      "pixel_box": [120, 210, 320, 342],
      "color": "#06b6d4",
      "reasoning": "Horizontal aspect ratio situated on road plane."
    }
  ],
  "class_counts": { "Car / Vehicle": 3, "Pedestrian": 1 },
  "execution_time_ms": 38.6,
  "confidence_heatmap_url": "data:image/jpeg;base64,..."
}
```

### `POST /api/v1/vision/segment/{media_id}`
Executes SAM 2 polygon mask generation.

### `POST /api/v1/vision/ocr/{media_id}`
Extracts structured text lines and invoice tables with column headers.

### `POST /api/v1/vision/caption/{media_id}`
Generates detailed and concise descriptions using Gemini Vision.

### `POST /api/v1/vision/vqa/{media_id}`
Answers visual questions and grounds target regions.

**Request Body**:
```json
{
  "question": "What is the pressure reading on the gauge?"
}
```

### `POST /api/v1/vision/prompted-detect/{media_id}`
Zero-shot open-vocabulary detection.

**Request Body**:
```json
{
  "prompt": "Find all laptops",
  "confidence_threshold": 0.40
}
```

### `POST /api/v1/vision/remove-bg/{media_id}`
Generates transparent PNG cutout.

### `POST /api/v1/vision/face-blur/{media_id}`
Applies privacy Gaussian blur to detected faces.

### `POST /api/v1/vision/scan-doc/{media_id}`
Performs 4-point homography perspective warp.

### `GET /api/v1/vision/palette/{media_id}`
Extracts K-Means dominant color palette.

### `GET /api/v1/vision/exif/{media_id}`
Returns EXIF camera, lens, and exposure tags.

### `GET /api/v1/vision/qr-decode/{media_id}`
Decodes QR and barcode content.

### `GET /api/v1/vision/pipeline-trace/{media_id}`
Returns stage-by-stage execution metrics and latency.

---

## 4. Playground & Analytics Endpoints

### `POST /api/v1/playground/tune`
Dynamically tunes confidence and IoU thresholds.

### `GET /api/v1/analytics/dashboard`
Returns throughput KPIs, class distributions, and latency trends.
