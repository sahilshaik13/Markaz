from __future__ import annotations

import uuid
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.auth_utils import current_user, require_admin
from app.db import get_sb, sb_one

router = APIRouter(tags=["tests"])


class SaveBody(BaseModel):
    payload: dict[str, Any] = {}
    questions: Optional[list[dict[str, Any]]] = None
    action: Optional[str] = "save"


class SubmitBody(BaseModel):
    course_id: Optional[str] = None
    answers: dict[str, Any] = {}


_MCQ_TYPES = frozenset(
    {
        "multiple choice",
        "mcq",
        "listen_mcq",
    }
)


def _is_mcq(question: dict) -> bool:
    return str(question.get("type") or "").strip().lower() in _MCQ_TYPES


def _auto_score(questions: list[dict], answers: dict) -> tuple[float, bool, int]:
    """Score from MCQ only. Non-MCQ answers are stored but do not affect the mark."""
    if not questions:
        return 0.0, False, 70
    graded = [q for q in questions if _is_mcq(q)]
    if not graded:
        return 0.0, False, 70
    correct = 0
    for q in graded:
        ans = answers.get(q["id"])
        if ans is not None and str(ans) == str(q.get("correct_answer")):
            correct += 1
    score = round(100.0 * correct / len(graded), 1)
    return score, score >= 70, 70


def _normalize_question(q: dict, order: int) -> dict:
    """Accept CMS builder shape (`text`, `options[].correct`) and API shape (`prompt`, `correct_answer`)."""
    options = q.get("options") or []
    if isinstance(options, str):
        options = []
    correct = q.get("correct_answer") if "correct_answer" in q else q.get("correctAnswer")
    if correct is None:
        for opt in options:
            if isinstance(opt, dict) and opt.get("correct"):
                correct = opt.get("id")
                break
    prompt = (q.get("prompt") or q.get("text") or q.get("question") or "").strip()
    return {
        "id": q.get("id") or f"q-{uuid.uuid4().hex[:10]}",
        "type": q.get("type") or "Multiple Choice",
        "prompt": prompt,
        "prompt_ar": q.get("prompt_ar") or q.get("text_ar"),
        "options": options,
        "correct_answer": correct,
        "order": int(q.get("order") or order),
        "points": int(q.get("points") or 1),
    }


def _apply_attachment(sb, *, test_id: str, chapter_id: Optional[str], lesson_id: Optional[str]) -> None:
    """Keep chapters.test_id / lessons.test_id in sync so the student course outline can show assessments."""
    if chapter_id:
        # Clear previous chapter links to this test
        prev = (
            sb.table("chapters")
            .select("id")
            .eq("test_id", test_id)
            .execute()
            .data
            or []
        )
        for row in prev:
            if row["id"] != chapter_id:
                sb.table("chapters").update({"test_id": None}).eq("id", row["id"]).execute()
        sb.table("chapters").update({"test_id": test_id}).eq("id", chapter_id).execute()
    if lesson_id:
        prev_lessons = (
            sb.table("lessons")
            .select("id")
            .eq("test_id", test_id)
            .execute()
            .data
            or []
        )
        for row in prev_lessons:
            if row["id"] != lesson_id:
                sb.table("lessons").update({"test_id": None}).eq("id", row["id"]).execute()
        sb.table("lessons").update({"test_id": test_id}).eq("id", lesson_id).execute()


@router.get("/tests")
def list_tests():
    return get_sb().table("tests").select("*").execute().data or []


@router.get("/tests/{test_id}")
def get_test(test_id: str):
    sb = get_sb()
    doc = sb_one(sb.table("tests").select("*").eq("id", test_id))
    if not doc:
        raise HTTPException(404, "Test not found")
    questions = (
        sb.table("test_questions").select("*").eq("test_id", test_id).order("order").execute().data or []
    )
    return {**doc, "questions": questions}


@router.get("/tests/{test_id}/context")
def test_context(test_id: str):
    if test_id in ("new", "create"):
        return {
            "test": {
                "id": "new",
                "name": "",
                "description": "",
                "pass_mark": 70,
                "grading_mode": "auto",
                "status": "Draft",
                "questions": [],
            },
            "attachment": {
                "community_id": "",
                "course_id": "",
                "chapter_id": "",
                "lesson_id": "",
            },
        }
    doc = get_test(test_id)
    sb = get_sb()
    chapter_id = doc.get("chapter_id")
    course_id = doc.get("course_id")
    lesson_id = None
    # Prefer chapter that points at this test
    ch = None
    if chapter_id:
        ch = sb_one(sb.table("chapters").select("*").eq("id", chapter_id))
    if not ch:
        ch = sb_one(sb.table("chapters").select("*").eq("test_id", test_id))
        if ch:
            chapter_id = ch["id"]
            course_id = course_id or ch.get("course_id")
    les = sb_one(sb.table("lessons").select("id,chapter_id").eq("test_id", test_id))
    if les:
        lesson_id = les["id"]
        chapter_id = chapter_id or les.get("chapter_id")
    community_id = ""
    if course_id:
        course = sb_one(sb.table("courses").select("community_id").eq("id", course_id))
        community_id = (course or {}).get("community_id") or ""
    return {
        "test": doc,
        "attachment": {
            "community_id": community_id,
            "course_id": course_id or "",
            "chapter_id": chapter_id or "",
            "lesson_id": lesson_id or "",
        },
    }


@router.post("/tests/{test_id}/save")
def save_test(test_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    payload = dict(body.payload or {})
    att = payload.get("attachment") if isinstance(payload.get("attachment"), dict) else {}
    chapter_id = payload.get("chapter_id") or payload.get("chapterId") or att.get("chapter_id") or None
    course_id = payload.get("course_id") or payload.get("courseId") or att.get("course_id") or None
    lesson_id = payload.get("lesson_id") or payload.get("lessonId") or att.get("lesson_id") or None

    if not course_id and chapter_id:
        ch = sb_one(sb.table("chapters").select("course_id").eq("id", chapter_id))
        course_id = (ch or {}).get("course_id")

    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"

    rid = test_id if test_id not in ("new", "create") else f"test-{uuid.uuid4().hex[:10]}"
    row = {
        "id": rid,
        "chapter_id": chapter_id,
        "course_id": course_id,
        "name": payload.get("name") or "Untitled test",
        "name_ar": payload.get("name_ar"),
        "description": payload.get("description") or "",
        "pass_mark": int(payload.get("pass_mark") or 70),
        "grading_mode": payload.get("grading_mode") or payload.get("grading_type") or "auto",
        "status": status,
    }
    existing = sb_one(sb.table("tests").select("id").eq("id", rid))
    if existing:
        sb.table("tests").update(row).eq("id", rid).execute()
    else:
        sb.table("tests").insert(row).execute()

    if body.questions is not None:
        sb.table("test_questions").delete().eq("test_id", rid).execute()
        qrows = []
        for i, q in enumerate(body.questions or []):
            if not isinstance(q, dict):
                continue
            norm = _normalize_question(q, i + 1)
            qrows.append({"test_id": rid, **norm})
        if qrows:
            sb.table("test_questions").insert(qrows).execute()

    try:
        # Chapter assessments only — do not attach tests to individual lessons.
        _apply_attachment(sb, test_id=rid, chapter_id=chapter_id, lesson_id=None)
        if lesson_id:
            sb.table("lessons").update({"test_id": None}).eq("id", lesson_id).execute()
    except Exception as exc:  # noqa: BLE001
        print(f"[tests] attachment sync warning: {exc}")

    return get_test(rid)


@router.post("/tests/{test_id}/submit")
def submit_test(test_id: str, body: SubmitBody, user: dict = Depends(current_user)):
    sb = get_sb()
    test = get_test(test_id)
    score, passed, _ = _auto_score(test.get("questions") or [], body.answers or {})
    pass_mark = int(test.get("pass_mark") or 70)
    passed = score >= pass_mark
    row = (
        sb.table("test_submissions")
        .insert(
            {
                "profile_id": user["profile_id"],
                "test_id": test_id,
                "course_id": body.course_id or test.get("course_id"),
                "answers": body.answers or {},
                "score": score,
                "passed": passed,
            }
        )
        .execute()
        .data[0]
    )
    return row
