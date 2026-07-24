from __future__ import annotations

from typing import Any, Optional


def one_or_none(table_query) -> Optional[dict[str, Any]]:
    """Safe single-row fetch. supabase maybe_single() can return None on empty."""
    try:
        res = table_query.limit(1).execute()
        rows = getattr(res, "data", None) or []
        return rows[0] if rows else None
    except Exception:
        try:
            res = table_query.execute()
            rows = getattr(res, "data", None) or []
            return rows[0] if rows else None
        except Exception:
            return None
