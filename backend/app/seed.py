"""Idempotent demo seed — lean tree for CMS → student linearity."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.db import get_sb

COMMUNITIES = [
    {
        "id": "c-new-muslims",
        "name": "New Muslims",
        "name_ar": "المسلمون الجدد",
        "language": "English",
        "gender": "Mixed",
        "icon": "mosque",
        "color": "green",
        "description": "Anyone who is a new Muslim.",
        "for_converts": True,
        "approval_required": False,
        "invite_link": "https://markazalsalam.academy/join/newmuslims",
        "teachers_count": 3,
        "courses_count": 1,
        "status": "Published",
    },
    {
        "id": "c-women",
        "name": "Women",
        "name_ar": "النساء",
        "language": "English",
        "gender": "Women Only",
        "icon": "users",
        "color": "pink",
        "description": "Women only learning community.",
        "for_converts": False,
        "approval_required": False,
        "invite_link": "https://markazalsalam.academy/join/women",
        "teachers_count": 4,
        "courses_count": 1,
        "status": "Published",
    },
    {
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
        "teachers_count": 3,
        "courses_count": 1,
        "status": "Published",
    },
    {
        "id": "c-hindi-urdu",
        "name": "Hindi Urdu",
        "name_ar": "الهندية الأردية",
        "language": "Hindi / Urdu",
        "gender": "Mixed",
        "icon": "language",
        "color": "orange",
        "description": "Hindi/Urdu speaking community.",
        "for_converts": False,
        "approval_required": False,
        "invite_link": "https://markazalsalam.academy/join/hindi-urdu",
        "teachers_count": 2,
        "courses_count": 1,
        "status": "Published",
    },
]

COURSES = [
    {
        "id": "co-faith-basics",
        "community_id": "c-new-muslims",
        "name": "Faith Basics",
        "name_ar": "أساسيات الإيمان",
        "description": "First steps in belief and practice.",
        "color": "green",
        "status": "Published",
        "icon": "book-open",
        "pass_mark": 70,
        "order": 1,
        "chapters_count": 2,
        "lessons_count": 4,
    },
    {
        "id": "co-sisters-path",
        "community_id": "c-women",
        "name": "Sisters Path",
        "name_ar": "طريق الأخوات",
        "description": "Foundations for sisters.",
        "color": "pink",
        "status": "Published",
        "icon": "heart",
        "pass_mark": 70,
        "order": 1,
        "chapters_count": 1,
        "lessons_count": 2,
    },
    {
        "id": "co-brothers-path",
        "community_id": "c-men",
        "name": "Brothers Path",
        "name_ar": "طريق الإخوة",
        "description": "Foundations for brothers.",
        "color": "blue",
        "status": "Published",
        "icon": "book",
        "pass_mark": 70,
        "order": 1,
        "chapters_count": 1,
        "lessons_count": 2,
    },
    {
        "id": "co-hu-basics",
        "community_id": "c-hindi-urdu",
        "name": "Buniyadi Taleem",
        "description": "Core lessons in Hindi/Urdu.",
        "color": "orange",
        "status": "Published",
        "icon": "language",
        "pass_mark": 70,
        "order": 1,
        "chapters_count": 1,
        "lessons_count": 2,
    },
]

CHAPTERS = [
    {
        "id": "ch-faith-1",
        "course_id": "co-faith-basics",
        "name": "Knowing Allah",
        "name_ar": "معرفة الله",
        "description": "Who is Allah?",
        "order": 1,
        "status": "Published",
        "lessons_count": 2,
        "test_attached": True,
        "test_id": "test-faith-1",
    },
    {
        "id": "ch-faith-2",
        "course_id": "co-faith-basics",
        "name": "Prayer Basics",
        "name_ar": "أساسيات الصلاة",
        "description": "Starting salah.",
        "order": 2,
        "status": "Published",
        "lessons_count": 2,
        "test_attached": False,
        "test_id": None,
    },
    {
        "id": "ch-sisters-1",
        "course_id": "co-sisters-path",
        "name": "Chapter 1",
        "order": 1,
        "status": "Published",
        "lessons_count": 2,
    },
    {
        "id": "ch-brothers-1",
        "course_id": "co-brothers-path",
        "name": "Chapter 1",
        "order": 1,
        "status": "Published",
        "lessons_count": 2,
    },
    {
        "id": "ch-hu-1",
        "course_id": "co-hu-basics",
        "name": "Chapter 1",
        "order": 1,
        "status": "Published",
        "lessons_count": 2,
    },
]

LESSONS = [
    {"id": "l-faith-1a", "chapter_id": "ch-faith-1", "name": "Tawheed", "name_ar": "التوحيد", "order": 1, "content": "Allah is One.", "duration_minutes": 12},
    {"id": "l-faith-1b", "chapter_id": "ch-faith-1", "name": "Names of Allah", "name_ar": "أسماء الله", "order": 2, "content": "Learn beautiful names.", "duration_minutes": 15},
    {"id": "l-faith-2a", "chapter_id": "ch-faith-2", "name": "Wudu", "name_ar": "الوضوء", "order": 1, "content": "Steps of purification.", "duration_minutes": 10},
    {"id": "l-faith-2b", "chapter_id": "ch-faith-2", "name": "How to Pray", "name_ar": "كيف تصلي", "order": 2, "content": "Rak'ahs explained.", "duration_minutes": 18},
    {"id": "l-sis-1a", "chapter_id": "ch-sisters-1", "name": "Welcome Sisters", "order": 1, "content": "Welcome.", "duration_minutes": 8},
    {"id": "l-sis-1b", "chapter_id": "ch-sisters-1", "name": "Daily Routine", "order": 2, "content": "Routine.", "duration_minutes": 10},
    {"id": "l-bro-1a", "chapter_id": "ch-brothers-1", "name": "Welcome Brothers", "order": 1, "content": "Welcome.", "duration_minutes": 8},
    {"id": "l-bro-1b", "chapter_id": "ch-brothers-1", "name": "Daily Routine", "order": 2, "content": "Routine.", "duration_minutes": 10},
    {"id": "l-hu-1a", "chapter_id": "ch-hu-1", "name": "Pehli Sabaq", "order": 1, "content": "Shuruat.", "duration_minutes": 10},
    {"id": "l-hu-1b", "chapter_id": "ch-hu-1", "name": "Dusri Sabaq", "order": 2, "content": "Agay.", "duration_minutes": 10},
]

TESTS = [
    {
        "id": "test-faith-1",
        "chapter_id": "ch-faith-1",
        "course_id": "co-faith-basics",
        "name": "Knowing Allah — Check",
        "pass_mark": 70,
        "grading_mode": "auto",
        "status": "Published",
    }
]

QUESTIONS = [
    {
        "id": "q-f1-1",
        "test_id": "test-faith-1",
        "type": "Multiple Choice",
        "prompt": "How many gods are there in Islam?",
        "options": [{"id": "a", "text": "One"}, {"id": "b", "text": "Three"}, {"id": "c", "text": "Many"}],
        "correct_answer": "a",
        "order": 1,
        "points": 1,
    },
    {
        "id": "q-f1-2",
        "test_id": "test-faith-1",
        "type": "True / False",
        "prompt": "Allah has beautiful names.",
        "options": [{"id": "t", "text": "True"}, {"id": "f", "text": "False"}],
        "correct_answer": "t",
        "order": 2,
        "points": 1,
    },
    {
        "id": "q-f1-3",
        "test_id": "test-faith-1",
        "type": "Short Answer",
        "prompt": "Write one Name of Allah you know.",
        "options": [],
        "correct_answer": None,
        "order": 3,
        "points": 1,
    },
]


def _upsert(table: str, rows: list[dict], on_conflict: str = "id") -> None:
    if not rows:
        return
    sb = get_sb()
    sb.table(table).upsert(rows, on_conflict=on_conflict).execute()


def run_seed() -> None:
    sb = get_sb()
    existing = sb.table("communities").select("id").limit(1).execute()
    if existing.data:
        return

    print("[seed] Seeding demo content…")
    _upsert("communities", COMMUNITIES)
    _upsert("courses", COURSES)
    _upsert("chapters", CHAPTERS)
    _upsert("lessons", [{**l, "status": "Published"} for l in LESSONS])
    _upsert("tests", TESTS)
    _upsert("test_questions", QUESTIONS)

    now = datetime.now(timezone.utc)
    live = [
        {
            "id": "live-1",
            "title": "New Muslims Circle",
            "community_id": "c-new-muslims",
            "course_id": "co-faith-basics",
            "teacher_name": "Ustadh Ahmad",
            "audience": "Mixed",
            "starts_at": (now + timedelta(days=1)).isoformat(),
            "ends_at": (now + timedelta(days=1, hours=1)).isoformat(),
            "status": "scheduled",
            "meeting_url": "https://meet.example.com/new-muslims",
        },
        {
            "id": "live-women-1",
            "title": "Sisters Study Circle",
            "community_id": "c-women",
            "course_id": "co-sisters-path",
            "teacher_name": "Ustadah Eman",
            "audience": "Women Only",
            "starts_at": (now + timedelta(days=2)).isoformat(),
            "ends_at": (now + timedelta(days=2, hours=1)).isoformat(),
            "status": "scheduled",
            "meeting_url": "https://meet.example.com/sisters",
        },
        {
            "id": "live-men-1",
            "title": "Brothers Study Circle",
            "community_id": "c-men",
            "course_id": "co-brothers-path",
            "teacher_name": "Ustadh Yusuf",
            "audience": "Men Only",
            "starts_at": (now + timedelta(days=2, hours=2)).isoformat(),
            "ends_at": (now + timedelta(days=2, hours=3)).isoformat(),
            "status": "scheduled",
            "meeting_url": "https://meet.example.com/brothers",
        },
    ]
    _upsert("live_classes", live)
    print("[seed] Done.")
