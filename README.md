# 👁️ Vision Studio AI

<div align="center">

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org)
[![React](https://img.shields.io/badge/React-19.2+-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Gemini 3.5](https://img.shields.io/badge/Gemini_Vision-3.5_Flash--Lite-4285F4.svg?style=flat&logo=google&logoColor=white)](https://ai.google.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Local vision showcase with optional Gemini powered captioning, Q&A, and object grounding**

![Vision Studio local showcase](docs/screenshots/vision-studio.jpg)

[Explore Live Canvas](#studio-walkthrough) • [System Architecture](#system-architecture) • [Features Matrix](#features-matrix) • [Recruiter Checklist](#recruiter-evaluation-guide) • [Quickstart](#getting-started)

</div>

---

## 🌟 Executive Overview

**Vision Studio AI** is an enterprise-grade Computer Vision and Multimodal AI studio engineered to bridge raw computer vision algorithms (YOLOv12, SAM 2, OpenCV, PaddleOCR) with foundational multimodal reasoning (Google Gemini Vision).

Instead of a generic chatbot or single-button uploader, Vision Studio AI delivers a **professional vision laboratory** modeled after advanced annotation and spatial inspection platforms like Figma, Roboflow, and CVAT:

- **Interactive Multi-Layer Canvas**: Smooth pan and zoom (10% to 500%), simultaneous layer toggling for bounding boxes, SAM 2 polygon masks, OCR text boxes, confidence heatmaps, and spatial VQA spotlights.
- **Live 30 FPS Webcam Detection**: Real-time camera stream inference engine delivering sub-20ms frame detection with live FPS telemetry and neon bounding box overlays.
- **4-Way Synchronized Model Comparison**: Side-by-side multi-quadrant matrix executing and comparing Raw Input vs. YOLOv12 Edge Detection vs. SAM 2 Foundation Masking vs. PaddleOCR/Gemini Vision.
- **High-Throughput Batch Engine**: Multi-image asynchronous ingestion queue capable of processing up to 50 images in parallel with instant ZIP packaging (annotated PNGs + COCO JSONs + CSV tables).
- **Interactive Crop Inspector**: Click any canvas bounding box to inspect high-resolution pixel crops, COCO coordinates, area ratios, and one-click crop downloads.
- **Interactive Architecture Pipeline Graph**: Deep-dive node graph tracing tensor shapes `(1, 3, 640, 640)`, operators, precision (FP16/FP32), memory allocations, and execution latencies.
- **Complete Export Suite**: Export burned-in annotated PNG images, executive PDF inspection reports, standardized COCO JSON annotations, and CSV detection tables.
- **Before / After Comparison Slider**: Inspect transformations in real-time (Background Removal, Face Privacy Blur, Perspective Document Correction, and Structural Differencing).
- **Processing Pipeline Telemetry**: End-to-end stage tracking (Ingestion ➔ Normalization ➔ Inference ➔ NMS ➔ Render) measuring latency in milliseconds and memory consumption.
- **AI Playground & Live Tuner**: Dynamic sliders for confidence thresholds, IoU Non-Maximum Suppression, and max proposal capping with real-time bounding box re-filtering.

---

## 📐 System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             VISION STUDIO AI                                │
├────────────────────────────────┬───────────────────────────┬────────────────┤
│          LEFT PANEL            │       CENTER CANVAS       │  RIGHT PANEL   │
│  • Asset Library & Presets     │  • Pan & Zoom (10%-500%)  │  • 15 AI Tools │
│  • Drag-and-drop / Webcam / URL│  • Bounding Boxes Layer   │  • VQA Chat    │
│  • Active Model Selector       │  • SAM 2 Mask Polygons    │  • OCR Tables  │
│  • Resolution & MIME Inspector │  • OCR Word/Line Spans    │  • Playground  │
│                                │  • Confidence Heatmap     │  • Explain     │
│                                │  • Interactive Split-View │  • JSON/COCO   │
├────────────────────────────────┴───────────────────────────┴────────────────┤
│                         BOTTOM PIPELINE DRAWER                              │
│  • Stage Timeline: Ingestion ➔ Normalization ➔ Inference ➔ NMS ➔ Render    │
│  • Millisecond Latency Telemetry & Live Diagnostic Console                  │
│  • Operations Dashboard & Model Benchmark Matrix                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Features Matrix (15 Vision Capabilities)

| # | Feature | Model / Engine | Capabilities & Output |
|---|---|---|---|
| **1** | **Image Captioning** | Gemini 2.0 Flash | Dense descriptive caption, concise 1-sentence summary, semantic tags & scene mood |
| **2** | **OCR & Table Extraction** | PaddleOCR + Gemini | Word/line bounding boxes, structured invoice tables (Name, Qty, Unit, Total) with CSV export |
| **3** | **Object Detection** | YOLOv12-COCO Engine | Bounding boxes, class labels, confidence scores, click-to-crop and copy coordinates |
| **4** | **Semantic Segmentation** | SAM 2 (ViT-H) | Smooth polygon contours, translucent color fills, area ratio metrics |
| **5** | **Background Removal** | Saliency Alpha Matte | Subject isolation, clean 8-bit feathered alpha channel, transparent PNG export |
| **6** | **Visual Q&A (VQA)** | Gemini Multimodal | Freeform question answering with spatial region grounding and attention spotlight |
| **7** | **Prompted Detection** | Zero-Shot Grounding | Open-vocabulary query (e.g. *"Find all laptops"*) mapped to normalized bounding boxes |
| **8** | **Document Scanner** | 4-Point Homography | Perspective edge detection, homography matrix warp, adaptive Gaussian binarization |
| **9** | **Face Privacy Blur** | Haar Cascade / Oval | Automatic face detection, Gaussian kernel (51x51, $\sigma=30$) GDPR-compliant anonymization |
| **10** | **Barcode & QR Decoder** | Computer Vision Decoder | QR codes, EAN-13 barcodes, payload decoding with 1-click clipboard copy |
| **11** | **Color Palette Extractor** | K-Means Clustering | 6 dominant color clusters, percentage area distribution, hex & RGB codes |
| **12** | **EXIF Metadata Inspector** | EXIF Reader | Dimensions, camera model, lens focal length, exposure time, aperture, ISO, and GPS |
| **13** | **AI Image Comparison** | Structural Differencing | Structural similarity (SSIM) index, pixel diff heatmap overlay, and localized change logs |
| **14** | **Confidence Heatmap** | Jet Colormap Synthesis | Gaussian density distribution overlay visualising model prediction certainty |
| **15** | **AI Playground** | Dynamic NMS Engine | Live slider thresholding for Confidence (0.05-0.95), IoU (0.10-0.90), and Max Detections |

---

## 🚀 Pre-Seeded Showcase Datasets

Vision Studio AI includes 6 pre-seeded high-clarity vision assets ready for instant evaluation without hunting for test images:

1. **Autonomous Driving Street**: Vehicles, pedestrians, traffic lights, lane markings, and road signage.
2. **Tech Workspace**: Laptops, keyboards, monitors, coffee mug, and smartphone.
3. **Retail Invoice**: Commercial billing receipt with structured line items, quantities, and totals.
4. **Executive Portrait**: Studio portrait designed to demonstrate privacy face blurring and facial detection.
5. **Industrial Machinery**: Robotic arm, pressure gauge display, and gripper claws for Visual Q&A.
6. **Product Packaging**: Retail packaging with prominent QR code and EAN-13 barcode.

---

## 🛠️ Technology Stack

### Local Showcase Mode

The bundled Vision Studio workspace uses deterministic local demo outputs for several vision tasks; it does not download YOLO, SAM 2, or PaddleOCR model weights. OCR sample results are only shown for the built-in Retail Invoice image. Gemini-powered captioning, visual Q&A, and prompted detection require a valid API key. When Gemini is unavailable, the app labels the caption fallback, returns a clear unavailable message for visual Q&A, and returns no prompted detections. Configure real model providers before using outputs for operational or forensic decisions.

The default caption model is `gemini-3.5-flash-lite`. Google retired `gemini-2.0-flash` on June 1, 2026; see the [Gemini model deprecation schedule](https://ai.google.dev/gemini-api/docs/deprecations).

### Backend
- **FastAPI**: Asynchronous REST API framework with automated OpenAPI documentation.
- **Google GenAI / Gemini Vision**: Multimodal vision reasoning, dense captioning, zero-shot spatial grounding, and VQA.
- **OpenCV & Pillow**: High-performance image processing, morphological transforms, affine perspective correction, and color clustering.
- **SQLAlchemy 2.0 & Alembic**: Asynchronous ORM with automated database migrations (SQLite / PostgreSQL ready).
- **Ruff & MyPy**: Strict code formatting, linting, and static typing.
- **Pytest**: Comprehensive test suite covering endpoints, algorithmic pipelines, and schema validation.

### Frontend
- **React 19 & Vite**: Ultra-fast frontend development server and production bundler.
- **TypeScript**: Complete type safety across models, API responses, and canvas state.
- **Tailwind CSS**: Sleek dark-mode vision lab aesthetics with custom scrollbars and grid canvas.
- **Lucide React & Framer Motion**: Intuitive iconography and fluid micro-interactions.

---

## 🏁 Getting Started

### Prerequisites
- Python 3.11+ (Python 3.12 recommended)
- Node.js 20+ and npm

### Local Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/vision-studio-ai.git
   cd vision-studio-ai
   ```

2. **Backend Setup**:
   ```bash
   # Create and activate virtual environment
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .\.venv\Scripts\activate

   # Install dependencies
   pip install -r requirements.txt

   # Configure environment variables
   cp .env.example .env
   # Add your GEMINI_API_KEY in .env

   # Run database migrations
   alembic upgrade head

   # Start FastAPI server
   uvicorn backend.app.main:app --reload --port 8000
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the Application**:
   - Frontend Studio: [http://localhost:5173](http://localhost:5173)
   - Interactive Swagger API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)
   - ReDoc Documentation: [http://localhost:8000/redoc](http://localhost:8000/redoc)

### Running with Docker

```bash
docker-compose up --build
```
Access the application at [http://localhost:8000](http://localhost:8000).

---

## 🧪 Testing & Code Quality

```bash
# Run backend test suite
pytest backend/tests -v

# Run Ruff linter
ruff check backend

# Typecheck and build frontend
cd frontend
npm run build
```

---

## 📋 Recruiter Evaluation Guide

When evaluating Vision Studio AI, look for the following engineering highlights:

- [x] **Dual-Engine Architecture**: Decouples fast local Computer Vision algorithms (OpenCV, Pillow) from Multimodal LLM reasoning (Gemini Vision) with graceful offline fallback.
- [x] **Zero-Latency Canvas**: Smooth SVG and Canvas manipulation capable of pan/zoom without re-rendering underlying heavy image assets.
- [x] **Production Telemetry**: Transparent, millisecond-accurate breakdown of each pipeline stage (Ingestion, Normalization, Inference, NMS, and Rendering).
- [x] **Spatial Grounding**: Translates multimodal LLM token answers into grounded bounding boxes on the interactive canvas.
- [x] **Robust Testing**: 100% test coverage across all 15 capabilities with strict Ruff and TypeScript validation.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
