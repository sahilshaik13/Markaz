"""Bunny Stream API client (server-side only)."""
from __future__ import annotations

import os
from typing import Any, Optional

import httpx
from fastapi import HTTPException

STREAM_BASE = "https://video.bunnycdn.com"
PLAYER_BASE = "https://player.mediadelivery.net"


def bunny_configured() -> bool:
    return bool(os.environ.get("BUNNY_STREAM_LIBRARY_ID") and os.environ.get("BUNNY_STREAM_API_KEY"))


def library_id() -> str:
    lid = (os.environ.get("BUNNY_STREAM_LIBRARY_ID") or "").strip()
    if not lid:
        raise HTTPException(503, "Video hosting is not configured")
    return lid


def cdn_hostname() -> str:
    return (os.environ.get("BUNNY_STREAM_CDN_HOSTNAME") or "").strip()


def pull_zone() -> str:
    return (os.environ.get("BUNNY_STREAM_PULL_ZONE") or "").strip()


def _access_key(*, readonly: bool = False) -> str:
    if readonly:
        key = (os.environ.get("BUNNY_STREAM_API_KEY_READONLY") or "").strip()
        if key:
            return key
    key = (os.environ.get("BUNNY_STREAM_API_KEY") or "").strip()
    if not key:
        raise HTTPException(503, "Video hosting is not configured")
    return key


def public_config() -> dict[str, Any]:
    """Safe for frontends — no secrets."""
    return {
        "configured": bunny_configured(),
        "libraryId": (os.environ.get("BUNNY_STREAM_LIBRARY_ID") or "").strip() or None,
        "cdnHostname": cdn_hostname() or None,
        "pullZone": pull_zone() or None,
        "playerBase": PLAYER_BASE,
        "embedUrlTemplate": f"{PLAYER_BASE}/embed/{{libraryId}}/{{videoId}}",
    }


def thumbnail_url(video_guid: str, file_name: Optional[str] = None) -> Optional[str]:
    host = cdn_hostname()
    if not host or not video_guid:
        return None
    name = file_name or "thumbnail.jpg"
    return f"https://{host}/{video_guid}/{name}"


def embed_url(video_guid: str, *, heatmap: bool = False, autoplay: bool = False) -> str:
    lid = library_id()
    qs = []
    if heatmap:
        qs.append("showHeatmap=true")
    if autoplay:
        qs.append("autoplay=true")
    qs.append("responsive=true")
    qs.append("preload=true")
    return f"{PLAYER_BASE}/embed/{lid}/{video_guid}?{'&'.join(qs)}"


def enrich_video(video: dict[str, Any]) -> dict[str, Any]:
    guid = video.get("guid") or ""
    out = dict(video)
    out["thumbnailUrl"] = video.get("thumbnailUrl") or thumbnail_url(guid, video.get("thumbnailFileName"))
    out["embedUrl"] = embed_url(guid) if guid else None
    out["embedUrlHeatmap"] = embed_url(guid, heatmap=True) if guid else None
    out["hlsUrl"] = f"https://{cdn_hostname()}/{guid}/playlist.m3u8" if guid and cdn_hostname() else None
    return out


async def stream_request(
    method: str,
    path: str,
    *,
    params: Optional[dict] = None,
    json_body: Any = None,
    content: Optional[bytes] = None,
    content_type: Optional[str] = None,
    readonly: bool = False,
    timeout: float = 60.0,
) -> Any:
    if not bunny_configured():
        raise HTTPException(503, "Video hosting is not configured")
    headers = {"AccessKey": _access_key(readonly=readonly), "Accept": "application/json"}
    if json_body is not None:
        headers["Content-Type"] = "application/json"
    if content is not None and content_type:
        headers["Content-Type"] = content_type
    url = f"{STREAM_BASE}{path}"
    async with httpx.AsyncClient(timeout=timeout) as client:
        res = await client.request(
            method,
            url,
            headers=headers,
            params=params,
            json=json_body,
            content=content,
        )
    if res.status_code >= 400:
        detail = res.text[:500] or res.reason_phrase
        raise HTTPException(res.status_code, f"Video service error: {detail}")
    if res.status_code == 204 or not res.content:
        return {"ok": True}
    try:
        return res.json()
    except Exception:  # noqa: BLE001
        return {"ok": True, "raw": res.text}
