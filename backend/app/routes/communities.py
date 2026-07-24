from __future__ import annotations

import re
import uuid
from copy import deepcopy
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.auth_utils import current_user, optional_user, require_admin
from app.cache import (
    cache_get,
    cache_set,
    community_tree_key,
    invalidate_course,
)
from app.db import get_sb, sb_data, sb_execute, sb_one, sb_row, sb_rows

router = APIRouter(tags=["communities"])


class CommunityPayload(BaseModel):
    name: str = Field(min_length=1)
    name_ar: Optional[str] = None
    language: Optional[str] = "English"
    gender: Optional[str] = "Mixed"
    icon: Optional[str] = "mosque"
    color: Optional[str] = "green"
    description: Optional[str] = ""
    description_ar: Optional[str] = None
    for_converts: Optional[bool] = False
    approval_required: Optional[bool] = False
    status: Optional[str] = "Published"


class SaveBody(BaseModel):
    payload: dict[str, Any]
    action: Optional[str] = "save"


def _slug(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "community"
    return f"c-{base[:40]}-{uuid.uuid4().hex[:6]}"


def _can_join(profile: dict, community: dict) -> tuple[bool, str]:
    g = (community.get("gender") or "Mixed").strip()
    pg = (profile.get("gender") or "male").lower()
    if g == "Women Only" and pg != "female":
        return False, "This community is for women only."
    if g == "Men Only" and pg != "male":
        return False, "This community is for men only."
    return True, ""


def _suggest_score(profile: dict, community: dict) -> int:
    score = 0
    pg = (profile.get("gender") or "male").lower()
    g = community.get("gender") or "Mixed"
    if g == "Mixed":
        score += 1
    if g == "Women Only" and pg == "female":
        score += 5
    if g == "Men Only" and pg == "male":
        score += 5
    if profile.get("is_convert") and community.get("for_converts"):
        score += 4
    lang = (profile.get("language") or "en").lower()
    cl = (community.get("language") or "").lower()
    if lang in ("hi", "ur", "hindi") and "hindi" in cl:
        score += 3
    return score


@router.get("/communities")
def list_communities(user: Optional[dict] = Depends(optional_user)):
    rows = sb_rows(lambda: get_sb().table("communities").select("*").order("name"))
    suggested = []
    if user:
        profile = sb_row(
            lambda: get_sb()
            .table("profiles")
            .select("*")
            .eq("id", user["profile_id"])
            .limit(1)
        )
        if not profile:
            return {"communities": rows, "suggested_ids": []}
        ms = sb_rows(
            lambda: get_sb()
            .table("community_memberships")
            .select("community_id,status")
            .eq("profile_id", user["profile_id"])
        )
        memberships = {m["community_id"]: m["status"] for m in ms}
        ranked = sorted(rows, key=lambda c: _suggest_score(profile, c), reverse=True)
        suggested = [c["id"] for c in ranked if _suggest_score(profile, c) >= 3][:6]
        for c in rows:
            ok, reason = _can_join(profile, c)
            c["can_join"] = ok
            c["join_blocked_reason"] = None if ok else reason
            c["membership_status"] = memberships.get(c["id"])
            c["suggested"] = c["id"] in suggested
    return {"communities": rows, "suggested_ids": suggested}


@router.get("/communities/{community_id}")
def get_community(community_id: str):
    key = community_tree_key(community_id)
    cached = cache_get(key)
    if cached is not None:
        return deepcopy(cached)

    doc = sb_one(
        build=lambda: get_sb().table("communities").select("*").eq("id", community_id)
    )
    if not doc:
        raise HTTPException(404, "Community not found")
    courses = (
        sb_execute(
            lambda: get_sb()
            .table("courses")
            .select("*")
            .eq("community_id", community_id)
            .order("order")
        ).data
        or []
    )
    course_ids = [c["id"] for c in courses]
    chapters_by_course: dict[str, list] = {cid: [] for cid in course_ids}
    if course_ids:
        all_chapters = (
            sb_execute(
                lambda: get_sb()
                .table("chapters")
                .select("id,course_id")
                .in_("course_id", course_ids)
            ).data
            or []
        )
        for ch in all_chapters:
            chapters_by_course.setdefault(ch["course_id"], []).append(ch)

    chapter_ids = [ch["id"] for chs in chapters_by_course.values() for ch in chs]
    lessons_by_chapter: dict[str, list] = {cid: [] for cid in chapter_ids}
    if chapter_ids:
        all_lessons = (
            sb_execute(
                lambda: get_sb()
                .table("lessons")
                .select("id,status,chapter_id")
                .in_("chapter_id", chapter_ids)
            ).data
            or []
        )
        for les in all_lessons:
            lessons_by_chapter.setdefault(les["chapter_id"], []).append(les)

    enriched = []
    for course in courses:
        chapters = chapters_by_course.get(course["id"]) or []
        lessons = []
        for ch in chapters:
            lessons.extend(lessons_by_chapter.get(ch["id"]) or [])
        if str(course.get("status") or "").lower() == "published":
            lessons_count = sum(
                1
                for les in lessons
                if str(les.get("status") or "Published").lower() != "draft"
            )
        else:
            lessons_count = len(lessons)
        enriched.append(
            {
                **course,
                "chapters_count": len(chapters),
                "lessons_count": lessons_count,
            }
        )
    payload = {**doc, "courses": enriched}
    cache_set(key, deepcopy(payload))
    return payload


@router.get("/communities/{community_id}/context")
def community_context(community_id: str):
    return get_community(community_id)


@router.post("/communities/{community_id}/save")
def save_community(community_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    payload = dict(body.payload or {})
    cid = community_id if community_id not in ("new", "create") else _slug(payload.get("name") or "community")
    row = {
        "id": cid,
        "name": payload.get("name") or "Untitled",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "language": payload.get("language") or "English",
        "gender": payload.get("gender") or "Mixed",
        "icon": payload.get("icon") or "mosque",
        "color": payload.get("color") or "green",
        "description": payload.get("description") or "",
        "description_ar": payload.get("description_ar") or payload.get("descriptionAr"),
        "for_converts": bool(payload.get("for_converts") or payload.get("forConverts")),
        # Join is automatic for eligible students — approval queue removed.
        "approval_required": False,
        "invite_link": payload.get("invite_link")
        or f"https://markazalsalam.academy/join/{cid}",
        "status": payload.get("status") or "Published",
    }
    existing = sb_one(sb.table("communities").select("id").eq("id", cid))
    if existing:
        saved = sb.table("communities").update(row).eq("id", cid).execute().data[0]
    else:
        saved = sb.table("communities").insert(row).execute().data[0]
    invalidate_course(None, cid)
    return saved


@router.delete("/communities/{community_id}")
def delete_community(community_id: str, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    existing = sb_one(sb.table("communities").select("id").eq("id", community_id))
    if not existing:
        raise HTTPException(404, "Community not found")
    sb.table("communities").delete().eq("id", community_id).execute()
    invalidate_course(None, community_id)
    return {"ok": True, "id": community_id}


@router.post("/communities/{community_id}/join")
def join_community(community_id: str, user: dict = Depends(current_user)):
    sb = get_sb()
    community = sb_one(sb.table("communities").select("*").eq("id", community_id))
    if not community:
        raise HTTPException(404, "Community not found")
    profile = sb_row(
        lambda: get_sb()
        .table("profiles")
        .select("*")
        .eq("id", user["profile_id"])
        .limit(1)
    )
    if not profile:
        raise HTTPException(401, "Profile not found — please sign in again.")
    ok, reason = _can_join(profile, community)
    if not ok:
        raise HTTPException(403, reason)

    # Automatic join for eligible students (gender / audience rules only).
    status = "joined"
    existing = sb_one(
        sb.table("community_memberships")
        .select("*")
        .eq("profile_id", user["profile_id"])
        .eq("community_id", community_id)
    )
    if existing:
        # Promote any legacy pending/rejected rows to joined.
        if existing.get("status") != "joined":
            updated = (
                sb.table("community_memberships")
                .update({"status": status})
                .eq("id", existing["id"])
                .execute()
            )
            data = sb_data(updated) or []
            return data[0] if data else {**existing, "status": status}
        return existing

    inserted = (
        sb.table("community_memberships")
        .insert(
            {
                "profile_id": user["profile_id"],
                "community_id": community_id,
                "status": status,
            }
        )
        .execute()
    )
    data = sb_data(inserted) or []
    if not data:
        raise HTTPException(500, "Could not join community")
    return data[0]
