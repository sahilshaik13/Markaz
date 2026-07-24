"""Materials media library — Supabase Storage (S3). Videos are not accepted here."""
from __future__ import annotations

from typing import Optional
from urllib.parse import unquote

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile

from app.auth_utils import require_admin
from app import storage as store

router = APIRouter(tags=["storage"])

MAX_BYTES = 26_214_400  # 25MB


@router.get("/storage/config")
def storage_config():
    return {
        "configured": store.storage_configured(),
        "bucket": store.BUCKET,
        "region": store.REGION,
        "publicBase": store.public_base_url() if store.storage_configured() else None,
        "maxBytes": MAX_BYTES,
        "acceptsVideo": False,
    }


@router.get("/media")
def list_media(limit: int = Query(100, ge=1, le=200), _admin: dict = Depends(require_admin)):
    if not store.storage_configured():
        return []
    return store.list_objects(limit=limit)


@router.post("/media/upload")
async def upload_media(
    file: UploadFile = File(...),
    community_id: Optional[str] = Form(None),
    course_id: Optional[str] = Form(None),
    lesson_id: Optional[str] = Form(None),
    _admin: dict = Depends(require_admin),
):
    if not store.storage_configured():
        raise HTTPException(503, "File storage is not configured")
    name = file.filename or "file"
    content_type = file.content_type
    store.assert_not_video(name, content_type)
    data = await file.read()
    if not data:
        raise HTTPException(400, "Empty file")
    if len(data) > MAX_BYTES:
        raise HTTPException(400, "File too large (max 25MB)")
    return store.upload_bytes(
        data,
        filename=name,
        content_type=content_type,
        community_id=community_id or None,
        course_id=course_id or None,
        lesson_id=lesson_id or None,
    )


@router.delete("/media")
def delete_media(path: str = Query(..., min_length=1), _admin: dict = Depends(require_admin)):
    if not store.storage_configured():
        raise HTTPException(503, "File storage is not configured")
    key = unquote(path).lstrip("/")
    store.delete_object(key)
    return {"ok": True, "path": key}
