from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from typing import Any, Optional
from uuid import UUID

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

security = HTTPBearer(auto_error=False)

JWT_SECRET = lambda: os.environ.get("DEMO_JWT_SECRET") or os.environ.get("SUPABASE_JWT_SECRET") or "markaz-demo-secret"
JWT_ALG = "HS256"
JWT_HOURS = 72


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except Exception:
        return False


def make_token(*, profile_id: str, role: str, email: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": profile_id,
        "role": role,
        "email": email,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=JWT_HOURS)).timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET(), algorithm=JWT_ALG)


def decode_token(token: str) -> dict[str, Any]:
    try:
        return jwt.decode(token, JWT_SECRET(), algorithms=[JWT_ALG])
    except jwt.PyJWTError as exc:
        raise HTTPException(401, "Invalid or expired session") from exc


def current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict[str, Any]:
    if not creds or not creds.credentials:
        raise HTTPException(401, "Authorization required")
    data = decode_token(creds.credentials)
    return {
        "profile_id": data["sub"],
        "role": data.get("role", "student"),
        "email": data.get("email"),
    }


def optional_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[dict[str, Any]]:
    if not creds or not creds.credentials:
        return None
    try:
        return current_user(creds)
    except HTTPException:
        return None


def require_admin(user: dict[str, Any] = Depends(current_user)) -> dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin only")
    return user


def as_uuid(value: str | UUID) -> str:
    return str(value)
