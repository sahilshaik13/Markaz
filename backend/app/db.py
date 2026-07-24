from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

from supabase import Client, create_client

ROOT = Path(__file__).resolve().parent.parent.parent
MIGRATIONS_DIR = ROOT / "supabase" / "migrations"


@lru_cache
def get_sb() -> Client:
    url = os.environ["SUPABASE_URL"].strip()
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"].strip()
    return create_client(url, key)


def sb_data(result: Any) -> Any:
    """supabase-py may return None from execute() on empty maybe_single."""
    if result is None:
        return None
    return getattr(result, "data", None)


def sb_one(query) -> Optional[dict]:
    """Run a filtered select and return the first row (or None). Avoids maybe_single None crashes."""
    try:
        result = query.limit(1).execute()
    except Exception:
        return None
    data = sb_data(result)
    if not data:
        return None
    if isinstance(data, list):
        return data[0] if data else None
    return data


def _database_url() -> str:
    return os.environ.get("DATABASE_URL", "").strip()


def ensure_schema() -> None:
    """Apply SQL migrations via direct Postgres when DATABASE_URL is set."""
    db_url = _database_url()
    if not db_url or not MIGRATIONS_DIR.exists():
        return
    files = sorted(MIGRATIONS_DIR.glob("*.sql"))
    if not files:
        return
    try:
        import psycopg

        with psycopg.connect(db_url, connect_timeout=8) as conn:
            for path in files:
                sql = path.read_text(encoding="utf-8")
                conn.execute(sql)
            conn.commit()
    except Exception as exc:  # noqa: BLE001
        # Schema may already exist or network blocked; API can still use Supabase REST
        print(f"[db] ensure_schema warning: {exc}")


def seed_if_empty() -> None:
    """Only seed a tiny bootstrap if DB has no communities.
    Prefer `python scripts/import_seed_json.py` for full sample data.
    """
    try:
        from app.seed import run_seed

        run_seed()
    except Exception as exc:  # noqa: BLE001
        print(f"[db] seed_if_empty warning: {exc}")
