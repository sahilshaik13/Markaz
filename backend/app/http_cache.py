"""Shared helpers for Cache-Control and student-safe payloads."""
from __future__ import annotations

from copy import deepcopy
from typing import Any, Optional


# Paths that must never be shared via CDN / edge cache
_PRIVATE_PREFIXES = (
    "/api/me",
    "/api/progress",
    "/api/events",
    "/api/auth",
    "/api/students",
    "/api/admins",
    "/api/bunny",
    "/api/media",
)


def cache_control_for(path: str, *, has_auth: bool) -> str:
    if has_auth:
        return "private, no-store"
    if any(path.startswith(p) for p in _PRIVATE_PREFIXES):
        return "private, no-store"
    # Infrequently-changing public content trees
    if path.startswith(
        (
            "/api/courses",
            "/api/chapters",
            "/api/lessons",
            "/api/communities",
            "/api/tests",
            "/api/live-classes",
            "/api/overview",
        )
    ):
        return "public, s-maxage=60, stale-while-revalidate=300"
    return "private, no-store"


_AUDIT_KEYS = ("created_at", "updated_at")


def trim_lesson_for_student(lesson: dict[str, Any]) -> dict[str, Any]:
    keep = (
        "id",
        "chapter_id",
        "name",
        "name_ar",
        "description",
        "content",
        "order",
        "status",
        "duration_minutes",
        "type",
        "bunny_video_id",
        "materials",
        "test_id",
        "youtube",
    )
    return {k: lesson[k] for k in keep if k in lesson}


def trim_course_tree_for_student(doc: dict[str, Any]) -> dict[str, Any]:
    """Drop audit/admin-ish fields from a course tree payload for student clients."""
    out = deepcopy(doc)
    for k in _AUDIT_KEYS:
        out.pop(k, None)
    chapters = []
    for ch in out.get("chapters") or []:
        ch2 = {k: v for k, v in ch.items() if k not in _AUDIT_KEYS}
        ch2["lessons"] = [trim_lesson_for_student(les) for les in (ch.get("lessons") or [])]
        if ch2.get("test"):
            t = ch2["test"]
            ch2["test"] = {
                k: t[k]
                for k in ("id", "chapter_id", "name", "name_ar", "status", "pass_mark")
                if k in t
            }
        chapters.append(ch2)
    out["chapters"] = chapters
    return out
