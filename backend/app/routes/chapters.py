from __future__ import annotations

import uuid
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.auth_utils import require_admin
from app.cache import invalidate_course
from app.db import get_sb, sb_one

router = APIRouter(tags=["chapters"])


class SaveBody(BaseModel):
    course_id: Optional[str] = None
    payload: dict[str, Any] = {}
    action: Optional[str] = "save"


@router.get("/chapters")
def list_chapters(course_id: Optional[str] = Query(None)):
    sb = get_sb()
    q = sb.table("chapters").select("*").order("order")
    if course_id:
        q = q.eq("course_id", course_id)
    return q.execute().data or []


@router.get("/chapters/{chapter_id}")
def get_chapter(chapter_id: str):
    sb = get_sb()
    doc = sb_one(sb.table("chapters").select("*").eq("id", chapter_id))
    if not doc:
        raise HTTPException(404, "Chapter not found")
    lessons = (
        sb.table("lessons").select("*").eq("chapter_id", chapter_id).order("order").execute().data or []
    )
    test = None
    if doc.get("test_id"):
        test = sb_one(sb.table("tests").select("*").eq("id", doc["test_id"]))
    return {**doc, "lessons": lessons, "test": test}


@router.get("/chapters/{chapter_id}/context")
def chapter_context(chapter_id: str, course_id: Optional[str] = Query(None)):
    sb = get_sb()
    if chapter_id in ("new", "create"):
        if not course_id:
            raise HTTPException(400, "course_id is required for a new chapter")
        course = sb_one(sb.table("courses").select("*").eq("id", course_id))
        if not course:
            raise HTTPException(404, "Course not found")
        chapter = {
            "id": "new",
            "course_id": course_id,
            "name": "",
            "description": "",
            "status": "Draft",
            "color": "green",
            "order": 1,
            "lessons": [],
            "test": None,
        }
        return {"chapter": chapter, "lessons": [], "course": course, "test": None}
    doc = get_chapter(chapter_id)
    course = None
    if doc.get("course_id"):
        course = sb_one(sb.table("courses").select("*").eq("id", doc["course_id"]))
    elif course_id:
        course = sb_one(sb.table("courses").select("*").eq("id", course_id))
    return {
        "chapter": doc,
        "lessons": doc.get("lessons") or [],
        "course": course,
        "test": doc.get("test"),
        "community": None,
        "availableTests": [],
    }


@router.post("/chapters/{chapter_id}/save")
def save_chapter(chapter_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    payload = dict(body.payload or {})
    course_id = body.course_id or payload.get("course_id")
    if not course_id:
        raise HTTPException(400, "course_id required")
    rid = chapter_id if chapter_id not in ("new", "create") else f"ch-{uuid.uuid4().hex[:10]}"
    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"
    row = {
        "id": rid,
        "course_id": course_id,
        "name": payload.get("name") or "Untitled chapter",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "description": payload.get("description") or "",
        "description_ar": payload.get("description_ar"),
        "color": payload.get("color") or "green",
        "order": int(payload.get("order") or 1),
        "status": status,
        "test_attached": bool(payload.get("test_attached") or payload.get("testAttached")),
        "test_id": payload.get("test_id") or payload.get("testId"),
    }
    existing = sb_one(sb.table("chapters").select("id").eq("id", rid))
    if existing:
        saved = sb.table("chapters").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("chapters").insert(row).execute().data[0]
    course = sb_one(sb.table("courses").select("id,community_id").eq("id", course_id))
    invalidate_course(course_id, (course or {}).get("community_id"))
    return saved


@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: str, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    existing = sb_one(sb.table("chapters").select("id,course_id").eq("id", chapter_id))
    if not existing:
        raise HTTPException(404, "Chapter not found")
    course_id = existing.get("course_id")
    course = (
        sb_one(sb.table("courses").select("id,community_id").eq("id", course_id))
        if course_id
        else None
    )
    sb.table("chapters").delete().eq("id", chapter_id).execute()
    invalidate_course(course_id, (course or {}).get("community_id"))
    return {"ok": True, "id": chapter_id}
