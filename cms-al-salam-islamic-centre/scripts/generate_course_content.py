#!/usr/bin/env python3
"""Generate chapters (modules), lessons, and tests for all CMS courses."""
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEED_PATH = ROOT / "frontend" / "src" / "data" / "seed.json"
SERVER_PATH = ROOT / "backend" / "server.py"

random.seed(42)

COLORS = ["green", "pink", "blue", "orange", "teal", "purple"]
LESSON_TYPES = ["Video", "Video", "Text", "PDF", "Video"]
STATUSES = ["Published", "Published", "Published", "Draft"]

PRAYER_BASICS = {
    "chapters": [
        {
            "name": "Understanding Prayer",
            "description": "Understanding the importance of Salah and preparing to understand it.",
            "color": "green",
            "status": "Published",
            "lessons": [
                "Why We Pray",
                "The Gift of Salah",
                "Times of Prayer",
                "Facing the Qibla",
                "Cleanliness Before Prayer",
                "What Breaks the Prayer",
                "Prayer in Daily Life",
                "Common New Muslim Questions",
                "Preparing Your Prayer Space",
            ],
        },
        {
            "name": "Wudu (Purification)",
            "description": "Step-by-step guide to performing Wudu correctly.",
            "color": "pink",
            "status": "Published",
            "lessons": [
                "Introduction to Wudu",
                "Intention (Niyyah)",
                "Conditions of Wudu",
                "Washing the Hands",
                "Rinsing the Mouth",
                "Washing the Face",
                "Washing the Arms",
                "Wiping the Head",
                "Washing the Feet",
                "What Breaks Wudu",
                "Tayammum When Water Is Unavailable",
                "Common Wudu Mistakes",
                "Wudu in the Home",
                "Review: Full Wudu Sequence",
                "Wudu Checklist",
            ],
        },
        {
            "name": "The Prayer (Salah)",
            "description": "Learn how to perform Salah properly, step by step.",
            "color": "blue",
            "status": "Published",
            "lessons": [
                "Standing and Opening Takbir",
                "Recitation in Salah",
                "Ruku, Sujood, and Tashahhud",
            ],
        },
    ]
}

CHAPTER_THEMES = [
    ("Foundations", "Building the basics and key concepts."),
    ("Core Practice", "Essential knowledge and practical skills."),
    ("Application", "Putting learning into daily life and review."),
]

LESSON_PREFIXES = [
    "Introduction to",
    "Understanding",
    "Step-by-Step:",
    "Key Concepts in",
    "Practical Guide to",
    "Common Questions on",
    "Review:",
    "Deep Dive:",
    "Daily Practice:",
]


def slug(course_id: str) -> str:
    return course_id.replace("co-", "")


def distribute(total: int, parts: int) -> list[int]:
    base = max(3, total // parts)
    counts = [base] * parts
    remainder = max(0, total - base * parts)
    for i in range(remainder):
        counts[i % parts] += 1
    return counts


def lesson_names(chapter_name: str, count: int, course_name: str) -> list[str]:
    names = []
    for i in range(count):
        if i == 0:
            names.append(f"Introduction to {chapter_name}")
        elif i == count - 1:
            names.append(f"Review & Practice — {chapter_name}")
        else:
            prefix = LESSON_PREFIXES[i % len(LESSON_PREFIXES)]
            names.append(f"{prefix} {chapter_name}")
    return names


def make_test_questions(test_id: str, chapter_name: str) -> list[dict]:
    return [
        {
            "id": "q1",
            "type": "Multiple Choice",
            "text": f"What is a key takeaway from {chapter_name}?",
            "points": 2,
            "required": True,
            "options": [
                {"id": "a", "text": "Understanding the core concept", "correct": True},
                {"id": "b", "text": "Memorizing without meaning"},
                {"id": "c", "text": "Skipping practical steps"},
                {"id": "d", "text": "Ignoring review"},
            ],
        },
        {
            "id": "q2",
            "type": "Multiple Choice",
            "text": f"Which best describes the purpose of this chapter?",
            "points": 2,
            "required": True,
            "options": [
                {"id": "a", "text": "Build practical Islamic knowledge"},
                {"id": "b", "text": "Replace teacher guidance entirely", "correct": False},
                {"id": "c", "text": "Focus only on history", "correct": False},
                {"id": "d", "text": "Avoid daily application", "correct": False},
            ],
        },
        {
            "id": "q3",
            "type": "Short Answer",
            "text": f"In your own words, summarize one lesson from {chapter_name}.",
            "points": 3,
            "required": True,
            "expected": "Open-ended response reviewed by teacher.",
        },
    ]


def generate_for_course(course: dict, communities: dict) -> tuple[list, list, list, dict]:
    chapters = []
    lessons = []
    tests = []
    test_questions = {}

    course_id = course["id"]
    course_name = course["name"]
    community = communities.get(course["community_id"], {})
    community_name = community.get("name", "Community")
    s = slug(course_id)

    if course_id == "co-prayer-basics":
        chapter_defs = PRAYER_BASICS["chapters"]
    else:
        short = course_name.split("—")[0].split("ﷺ")[0].strip()
        chapter_defs = []
        lesson_counts = distribute(course.get("lessons_count", 12), 3)
        for i, (theme, desc) in enumerate(CHAPTER_THEMES):
            chapter_defs.append(
                {
                    "name": f"{theme} — {short}" if i == 0 else theme,
                    "description": desc.replace("basics", short.lower()) if i == 0 else desc,
                    "color": COLORS[i % len(COLORS)],
                    "status": STATUSES[i % len(STATUSES)],
                    "lessons": lesson_names(theme, lesson_counts[i], short),
                }
            )

    total_lessons = 0
    for order, ch_def in enumerate(chapter_defs, start=1):
        ch_id = f"ch-{s}-{order}"
        test_id = f"test-{s}-{order}"
        lesson_list = ch_def["lessons"] if isinstance(ch_def["lessons"], list) else lesson_names(
            ch_def["name"], ch_def.get("lesson_count", 5), course_name
        )

        chapters.append(
            {
                "id": ch_id,
                "course_id": course_id,
                "name": ch_def["name"],
                "description": ch_def["description"],
                "color": ch_def.get("color", COLORS[(order - 1) % len(COLORS)]),
                "order": order,
                "status": ch_def.get("status", "Published"),
                "lessons_count": len(lesson_list),
                "test_attached": True,
                "test_id": test_id,
            }
        )

        tests.append(
            {
                "id": test_id,
                "name": f"{ch_def['name']} Assessment",
                "description": f"Check understanding of {ch_def['name']}.",
                "attach_target": f"Chapter: {ch_def['name']}",
                "course": course_name,
                "community": community_name,
                "grading_type": "Auto-graded" if order % 2 else "Manual",
                "status": "Published",
                "pass_mark": course.get("pass_mark", 70),
                "created": "May 15, 2024",
                "questions_count": 3,
                "color": COLORS[(order - 1) % len(COLORS)],
            }
        )

        test_questions[test_id] = make_test_questions(test_id, ch_def["name"])

        for l_order, l_name in enumerate(lesson_list, start=1):
            l_type = LESSON_TYPES[(l_order - 1) % len(LESSON_TYPES)]
            lesson = {
                "id": f"l-{s}-{order}-{l_order}",
                "chapter_id": ch_id,
                "name": l_name,
                "type": l_type,
                "order": l_order,
                "duration": f"{3 + (l_order % 5)}:{10 + (l_order * 3) % 50:02d}" if l_type == "Video" else None,
                "status": "Published",
            }
            if l_type == "Video":
                lesson["youtube"] = "https://youtu.be/dQw4w9WgXcQ"
                lesson["description"] = f"Learn about {l_name.lower()}."
            elif l_type == "Text":
                lesson["description"] = f"Reading on {l_name.lower()}."
            lessons.append(lesson)
            total_lessons += 1

    course["chapters_count"] = len(chapters)
    course["lessons_count"] = total_lessons
    return chapters, lessons, tests, test_questions


def py_literal(obj, indent=0) -> str:
    sp = " " * indent
    if obj is None:
        return "None"
    if isinstance(obj, bool):
        return "True" if obj else "False"
    if isinstance(obj, (int, float)):
        return repr(obj)
    if isinstance(obj, str):
        return json.dumps(obj, ensure_ascii=False)
    if isinstance(obj, list):
        if not obj:
            return "[]"
        lines = ["["]
        for item in obj:
            lines.append(f"{sp}    {py_literal(item, indent + 4)},")
        lines.append(f"{sp}]")
        return "\n".join(lines)
    if isinstance(obj, dict):
        if not obj:
            return "{}"
        lines = ["{"]
        for k, v in obj.items():
            lines.append(f"{sp}    {json.dumps(k, ensure_ascii=False)}: {py_literal(v, indent + 4)},")
        lines.append(f"{sp}}}")
        return "\n".join(lines)
    return repr(obj)


def replace_block(text: str, name: str, next_marker: str, content: str) -> str:
    pattern = rf"{name} = \[.*?\]\n\n(?={next_marker})"
    replacement = f"{name} = {content}\n\n"
    new_text, count = re.subn(pattern, replacement, text, count=1, flags=re.DOTALL)
    if count == 0 and name == "CHAPTERS_SEED":
        pattern = rf"{name} = \[.*?\]\n\n(?=LESSONS_SEED)"
        new_text, count = re.subn(pattern, replacement, text, count=1, flags=re.DOTALL)
    if count == 0:
        raise SystemExit(f"Could not replace {name} in server.py")
    return new_text


def replace_test_questions(text: str, content: str) -> str:
    pattern = r"TEST_QUESTIONS = \{.*?\}\n\n(?=SUBMISSIONS_SEED)"
    replacement = f"TEST_QUESTIONS = {content}\n\n"
    new_text, count = re.subn(pattern, replacement, text, count=1, flags=re.DOTALL)
    if count == 0:
        raise SystemExit("Could not replace TEST_QUESTIONS in server.py")
    return new_text


def main():
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    communities = {c["id"]: c for c in data["COMMUNITIES_SEED"]}

    all_chapters = []
    all_lessons = []
    all_tests = []
    all_test_questions = {}

    for course in data["COURSES_SEED"]:
        ch, le, te, tq = generate_for_course(course, communities)
        all_chapters.extend(ch)
        all_lessons.extend(le)
        all_tests.extend(te)
        all_test_questions.update(tq)

    data["CHAPTERS_SEED"] = all_chapters
    data["LESSONS_SEED"] = all_lessons
    data["TESTS_SEED"] = all_tests
    data["TEST_QUESTIONS"] = all_test_questions

    # Fix live class chapter reference for prayer basics
    for lc in data.get("LIVE_CLASSES_SEED", []):
        if lc.get("course_id") == "co-prayer-basics" and lc.get("chapter_id") == "ch-prayer-3":
            lc["chapter_id"] = "ch-prayer-basics-3"

    SEED_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    server = SERVER_PATH.read_text(encoding="utf-8")
    server = replace_block(server, "CHAPTERS_SEED", "LESSONS_SEED", py_literal(all_chapters))
    server = replace_block(server, "LESSONS_SEED", "STUDENTS_SEED", py_literal(all_lessons))
    server = replace_block(server, "TESTS_SEED", "TEST_QUESTIONS", py_literal(all_tests))
    server = replace_test_questions(server, py_literal(all_test_questions))
    SERVER_PATH.write_text(server, encoding="utf-8")

    print(f"Generated {len(all_chapters)} chapters, {len(all_lessons)} lessons, {len(all_tests)} tests")
    print(f"Updated {SEED_PATH}")
    print(f"Updated {SERVER_PATH}")


if __name__ == "__main__":
    main()
