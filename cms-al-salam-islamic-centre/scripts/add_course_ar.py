#!/usr/bin/env python3
"""Add name_ar to all courses in seed.json and server.py."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEED_PATH = ROOT / "frontend" / "src" / "data" / "seed.json"
SERVER_PATH = ROOT / "backend" / "server.py"

COURSE_NAME_AR = {
    "co-seerah": "السيرة النبوية",
    "co-aqeedah": "أساسيات العقيدة",
    "co-duas": "الأدعية اليومية",
    "co-fiqh": "فقه العبادات",
    "co-manners": "الآداب الإسلامية",
    "co-prayer-basics": "أساسيات الصلاة",
    "co-shahada": "الشهادة وأساسيات الإسلام",
    "co-wudu-basics": "الوضو خطوة بخطوة",
    "co-qibla": "تحديد القبلة",
    "co-ramadan": "أساسيات رمضان",
    "co-zakat": "شرح الزكاة",
    "co-hajj-intro": "مقدمة في الحج",
    "co-family-islam": "الأسرة في الإسلام",
    "co-prophets-stories": "قصص الأنبياء",
    "co-charity": "الصدقة والزكاة",
    "co-health-islam": "الصحة والإسلام",
    "co-workplace": "الإسلام في العمل",
    "co-neighbors": "حقوق الجيران",
    "co-quran-intro": "مقدمة في القرآن",
    "co-halal-haram": "أساسيات الحلال والحرام",
    "co-hu-quran-basics": "بدء قراءة القرآن",
    "co-hu-namaz": "أساسيات الصلاة",
    "co-hu-wudu": "الوضو والطهارة",
    "co-hu-duas": "الأدعية اليومية",
    "co-hu-aqeedah": "أساسيات العقيدة",
    "co-hu-seerah": "السيرة النبوية",
    "co-hu-ramadan": "رمضان والصيام",
    "co-hu-zakat": "الزكاة والصدقة",
    "co-hu-family": "الإسلام في الأسرة",
    "co-hu-manners": "الآداب الإسلامية",
    "co-hu-halal": "الحلال والحرام",
    "co-hu-quran-meaning": "معاني القرآن",
    "co-hu-hajj": "مقدمة في الحج",
    "co-hu-prophets": "قصص الأنبياء",
    "co-hu-tajweed-intro": "مقدمة في التجويد",
    "co-hu-character": "الأخلاق والإخلاص",
    "co-hu-work": "العمل والإسلام",
    "co-hu-neighbors": "حقوق الجيران",
    "co-hu-health": "الصحة والإسلام",
    "co-hu-charity": "الخير والمحبة",
    "co-quran-basics": "أساسيات القرآن",
    "co-w-aqeedah": "العقيدة للأخوات",
    "co-w-tajweed": "التجويد للأخوات",
    "co-w-fiqh": "فقه العبادات للنساء",
    "co-w-seerah": "حلقة دراسة السيرة",
    "co-w-duas": "الأدعية اليومية للأخوات",
    "co-w-manners": "الأدب والأخلاق",
    "co-w-marriage": "الزواج في الإسلام",
    "co-w-parenting": "التربية بالإيمان",
    "co-w-ramadan": "الاستعداد لرمضان",
    "co-w-hijab": "الحياء والحجاب",
    "co-w-health": "صحة المرأة في الإسلام",
    "co-w-quran-reflect": "تدبر القرآن",
    "co-w-salah": "الصلاة للأخوات",
    "co-w-zakat": "الصدقة والزكاة",
    "co-w-prophets": "قصص الأنبياء",
    "co-w-neighbors": "المجتمع والجيران",
    "co-w-work": "التوازن بين العمل والدين",
    "co-w-spirituality": "النمو الروحي",
    "co-w-family": "الحياة الأسرية",
    "co-tajweed": "أساسيات التجويد",
    "co-sk-aqeedah": "العقيدة المتقدمة",
    "co-sk-usul-fiqh": "أصول الفقه",
    "co-sk-hadith": "مقدمة في علوم الحديث",
    "co-sk-tafseer": "منهج التفسير",
    "co-sk-seerah": "السيرة النبوية المعمقة",
    "co-sk-arabic": "أساسيات النحو العربي",
    "co-sk-fiqh-adv": "فقه المعاملات",
    "co-sk-hadith-term": "مصطلحات الحديث",
    "co-sk-quran-sciences": "علوم القرآن",
    "co-sk-manners": "آداب طلب العلم",
    "co-sk-dawah": "أصول الدعوة",
    "co-sk-comparative": "الفقه المقارن",
    "co-sk-ethics": "الأخلاق الإسلامية",
    "co-sk-leadership": "قيادة المجتمع",
    "co-sk-research": "منهجية البحث",
    "co-sk-madhhab": "المذاهب الفقهية",
    "co-sk-usul-hadith": "نقد الحديث وتوثيقه",
    "co-sk-balagha": "مقدمة في البلاغة",
    "co-sk-maqasid": "مقاصد الشريعة",
}


def patch_seed():
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    missing = []
    for course in data["COURSES_SEED"]:
        ar = COURSE_NAME_AR.get(course["id"])
        if not ar:
            missing.append(course["id"])
            continue
        course["name_ar"] = ar
    if missing:
        raise SystemExit(f"Missing Arabic names for: {missing}")
    SEED_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Patched {len(data['COURSES_SEED'])} courses in seed.json")


def patch_server():
    text = SERVER_PATH.read_text(encoding="utf-8")
    for course_id, name_ar in COURSE_NAME_AR.items():
        marker = f'"id": "{course_id}"'
        if marker not in text:
            raise SystemExit(f"Course id not found in server.py: {course_id}")
        if f'"id": "{course_id}"' in text and f'"name_ar": "{name_ar}"' in text:
            continue
        pattern = rf'(\{{[^}}]*?"id": "{re.escape(course_id)}"[^}}]*?"name": "[^"]*",)'
        new_text, count = re.subn(pattern, rf'\1 "name_ar": "{name_ar}",', text, count=1)
        if count == 0:
            raise SystemExit(f"Could not patch server course: {course_id}")
        text = new_text
    SERVER_PATH.write_text(text, encoding="utf-8")
    print(f"Patched {len(COURSE_NAME_AR)} courses in server.py")


if __name__ == "__main__":
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    seed_ids = {c["id"] for c in data["COURSES_SEED"]}
    map_ids = set(COURSE_NAME_AR)
    if seed_ids != map_ids:
        print("Seed IDs not in map:", sorted(seed_ids - map_ids))
        print("Map IDs not in seed:", sorted(map_ids - seed_ids))
        raise SystemExit(1)
    patch_seed()
    patch_server()
