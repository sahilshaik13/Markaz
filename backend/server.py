"""Markaz shared demo API — Supabase-backed FastAPI BFF."""
from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

# Load root .env then backend/.env
ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")
load_dotenv(Path(__file__).parent / ".env")

from app.db import ensure_schema, get_sb, seed_if_empty  # noqa: E402
from app.http_cache import cache_control_for  # noqa: E402
from app.routes import (  # noqa: E402
    auth,
    bunny,
    chapters,
    communities,
    courses,
    events,
    lessons,
    live,
    me,
    progress,
    storage,
    stubs,
    tests,
    users,
)

app = FastAPI(title="Markaz Al Salam Demo API", version="1.0.0")

# Local CRA origins + any from CORS_ORIGINS. Prefer same-origin /api proxy in
# frontend setupProxy.js so the browser never needs CORS during local dev.
_DEFAULT_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "https://al-salam-islamic-centre.vercel.app",
    "https://cms-al-salam-islamic-centre.vercel.app",
]
_raw_origins = os.environ.get("CORS_ORIGINS", "").strip()
if not _raw_origins or _raw_origins == "*":
    _origins = list(_DEFAULT_ORIGINS)
else:
    _origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]
    for o in _DEFAULT_ORIGINS:
        if o not in _origins:
            _origins.append(o)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


class CacheControlMiddleware(BaseHTTPMiddleware):
    """Edge-friendly Cache-Control for public GETs; never cache authed / per-user routes."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        if request.method == "GET":
            has_auth = bool(request.headers.get("authorization"))
            response.headers["Cache-Control"] = cache_control_for(
                request.url.path, has_auth=has_auth
            )
        return response


app.add_middleware(CacheControlMiddleware)

app.include_router(auth.router, prefix="/api")
app.include_router(me.router, prefix="/api")
app.include_router(communities.router, prefix="/api")
app.include_router(courses.router, prefix="/api")
app.include_router(chapters.router, prefix="/api")
app.include_router(lessons.router, prefix="/api")
app.include_router(tests.router, prefix="/api")
app.include_router(live.router, prefix="/api")
app.include_router(progress.router, prefix="/api")
app.include_router(events.router, prefix="/api")
app.include_router(bunny.router, prefix="/api")
app.include_router(storage.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(stubs.router, prefix="/api")


@app.on_event("startup")
def on_startup():
    try:
        ensure_schema()
    except Exception as exc:  # noqa: BLE001
        print(f"[startup] ensure_schema failed (continuing): {exc}")
    try:
        from app.storage import ensure_bucket, storage_configured

        if storage_configured():
            ensure_bucket()
    except Exception as exc:  # noqa: BLE001
        print(f"[startup] storage bucket ensure failed (continuing): {exc}")
    try:
        get_sb()  # warm client
    except Exception as exc:  # noqa: BLE001
        print(f"[startup] supabase client warm failed (continuing): {exc}")
    try:
        seed_if_empty()
    except Exception as exc:  # noqa: BLE001
        print(f"[startup] seed_if_empty failed (continuing): {exc}")


@app.get("/api/")
def root():
    return {"message": "Markaz Al Salam Demo API", "store": "supabase"}


@app.get("/api/health")
def health():
    ok = True
    detail = "ok"
    try:
        get_sb().table("communities").select("id").limit(1).execute()
    except Exception as exc:  # noqa: BLE001
        ok = False
        detail = str(exc)
    return {"ok": ok, "detail": detail}
