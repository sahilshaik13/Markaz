"""
Import curated sample data from CMS seed.json into Supabase.
Replaces lean demo rows for communities/courses/chapters/lessons/tests/live.
Keeps demo_accounts / profiles / memberships / progress intact.
"""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent
load_dotenv(REPO / ".env", override=True)
sys.path.insert(0, str(ROOT))

from app.db import get_sb  # noqa: E402

SEED_PATH = REPO / "cms-al-salam-islamic-centre" / "frontend" / "src" / "data" / "seed.json"

# Prefer illustrated / published courses — 5 per community (20 total)
COURSE_IDS = [
    # New Muslims (has course SVGs for first four)
    "co-seerah",
    "co-aqeedah",
    "co-duas",
    "co-fiqh",
    "co-prayer-basics",
    # Hindi Urdu
    "co-hu-quran-basics",
    "co-hu-namaz",
    "co-hu-wudu",
    "co-hu-duas",
    "co-hu-aqeedah",
    # Women
    "co-quran-basics",
    "co-w-aqeedah",
    "co-w-tajweed",
    "co-w-seerah",
    "co-w-duas",
    # Student of Knowledge
    "co-tajweed",
    "co-sk-aqeedah",
    "co-sk-usul-fiqh",
    "co-sk-hadith",
    "co-sk-tafseer",
]

MEN_COMMUNITY = {
    "id": "c-men",
    "name": "Men",
    "name_ar": "الرجال",
    "language": "English",
    "gender": "Men Only",
    "icon": "book",
    "color": "blue",
    "description": "Men only learning community.",
    "for_converts": False,
    "approval_required": False,
    "invite_link": "https://markazalsalam.academy/join/men",
    "illustration": "/assets/communities/stud-know.svg",
    "banner": None,
    "logo": "/assets/communities/logo-student.svg",
    "teachers_count": 3,
    "courses_count": 0,
    "status": "Published",
}


def _chunk(rows: list, size: int = 200):
    for i in range(0, len(rows), size):
        yield rows[i : i + size]


def _upsert(table: str, rows: list, on_conflict: str = "id"):
    if not rows:
        return
    sb = get_sb()
    for batch in _chunk(rows, 150):
        sb.table(table).upsert(batch, on_conflict=on_conflict).execute()


def _ensure_columns():
    """Add illustration/banner/logo if missing (via pooler SQL)."""
    db_url = os.environ.get("DATABASE_URL", "").strip()
    if not db_url:
        return
    try:
        import psycopg

        sql = """
        alter table communities add column if not exists illustration text;
        alter table communities add column if not exists banner text;
        alter table communities add column if not exists logo text;
        alter table lessons add column if not exists type text default 'Text';
        alter table lessons add column if not exists youtube text;
        alter table live_classes add column if not exists description text;
        alter table live_classes add column if not exists color text;
        alter table live_classes add column if not exists platform text;
        """
        with psycopg.connect(db_url) as conn:
            conn.execute(sql)
            conn.commit()
        print("schema columns ensured")
    except Exception as exc:  # noqa: BLE001
        print("schema ensure warning:", exc)


def _normalize_illustration(path: str | None) -> str | None:
    if not path:
        return None
    if path.startswith("http") or path.startswith("/"):
        return path if path.startswith("http") else path
    return "/" + path.lstrip("/")


def _live_starts(item: dict, offset_days: int) -> tuple[str, str]:
    now = datetime.now(timezone.utc)
    start = now + timedelta(days=offset_days, hours=1)
    end = start + timedelta(hours=1)
    return start.isoformat(), end.isoformat()


def _audience_for(community_id: str) -> str:
    if community_id == "c-women":
        return "Women Only"
    if community_id == "c-men":
        return "Men Only"
    return "Mixed"


def _map_question(test_id: str, q: dict, order: int) -> dict:
    options = q.get("options") or []
    mapped_opts = [{"id": o.get("id"), "text": o.get("text")} for o in options]
    correct = None
    for o in options:
        if o.get("correct"):
            correct = o.get("id")
            break
    qid = q.get("id") or f"{test_id}-q{order}"
    if not str(qid).startswith(test_id):
        qid = f"{test_id}-{qid}"
    return {
        "id": qid,
        "test_id": test_id,
        "type": q.get("type") or "Multiple Choice",
        "prompt": q.get("text") or q.get("prompt") or "",
        "prompt_ar": q.get("text_ar") or q.get("prompt_ar"),
        "options": mapped_opts,
        "correct_answer": correct,
        "order": order,
        "points": int(q.get("points") or 1),
    }


def import_seed(force: bool = True) -> None:
    if not SEED_PATH.exists():
        raise SystemExit(f"seed.json not found: {SEED_PATH}")

    _ensure_columns()
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    sb = get_sb()

    course_id_set = set(COURSE_IDS)
    courses = [c for c in data["COURSES_SEED"] if c["id"] in course_id_set]
    chapters = [c for c in data["CHAPTERS_SEED"] if c.get("course_id") in course_id_set]
    chapter_ids = {c["id"] for c in chapters}
    lessons = [l for l in data["LESSONS_SEED"] if l.get("chapter_id") in chapter_ids]
    test_ids = {c.get("test_id") for c in chapters if c.get("test_id")}
    tests = [t for t in data["TESTS_SEED"] if t["id"] in test_ids]
    tq_map = data.get("TEST_QUESTIONS") or {}

    # Clear content tables (keep auth/progress)
    if force:
        print("clearing content tables…")
        for table in [
            "test_questions",
            "test_submissions",
            "lesson_progress",
            "lessons",
            "tests",
            "chapters",
            "live_classes",
            "courses",
            "communities",
        ]:
            try:
                sb.table(table).delete().neq("id", "__never__").execute()
            except Exception as exc:  # noqa: BLE001
                print(f"  skip clear {table}: {exc}")

    communities = []
    for c in data["COMMUNITIES_SEED"]:
        communities.append(
            {
                "id": c["id"],
                "name": c["name"],
                "name_ar": c.get("name_ar"),
                "language": c.get("language") or "English",
                "gender": c.get("gender") or "Mixed",
                "icon": c.get("icon") or "mosque",
                "color": c.get("color") or "green",
                "description": c.get("description") or "",
                "for_converts": c["id"] == "c-new-muslims",
                "approval_required": bool(c.get("approval_required")),
                "invite_link": c.get("invite_link"),
                "illustration": _normalize_illustration(c.get("illustration")),
                "banner": _normalize_illustration(c.get("banner")),
                "logo": {
                    "c-new-muslims": "/assets/communities/logo-nm.svg",
                    "c-hindi-urdu": "/assets/communities/logo-hindi.svg",
                    "c-women": "/assets/communities/logo-women.svg",
                    "c-student-knowledge": "/assets/communities/logo-student.svg",
                }.get(c["id"]),
                "teachers_count": int(c.get("teachers_count") or 0),
                "courses_count": len([x for x in courses if x["community_id"] == c["id"]]),
                "status": "Published",
            }
        )
    communities.append(MEN_COMMUNITY)

    course_rows = []
    for c in courses:
        course_rows.append(
            {
                "id": c["id"],
                "community_id": c["community_id"],
                "name": c["name"],
                "name_ar": c.get("name_ar"),
                "description": c.get("description") or "",
                "color": c.get("color") or "green",
                "status": c.get("status") or "Published",
                "icon": c.get("icon") or "book-open",
                "teacher_id": c.get("teacher_id"),
                "pass_mark": int(c.get("pass_mark") or 70),
                "order": int(c.get("order") or 1),
                "chapters_count": int(c.get("chapters_count") or 0),
                "lessons_count": int(c.get("lessons_count") or 0),
                "students_count": int(c.get("students_count") or 0),
            }
        )

    chapter_rows = []
    for c in chapters:
        chapter_rows.append(
            {
                "id": c["id"],
                "course_id": c["course_id"],
                "name": c["name"],
                "name_ar": c.get("name_ar"),
                "description": c.get("description") or "",
                "description_ar": c.get("description_ar"),
                "color": c.get("color") or "green",
                "order": int(c.get("order") or 1),
                "status": c.get("status") or "Published",
                "lessons_count": int(c.get("lessons_count") or 0),
                "test_attached": bool(c.get("test_attached")),
                "test_id": c.get("test_id"),
            }
        )

    lesson_rows = []
    for l in lessons:
        raw_dur = l.get("duration") or l.get("duration_minutes") or 10
        try:
            if isinstance(raw_dur, (int, float)):
                minutes = int(raw_dur)
            else:
                minutes = int(str(raw_dur).split()[0])
        except Exception:
            minutes = 10
        lesson_rows.append(
            {
                "id": l["id"],
                "chapter_id": l["chapter_id"],
                "name": l.get("name") or l.get("title") or "Lesson",
                "name_ar": l.get("name_ar"),
                "description": l.get("description") or "",
                "content": l.get("description") or l.get("content") or "",
                "order": int(l.get("order") or 1),
                "status": l.get("status") or "Published",
                "duration_minutes": minutes,
                "type": l.get("type") or "Text",
                "youtube": l.get("youtube"),
            }
        )

    test_rows = []
    for t in tests:
        test_rows.append(
            {
                "id": t["id"],
                "chapter_id": next((c["id"] for c in chapters if c.get("test_id") == t["id"]), None),
                "course_id": None,
                "name": t.get("name") or "Test",
                "name_ar": t.get("name_ar"),
                "description": t.get("description") or "",
                "pass_mark": int(t.get("pass_mark") or 70),
                "grading_mode": "auto" if (t.get("grading_type") or "").lower().startswith("auto") else "auto",
                "status": t.get("status") or "Published",
            }
        )
    # attach course_id from chapter
    ch_by_id = {c["id"]: c for c in chapters}
    for t in test_rows:
        ch = ch_by_id.get(t["chapter_id"] or "")
        if ch:
            t["course_id"] = ch.get("course_id")

    question_rows = []
    for tid in test_ids:
        for i, q in enumerate(tq_map.get(tid) or [], start=1):
            question_rows.append(_map_question(tid, q, i))

    live_rows = []
    for i, item in enumerate(data.get("LIVE_CLASSES_SEED") or []):
        starts, ends = _live_starts(item, i + 1)
        live_rows.append(
            {
                "id": item["id"],
                "title": item.get("title") or "Live class",
                "title_ar": item.get("title_ar"),
                "community_id": item.get("community_id"),
                "course_id": item.get("course_id"),
                "chapter_id": item.get("chapter_id"),
                "teacher_id": item.get("teacher_id"),
                "teacher_name": item.get("teacher_id"),
                "audience": _audience_for(item.get("community_id") or ""),
                "starts_at": starts,
                "ends_at": ends,
                "status": (item.get("status") or "scheduled").lower(),
                "meeting_url": item.get("meeting_link"),
                "description": item.get("description"),
                "color": item.get("color"),
                "platform": item.get("platform"),
            }
        )

    print(f"upserting {len(communities)} communities…")
    _upsert("communities", communities)
    print(f"upserting {len(course_rows)} courses…")
    _upsert("courses", course_rows)
    print(f"upserting {len(chapter_rows)} chapters…")
    _upsert("chapters", chapter_rows)
    print(f"upserting {len(lesson_rows)} lessons…")
    _upsert("lessons", lesson_rows)
    print(f"upserting {len(test_rows)} tests…")
    _upsert("tests", test_rows)
    print(f"upserting {len(question_rows)} questions…")
    _upsert("test_questions", question_rows)
    print(f"upserting {len(live_rows)} live classes…")
    _upsert("live_classes", live_rows)

    # Notify PostgREST
    try:
        import psycopg

        with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
            conn.execute("NOTIFY pgrst, 'reload schema'")
            conn.commit()
    except Exception:
        pass

    print("done.")
    print(
        {
            "communities": len(communities),
            "courses": len(course_rows),
            "chapters": len(chapter_rows),
            "lessons": len(lesson_rows),
            "tests": len(test_rows),
            "questions": len(question_rows),
            "live": len(live_rows),
        }
    )


if __name__ == "__main__":
    import_seed(force=True)
