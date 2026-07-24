from __future__ import annotations

from typing import Any, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.auth_utils import current_user
from app.db import get_sb, sb_data

router = APIRouter(tags=["events"])


class ClickBody(BaseModel):
    event: str = Field(min_length=1, max_length=80)
    target_type: Optional[str] = Field(default=None, max_length=40)
    target_id: Optional[str] = Field(default=None, max_length=120)
    path: Optional[str] = Field(default=None, max_length=400)
    meta: Optional[dict[str, Any]] = None


@router.post("/events/click")
def track_click(body: ClickBody, user: dict = Depends(current_user)):
    sb = get_sb()
    row = {
        "profile_id": user["profile_id"],
        "event": body.event.strip()[:80],
        "target_type": (body.target_type or None),
        "target_id": (body.target_id or None),
        "path": (body.path or None),
        "meta": body.meta or {},
    }
    inserted = sb.table("click_events").insert(row).execute()
    data = sb_data(inserted) or []
    return data[0] if data else row
