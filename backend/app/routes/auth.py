from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.auth_utils import hash_password, make_token, verify_password
from app.db import get_sb

router = APIRouter(tags=["auth"])


class DemoLoginBody(BaseModel):
    email: str = Field(min_length=1)
    password: str = Field(min_length=1)
    role: Optional[str] = None  # student | admin — only applied on first create


@router.post("/auth/demo-login")
def demo_login(body: DemoLoginBody):
    email = body.email.strip().lower()
    password = body.password
    if not email or not password:
        raise HTTPException(400, "Email and password required")

    role = (body.role or "student").strip().lower()
    if role not in ("student", "admin"):
        role = "student"

    sb = get_sb()
    found = sb.table("demo_accounts").select("*").eq("email", email).limit(1).execute()
    rows = found.data or []

    if rows:
        account = rows[0]
        if not verify_password(password, account["password_hash"]):
            raise HTTPException(
                401,
                "Wrong password for this demo account. Use the same password you chose last time.",
            )
        profile_id = account["profile_id"]
        profile = sb.table("profiles").select("*").eq("id", profile_id).single().execute().data
        token = make_token(profile_id=profile_id, role=account["role"], email=email)
        memberships = (
            sb.table("community_memberships")
            .select("community_id,status")
            .eq("profile_id", profile_id)
            .execute()
            .data
            or []
        )
        return {
            "token": token,
            "profile": profile,
            "role": account["role"],
            "created": False,
            "memberships": memberships,
        }

    # First visit — create profile + account
    profile_ins = (
        sb.table("profiles")
        .insert(
            {
                "email": email,
                "display_name": email.split("@")[0],
                "gender": "male",
                "is_convert": False,
                "language": "en",
                "onboarding_complete": False,
            }
        )
        .execute()
    )
    profile = profile_ins.data[0]
    sb.table("demo_accounts").insert(
        {
            "email": email,
            "password_hash": hash_password(password),
            "role": role,
            "profile_id": profile["id"],
        }
    ).execute()
    token = make_token(profile_id=profile["id"], role=role, email=email)
    return {
        "token": token,
        "profile": profile,
        "role": role,
        "created": True,
        "memberships": [],
    }
