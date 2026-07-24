from __future__ import annotations

import uuid
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.auth_utils import require_admin
from app.cache import invalidate_course
from app.db import get_sb, sb_data, sb_execute, sb_one

router = APIRouter(tags=["lessons"])


class SaveBody(BaseModel):
    chapter_id: Optional[str] = None
    payload: dict[str, Any] = {}
    action: Optional[str] = "save"


def _normalize_materials(raw) -> list[dict]:
    if isinstance(raw, dict):
        # Bad rows sometimes stored as {} instead of []
        raw = list(raw.values()) if raw else []
    if not isinstance(raw, list):
        return []
    out: list[dict] = []
    for m in raw:
        if not isinstance(m, dict):
            continue
        path = (m.get("path") or "").strip()
        url = (m.get("url") or "").strip()
        if not path and not url:
            continue
        out.append(
            {
                "id": m.get("id") or path or url,
                "name": m.get("name") or "file",
                "path": path,
                "url": url,
                "type": m.get("type") or "Document",
                "size": m.get("size"),
                "size_label": m.get("size_label") or m.get("size") or "",
                "content_type": m.get("content_type") or "",
                "format": m.get("format") or "",
            }
        )
    return out


def _public_lesson(doc: dict | None) -> dict | None:
    if not doc:
        return None
    out = dict(doc)
    out["materials"] = _normalize_materials(out.get("materials"))
    return out


def _lesson_row(payload: dict, *, chapter_id: str, rid: str, status: str) -> dict:
    bunny_video_id = (payload.get("bunny_video_id") or payload.get("bunnyVideoId") or "").strip() or None
    content = payload.get("content") or bunny_video_id or ""
    return {
        "id": rid,
        "chapter_id": chapter_id,
        "name": payload.get("name") or payload.get("title") or "Untitled lesson",
        "name_ar": payload.get("name_ar") or payload.get("titleAr"),
        "description": payload.get("description") or "",
        "content": content,
        "type": payload.get("type") or "Video",
        "youtube": "",
        "bunny_video_id": bunny_video_id,
        "materials": _normalize_materials(payload.get("materials")),
        "test_id": payload.get("test_id") or payload.get("testId"),
        "order": int(payload.get("order") or 1),
        "status": status,
        "duration_minutes": int(payload.get("duration_minutes") or payload.get("duration") or 10),
    }


@router.get("/lessons")
def list_lessons(chapter_id: Optional[str] = Query(None)):
    sb = get_sb()
    q = sb.table("lessons").select("*").order("order")
    if chapter_id:
        q = q.eq("chapter_id", chapter_id)
    return q.execute().data or []


@router.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str):
    doc = sb_one(build=lambda: get_sb().table("lessons").select("*").eq("id", lesson_id))
    if not doc:
        raise HTTPException(404, "Lesson not found")
    return _public_lesson(doc)


@router.get("/lessons/{lesson_id}/context")
def lesson_context(lesson_id: str, chapter_id: Optional[str] = Query(None)):
    if lesson_id in ("new", "create"):
        if not chapter_id:
            raise HTTPException(400, "chapter_id is required for a new lesson")
        chapter = sb_one(
            build=lambda: get_sb().table("chapters").select("*").eq("id", chapter_id)
        )
        if not chapter:
            raise HTTPException(404, "Chapter not found")
        course_id = chapter["course_id"]
        course = sb_one(
            build=lambda: get_sb().table("courses").select("*").eq("id", course_id)
        )
        lesson = {
            "id": "new",
            "chapter_id": chapter_id,
            "name": "",
            "type": "Video",
            "status": "Draft",
            "bunny_video_id": "",
            "materials": [],
            "description": "",
            "content": "",
            "test_id": chapter.get("test_id"),
        }
        test = None
        tid = chapter.get("test_id")
        if tid:
            test = sb_one(build=lambda tid=tid: get_sb().table("tests").select("*").eq("id", tid))
        return {"lesson": lesson, "chapter": chapter, "course": course, "test": test}

    lesson = sb_one(build=lambda: get_sb().table("lessons").select("*").eq("id", lesson_id))
    if not lesson:
        raise HTTPException(404, "Lesson not found")
    lesson = _public_lesson(lesson)
    ch_id = lesson["chapter_id"]
    chapter = sb_one(build=lambda: get_sb().table("chapters").select("*").eq("id", ch_id))
    course = None
    if chapter:
        course_id = chapter["course_id"]
        course = sb_one(
            build=lambda: get_sb().table("courses").select("*").eq("id", course_id)
        )
    test = None
    test_id = lesson.get("test_id") or (chapter or {}).get("test_id")
    if test_id:
        test = sb_one(
            build=lambda tid=test_id: get_sb().table("tests").select("*").eq("id", tid)
        )
    return {"lesson": lesson, "chapter": chapter, "course": course, "test": test}


@router.post("/lessons/{lesson_id}/save")
def save_lesson(lesson_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):
    payload = dict(body.payload or {})
    rid = lesson_id if lesson_id not in ("new", "create") else f"l-{uuid.uuid4().hex[:10]}"
    existing = sb_one(
        build=lambda: get_sb().table("lessons").select("id,chapter_id").eq("id", rid)
    )

    chapter_id = (
        body.chapter_id
        or payload.get("chapter_id")
        or (existing or {}).get("chapter_id")
    )
    if not chapter_id:
        raise HTTPException(400, "chapter_id required")
    if not sb_one(
        build=lambda: get_sb().table("chapters").select("id").eq("id", chapter_id)
    ):
        raise HTTPException(404, "Chapter not found")

    status = "Published" if body.action == "publish" else (payload.get("status") or "Draft")
    row = _lesson_row(payload, chapter_id=chapter_id, rid=rid, status=status)

    if existing:
        result = sb_execute(lambda: get_sb().table("lessons").update(row).eq("id", rid))
    else:
        result = sb_execute(lambda: get_sb().table("lessons").insert(row))
    data = sb_data(result) or []
    if not data:
        raise HTTPException(500, "Could not save lesson")
    chapter = sb_one(
        build=lambda: get_sb().table("chapters").select("id,course_id").eq("id", chapter_id)
    )
    course_id = (chapter or {}).get("course_id")
    course = (
        sb_one(build=lambda: get_sb().table("courses").select("id,community_id").eq("id", course_id))
        if course_id
        else None
    )
    invalidate_course(course_id, (course or {}).get("community_id"))
    return _public_lesson(data[0])


@router.delete("/lessons/{lesson_id}")
def delete_lesson(lesson_id: str, _admin: dict = Depends(require_admin)):
    existing = sb_one(
        build=lambda: get_sb().table("lessons").select("id,chapter_id").eq("id", lesson_id)
    )
    if not existing:
        raise HTTPException(404, "Lesson not found")
    chapter_id = existing.get("chapter_id")
    chapter = (
        sb_one(build=lambda: get_sb().table("chapters").select("id,course_id").eq("id", chapter_id))
        if chapter_id
        else None
    )
    course_id = (chapter or {}).get("course_id")
    course = (
        sb_one(build=lambda: get_sb().table("courses").select("id,community_id").eq("id", course_id))
        if course_id
        else None
    )
    sb_execute(lambda: get_sb().table("lessons").delete().eq("id", lesson_id))
    invalidate_course(course_id, (course or {}).get("community_id"))
    return {"ok": True, "id": lesson_id}
