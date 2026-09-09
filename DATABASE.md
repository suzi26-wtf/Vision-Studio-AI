# Database Schema Documentation - Vision Studio AI

Vision Studio AI uses an asynchronous **SQLAlchemy 2.0** ORM configured for SQLite (default) and PostgreSQL production readiness.

---

## 1. Entity-Relationship Diagram (ERD)

```
┌─────────────────────────┐         1:N         ┌─────────────────────────┐
│       media_assets      │ ─────────────────── │      vision_records     │
├─────────────────────────┤                     ├─────────────────────────┤
│ id (PK)                 │                     │ id (PK)                 │
│ filename                │                     │ media_id (FK)           │
│ original_name           │                     │ task_type               │
│ file_path               │                     │ model_name              │
│ mime_type               │                     │ execution_time_ms       │
│ width                   │                     │ confidence_threshold    │
│ height                  │                     │ results_json            │
│ aspect_ratio            │                     │ summary_text            │
│ is_sample               │                     │ created_at              │
│ created_at              │                     └─────────────────────────┘
└───────────┬─────────────┘
            │
            │ 1:N
            ▼
┌─────────────────────────┐                     ┌─────────────────────────┐
│ pipeline_execution_     │                     │    analytics_metrics    │
│ traces                  │                     ├─────────────────────────┤
├─────────────────────────┤                     │ id (PK)                 │
│ id (PK)                 │                     │ metric_type             │
│ media_id (FK)           │                     │ metric_name             │
│ task_name               │                     │ count_value             │
│ total_latency_ms        │                     │ float_value             │
│ device                  │                     │ metadata_json           │
│ stages (JSON)           │                     │ recorded_at             │
│ logs (JSON)             │                     └─────────────────────────┘
│ created_at              │
└─────────────────────────┘
```

---

## 2. Table Schemas

### `media_assets`
Stores metadata for user-uploaded images and pre-seeded showcase assets.

| Column | Type | Nullable | Description |
|---|---|---|---|
| `id` | `VARCHAR(36)` | No (PK) | UUID Primary Key |
| `filename` | `VARCHAR(255)` | No | Local filesystem filename |
| `original_name` | `VARCHAR(255)` | No | User-provided upload name |
| `file_path` | `VARCHAR(512)` | No | Absolute/relative file storage path |
| `mime_type` | `VARCHAR(100)` | No | Media MIME type (e.g., `image/jpeg`) |
| `file_size_bytes`| `INTEGER` | No | File size in bytes |
| `width` | `INTEGER` | No | Width in pixels |
| `height` | `INTEGER` | No | Height in pixels |
| `aspect_ratio` | `VARCHAR(20)` | Yes | Normalized aspect ratio (e.g. `800:600`) |
| `is_sample` | `INTEGER` | No | `1` for pre-seeded showcase, `0` for user upload |
| `sample_category`| `VARCHAR(50)`| Yes | e.g. `autonomous`, `invoice`, `portrait` |
| `created_at` | `DATETIME` | No | UTC timestamp |

### `vision_records`
Caches inference outputs from detection, segmentation, OCR, and VQA.

| Column | Type | Description |
|---|---|---|
| `id` | `VARCHAR(36)` (PK) | Unique record ID |
| `media_id` | `VARCHAR(36)` (FK) | Reference to `media_assets.id` |
| `task_type` | `VARCHAR(50)` | e.g., `detection`, `segmentation`, `ocr`, `vqa` |
| `model_name` | `VARCHAR(100)` | Name of model architecture used |
| `execution_time_ms`| `FLOAT` | Measured inference latency |
| `results_json` | `JSON` | Complete prediction output |

---

## 3. Database Migrations (Alembic)

Migrations are managed with Alembic:

```bash
# Generate a new migration
alembic revision --autogenerate -m "description"

# Apply pending migrations
alembic upgrade head

# Rollback last migration
alembic downgrade -1
```
