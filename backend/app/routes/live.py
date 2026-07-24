from __future__ import annotations

import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.auth_utils import optional_user, require_admin
from app.db import get_sb, sb_row, sb_rows

router = APIRouter(tags=["live"])

TZ_OFFSET_MINUTES = {
    "GST": 4 * 60,
    "PKT": 5 * 60,
    "UTC": 0,
    "GMT": 0,
    "EST": -5 * 60,
    "CST": -6 * 60,
    "MST": -7 * 60,
    "PST": -8 * 60,
    "CET": 60,
    "IST": 5 * 60 + 30,
}


def _title_status(status: Optional[str]) -> str:
    s = (status or "scheduled").strip().lower()
    if s == "live":
        return "Live"
    if s in ("completed", "complete", "past"):
        return "Completed"
    if s in ("cancelled", "canceled"):
        return "Cancelled"
    return "Scheduled"


def _parse_time_12h(value: str) -> tuple[int, int]:
    match = re.match(r"^(\d{1,2}):(\d{2})\s*(AM|PM)$", (value or "").strip(), re.I)
    if not match:
        return 19, 0
    hour = int(match.group(1))
    minute = int(match.group(2))
    period = match.group(3).upper()
    if period == "AM":
        hour = 0 if hour == 12 else hour
    else:
        hour = 12 if hour == 12 else hour + 12
    return hour, minute


def _derive_starts_at(payload: dict[str, Any]) -> Optional[str]:
    if payload.get("starts_at") or payload.get("startsAt"):
        return payload.get("starts_at") or payload.get("startsAt")
    date_iso = payload.get("date_iso") or ""
    if not date_iso:
        raw_date = payload.get("date") or ""
        if re.match(r"^\d{4}-\d{2}-\d{2}$", str(raw_date)):
            date_iso = raw_date
        else:
            try:
                date_iso = datetime.strptime(str(raw_date), "%a, %b %d, %Y").strftime("%Y-%m-%d")
            except Exception:
                date_iso = ""
    if not date_iso:
        return None
    hour, minute = _parse_time_12h(payload.get("start") or "7:00 PM")
    tz_name = payload.get("tz") or "GST"
    offset = TZ_OFFSET_MINUTES.get(str(tz_name).upper(), 4 * 60)
    local = datetime(
        int(date_iso[0:4]),
        int(date_iso[5:7]),
        int(date_iso[8:10]),
        hour,
        minute,
        tzinfo=timezone(timedelta(minutes=offset)),
    )
    return local.astimezone(timezone.utc).isoformat()


def _derive_ends_at(payload: dict[str, Any], starts_at: Optional[str]) -> Optional[str]:
    if payload.get("ends_at") or payload.get("endsAt"):
        return payload.get("ends_at") or payload.get("endsAt")
    if not starts_at:
        return None
    hour, minute = _parse_time_12h(payload.get("end") or "8:00 PM")
    start_hour, start_minute = _parse_time_12h(payload.get("start") or "7:00 PM")
    try:
        start_dt = datetime.fromisoformat(starts_at.replace("Z", "+00:00"))
    except Exception:
        return None
    delta_minutes = (hour * 60 + minute) - (start_hour * 60 + start_minute)
    if delta_minutes <= 0:
        delta_minutes = 60
    return (start_dt + timedelta(minutes=delta_minutes)).isoformat()


def _public_live_row(row: dict[str, Any]) -> dict[str, Any]:
    """Normalize DB row for CMS + student clients."""
    if not row:
        return row
    out = dict(row)
    out["status"] = _title_status(row.get("status"))
    out["meeting_link"] = row.get("meeting_url") or row.get("meeting_link") or ""
    out["meeting_url"] = out["meeting_link"]
    return out


@router.get("/live-classes")
def list_live_classes(user: Optional[dict] = Depends(optional_user)):
    rows = sb_rows(lambda: get_sb().table("live_classes").select("*").order("starts_at"))
    if user:
        profile = sb_row(
            lambda: get_sb()
            .table("profiles")
            .select("gender")
            .eq("id", user["profile_id"])
            .limit(1)
        )
        pg = ((profile or {}).get("gender") or "male").lower()
        filtered = []
        for r in rows:
            aud = r.get("audience") or "Mixed"
            if aud == "Women Only" and pg != "female":
                continue
            if aud == "Men Only" and pg != "male":
                continue
            filtered.append(_public_live_row(r))
        return filtered
    return [_public_live_row(r) for r in rows]


@router.get("/live-classes/{class_id}")
def get_live_class(class_id: str):
    sb = get_sb()
    doc = sb.table("live_classes").select("*").eq("id", class_id).maybe_single().execute().data
    if not doc:
        raise HTTPException(404, "Class not found")
    return _public_live_row(doc)


@router.put("/live-classes/{class_id}")
def save_live_class(class_id: str, payload: dict[str, Any], _admin: dict = Depends(require_admin)):
    sb = get_sb()
    rid = class_id if class_id not in ("new", "create") else f"live-{uuid.uuid4().hex[:10]}"

    community_id = payload.get("community_id") or payload.get("communityId")
    audience = payload.get("audience") or payload.get("gender")
    if not audience and community_id:
        community = (
            sb.table("communities").select("gender").eq("id", community_id).maybe_single().execute().data
        )
        audience = (community or {}).get("gender") or "Mixed"

    teacher_id = payload.get("teacher_id")
    teacher_name = payload.get("teacher_name") or payload.get("teacherName")
    if teacher_id and not teacher_name:
        teacher = sb.table("teachers").select("name").eq("id", teacher_id).maybe_single().execute().data
        if not teacher:
            teacher = (
                sb.table("profiles")
                .select("display_name")
                .eq("id", teacher_id)
                .maybe_single()
                .execute()
                .data
            )
        teacher_name = (teacher or {}).get("name") or (teacher or {}).get("display_name")

    starts_at = _derive_starts_at(payload)
    ends_at = _derive_ends_at(payload, starts_at)
    meeting_url = (
        payload.get("meeting_url")
        or payload.get("meetingUrl")
        or payload.get("meeting_link")
        or payload.get("meetingLink")
        or ""
    )

    row = {
        "id": rid,
        "title": payload.get("title") or "Untitled class",
        "title_ar": payload.get("title_ar"),
        "community_id": community_id,
        "course_id": payload.get("course_id") or payload.get("courseId"),
        "chapter_id": payload.get("chapter_id") or None,
        "teacher_id": teacher_id,
        "teacher_name": teacher_name,
        "audience": audience or "Mixed",
        "starts_at": starts_at,
        "ends_at": ends_at,
        "status": _title_status(payload.get("status")).lower(),
        "meeting_url": meeting_url,
    }
    existing = sb.table("live_classes").select("id").eq("id", rid).maybe_single().execute().data
    if existing:
        saved = sb.table("live_classes").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("live_classes").insert(row).execute().data[0]
    return _public_live_row(saved)


@router.delete("/live-classes/{class_id}")
def delete_live_class(class_id: str, _admin: dict = Depends(require_admin)):
    get_sb().table("live_classes").delete().eq("id", class_id).execute()
    return {"ok": True}


class StatusBody(BaseModel):
    status: str


@router.post("/live-classes/{class_id}/status")
def update_status(class_id: str, body: StatusBody, _admin: dict = Depends(require_admin)):
    saved = (
        get_sb()
        .table("live_classes")
        .update({"status": _title_status(body.status).lower()})
        .eq("id", class_id)
        .execute()
        .data[0]
    )
    return _public_live_row(saved)
