"""Tiny in-process TTL cache for public/read-heavy course trees.

Not for per-user data (progress, memberships, /me). Invalidated on writes.
"""
from __future__ import annotations

import time
from threading import Lock
from typing import Any, Optional

_lock = Lock()
_store: dict[str, tuple[Any, float]] = {}

DEFAULT_TTL = 45.0


def cache_get(key: str) -> Optional[Any]:
    now = time.monotonic()
    with _lock:
        item = _store.get(key)
        if not item:
            return None
        value, expires = item
        if now >= expires:
            del _store[key]
            return None
        return value


def cache_set(key: str, value: Any, ttl: float = DEFAULT_TTL) -> None:
    with _lock:
        _store[key] = (value, time.monotonic() + ttl)


def cache_delete(key: str) -> None:
    with _lock:
        _store.pop(key, None)


def cache_invalidate_prefix(prefix: str) -> None:
    with _lock:
        for key in [k for k in _store if k.startswith(prefix)]:
            del _store[key]


def course_tree_key(course_id: str) -> str:
    return f"course_tree:{course_id}"


def community_tree_key(community_id: str) -> str:
    return f"community_tree:{community_id}"


def invalidate_course(course_id: Optional[str], community_id: Optional[str] = None) -> None:
    if course_id:
        cache_delete(course_tree_key(course_id))
    if community_id:
        cache_delete(community_tree_key(community_id))
