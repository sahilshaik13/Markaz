import { pickLocalized } from "@/lib/i18n";

const CATEGORY_AR = {
  "QUR'AN": "القرآن",
  SUPPORT: "الدعم",
  ARABIC: "العربية",
  HADITH: "الحديث",
  AQEEDAH: "العقيدة",
  MANNERS: "الآداب",
  SEERAH: "السيرة",
  VALUES: "القيم",
  PRACTICE: "التطبيق",
  COMMUNITY: "المجتمع",
};

const ROLE_AR = {
  "Qur'an Teacher": "معلّم القرآن",
  "Tajweed Teacher": "معلّمة التجويد",
  "Student Support": "دعم الطلاب",
  "Arabic Teacher": "معلّمة العربية",
  "Hadith Teacher": "معلّم الحديث",
  "Aqeedah Teacher": "معلّم العقيدة",
  "Islamic Studies": "الدراسات الإسلامية",
  "Seerah Teacher": "معلّم السيرة",
  "Spiritual Development": "التربية الروحية",
  "Community Lead": "قائدة المجتمع",
};

/** Localized labels for a live-class session row or hero card */
export function getLiveClassDisplay(session, lang) {
  if (!session) {
    return {
      title: "",
      teacher: "",
      teacherRole: "",
      date: "",
      dateLong: "",
      category: "",
    };
  }

  const teacherRole =
    lang === "ar"
      ? session.teacherRoleAr ?? ROLE_AR[session.teacherRole] ?? session.teacherRole
      : session.teacherRole;

  const category =
    lang === "ar"
      ? session.categoryAr ?? CATEGORY_AR[session.category] ?? session.category
      : session.category;

  return {
    title: pickLocalized(session, "title", lang),
    teacher: pickLocalized(session, "teacher", lang),
    teacherRole,
    date: pickLocalized(session, "date", lang),
    dateLong: lang === "ar" ? pickLocalized(session, "date", lang) : session.dateLong,
    category,
  };
}
