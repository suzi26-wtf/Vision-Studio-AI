# Changelog - Vision Studio AI

All notable changes to **Vision Studio AI** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-09-09

### Added
- **Core Architecture**:
  - FastAPI asynchronous backend with SQLAlchemy 2.0 and Alembic database migrations.
  - React 19 + TypeScript + Vite + Tailwind CSS frontend with a Figma-style canvas layout.
- **Interactive Vision Canvas**:
  - Hardware-accelerated pan and zoom engine (10% to 500%) with spacebar dragging and fit-to-screen controls.
  - Multi-layer overlay support: Bounding Boxes, SAM 2 Masks, OCR Spans, Heatmap, and VQA spotlight.
  - Interactive Before/After split slider for background removal, face blur, and document scanning.
  - Click-to-crop tool extracting detection cutouts directly from canvas.
- **15 Vision Capabilities**:
  - Gemini Vision multimodal captioning and visual question answering with spatial region grounding.
  - YOLOv12-COCO object detection with Non-Maximum Suppression.
  - SAM 2 (Segment Anything) polygon mask extraction and area calculations.
  - PaddleOCR invoice transcription with itemized table extraction and CSV export.
  - Saliency background removal yielding 8-bit feathered transparent PNGs.
  - Privacy face blur anonymization with Gaussian filtering.
  - Document perspective scanning with 4-point homography binarization.
  - K-Means dominant color palette clustering.
  - EXIF camera, lens, and exposure inspector.
  - QR Code and EAN-13 barcode decoding.
  - Structural diffing and pixel comparison heatmap.
  - Live AI Playground with dynamic confidence and IoU threshold sliders.
- **Telemetry & Explainability**:
  - Stage-by-stage pipeline tracking (Ingestion ➔ Normalization ➔ Inference ➔ NMS ➔ Render) with millisecond metrics.
  - Model Decision and Feature Attribution panel.
  - Operational analytics dashboard and comparative model benchmark matrix.
- **Showcase Datasets**:
  - 6 pre-seeded assets: Autonomous Driving, Tech Workspace, Retail Invoice, Executive Portrait, Industrial Machinery, Product Packaging.
- **DevOps & QA**:
  - Pytest automated test suite (10/10 tests passing).
  - Ruff linter configuration and MyPy static typing.
  - Multi-stage Dockerfile and docker-compose deployment configuration.
  - GitHub Actions continuous integration workflow (`.github/workflows/ci.yml`).
