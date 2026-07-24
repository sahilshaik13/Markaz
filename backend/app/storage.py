"""Supabase Storage (S3) for lesson/community materials — not videos."""
from __future__ import annotations

import mimetypes
import os
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Optional

from botocore.client import Config
from botocore.exceptions import ClientError
from fastapi import HTTPException

BUCKET = os.environ.get("SUPABASE_STORAGE_BUCKET", "materials").strip() or "materials"
REGION = os.environ.get("SUPABASE_S3_REGION", "ap-southeast-2").strip() or "ap-southeast-2"
ENDPOINT = (
    os.environ.get("SUPABASE_S3_ENDPOINT", "").strip()
    or "https://igkydyilbscbnnjvlzgf.storage.supabase.co/storage/v1/s3"
)

# Block video — videos use the dedicated streaming host
_VIDEO_PREFIXES = ("video/",)
_BLOCKED_EXT = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v", ".mpeg", ".mpg"}

_ALLOWED_PREFIXES = (
    "application/pdf",
    "application/msword",
    "application/vnd.",
    "application/octet-stream",
    "image/",
    "audio/",
    "text/",
)


def storage_configured() -> bool:
    return bool(
        os.environ.get("SUPABASE_S3_ACCESS_KEY_ID")
        and os.environ.get("SUPABASE_S3_SECRET_ACCESS_KEY")
        and ENDPOINT
    )


def _s3():
    if not storage_configured():
        raise HTTPException(503, "File storage is not configured")
    import boto3

    return boto3.client(
        "s3",
        endpoint_url=ENDPOINT,
        aws_access_key_id=os.environ["SUPABASE_S3_ACCESS_KEY_ID"].strip(),
        aws_secret_access_key=os.environ["SUPABASE_S3_SECRET_ACCESS_KEY"].strip(),
        region_name=REGION,
        config=Config(signature_version="s3v4", s3={"addressing_style": "path"}),
    )


def public_base_url() -> str:
    """Public object URL base for the materials bucket."""
    # https://PROJECT.supabase.co/storage/v1/object/public/materials
    project = os.environ.get("SUPABASE_URL", "").rstrip("/")
    if project:
        return f"{project}/storage/v1/object/public/{BUCKET}"
    # Fallback from S3 endpoint host
    host = ENDPOINT.replace("/storage/v1/s3", "").replace("https://", "")
    # igkydyilbscbnnjvlzgf.storage.supabase.co -> igkydyilbscbnnjvlzgf.supabase.co
    project_host = host.replace(".storage.supabase.co", ".supabase.co")
    return f"https://{project_host}/storage/v1/object/public/{BUCKET}"


def public_url(path: str) -> str:
    return f"{public_base_url()}/{path.lstrip('/')}"


def _safe_name(name: str) -> str:
    base = os.path.basename(name or "file")
    base = re.sub(r"[^\w.\-()+ ]+", "_", base).strip("._ ") or "file"
    return base[:180]


def assert_not_video(filename: str, content_type: Optional[str]) -> None:
    ct = (content_type or "").lower().split(";")[0].strip()
    ext = os.path.splitext(filename or "")[1].lower()
    if ct.startswith(_VIDEO_PREFIXES) or ext in _BLOCKED_EXT:
        raise HTTPException(
            400,
            "Video files cannot be uploaded here. Attach lesson video with the lesson video uploader.",
        )
    if ct and not any(ct.startswith(p) for p in _ALLOWED_PREFIXES):
        # Allow unknown types that aren't video (e.g. zip for materials)
        if ct.startswith("application/") or ct.startswith("image/") or ct.startswith("audio/") or ct.startswith("text/"):
            return
        raise HTTPException(400, f"Unsupported file type: {ct or ext or 'unknown'}")


def ensure_bucket() -> None:
    """Create the materials bucket if missing (idempotent)."""
    from app.db import get_sb

    sb = get_sb()
    try:
        buckets = sb.storage.list_buckets()
        names = {getattr(b, "name", None) or (b.get("name") if isinstance(b, dict) else None) for b in (buckets or [])}
        if BUCKET in names:
            return
    except Exception:
        pass
    try:
        sb.storage.create_bucket(
            BUCKET,
            options={
                "public": True,
                "file_size_limit": 26_214_400,  # 25MB
            },
        )
    except Exception as exc:  # noqa: BLE001
        # Bucket may already exist or API shape differs
        msg = str(exc).lower()
        if "already exists" in msg or "duplicate" in msg:
            return
        print(f"[storage] ensure_bucket warning: {exc}")


def build_object_key(
    *,
    filename: str,
    community_id: Optional[str] = None,
    course_id: Optional[str] = None,
    lesson_id: Optional[str] = None,
) -> str:
    safe = _safe_name(filename)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d")
    uid = uuid.uuid4().hex[:10]
    parts = ["uploads", stamp]
    if community_id:
        parts.append(_safe_name(community_id))
    if course_id:
        parts.append(_safe_name(course_id))
    if lesson_id:
        parts.append(_safe_name(lesson_id))
    parts.append(f"{uid}_{safe}")
    return "/".join(parts)


def guess_type(filename: str, content_type: Optional[str] = None) -> str:
    ct = (content_type or "").lower().split(";")[0].strip()
    if not ct:
        ct = mimetypes.guess_type(filename)[0] or "application/octet-stream"
    if ct.startswith("image/"):
        return "Image"
    if ct.startswith("audio/"):
        return "Audio"
    if ct == "application/pdf" or filename.lower().endswith(".pdf"):
        return "PDF"
    return "Document"


def upload_bytes(
    data: bytes,
    *,
    filename: str,
    content_type: Optional[str] = None,
    community_id: Optional[str] = None,
    course_id: Optional[str] = None,
    lesson_id: Optional[str] = None,
) -> dict[str, Any]:
    assert_not_video(filename, content_type)
    ct = (content_type or mimetypes.guess_type(filename)[0] or "application/octet-stream").split(";")[0]
    key = build_object_key(
        filename=filename,
        community_id=community_id,
        course_id=course_id,
        lesson_id=lesson_id,
    )
    client = _s3()
    try:
        client.put_object(
            Bucket=BUCKET,
            Key=key,
            Body=data,
            ContentType=ct,
        )
    except ClientError as exc:
        raise HTTPException(502, f"Storage upload failed: {exc.response.get('Error', {}).get('Message', str(exc))}") from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(502, f"Storage upload failed: {exc}") from exc

    return {
        "id": f"m-{uuid.uuid4().hex[:12]}",
        "name": _safe_name(filename),
        "path": key,
        "url": public_url(key),
        "size": len(data),
        "size_label": _size_label(len(data)),
        "content_type": ct,
        "type": guess_type(filename, ct),
        "format": (os.path.splitext(filename)[1] or "").lstrip(".").upper() or "FILE",
        "uploaded": datetime.now(timezone.utc).strftime("%b %d, %Y"),
        "community_id": community_id,
        "course_id": course_id,
        "lesson_id": lesson_id,
    }


def list_objects(prefix: str = "uploads/", limit: int = 100) -> list[dict[str, Any]]:
    client = _s3()
    try:
        res = client.list_objects_v2(Bucket=BUCKET, Prefix=prefix, MaxKeys=min(limit, 200))
    except ClientError as exc:
        raise HTTPException(502, f"Storage list failed: {exc}") from exc
    items = []
    for obj in res.get("Contents") or []:
        key = obj["Key"]
        name = os.path.basename(key)
        size = int(obj.get("Size") or 0)
        ct = mimetypes.guess_type(name)[0] or "application/octet-stream"
        if ct.startswith("video/"):
            continue
        items.append(
            {
                "id": key,
                "name": name,
                "path": key,
                "url": public_url(key),
                "size": size,
                "size_label": _size_label(size),
                "content_type": ct,
                "type": guess_type(name, ct),
                "format": (os.path.splitext(name)[1] or "").lstrip(".").upper() or "FILE",
                "uploaded": (obj.get("LastModified") or datetime.now(timezone.utc)).strftime("%b %d, %Y")
                if hasattr(obj.get("LastModified"), "strftime")
                else str(obj.get("LastModified") or ""),
            }
        )
    return items


def delete_object(path: str) -> None:
    key = path.lstrip("/")
    if not key or ".." in key:
        raise HTTPException(400, "Invalid path")
    client = _s3()
    try:
        client.delete_object(Bucket=BUCKET, Key=key)
    except ClientError as exc:
        raise HTTPException(502, f"Storage delete failed: {exc}") from exc


def _size_label(n: int) -> str:
    if n < 1024:
        return f"{n} B"
    if n < 1024 * 1024:
        return f"{n / 1024:.1f} KB"
    return f"{n / (1024 * 1024):.1f} MB"
