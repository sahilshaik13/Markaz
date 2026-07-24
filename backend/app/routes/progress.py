from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.auth_utils import current_user
from app.db import get_sb, sb_one, sb_rows

router = APIRouter(tags=["progress"])


class CompleteLessonBody(BaseModel):
    course_id: str
    lesson_id: str


@router.get("/progress")
def get_progress(user: dict = Depends(current_user)):
    lessons = sb_rows(
        lambda: get_sb()
        .table("lesson_progress")
        .select("*")
        .eq("profile_id", user["profile_id"])
    )
    tests = sb_rows(
        lambda: get_sb()
        .table("test_submissions")
        .select("*")
        .eq("profile_id", user["profile_id"])
    )
    started = {row["course_id"] for row in lessons if row.get("course_id")}
    clicks = sb_rows(
        lambda: get_sb()
        .table("click_events")
        .select("target_id")
        .eq("profile_id", user["profile_id"])
        .eq("event", "start_course")
    )
    for row in clicks:
        if row.get("target_id"):
            started.add(row["target_id"])
    return {"lessons": lessons, "tests": tests, "started_courses": sorted(started)}


@router.post("/progress/lessons/complete")
def complete_lesson(body: CompleteLessonBody, user: dict = Depends(current_user)):
    sb = get_sb()
    lesson = sb_one(sb.table("lessons").select("*").eq("id", body.lesson_id))
    if not lesson:
        raise HTTPException(404, "Lesson not found")

    # Sequential gating within chapter: previous lesson must be complete
    siblings = (
        sb.table("lessons")
        .select("id,order")
        .eq("chapter_id", lesson["chapter_id"])
        .order("order")
        .execute()
        .data
        or []
    )
    idx = next((i for i, s in enumerate(siblings) if s["id"] == body.lesson_id), 0)
    if idx > 0:
        prev_id = siblings[idx - 1]["id"]
        prev = sb_one(
            sb.table("lesson_progress")
            .select("id")
            .eq("profile_id", user["profile_id"])
            .eq("course_id", body.course_id)
            .eq("lesson_id", prev_id)
        )
        if not prev:
            raise HTTPException(403, "Complete the previous lesson first.")

    existing = sb_one(
        sb.table("lesson_progress")
        .select("*")
        .eq("profile_id", user["profile_id"])
        .eq("course_id", body.course_id)
        .eq("lesson_id", body.lesson_id)
    )
    if existing:
        return existing
    return (
        sb.table("lesson_progress")
        .insert(
            {
                "profile_id": user["profile_id"],
                "course_id": body.course_id,
                "lesson_id": body.lesson_id,
                "status": "completed",
            }
        )
        .execute()
        .data[0]
    )


@router.get("/progress/course/{course_id}")
def course_progress(course_id: str, user: dict = Depends(current_user)):
    """Return unlock map: lessons sequential; next chapter unlocks when prior chapter lessons done; tests optional."""
    sb = get_sb()
    chapters = (
        sb.table("chapters").select("*").eq("course_id", course_id).order("order").execute().data or []
    )
    progress = (
        sb.table("lesson_progress")
        .select("lesson_id")
        .eq("profile_id", user["profile_id"])
        .eq("course_id", course_id)
        .execute()
        .data
        or []
    )
    done = {p["lesson_id"] for p in progress}
    result_chapters = []
    prev_chapter_complete = True
    # Resolve assessments attached via chapters.test_id or tests.chapter_id
    chapter_ids = [ch["id"] for ch in chapters]
    tests_by_chapter: dict[str, str] = {}
    if chapter_ids:
        for t in (
            sb.table("tests")
            .select("id,chapter_id,status")
            .in_("chapter_id", chapter_ids)
            .execute()
            .data
            or []
        ):
            if t.get("chapter_id"):
                tests_by_chapter[t["chapter_id"]] = t["id"]

    for ch in chapters:
        unlocked = prev_chapter_complete
        lessons = (
            sb.table("lessons").select("id,order,name,status").eq("chapter_id", ch["id"]).order("order").execute().data
            or []
        )
        lessons = [
            les
            for les in lessons
            if str(les.get("status") or "Published").lower() != "draft"
        ]
        lesson_states = []
        prev_done = True
        for les in lessons:
            can_access = unlocked and prev_done
            completed = les["id"] in done
            lesson_states.append(
                {
                    **les,
                    "can_access": can_access,
                    "completed": completed,
                }
            )
            prev_done = completed
        all_done = bool(lessons) and all(l["id"] in done for l in lessons)
        test_id = ch.get("test_id") or tests_by_chapter.get(ch["id"])
        test_optional = {
            "test_id": test_id,
            "optional": True,
            "can_access": unlocked and all_done if test_id else False,
        }
        result_chapters.append(
            {
                **ch,
                "test_id": test_id,
                "unlocked": unlocked,
                "lessons": lesson_states,
                "complete": all_done,
                "test": test_optional,
            }
        )
        prev_chapter_complete = all_done if lessons else prev_chapter_complete
    return {"course_id": course_id, "chapters": result_chapters}
