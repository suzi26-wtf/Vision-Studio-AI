from datetime import datetime
from typing import Any

from pydantic import BaseModel


class MediaAssetBase(BaseModel):
    filename: str
    original_name: str
    mime_type: str
    file_size_bytes: int
    width: int
    height: int
    aspect_ratio: str | None = None
    is_sample: int = 0
    sample_category: str | None = None
    description: str | None = None


class MediaAssetCreate(MediaAssetBase):
    file_path: str


class MediaAssetResponse(MediaAssetBase):
    id: str
    file_path: str
    url: str
    created_at: datetime
    exif_data: dict[str, Any] | None = None

    class Config:
        from_attributes = True


class MediaLibraryResponse(BaseModel):
    items: list[MediaAssetResponse]
    total: int
    samples: list[MediaAssetResponse]
