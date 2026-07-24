from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.auth_utils import current_user
from app.db import get_sb, sb_one, sb_row, sb_rows

router = APIRouter(tags=["me"])


class MePatch(BaseModel):
    display_name: Optional[str] = None
    gender: Optional[str] = None
    is_convert: Optional[bool] = None
    language: Optional[str] = None
    onboarding_complete: Optional[bool] = None


SEGREGATION_FIELDS = ("gender", "is_convert")


@router.get("/me")
def get_me(user: dict = Depends(current_user)):
    profile = sb_row(
        lambda: get_sb()
        .table("profiles")
        .select("*")
        .eq("id", user["profile_id"])
        .limit(1)
    )
    if not profile:
        raise HTTPException(401, "Profile not found — please sign in again.")
    memberships = sb_rows(
        lambda: get_sb()
        .table("community_memberships")
        .select("*, communities(*)")
        .eq("profile_id", user["profile_id"])
    )
    locked = bool(profile.get("onboarding_complete"))
    return {
        "profile": profile,
        "role": user["role"],
        "memberships": memberships,
        "segregation_locked": locked,
    }


@router.patch("/me")
def patch_me(body: MePatch, user: dict = Depends(current_user)):
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    if "gender" in payload and payload["gender"] not in ("male", "female"):
        payload["gender"] = "male"

    sb = get_sb()
    current = sb_one(sb.table("profiles").select("*").eq("id", user["profile_id"]))
    if not current:
        raise HTTPException(404, "Profile not found")

    # Gender / convert status drive community eligibility — lock after onboarding.
    if current.get("onboarding_complete"):
        for field in SEGREGATION_FIELDS:
            if field not in payload:
                continue
            if payload[field] != current.get(field):
                raise HTTPException(
                    403,
                    "Gender and convert status cannot be changed after profile setup.",
                )
            payload.pop(field, None)

    if not payload:
        return {"profile": current, "segregation_locked": True}

    updated = sb.table("profiles").update(payload).eq("id", user["profile_id"]).execute().data[0]
    return {
        "profile": updated,
        "segregation_locked": bool(updated.get("onboarding_complete")),
    }
