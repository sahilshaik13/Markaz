"""CMS People: list/delete students and admins (no teachers)."""
from __future__ import annotations

from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException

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


def _student_progress(profile_id: str, community_ids: list[str]) -> tuple[int, int, int, str]:
    """Return (percent, completed, total, label) for lessons in joined communities."""
    sb = get_sb()
    if not community_ids:
        return 0, 0, 0, "0/0 lessons"

    courses = (
        sb.table("courses")
        .select("id,status")
        .in_("community_id", community_ids)
        .execute()
        .data
        or []
    )
    course_ids = [
        c["id"]
        for c in courses
        if str(c.get("status") or "Published").lower() != "draft"
    ]
    if not course_ids:
        return 0, 0, 0, "0/0 lessons"

    chapters = (
        sb.table("chapters").select("id").in_("course_id", course_ids).execute().data or []
    )
    chapter_ids = [c["id"] for c in chapters]
    if not chapter_ids:
        return 0, 0, 0, "0/0 lessons"

    lessons = (
        sb.table("lessons")
        .select("id,status")
        .in_("chapter_id", chapter_ids)
        .execute()
        .data
        or []
    )
    lesson_ids = [
        les["id"]
        for les in lessons
        if str(les.get("status") or "Published").lower() != "draft"
    ]
    total = len(lesson_ids)
    if total == 0:
        return 0, 0, 0, "0/0 lessons"

    progress_rows = (
        sb.table("lesson_progress")
        .select("lesson_id")
        .eq("profile_id", profile_id)
        .execute()
        .data
        or []
    )
    done_set = {p["lesson_id"] for p in progress_rows}
    completed = sum(1 for lid in lesson_ids if lid in done_set)
    percent = round(100.0 * completed / total) if total else 0
    return percent, completed, total, f"{completed}/{total} lessons"


def _student_row(account: dict, profile: Optional[dict], memberships: list[dict], communities: dict[str, dict]) -> dict:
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
    percent, completed, total, label = _student_progress(pid, community_ids)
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
def list_students(_admin: dict = Depends(require_admin)):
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

    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        if not pid:
            continue
        out.append(_student_row(acc, profiles.get(pid), memberships, communities))
    out.sort(key=lambda r: (r.get("name") or "").lower())
    return out


@router.delete("/students/{profile_id}")
def delete_student(profile_id: str, _admin: dict = Depends(require_admin)):
    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "student")
    )
    if not account:
        # Also allow delete by matching profile even if role row missing
        profile = sb_one(sb.table("profiles").select("id").eq("id", profile_id))
        if not profile:
            raise HTTPException(404, "Student not found")
    else:
        sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "student").execute()

    # Cascades should clear memberships/progress; delete profile explicitly
    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


@router.get("/admins")
def list_admins(_admin: dict = Depends(require_admin)):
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


# Keep empty teachers list so old CMS calls don't 500
@router.get("/teachers")
def list_teachers(_admin: dict = Depends(require_admin)):
    return []
