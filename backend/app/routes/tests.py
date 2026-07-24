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


class SubmitBody(BaseModel):
    course_id: Optional[str] = None
    answers: dict[str, Any] = {}


def _auto_score(questions: list[dict], answers: dict) -> tuple[float, bool, int]:
    if not questions:
        return 0.0, False, 70
    graded = [q for q in questions if q.get("type") in ("Multiple Choice", "True / False", "Matching")]
    if not graded:
        return 100.0, True, 70
    correct = 0
    for q in graded:
        ans = answers.get(q["id"])
        if ans is not None and str(ans) == str(q.get("correct_answer")):
            correct += 1
    score = round(100.0 * correct / len(graded), 1)
    return score, score >= 70, 70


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
            "id": "new",
            "name": "",
            "description": "",
            "pass_mark": 70,
            "grading_mode": "auto",
            "status": "Draft",
            "questions": [],
        }
    return get_test(test_id)


@router.post("/tests/{test_id}/save")
def save_test(test_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    payload = dict(body.payload or {})
    rid = test_id if test_id not in ("new", "create") else f"test-{uuid.uuid4().hex[:10]}"
    row = {
        "id": rid,
        "chapter_id": payload.get("chapter_id") or payload.get("chapterId"),
        "course_id": payload.get("course_id") or payload.get("courseId"),
        "name": payload.get("name") or "Untitled test",
        "name_ar": payload.get("name_ar"),
        "description": payload.get("description") or "",
        "pass_mark": int(payload.get("pass_mark") or 70),
        "grading_mode": payload.get("grading_mode") or "auto",
        "status": payload.get("status") or "Published",
    }
    existing = sb_one(sb.table("tests").select("id").eq("id", rid))
    if existing:
        saved = sb.table("tests").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("tests").insert(row).execute().data[0]

    if body.questions is not None:
        sb.table("test_questions").delete().eq("test_id", rid).execute()
        qrows = []
        for i, q in enumerate(body.questions):
            qrows.append(
                {
                    "id": q.get("id") or f"q-{uuid.uuid4().hex[:10]}",
                    "test_id": rid,
                    "type": q.get("type") or "Multiple Choice",
                    "prompt": q.get("prompt") or q.get("question") or "",
                    "prompt_ar": q.get("prompt_ar"),
                    "options": q.get("options") or [],
                    "correct_answer": q.get("correct_answer") or q.get("correctAnswer"),
                    "order": int(q.get("order") or i + 1),
                    "points": int(q.get("points") or 1),
                }
            )
        if qrows:
            sb.table("test_questions").insert(qrows).execute()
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
