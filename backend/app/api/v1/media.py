import io
import os
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from PIL import Image
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.config import settings
from backend.app.database import get_db
from backend.app.models.media import MediaAsset
from backend.app.schemas.media import MediaAssetResponse, MediaLibraryResponse
from backend.app.services.sample_data import create_sample_images

router = APIRouter(prefix="/media", tags=["Media Assets"])

UPLOAD_DIR = Path(settings.UPLOAD_DIR)
SAMPLES_DIR = Path(settings.SAMPLES_DIR)

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
SAMPLES_DIR.mkdir(parents=True, exist_ok=True)

SAMPLE_METADATA = [
    {
        "filename": "autonomous-street.jpg",
        "original_name": "autonomous-street.jpg",
        "sample_category": "autonomous",
        "description": "Urban autonomous driving intersection with vehicles, pedestrians, and traffic signals.",
    },
    {
        "filename": "tech-workspace.jpg",
        "original_name": "tech-workspace.jpg",
        "sample_category": "tech_desk",
        "description": "Developer desk with laptop, dual monitors, coffee mug, and smartphone.",
    },
    {
        "filename": "retail-invoice.jpg",
        "original_name": "retail-invoice.jpg",
        "sample_category": "invoice",
        "description": "Enterprise commercial invoice with itemized line items, unit pricing, and totals.",
    },
    {
        "filename": "executive-portrait.jpg",
        "original_name": "executive-portrait.jpg",
        "sample_category": "portrait",
        "description": "Studio executive portrait showcase for privacy face blurring and facial detection.",
    },
    {
        "filename": "industrial-machine.jpg",
        "original_name": "industrial-machine.jpg",
        "sample_category": "machinery",
        "description": "Industrial robotic arm assembly and pressure gauge equipment for Visual Q&A.",
    },
    {
        "filename": "product-packaging.jpg",
        "original_name": "product-packaging.jpg",
        "sample_category": "packaging",
        "description": "Retail hardware product packaging with high-contrast QR code and standard barcode.",
    },
]


async def ensure_sample_assets(db: AsyncSession) -> None:
    create_sample_images(SAMPLES_DIR)
    for meta in SAMPLE_METADATA:
        file_path = SAMPLES_DIR / meta["filename"]
        if file_path.exists():
            # Check if already in DB
            stmt = select(MediaAsset).where(MediaAsset.filename == meta["filename"])
            res = await db.execute(stmt)
            existing = res.scalar_one_or_none()
            if not existing:
                with Image.open(file_path) as img:
                    w, h = img.size
                asset = MediaAsset(
                    id=str(uuid.uuid4()),
                    filename=meta["filename"],
                    original_name=meta["original_name"],
                    file_path=str(file_path),
                    mime_type="image/jpeg",
                    file_size_bytes=os.path.getsize(file_path),
                    width=w,
                    height=h,
                    aspect_ratio=f"{w}:{h}",
                    is_sample=1,
                    sample_category=meta["sample_category"],
                    description=meta["description"],
                )
                db.add(asset)
    await db.commit()


@router.get("", response_model=MediaLibraryResponse)
async def list_media(db: AsyncSession = Depends(get_db)):
    await ensure_sample_assets(db)
    stmt = select(MediaAsset).order_by(desc(MediaAsset.created_at))
    res = await db.execute(stmt)
    all_assets = res.scalars().all()

    items: list[MediaAssetResponse] = []
    samples: list[MediaAssetResponse] = []

    for a in all_assets:
        resp = MediaAssetResponse(
            id=a.id,
            filename=a.filename,
            original_name=a.original_name,
            mime_type=a.mime_type,
            file_size_bytes=a.file_size_bytes,
            width=a.width,
            height=a.height,
            aspect_ratio=a.aspect_ratio,
            is_sample=a.is_sample,
            sample_category=a.sample_category,
            description=a.description,
            file_path=a.file_path,
            url=f"/api/v1/media/{a.id}/file",
            created_at=a.created_at,
            exif_data=a.exif_data,
        )
        if a.is_sample == 1:
            samples.append(resp)
        else:
            items.append(resp)

    return MediaLibraryResponse(items=items, total=len(all_assets), samples=samples)


@router.post("/upload", response_model=MediaAssetResponse)
async def upload_image(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image formats (JPEG, PNG, WebP) are supported.",
        )

    file_id = str(uuid.uuid4())
    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    saved_filename = f"{file_id}.{ext}"
    dest_path = UPLOAD_DIR / saved_filename

    contents = await file.read()
    with open(dest_path, "wb") as f:
        f.write(contents)

    try:
        with Image.open(io.BytesIO(contents)) as pil_img:
            w, h = pil_img.size
            mime = Image.MIME.get(pil_img.format, file.content_type)
    except Exception:
        w, h = 800, 600
        mime = file.content_type

    asset = MediaAsset(
        id=file_id,
        filename=saved_filename,
        original_name=file.filename,
        file_path=str(dest_path),
        mime_type=mime,
        file_size_bytes=len(contents),
        width=w,
        height=h,
        aspect_ratio=f"{w}:{h}",
        is_sample=0,
        sample_category="uploaded",
        description=f"User upload: {file.filename}",
    )
    db.add(asset)
    await db.commit()
    await db.refresh(asset)

    return MediaAssetResponse(
        id=asset.id,
        filename=asset.filename,
        original_name=asset.original_name,
        mime_type=asset.mime_type,
        file_size_bytes=asset.file_size_bytes,
        width=asset.width,
        height=asset.height,
        aspect_ratio=asset.aspect_ratio,
        is_sample=asset.is_sample,
        sample_category=asset.sample_category,
        description=asset.description,
        file_path=asset.file_path,
        url=f"/api/v1/media/{asset.id}/file",
        created_at=asset.created_at,
        exif_data=asset.exif_data,
    )


@router.get("/{media_id}/file")
async def get_media_file(media_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(MediaAsset).where(MediaAsset.id == media_id)
    res = await db.execute(stmt)
    asset = res.scalar_one_or_none()
    if not asset or not os.path.exists(asset.file_path):
        raise HTTPException(status_code=404, detail="Media file not found")

    return FileResponse(asset.file_path, media_type=asset.mime_type)


@router.get("/{media_id}", response_model=MediaAssetResponse)
async def get_media_details(media_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(MediaAsset).where(MediaAsset.id == media_id)
    res = await db.execute(stmt)
    asset = res.scalar_one_or_none()
    if not asset:
        raise HTTPException(status_code=404, detail="Media asset not found")

    return MediaAssetResponse(
        id=asset.id,
        filename=asset.filename,
        original_name=asset.original_name,
        mime_type=asset.mime_type,
        file_size_bytes=asset.file_size_bytes,
        width=asset.width,
        height=asset.height,
        aspect_ratio=asset.aspect_ratio,
        is_sample=asset.is_sample,
        sample_category=asset.sample_category,
        description=asset.description,
        file_path=asset.file_path,
        url=f"/api/v1/media/{asset.id}/file",
        created_at=asset.created_at,
        exif_data=asset.exif_data,
    )
