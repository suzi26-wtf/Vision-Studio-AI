import pytest
from httpx import ASGITransport, AsyncClient

from backend.app.database import init_db
from backend.app.main import app


@pytest.fixture(autouse=True)
async def setup_db():
    await init_db()


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["app"] == "Vision Studio AI"


@pytest.mark.asyncio
async def test_list_media_and_samples(client: AsyncClient):
    response = await client.get("/api/v1/media")
    assert response.status_code == 200
    data = response.json()
    assert "samples" in data
    assert len(data["samples"]) >= 6


@pytest.mark.asyncio
async def test_object_detection(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    media_id = samples[0]["id"]

    response = await client.post(f"/api/v1/vision/detect/{media_id}?confidence_threshold=0.3")
    assert response.status_code == 200
    data = response.json()
    assert data["total_objects"] >= 1
    assert "detections" in data
    assert "explainability" in data
    assert "confidence_heatmap_url" in data


@pytest.mark.asyncio
async def test_sam2_segmentation(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    media_id = samples[0]["id"]

    response = await client.post(f"/api/v1/vision/segment/{media_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["total_segments"] >= 1
    assert len(data["masks"]) >= 1
    assert len(data["masks"][0]["polygon"]) >= 3


@pytest.mark.asyncio
async def test_ocr_and_tables(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    invoice_sample = next((s for s in samples if s["sample_category"] == "invoice"), samples[0])

    response = await client.post(f"/api/v1/vision/ocr/{invoice_sample['id']}")
    assert response.status_code == 200
    data = response.json()
    assert len(data["lines"]) >= 1
    assert len(data["tables"]) >= 1
    assert data["tables"][0]["headers"] == ["Item Description", "Qty", "Unit Price", "Total Amount"]


@pytest.mark.asyncio
async def test_ocr_does_not_reuse_invoice_results_for_other_images(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    street_sample = next(s for s in samples if s["sample_category"] == "autonomous")

    response = await client.post(f"/api/v1/vision/ocr/{street_sample['id']}")
    assert response.status_code == 200
    data = response.json()
    assert data["lines"] == []
    assert data["tables"] == []
    assert "Retail Invoice" in data["structured_text"]


@pytest.mark.asyncio
async def test_captioning_and_vqa(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    media_id = samples[0]["id"]

    # Caption
    caption_res = await client.post(f"/api/v1/vision/caption/{media_id}")
    assert caption_res.status_code == 200
    c_data = caption_res.json()
    assert "detailed_caption" in c_data
    assert len(c_data["tags"]) >= 1

    # VQA
    vqa_res = await client.post(
        f"/api/v1/vision/vqa/{media_id}",
        json={"question": "What is the primary vehicle in this scene?"},
    )
    assert vqa_res.status_code == 200
    v_data = vqa_res.json()
    assert "answer" in v_data
    assert "reasoning" in v_data


@pytest.mark.asyncio
async def test_face_blur_and_background_removal(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    portrait_sample = next((s for s in samples if s["sample_category"] == "portrait"), samples[0])

    # Face blur
    blur_res = await client.post(f"/api/v1/vision/face-blur/{portrait_sample['id']}")
    assert blur_res.status_code == 200
    b_data = blur_res.json()
    assert b_data["operation"] == "face_blur"
    assert b_data["processed_url"].startswith("data:image/")

    # Background removal
    bg_res = await client.post(f"/api/v1/vision/remove-bg/{portrait_sample['id']}")
    assert bg_res.status_code == 200
    assert bg_res.json()["operation"] == "background_removal"


@pytest.mark.asyncio
async def test_palette_and_exif(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    media_id = samples[0]["id"]

    palette_res = await client.get(f"/api/v1/vision/palette/{media_id}")
    assert palette_res.status_code == 200
    assert len(palette_res.json()["colors"]) >= 1

    exif_res = await client.get(f"/api/v1/vision/exif/{media_id}")
    assert exif_res.status_code == 200
    assert "dimensions" in exif_res.json()


@pytest.mark.asyncio
async def test_playground_tune(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    media_id = samples[0]["id"]

    tune_res = await client.post(
        "/api/v1/playground/tune",
        json={
            "media_id": media_id,
            "confidence_threshold": 0.60,
            "iou_threshold": 0.40,
            "max_detections": 10,
            "model_name": "yolov12-nano",
        },
    )
    assert tune_res.status_code == 200
    data = tune_res.json()
    assert data["confidence_threshold"] == 0.60
    assert "filtered_detections" in data


@pytest.mark.asyncio
async def test_analytics_dashboard(client: AsyncClient):
    response = await client.get("/api/v1/analytics/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert data["total_images_processed"] > 0
    assert len(data["model_benchmarks"]) >= 4
    assert len(data["class_distribution"]) >= 4


@pytest.mark.asyncio
async def test_webcam_frame_and_exports(client: AsyncClient):
    media_res = await client.get("/api/v1/media")
    samples = media_res.json()["samples"]
    media_id = samples[0]["id"]

    # 1. Test Detect Webcam Frame
    frame_bytes = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb\x00C\x00\x03\x02\x02\x02\x02\x02\x03\x03\x03\x03\x04\x03\x03\x04\x05\x08\x05\x05\x04\x04\x05\n\x07\x07\x06\x08\x0c\n\x0c\x0c\x0b\n\x0b\x0b\r\x0e\x12\x10\r\x0e\x11\x0e\x0b\x0b\x10\x16\x10\x11\x13\x14\x15\x15\x15\x0c\x0f\x17\x18\x16\x14\x18\x12\x14\x15\x14\xff\xc0\x00\x0b\x08\x00\x10\x00\x10\x01\x01\x11\x00\xff\xc4\x00\x14\x00\x01\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\xff\xda\x00\x08\x01\x01\x00\x00?\x00\xbf\x00\xff\xd9"
    files = {"file": ("frame.jpg", frame_bytes, "image/jpeg")}
    frame_res = await client.post("/api/v1/vision/detect-frame", files=files)
    assert frame_res.status_code == 200
    assert frame_res.json()["status"] == "success"
    assert len(frame_res.json()["boxes"]) >= 1

    # 2. Test Export Annotated Image
    annotated_res = await client.get(f"/api/v1/vision/export/annotated/{media_id}")
    assert annotated_res.status_code == 200
    assert annotated_res.headers["content-type"] == "image/jpeg"
    assert len(annotated_res.content) > 1000

    # 3. Test Export PDF Report
    pdf_res = await client.get(f"/api/v1/vision/export/pdf-report/{media_id}")
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert len(pdf_res.content) > 1000

    # 4. Test Batch Processing
    batch_files = [
        ("files", ("image1.jpg", frame_bytes, "image/jpeg")),
        ("files", ("image2.jpg", frame_bytes, "image/jpeg")),
    ]
    batch_res = await client.post("/api/v1/vision/batch", files=batch_files)
    assert batch_res.status_code == 200
    assert batch_res.headers["content-type"] == "application/zip"
    assert len(batch_res.content) > 100
