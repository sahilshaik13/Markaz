"""Bunny Stream BFF — library, upload, analytics (keys stay server-side)."""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from pydantic import BaseModel, Field

from app.auth_utils import require_admin
from app import bunny

router = APIRouter(prefix="/bunny", tags=["bunny-stream"])


class CreateVideoBody(BaseModel):
    title: str = Field(..., min_length=1)
    collectionId: Optional[str] = None


@router.get("/config")
def get_config():
    return bunny.public_config()


@router.get("/videos")
async def list_videos(
    page: int = Query(1, ge=1),
    itemsPerPage: int = Query(24, ge=1, le=100),
    search: str = Query(""),
    orderBy: str = Query("date"),
    _admin: dict = Depends(require_admin),
):
    lid = bunny.library_id()
    data = await bunny.stream_request(
        "GET",
        f"/library/{lid}/videos",
        params={
            "page": page,
            "itemsPerPage": itemsPerPage,
            "search": search or "",
            "orderBy": orderBy,
        },
        readonly=True,
    )
    items = [bunny.enrich_video(v) for v in (data.get("items") or [])]
    return {
        "totalItems": data.get("totalItems") or 0,
        "currentPage": data.get("currentPage") or page,
        "itemsPerPage": data.get("itemsPerPage") or itemsPerPage,
        "items": items,
    }


@router.get("/videos/{video_id}")
async def get_video(video_id: str, _admin: dict = Depends(require_admin)):
    lid = bunny.library_id()
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


@router.post("/videos")
async def create_video(body: CreateVideoBody, _admin: dict = Depends(require_admin)):
    lid = bunny.library_id()
    payload: dict = {"title": body.title.strip()}
    if body.collectionId:
        payload["collectionId"] = body.collectionId
    data = await bunny.stream_request("POST", f"/library/{lid}/videos", json_body=payload)
    return bunny.enrich_video(data)


@router.post("/videos/{video_id}/upload")
async def upload_video(
    video_id: str,
    file: UploadFile = File(...),
    _admin: dict = Depends(require_admin),
):
    lid = bunny.library_id()
    content = await file.read()
    await bunny.stream_request(
        "PUT",
        f"/library/{lid}/videos/{video_id}",
        content=content,
        content_type=file.content_type or "application/octet-stream",
        timeout=300.0,
    )
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


@router.post("/upload")
async def create_and_upload(
    title: str = Form(...),
    file: UploadFile = File(...),
    _admin: dict = Depends(require_admin),
):
    """Create a video object then upload the binary in one step."""
    lid = bunny.library_id()
    created = await bunny.stream_request(
        "POST",
        f"/library/{lid}/videos",
        json_body={"title": title.strip() or (file.filename or "Untitled")},
    )
    video_id = created.get("guid")
    if not video_id:
        return {"ok": False, "detail": "Create succeeded but no guid returned", "created": created}
    content = await file.read()
    await bunny.stream_request(
        "PUT",
        f"/library/{lid}/videos/{video_id}",
        content=content,
        content_type=file.content_type or "application/octet-stream",
        timeout=300.0,
    )
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


@router.delete("/videos/{video_id}")
async def delete_video(video_id: str, _admin: dict = Depends(require_admin)):
    lid = bunny.library_id()
    await bunny.stream_request("DELETE", f"/library/{lid}/videos/{video_id}")
    return {"ok": True, "id": video_id}


@router.get("/statistics")
async def library_statistics(
    dateFrom: Optional[str] = None,
    dateTo: Optional[str] = None,
    hourly: bool = False,
    videoGuid: Optional[str] = None,
    _admin: dict = Depends(require_admin),
):
    """Bunny Stream analytics — views, watch time, countries, engagement."""
    lid = bunny.library_id()
    params: dict = {"hourly": str(hourly).lower()}
    if dateFrom:
        params["dateFrom"] = dateFrom
    if dateTo:
        params["dateTo"] = dateTo
    if videoGuid:
        params["videoGuid"] = videoGuid
    data = await bunny.stream_request(
        "GET",
        f"/library/{lid}/statistics",
        params=params,
        readonly=True,
    )
    return {
        "libraryId": lid,
        "videoGuid": videoGuid,
        "hourly": hourly,
        "viewsChart": data.get("viewsChart") or {},
        "watchTimeChart": data.get("watchTimeChart") or {},
        "countryViewCounts": data.get("countryViewCounts") or {},
        "countryWatchTime": data.get("countryWatchTime") or {},
        "engagementScore": data.get("engagementScore"),
    }


@router.get("/videos/{video_id}/play")
async def play_info(video_id: str):
    """Public play URLs for embed (no secret keys)."""
    return {
        "videoId": video_id,
        "libraryId": bunny.library_id(),
        "embedUrl": bunny.embed_url(video_id),
        "embedUrlHeatmap": bunny.embed_url(video_id, heatmap=True),
        "thumbnailUrl": bunny.thumbnail_url(video_id),
        "hlsUrl": f"https://{bunny.cdn_hostname()}/{video_id}/playlist.m3u8"
        if bunny.cdn_hostname()
        else None,
    }
