"""CMS People: list/delete students and admins (no teachers)."""
from __future__ import annotations

from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response

from app.auth_utils import require_admin
from app.db import get_sb, sb_one

router = APIRouter(tags=["users"])


def _accounts_by_role(role: str) -> list[dict[str, Any]]:
    sb = get_sb()
    rows = (
        sb.table("demo_accounts")
        .select("email,role,profile_id,created_at")
        .eq("role", role)
        .execute()
        .data
        or []
    )
    return rows


def _profile_map(profile_ids: list[str]) -> dict[str, dict]:
    if not profile_ids:
        return {}
    sb = get_sb()
    profiles = (
        sb.table("profiles")
        .select("id,email,display_name,gender,language,onboarding_complete,created_at")
        .in_("id", profile_ids)
        .execute()
        .data
        or []
    )
    return {p["id"]: p for p in profiles}


def _lesson_totals_by_community(community_ids: list[str]) -> dict[str, set[str]]:
    """Map community_id → set of published lesson ids (batched)."""
    if not community_ids:
        return {}
    sb = get_sb()
    courses = (
        sb.table("courses")
        .select("id,community_id,status")
        .in_("community_id", community_ids)
        .execute()
        .data
        or []
    )
    course_to_community = {}
    course_ids = []
    for c in courses:
        if str(c.get("status") or "Published").lower() == "draft":
            continue
        course_ids.append(c["id"])
        course_to_community[c["id"]] = c["community_id"]
    if not course_ids:
        return {cid: set() for cid in community_ids}

    chapters = (
        sb.table("chapters").select("id,course_id").in_("course_id", course_ids).execute().data or []
    )
    chapter_to_community = {}
    chapter_ids = []
    for ch in chapters:
        chapter_ids.append(ch["id"])
        chapter_to_community[ch["id"]] = course_to_community.get(ch["course_id"])

    lessons = (
        sb.table("lessons")
        .select("id,status,chapter_id")
        .in_("chapter_id", chapter_ids)
        .execute()
        .data
        or []
    )
    out: dict[str, set[str]] = {cid: set() for cid in community_ids}
    for les in lessons:
        if str(les.get("status") or "Published").lower() == "draft":
            continue
        cid = chapter_to_community.get(les["chapter_id"])
        if cid:
            out.setdefault(cid, set()).add(les["id"])
    return out


def _student_row(
    account: dict,
    profile: Optional[dict],
    memberships: list[dict],
    communities: dict[str, dict],
    lesson_ids_by_community: dict[str, set[str]],
    completed_by_profile: dict[str, set[str]],
) -> dict:
    pid = account.get("profile_id")
    joined = [
        m
        for m in memberships
        if m.get("profile_id") == pid and m.get("status") == "joined"
    ]
    community_list = []
    for m in joined:
        cid = m.get("community_id")
        c = communities.get(cid) or {}
        community_list.append({"id": cid, "name": c.get("name") or cid})
    community_ids = [c["id"] for c in community_list]

    lesson_universe: set[str] = set()
    for cid in community_ids:
        lesson_universe |= lesson_ids_by_community.get(cid) or set()
    total = len(lesson_universe)
    done_set = completed_by_profile.get(pid) or set()
    completed = sum(1 for lid in lesson_universe if lid in done_set)
    percent = round(100.0 * completed / total) if total else 0
    label = f"{completed}/{total} lessons"

    name = (profile or {}).get("display_name") or (account.get("email") or "").split("@")[0]
    return {
        "id": pid,
        "account_email": account.get("email"),
        "email": (profile or {}).get("email") or account.get("email"),
        "name": name,
        "role": "student",
        "communities": community_list,
        "community_id": community_list[0]["id"] if community_list else None,
        "community": community_list[0] if community_list else None,
        "community_label": ", ".join(c["name"] for c in community_list) if community_list else "—",
        "progress": percent,
        "progress_completed": completed,
        "progress_total": total,
        "progress_label": label,
        "onboarding_complete": bool((profile or {}).get("onboarding_complete")),
        "created_at": (profile or {}).get("created_at") or account.get("created_at"),
    }


@router.get("/students")
def list_students(
    response: Response,
    _admin: dict = Depends(require_admin),
    limit: Optional[int] = Query(None, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    sb = get_sb()
    accounts = _accounts_by_role("student")
    profile_ids = [a["profile_id"] for a in accounts if a.get("profile_id")]
    profiles = _profile_map(profile_ids)

    memberships = []
    if profile_ids:
        memberships = (
            sb.table("community_memberships")
            .select("profile_id,community_id,status")
            .in_("profile_id", profile_ids)
            .execute()
            .data
            or []
        )
    community_ids = list({m["community_id"] for m in memberships if m.get("community_id")})
    communities: dict[str, dict] = {}
    if community_ids:
        for c in (
            sb.table("communities").select("id,name,name_ar").in_("id", community_ids).execute().data or []
        ):
            communities[c["id"]] = c

    lesson_ids_by_community = _lesson_totals_by_community(community_ids)

    completed_by_profile: dict[str, set[str]] = {pid: set() for pid in profile_ids}
    if profile_ids:
        progress_rows = (
            sb.table("lesson_progress")
            .select("profile_id,lesson_id")
            .in_("profile_id", profile_ids)
            .execute()
            .data
            or []
        )
        for row in progress_rows:
            pid = row.get("profile_id")
            lid = row.get("lesson_id")
            if pid and lid:
                completed_by_profile.setdefault(pid, set()).add(lid)

    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        if not pid:
            continue
        out.append(
            _student_row(
                acc,
                profiles.get(pid),
                memberships,
                communities,
                lesson_ids_by_community,
                completed_by_profile,
            )
        )
    out.sort(key=lambda r: (r.get("name") or "").lower())
    response.headers["X-Total-Count"] = str(len(out))
    if limit is not None:
        return out[offset : offset + limit]
    return out


@router.delete("/students/{profile_id}")
def delete_student(profile_id: str, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "student")
    )
    if not account:
        profile = sb_one(sb.table("profiles").select("id").eq("id", profile_id))
        if not profile:
            raise HTTPException(404, "Student not found")
    else:
        sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "student").execute()

    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


@router.get("/admins")
def list_admins(
    response: Response,
    _admin: dict = Depends(require_admin),
    limit: Optional[int] = Query(None, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    accounts = _accounts_by_role("admin")
    profile_ids = [a["profile_id"] for a in accounts if a.get("profile_id")]
    profiles = _profile_map(profile_ids)
    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        profile = profiles.get(pid) if pid else None
        name = (profile or {}).get("display_name") or (acc.get("email") or "").split("@")[0]
        out.append(
            {
                "id": pid,
                "email": (profile or {}).get("email") or acc.get("email"),
                "name": name,
                "role": "admin",
                "created_at": (profile or {}).get("created_at") or acc.get("created_at"),
            }
        )
    out.sort(key=lambda r: (r.get("name") or "").lower())
    response.headers["X-Total-Count"] = str(len(out))
    if limit is not None:
        return out[offset : offset + limit]
    return out


@router.delete("/admins/{profile_id}")
def delete_admin(profile_id: str, admin: dict = Depends(require_admin)):
    if str(admin.get("profile_id")) == str(profile_id):
        raise HTTPException(400, "You cannot delete your own admin account")
    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "admin")
    )
    if not account:
        raise HTTPException(404, "Admin not found")
    sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "admin").execute()
    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


@router.get("/teachers")
def list_teachers(_admin: dict = Depends(require_admin)):
    return []
