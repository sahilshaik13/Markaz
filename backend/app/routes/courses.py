from __future__ import annotations

import uuid
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.auth_utils import require_admin
from app.db import get_sb, sb_one

router = APIRouter(tags=["courses"])


class SaveBody(BaseModel):
    community_id: Optional[str] = None
    payload: dict[str, Any] = {}
    action: Optional[str] = "save"


@router.get("/courses")
def list_courses(community_id: Optional[str] = Query(None)):
    sb = get_sb()
    q = sb.table("courses").select("*").order("order")
    if community_id:
        q = q.eq("community_id", community_id)
    return q.execute().data or []


@router.get("/courses/{course_id}")
def get_course(course_id: str):
    sb = get_sb()
    doc = sb_one(sb.table("courses").select("*").eq("id", course_id))
    if not doc:
        raise HTTPException(404, "Course not found")
    chapters = (
        sb.table("chapters").select("*").eq("course_id", course_id).order("order").execute().data or []
    )
    enriched = []
    for ch in chapters:
        lessons = (
            sb.table("lessons").select("*").eq("chapter_id", ch["id"]).order("order").execute().data or []
        )
        enriched.append({**ch, "lessons": lessons, "lessons_count": len(lessons)})
    return {
        **doc,
        "chapters": enriched,
        "chapters_count": len(enriched),
        "lessons_count": sum(len(ch.get("lessons") or []) for ch in enriched),
    }


@router.get("/courses/{course_id}/context")
def course_context(course_id: str, community_id: Optional[str] = Query(None)):
    sb = get_sb()
    if course_id in ("new", "create"):
        if not community_id:
            raise HTTPException(400, "community_id is required for a new course")
        community = sb_one(sb.table("communities").select("*").eq("id", community_id))
        if not community:
            raise HTTPException(404, "Community not found")
        course = {
            "id": "new",
            "community_id": community_id,
            "name": "",
            "description": "",
            "status": "Draft",
            "teacher_id": None,
            "pass_mark": 70,
            "color": "green",
            "icon": "book-open",
            "chapters": [],
        }
        return {
            "course": course,
            "chapters": [],
            "community": community,
            "teachers": [],
        }

    doc = get_course(course_id)
    community = None
    cid = community_id or doc.get("community_id")
    if cid:
        community = sb_one(sb.table("communities").select("*").eq("id", cid))
    chapters = doc.get("chapters") or []
    return {
        "course": doc,
        "chapters": chapters,
        "community": community,
        "teachers": [],
    }


@router.post("/courses/{course_id}/save")
def save_course(course_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    payload = dict(body.payload or {})
    cid = body.community_id or payload.get("community_id")
    if not cid:
        raise HTTPException(400, "community_id required")
    rid = course_id if course_id not in ("new", "create") else f"co-{uuid.uuid4().hex[:10]}"
    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"
    row = {
        "id": rid,
        "community_id": cid,
        "name": payload.get("name") or "Untitled course",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "description": payload.get("description") or "",
        "color": payload.get("color") or "green",
        "status": status,
        "icon": payload.get("icon") or "book-open",
        "pass_mark": int(payload.get("pass_mark") or payload.get("passMark") or 70),
        "order": int(payload.get("order") or 1),
    }
    existing = sb_one(sb.table("courses").select("id").eq("id", rid))
    if existing:
        saved = sb.table("courses").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("courses").insert(row).execute().data[0]
    return saved


@router.delete("/courses/{course_id}")
def delete_course(course_id: str, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    existing = sb_one(sb.table("courses").select("id").eq("id", course_id))
    if not existing:
        raise HTTPException(404, "Course not found")
    sb.table("courses").delete().eq("id", course_id).execute()
    return {"ok": True, "id": course_id}
