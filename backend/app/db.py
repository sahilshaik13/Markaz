from __future__ import annotations

import os
import time
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

from supabase import Client, create_client

ROOT = Path(__file__).resolve().parent.parent.parent
MIGRATIONS_DIR = ROOT / "supabase" / "migrations"

_TRANSIENT = (
    "Server disconnected",
    "RemoteProtocolError",
    "ConnectionResetError",
    "ConnectError",
    "ReadTimeout",
    "WriteTimeout",
    "temporarily unavailable",
    "Connection terminated",
)


@lru_cache
def get_sb() -> Client:
    url = os.environ["SUPABASE_URL"].strip()
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"].strip()
    return create_client(url, key)


def reset_sb() -> Client:
    """Drop cached client after a broken connection so the next call rebuilds it."""
    get_sb.cache_clear()
    return get_sb()


def sb_data(result: Any) -> Any:
    """supabase-py may return None from execute() on empty maybe_single."""
    if result is None:
        return None
    return getattr(result, "data", None)


def sb_rows(build_query, *, retries: int = 3) -> list:
    """Execute a list query; never raise AttributeError if execute() returns None."""
    data = sb_data(sb_execute(build_query, retries=retries))
    if data is None:
        return []
    return data if isinstance(data, list) else [data]


def sb_row(build_query, *, retries: int = 3) -> Optional[dict]:
    """Execute a maybe-single style query; return dict or None."""
    data = sb_data(sb_execute(build_query, retries=retries))
    if not data:
        return None
    if isinstance(data, list):
        return data[0] if data else None
    return data if isinstance(data, dict) else None


def _is_transient(exc: BaseException) -> bool:
    msg = f"{type(exc).__name__}: {exc}"
    return any(t.lower() in msg.lower() for t in _TRANSIENT)


def sb_execute(build_query, *, retries: int = 3, delay: float = 0.35):
    """
    Run a Supabase query builder with retries on transient HTTP disconnects.
    `build_query` is a zero-arg callable that returns a fresh query each attempt
    (important because builders are not always reusable after execute()).
    """
    last: Optional[BaseException] = None
    for attempt in range(retries):
        try:
            return build_query().execute()
        except Exception as exc:  # noqa: BLE001
            last = exc
            if not _is_transient(exc) or attempt >= retries - 1:
                raise
            reset_sb()
            time.sleep(delay * (attempt + 1))
    assert last is not None
    raise last


def sb_one(query=None, *, build=None) -> Optional[dict]:
    """
    Run a filtered select and return the first row (or None).
    Pass either an already-built `query` OR `build=lambda: sb.table(...).select(...).eq(...)`
    so retries can rebuild after a disconnect.

    Transient network errors are retried / re-raised — they must NOT look like 404.
    """

    def _run():
        q = build() if build is not None else query
        return q.limit(1).execute()

    try:
        if build is not None:
            result = sb_execute(lambda: build().limit(1))
        else:
            # Legacy call sites pass a built query; still retry execute if possible
            last = None
            for attempt in range(3):
                try:
                    result = query.limit(1).execute()
                    break
                except Exception as exc:  # noqa: BLE001
                    last = exc
                    if not _is_transient(exc) or attempt >= 2:
                        raise
                    reset_sb()
                    time.sleep(0.35 * (attempt + 1))
            else:
                raise last  # pragma: no cover
    except Exception:
        # Re-raise so routes return 500 (or caller handles) instead of fake 404
        raise

    data = sb_data(result)
    if not data:
        return None
    if isinstance(data, list):
        return data[0] if data else None
    return data


def _database_url() -> str:
    return os.environ.get("DATABASE_URL", "").strip()


def ensure_schema() -> None:
    """Apply pending SQL migrations via direct Postgres when DATABASE_URL is set.

    Already-applied files are recorded in `schema_migrations` so serverless cold
    starts do not re-execute every migration on every wake.
    """
    db_url = _database_url()
    if not db_url or not MIGRATIONS_DIR.exists():
        return
    files = sorted(MIGRATIONS_DIR.glob("*.sql"))
    if not files:
        return
    try:
        import psycopg

        with psycopg.connect(db_url, connect_timeout=8) as conn:
            conn.execute(
                """
                create table if not exists schema_migrations (
                  filename text primary key,
                  applied_at timestamptz not null default now()
                )
                """
            )
            rows = conn.execute("select filename from schema_migrations").fetchall()
            applied = {r[0] for r in rows}
            pending = [p for p in files if p.name not in applied]
            if not pending:
                return
            for path in pending:
                sql = path.read_text(encoding="utf-8")
                conn.execute(sql)
                conn.execute(
                    "insert into schema_migrations (filename) values (%s) "
                    "on conflict (filename) do nothing",
                    (path.name,),
                )
            conn.commit()
            print(f"[db] ensure_schema applied: {', '.join(p.name for p in pending)}")
    except Exception as exc:  # noqa: BLE001
        print(f"[db] ensure_schema warning: {exc}")


def seed_if_empty() -> None:
    """Only seed a tiny bootstrap if DB has no communities."""
    try:
        from app.seed import run_seed

        run_seed()
    except Exception as exc:  # noqa: BLE001
        print(f"[db] seed_if_empty warning: {exc}")
