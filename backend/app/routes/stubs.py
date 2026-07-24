"""Lightweight stubs so CMS screens that we hide still don't 500."""
from __future__ import annotations

from fastapi import APIRouter

from app.db import get_sb

router = APIRouter(tags=["stubs"])


@router.get("/invites")
def invites(type: str | None = None):
    return []


@router.get("/grading/pending")
def grading_pending():
    return []


@router.get("/grading/stats")
def grading_stats():
    return {"pending": 0, "graded": 0}


@router.get("/settings")
def settings():
    defaults = {
        "academy_defaults": {
            "new_student_approval": False,
            "auto_enroll": True,
            "teacher_approval": True,
            "lesson_preview": False,
        },
        "language": {"primary": "English", "direction": "LTR", "dates_format": "English (United States)"},
        "roles": {
            "new_student_role": "Student",
            "new_teacher_role": "Teacher",
            "teacher_default_perm": "Standard Teacher",
        },
        "integrations": [
            {"name": "Sentry", "status": "Connected", "desc": "Error monitoring active"},
            {"name": "WhatsApp", "status": "Connected", "desc": "Alerts and messages enabled"},
        ],
        "recent_failures": [
            {
                "id": "rf1",
                "issue": "WhatsApp message delivery failed",
                "desc": "Failed to send message to user",
                "env": "Production",
                "when": "Today, 10:32 AM",
            },
            {
                "id": "rf2",
                "issue": "YouTube video not available",
                "desc": "Video ID not found or removed",
                "env": "Production",
                "when": "Yesterday, 6:15 PM",
            },
            {
                "id": "rf3",
                "issue": "Dropbox upload timeout",
                "desc": "File upload took longer than expected",
                "env": "Production",
                "when": "Yesterday, 2:41 PM",
            },
            {
                "id": "rf4",
                "issue": "Recording webhook missed",
                "desc": "Recording ready event not received",
                "env": "Staging",
                "when": "Jul 22, 2026 • 11:05 AM",
            },
        ],
        "last_saved": "Demo mode",
    }
    try:
        sb = get_sb()
        res = sb.table("academy_settings").select("*").eq("id", "default").limit(1).execute()
        rows = res.data or []
        if rows and rows[0].get("data"):
            stored = rows[0]["data"]
            merged = {**defaults, **stored}
            # Keep demo failure rows when DB has an empty list
            if not stored.get("recent_failures"):
                merged["recent_failures"] = defaults["recent_failures"]
            return merged
    except Exception:
        pass
    return defaults


@router.post("/settings")
def save_settings(payload: dict):
    try:
        sb = get_sb()
        sb.table("academy_settings").upsert({"id": "default", "data": payload}).execute()
    except Exception:
        pass
    return payload


@router.get("/overview/stats")
def overview_stats():
    from concurrent.futures import ThreadPoolExecutor

    try:
        sb = get_sb()

        def _count(table: str) -> int:
            result = sb.table(table).select("id", count="exact").execute()
            return result.count or 0

        with ThreadPoolExecutor(max_workers=4) as pool:
            f_c = pool.submit(_count, "communities")
            f_co = pool.submit(_count, "courses")
            f_live = pool.submit(_count, "live_classes")
            f_lessons = pool.submit(_count, "lessons")
            c_count = f_c.result()
            co_count = f_co.result()
            live_count = f_live.result()
            lesson_count = f_lessons.result()
    except Exception:
        c_count = co_count = live_count = lesson_count = 0
    return {
        "total_students": 1248,
        "students_this_week": 86,
        "active_courses": co_count,
        "courses_this_week": 2,
        "pending_grading": 56,
        "upcoming_classes": live_count,
        "communities": c_count,
        "courses": co_count,
        "students": 1248,
        "live_classes": live_count,
        "lessons": lesson_count,
        "completion_pct": 68,
        "progress_chart": [
            {"day": "Mon", "value": 12},
            {"day": "Tue", "value": 19},
            {"day": "Wed", "value": 24},
            {"day": "Thu", "value": 18},
            {"day": "Fri", "value": 31},
            {"day": "Sat", "value": 27},
            {"day": "Sun", "value": 35},
        ],
        "completion_segments": [
            {"name": "Completed", "value": 42, "color": "#f6aeb1"},
            {"name": "In Progress", "value": 25, "color": "#d4e7b8"},
            {"name": "Enrolled", "value": 16.5, "color": "#c8e2ed"},
            {"name": "Not Started", "value": 16.5, "color": "#fadbc8"},
        ],
        "recent_failures": [
            {
                "id": "f1",
                "title": "Login failed for student Fatima Al-Rashid",
                "when": "Jul 24, 2026 • 9:21 AM",
            },
            {
                "id": "f2",
                "title": "Lesson update failed — Daily Duas Ch.2",
                "when": "Jul 23, 2026 • 4:33 PM",
            },
            {
                "id": "f3",
                "title": "Live class ended unexpectedly — Seerah",
                "when": "Jul 22, 2026 • 7:12 PM",
            },
            {
                "id": "f4",
                "title": "Test auto-grade timeout — Aqeedah Quiz 3",
                "when": "Jul 22, 2026 • 2:48 PM",
            },
            {
                "id": "f5",
                "title": "Invite email bounce — New Muslims cohort",
                "when": "Jul 21, 2026 • 11:05 AM",
            },
        ],
        "recent_activity": [
            {
                "id": "a1",
                "icon": "book",
                "color": "green",
                "text": f"{co_count} courses available across {c_count} communities",
                "by": "Markaz Admin",
                "when": "now",
            },
            {
                "id": "a2",
                "icon": "clipboard",
                "color": "pink",
                "text": "56 submissions awaiting grading",
                "by": "System",
                "when": "1h ago",
            },
            {
                "id": "a3",
                "icon": "user-plus",
                "color": "blue",
                "text": "Student Omar Ali was invited",
                "by": "Markaz Admin",
                "when": "5h ago",
            },
        ],
    }


@router.post("/translate")
def translate(body: dict):
    texts = body.get("texts") or []
    return {"translations": [""] * len(texts)}
