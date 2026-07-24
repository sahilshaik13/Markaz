#!/usr/bin/env python3
"""Add Arabic fields (name_ar, description_ar) to chapters, lessons, tests, and media."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEED_PATH = ROOT / "frontend" / "src" / "data" / "seed.json"
SERVER_PATH = ROOT / "backend" / "server.py"

CHAPTER_THEME_AR = {
    "Foundations": "الأساسيات",
    "Core Practice": "الممارسة الأساسية",
    "Application": "التطبيق",
}

PRAYER_CHAPTER_AR = {
    "Understanding Prayer": "فهم الصلاة",
    "Wudu (Purification)": "الوضو (الطهارة)",
    "The Prayer (Salah)": "الصلاة",
}

PRAYER_CHAPTER_DESC_AR = {
    "Understanding the importance of Salah and preparing to understand it.": "فهم أهمية الصلاة والاستعداد لفهمها.",
    "Step-by-step guide to performing Wudu correctly.": "دليل خطوة بخطوة لأداء الوضو بشكل صحيح.",
    "Learn how to perform Salah properly, step by step.": "تعلّم كيفية أداء الصلاة بشكل صحيح خطوة بخطوة.",
}

CHAPTER_DESC_AR = {
    "Building the basics and key concepts.": "بناء الأساسيات والمفاهيم الرئيسية.",
    "Essential knowledge and practical skills.": "معرفة أساسية ومهارات عملية.",
    "Putting learning into daily life and review.": "تطبيق التعلّم في الحياة اليومية والمراجعة.",
}

PRAYER_LESSON_AR = {
    "Why We Pray": "لماذا نصلي",
    "The Gift of Salah": "نعمة الصلاة",
    "Times of Prayer": "أوقات الصلاة",
    "Facing the Qibla": "استقبال القبلة",
    "Cleanliness Before Prayer": "الطهارة قبل الصلاة",
    "What Breaks the Prayer": "ما يُبطل الصلاة",
    "Prayer in Daily Life": "الصلاة في الحياة اليومية",
    "Common New Muslim Questions": "أسئلة شائعة للمسلمين الجدد",
    "Preparing Your Prayer Space": "تجهيز مكان الصلاة",
    "Introduction to Wudu": "مقدمة في الوضو",
    "Intention (Niyyah)": "النية",
    "Conditions of Wudu": "شروط الوضو",
    "Washing the Hands": "غسل اليدين",
    "Rinsing the Mouth": "المضمضة",
    "Washing the Face": "غسل الوجه",
    "Washing the Arms": "غسل الذراعين",
    "Wiping the Head": "مسح الرأس",
    "Washing the Feet": "غسل القدمين",
    "What Breaks Wudu": "ما يُبطل الوضو",
    "Tayammum When Water Is Unavailable": "التيمم عند عدم توفر الماء",
    "Common Wudu Mistakes": "أخطاء شائعة في الوضو",
    "Wudu in the Home": "الوضو في المنزل",
    "Review: Full Wudu Sequence": "مراجعة: تسلسل الوضو كاملاً",
    "Wudu Checklist": "قائمة التحقق من الوضو",
    "Standing and Opening Takbir": "القيام وتكبيرة الإحرام",
    "Recitation in Salah": "القراءة في الصلاة",
    "Ruku, Sujood, and Tashahhud": "الركوع والسجود والتشهد",
}

LESSON_PREFIX_AR = [
    ("Review & Practice — ", "مراجعة وممارسة — "),
    ("Introduction to ", "مقدمة في "),
    ("Understanding ", "فهم "),
    ("Step-by-Step: ", "خطوة بخطوة: "),
    ("Key Concepts in ", "المفاهيم الأساسية في "),
    ("Practical Guide to ", "دليل عملي لـ "),
    ("Common Questions on ", "أسئلة شائعة حول "),
    ("Review: ", "مراجعة: "),
    ("Deep Dive: ", "تعمّق في "),
    ("Daily Practice: ", "ممارسة يومية: "),
]

MEDIA_AR = {
    "New Muslims Community Banner": "لافتة مجتمع المسلمون الجدد",
    "Prayer Basics Course Card": "بطاقة دورة أساسيات الصلاة",
    "How to Perform Wudu": "كيفية أداء الوضو",
    "Wudu Step by Step Guide": "دليل الوضو خطوة بخطوة",
    "Mosque Interior": "داخل المسجد",
    "The Prayer (Salah)": "الصلاة",
    "Dua After Wudu": "دعاء بعد الوضو",
    "Prayer Quick Reference": "مرجع سريع للصلاة",
}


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


def replace_media_block(text: str, content: str) -> str:
    pattern = r"MEDIA_SEED = \[.*?\]\n\n(?=OVERVIEW_STATS)"
    replacement = f"MEDIA_SEED = {content}\n\n"
    new_text, count = re.subn(pattern, replacement, text, count=1, flags=re.DOTALL)
    if count == 0:
        raise SystemExit("Could not replace MEDIA_SEED in server.py")
    return new_text


def translate_chapter_name(name: str, course_ar: str) -> str:
    if name in PRAYER_CHAPTER_AR:
        return PRAYER_CHAPTER_AR[name]
    if name.startswith("Foundations — "):
        return f"الأساسيات — {course_ar}"
    if name in CHAPTER_THEME_AR:
        return CHAPTER_THEME_AR[name]
    return name


def translate_chapter_desc(desc: str) -> str:
    if desc in PRAYER_CHAPTER_DESC_AR:
        return PRAYER_CHAPTER_DESC_AR[desc]
    return CHAPTER_DESC_AR.get(desc, desc)


def translate_lesson_name(name: str, chapter_ar: str) -> str:
    if name in PRAYER_LESSON_AR:
        return PRAYER_LESSON_AR[name]
    for en_prefix, ar_prefix in LESSON_PREFIX_AR:
        if name.startswith(en_prefix):
            rest = name[len(en_prefix) :]
            if rest in PRAYER_CHAPTER_AR:
                rest_ar = PRAYER_CHAPTER_AR[rest]
            elif rest in CHAPTER_THEME_AR:
                rest_ar = CHAPTER_THEME_AR[rest]
            else:
                rest_ar = chapter_ar if rest == chapter_ar or rest in chapter_ar else rest
            return f"{ar_prefix}{rest_ar}"
    return name


def translate_lesson_desc(desc: str, lesson_ar: str) -> str:
    if desc.startswith("Learn about "):
        return f"تعرّف على {lesson_ar}."
    if desc.startswith("Reading on "):
        return f"قراءة حول {lesson_ar}."
    return desc


def main():
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    courses = {c["id"]: c for c in data["COURSES_SEED"]}
    chapters_by_id = {c["id"]: c for c in data["CHAPTERS_SEED"]}

    for ch in data["CHAPTERS_SEED"]:
        course = courses.get(ch["course_id"], {})
        course_ar = course.get("name_ar", ch["name"])
        ch["name_ar"] = translate_chapter_name(ch["name"], course_ar)
        ch["description_ar"] = translate_chapter_desc(ch.get("description", ""))

    for lesson in data["LESSONS_SEED"]:
        chapter = chapters_by_id.get(lesson["chapter_id"], {})
        chapter_ar = chapter.get("name_ar", chapter.get("name", ""))
        lesson["name_ar"] = translate_lesson_name(lesson["name"], chapter_ar)
        if lesson.get("description"):
            lesson["description_ar"] = translate_lesson_desc(lesson["description"], lesson["name_ar"])

    for test in data["TESTS_SEED"]:
        chapter = next((c for c in data["CHAPTERS_SEED"] if c.get("test_id") == test["id"]), None)
        chapter_ar = chapter.get("name_ar", test["name"].replace(" Assessment", "")) if chapter else test["name"]
        test["name_ar"] = f"تقييم {chapter_ar}"
        test["description_ar"] = f"تحقق من فهم {chapter_ar}."
        if test.get("attach_target", "").startswith("Chapter: "):
            test["attach_target_ar"] = f"الفصل: {chapter_ar}"

    for item in data["MEDIA_SEED"]:
        item["name_ar"] = MEDIA_AR.get(item["name"], item["name"])

    SEED_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    server = SERVER_PATH.read_text(encoding="utf-8")
    server = replace_block(server, "CHAPTERS_SEED", "LESSONS_SEED", py_literal(data["CHAPTERS_SEED"]))
    server = replace_block(server, "LESSONS_SEED", "STUDENTS_SEED", py_literal(data["LESSONS_SEED"]))
    server = replace_block(server, "TESTS_SEED", "TEST_QUESTIONS", py_literal(data["TESTS_SEED"]))
    server = replace_media_block(server, py_literal(data["MEDIA_SEED"]))
    SERVER_PATH.write_text(server, encoding="utf-8")

    print(
        f"Added Arabic to {len(data['CHAPTERS_SEED'])} chapters, "
        f"{len(data['LESSONS_SEED'])} lessons, {len(data['TESTS_SEED'])} tests, "
        f"{len(data['MEDIA_SEED'])} media items"
    )


if __name__ == "__main__":
    main()
