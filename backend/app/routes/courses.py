from __future__ import annotations

import uuid
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.auth_utils import require_admin
from app.db import get_sb, sb_execute, sb_one

router = APIRouter(tags=["courses"])


class SaveBody(BaseModel):
    community_id: Optional[str] = None
    payload: dict[str, Any] = {}
    action: Optional[str] = "save"


@router.get("/courses")
def list_courses(community_id: Optional[str] = Query(None)):
    def build():
        q = get_sb().table("courses").select("*").order("order")
        if community_id:
            q = q.eq("community_id", community_id)
        return q

    return sb_execute(build).data or []


@router.get("/courses/{course_id}")
def get_course(course_id: str):
    doc = sb_one(build=lambda: get_sb().table("courses").select("*").eq("id", course_id))
    if not doc:
        raise HTTPException(404, "Course not found")
    chapters = (
        sb_execute(
            lambda: get_sb()
            .table("chapters")
            .select("*")
            .eq("course_id", course_id)
            .order("order")
        ).data
        or []
    )
    chapter_ids = [ch["id"] for ch in chapters]
    tests_by_chapter: dict[str, dict] = {}
    if chapter_ids:
        linked = (
            sb_execute(
                lambda: get_sb()
                .table("tests")
                .select("id,chapter_id,name,name_ar,status")
                .in_("chapter_id", chapter_ids)
            ).data
            or []
        )
        for t in linked:
            cid = t.get("chapter_id")
            if not cid:
                continue
            prev = tests_by_chapter.get(cid)
            if not prev or str(t.get("status") or "").lower() == "published":
                tests_by_chapter[cid] = t
        by_course = (
            sb_execute(
                lambda: get_sb()
                .table("tests")
                .select("id,chapter_id,name,name_ar,status")
                .eq("course_id", course_id)
            ).data
            or []
        )
        for t in by_course:
            cid = t.get("chapter_id")
            if cid and cid not in tests_by_chapter:
                tests_by_chapter[cid] = t

    lessons_by_chapter: dict[str, list] = {cid: [] for cid in chapter_ids}
    if chapter_ids:
        all_lessons = (
            sb_execute(
                lambda: get_sb()
                .table("lessons")
                .select("*")
                .in_("chapter_id", chapter_ids)
                .order("order")
            ).data
            or []
        )
        for les in all_lessons:
            lessons_by_chapter.setdefault(les["chapter_id"], []).append(les)

    enriched = []
    for ch in chapters:
        lessons = list(lessons_by_chapter.get(ch["id"]) or [])
        # Student outline: hide pure Draft lessons when the course is Published
        if str(doc.get("status") or "").lower() == "published":
            lessons = [
                les
                for les in lessons
                if str(les.get("status") or "Published").lower() != "draft"
            ]
        test_id = ch.get("test_id")
        linked_test = tests_by_chapter.get(ch["id"])
        if not test_id and linked_test:
            test_id = linked_test.get("id")
        enriched.append(
            {
                **ch,
                "test_id": test_id,
                "test": linked_test,
                "lessons": lessons,
                "lessons_count": len(lessons),
            }
        )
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
