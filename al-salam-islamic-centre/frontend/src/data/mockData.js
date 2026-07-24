// Mock data for Al Salam Islamic Center / Markaz Al Salam Academy

export const communities = [
  {
    id: "quran",
    key: "quran",
    title: "Qur'an",
    titleAr: "القرآن",
    subtitle: "Juz Amma",
    subtitleAr: "جزء عم",
    category: "QUR'AN",
    categoryAr: "القرآن",
    accent: "green",
    age: "10+",
    level: "Beginner",
    lessons: 12,
    totalLessons: 20,
    progress: 60,
    nextLesson: "Surah Al-Kahf",
    nextLessonAr: "سورة الكهف",
    members: 218,
    lastActive: "2h ago",
    icon: "book-open",
  },
  {
    id: "aqeedah",
    key: "aqeedah",
    title: "Names of Allah",
    titleAr: "أسماء الله",
    subtitle: "and Attributes",
    subtitleAr: "والصفات",
    category: "AQEEDAH",
    accent: "pink",
    age: "10+",
    level: "Beginner",
    lessons: 8,
    totalLessons: 20,
    progress: 40,
    nextLesson: "The Oneness of Allah",
    nextLessonAr: "توحيد الله",
    members: 356,
    lastActive: "10m ago",
    icon: "arabic",
  },
  {
    id: "hadith",
    key: "hadith",
    title: "Hadith",
    titleAr: "الحديث",
    subtitle: "Selections",
    subtitleAr: "مختارات",
    category: "HADITH",
    accent: "blue",
    age: "12+",
    level: "Intermediate",
    lessons: 10,
    totalLessons: 20,
    progress: 50,
    nextLesson: "Hadith on Sincerity",
    nextLessonAr: "حديث الإخلاص",
    members: 142,
    lastActive: "1h ago",
    icon: "book",
  },
  {
    id: "manners",
    key: "manners",
    title: "Manners",
    titleAr: "الآداب",
    subtitle: "& Challenges",
    subtitleAr: "والتحديات",
    category: "MANNERS",
    accent: "peach",
    age: "10+",
    level: "Beginner",
    lessons: 9,
    totalLessons: 20,
    progress: 45,
    nextLesson: "Respecting Parents",
    nextLessonAr: "بر الوالدين",
    members: 198,
    lastActive: "30m ago",
    icon: "heart",
  },
];

export const interestPills = [
  { key: "quran", label: "Qur'an", accent: "green", icon: "book" },
  { key: "aqeedah", label: "Aqeedah", accent: "pink", icon: "arabic" },
  { key: "hadith", label: "Hadith", accent: "blue", icon: "scroll" },
  { key: "manners", label: "Manners", accent: "peach", icon: "heart" },
  { key: "values", label: "Values in Islam", accent: "gray", icon: "globe" },
  { key: "seerah", label: "Seerah", accent: "blue", icon: "moon" },
  { key: "arabic", label: "Arabic Language", accent: "pink", icon: "users" },
];

/** Mock calendar anchor — align hero “Today” with this date */
export const LIVE_CLASSES_REFERENCE_DATE = "2026-05-27";

const TEACHER_AVATARS = {
  abdullah:
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop&crop=faces",
  salim:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces",
  nasser:
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=faces",
  mariam:
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=faces",
  fatima:
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=faces",
};

/** All scheduled live sessions (filter with helpers below) */
export const liveClassSessions = [
  {
    id: "kahf-today",
    title: "Qur'an — Surah Al-Kahf",
    titleAr: "القرآن — سورة الكهف",
    category: "QUR'AN",
    desc: "Weekly tafsir on the lessons and protections in Surah Al-Kahf.",
    teacher: "Ustadh Abdullah",
    teacherAr: "الأستاذ عبدالله",
    teacherRole: "Qur'an Teacher",
    teacherRoleAr: "معلم القرآن",
    teacherAvatar: TEACHER_AVATARS.abdullah,
    scheduledDate: "2026-05-27",
    date: "Today",
    dateAr: "اليوم",
    dateLong: "Wednesday, May 27, 2026",
    time: "07:30 PM",
    accent: "green",
    studentsJoining: 128,
    isLive: true,
    isHero: true,
    canJoin: true,
  },
  {
    id: "tajweed-today",
    title: "Tajweed — Makharij Review",
    titleAr: "التجويد — مراجعة المخارج",
    category: "QUR'AN",
    teacher: "Ustadha Fatima",
    teacherAr: "الأستاذة فاطمة",
    teacherRole: "Tajweed Teacher",
    teacherAvatar: TEACHER_AVATARS.fatima,
    scheduledDate: "2026-05-27",
    date: "Today",
    dateAr: "اليوم",
    dateLong: "Wednesday, May 27, 2026",
    time: "04:30 PM",
    accent: "green",
    studentsJoining: 64,
    isLive: false,
    canJoin: true,
  },
  {
    id: "new-muslim-today",
    title: "New Muslim — Open Q&A",
    titleAr: "المسلم الجديد — أسئلة وأجوبة",
    category: "SUPPORT",
    teacher: "Ustadha Mariam",
    teacherAr: "الأستاذة مريم",
    teacherRole: "Student Support",
    teacherAvatar: TEACHER_AVATARS.mariam,
    scheduledDate: "2026-05-27",
    date: "Today",
    dateAr: "اليوم",
    dateLong: "Wednesday, May 27, 2026",
    time: "08:45 PM",
    accent: "peach",
    studentsJoining: 41,
    isLive: false,
    canJoin: true,
  },
  {
    id: "yasin-tomorrow",
    title: "Qur'an — Surah Yasin",
    titleAr: "القرآن — سورة يس",
    category: "QUR'AN",
    teacher: "Ustadh Abdullah",
    teacherAr: "الأستاذ عبدالله",
    teacherRole: "Qur'an Teacher",
    teacherAvatar: TEACHER_AVATARS.abdullah,
    scheduledDate: "2026-05-28",
    date: "Tomorrow",
    dateAr: "غداً",
    dateLong: "Thursday, May 28, 2026",
    time: "06:00 PM",
    accent: "green",
    studentsJoining: 92,
    canJoin: true,
  },
  {
    id: "arabic-beginners",
    title: "Arabic — Reading Foundations",
    titleAr: "العربية — أساسيات القراءة",
    category: "ARABIC",
    teacher: "Ustadha Fatima",
    teacherAr: "الأستاذة فاطمة",
    teacherRole: "Arabic Teacher",
    teacherAvatar: TEACHER_AVATARS.fatima,
    scheduledDate: "2026-05-28",
    date: "Tomorrow",
    dateAr: "غداً",
    dateLong: "Thursday, May 28, 2026",
    time: "05:15 PM",
    accent: "blue",
    studentsJoining: 55,
    canJoin: false,
  },
  {
    id: "hadith-sincerity",
    title: "Hadith — On Sincerity",
    titleAr: "الحديث — في الإخلاص",
    category: "HADITH",
    teacher: "Ustadh Salim Al-Harthi",
    teacherAr: "الأستاذ سالم الحارثي",
    teacherRole: "Hadith Teacher",
    teacherAvatar: TEACHER_AVATARS.salim,
    scheduledDate: "2026-05-29",
    date: "Thu, May 29",
    dateAr: "الخميس ٢٩ مايو",
    dateLong: "Thursday, May 29, 2026",
    time: "08:00 PM",
    accent: "blue",
    studentsJoining: 73,
    canJoin: false,
  },
  {
    id: "aqeedah-oneness",
    title: "Aqeedah — The Oneness of Allah",
    titleAr: "العقيدة — توحيد الله",
    category: "AQEEDAH",
    teacher: "Ustadh Nasser Al-Mamari",
    teacherAr: "الأستاذ ناصر المعمري",
    teacherRole: "Aqeedah Teacher",
    teacherAvatar: TEACHER_AVATARS.nasser,
    scheduledDate: "2026-05-30",
    date: "Fri, May 30",
    dateAr: "الجمعة ٣٠ مايو",
    dateLong: "Friday, May 30, 2026",
    time: "07:30 PM",
    accent: "pink",
    studentsJoining: 88,
    canJoin: false,
  },
  {
    id: "manners-respect",
    title: "Manners — Honoring Elders",
    titleAr: "الآداب — احترام الكبار",
    category: "MANNERS",
    teacher: "Ustadha Mariam",
    teacherAr: "الأستاذة مريم",
    teacherRole: "Islamic Studies",
    teacherAvatar: TEACHER_AVATARS.mariam,
    scheduledDate: "2026-05-31",
    date: "Sat, May 31",
    dateAr: "السبت ٣١ مايو",
    dateLong: "Saturday, May 31, 2026",
    time: "05:00 PM",
    accent: "peach",
    studentsJoining: 47,
    canJoin: false,
  },
  {
    id: "seerah-early",
    title: "Seerah — Early Makkah",
    titleAr: "السيرة — مكة المكرمة",
    category: "SEERAH",
    teacher: "Ustadh Salim Al-Harthi",
    teacherAr: "الأستاذ سالم الحارثي",
    teacherRole: "Seerah Teacher",
    teacherAvatar: TEACHER_AVATARS.salim,
    scheduledDate: "2026-06-01",
    date: "Sun, Jun 1",
    dateAr: "الأحد ١ يونيو",
    dateLong: "Sunday, June 1, 2026",
    time: "07:00 PM",
    accent: "blue",
    studentsJoining: 102,
    canJoin: false,
  },
  {
    id: "ikhlas-memorization",
    title: "Memorization — Surah Al-Ikhlas",
    titleAr: "الحفظ — سورة الإخلاص",
    category: "QUR'AN",
    teacher: "Ustadh Abdullah",
    teacherAr: "الأستاذ عبدالله",
    teacherRole: "Qur'an Teacher",
    teacherAvatar: TEACHER_AVATARS.abdullah,
    scheduledDate: "2026-06-02",
    date: "Mon, Jun 2",
    dateAr: "الاثنين ٢ يونيو",
    dateLong: "Monday, June 2, 2026",
    time: "06:30 PM",
    accent: "green",
    studentsJoining: 36,
    canJoin: false,
  },
  {
    id: "values-trust",
    title: "Values — Trust in Allah",
    titleAr: "القيم — التوكل على الله",
    category: "VALUES",
    teacher: "Ustadh Nasser Al-Mamari",
    teacherAr: "الأستاذ ناصر المعمري",
    teacherRole: "Islamic Studies",
    teacherAvatar: TEACHER_AVATARS.nasser,
    scheduledDate: "2026-06-03",
    date: "Tue, Jun 3",
    dateAr: "الثلاثاء ٣ يونيو",
    dateLong: "Tuesday, June 3, 2026",
    time: "08:15 PM",
    accent: "pink",
    studentsJoining: 58,
    canJoin: false,
  },
  {
    id: "dua-workshop",
    title: "Workshop — Daily Adhkar",
    titleAr: "ورشة — الأذكار اليومية",
    category: "PRACTICE",
    teacher: "Ustadha Mariam",
    teacherAr: "الأستاذة مريم",
    teacherRole: "Spiritual Development",
    teacherAvatar: TEACHER_AVATARS.mariam,
    scheduledDate: "2026-06-05",
    date: "Thu, Jun 5",
    dateAr: "الخميس ٥ يونيو",
    dateLong: "Thursday, June 5, 2026",
    time: "07:45 PM",
    accent: "peach",
    studentsJoining: 71,
    canJoin: false,
  },
  {
    id: "ramadan-prep",
    title: "Community — Family Learning Circle",
    titleAr: "المجتمع — حلقة تعلم عائلية",
    category: "COMMUNITY",
    teacher: "Ustadha Fatima",
    teacherAr: "الأستاذة فاطمة",
    teacherRole: "Community Lead",
    teacherAvatar: TEACHER_AVATARS.fatima,
    scheduledDate: "2026-06-10",
    date: "Tue, Jun 10",
    dateAr: "الثلاثاء ١٠ يونيو",
    dateLong: "Tuesday, June 10, 2026",
    time: "06:00 PM",
    accent: "green",
    studentsJoining: 29,
    canJoin: false,
  },
];

export const LIVE_CLASS_FILTERS = [
  { key: "all", label: "All Classes" },
  { key: "today", label: "Today" },
  { key: "thisWeek", label: "This Week" },
  { key: "next7Days", label: "Next 7 Days" },
];

function parseSessionDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getReferenceDate() {
  return parseSessionDate(LIVE_CLASSES_REFERENCE_DATE);
}

function isSameCalendarDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Week starts Sunday (matches typical Gulf calendar widgets) */
function isInThisWeek(date, ref) {
  const start = new Date(ref);
  start.setDate(ref.getDate() - ref.getDay());
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return date >= start && date <= end;
}

function isInNext7Days(date, ref) {
  const start = new Date(ref);
  start.setHours(0, 0, 0, 0);
  const end = new Date(ref);
  end.setDate(ref.getDate() + 7);
  end.setHours(23, 59, 59, 999);
  return date >= start && date <= end;
}

function compareSessions(a, b) {
  const dateCmp = a.scheduledDate.localeCompare(b.scheduledDate);
  if (dateCmp !== 0) return dateCmp;
  return a.time.localeCompare(b.time);
}

export function filterLiveClassSessions(filterKey) {
  const ref = getReferenceDate();
  return liveClassSessions
    .filter((session) => {
      const d = parseSessionDate(session.scheduledDate);
      if (filterKey === "today") return isSameCalendarDay(d, ref);
      if (filterKey === "thisWeek") return isInThisWeek(d, ref);
      if (filterKey === "next7Days") return isInNext7Days(d, ref);
      return true;
    })
    .sort(compareSessions);
}

export function getHeroLiveClass(filterKey) {
  if (filterKey !== "all" && filterKey !== "today") return null;
  const hero = liveClassSessions.find((s) => s.isHero);
  if (!hero) return null;
  const ref = getReferenceDate();
  const heroDate = parseSessionDate(hero.scheduledDate);
  if (filterKey === "today" && !isSameCalendarDay(heroDate, ref)) return null;
  return hero;
}

export function getListedLiveClasses(filterKey) {
  const hero = getHeroLiveClass(filterKey);
  const filtered = filterLiveClassSessions(filterKey);
  if (!hero) return filtered;
  return filtered.filter((s) => s.id !== hero.id);
}

/** Dashboard hero card (today's featured live class) */
export const liveClass = {
  title: "Tafsir Surah Al-Kahf",
  titleAr: "تفسير سورة الكهف",
  category: "QUR'AN",
  desc: "Join Shaykh Abdullah for the weekly deep dive into the lessons and protections offered in Surah Al-Kahf. Prepare your notes.",
  descAr:
    "انضم إلى الشيخ عبدالله للغوص الأسبوعي في دروس وحماية سورة الكهف. جهز ملاحظاتك.",
  teacher: "Ustadh Abdullah",
  teacherAr: "الأستاذ عبدالله",
  teacherRole: "Qur'an Teacher",
  teacherRoleAr: "معلم القرآن",
  teacherAvatar: TEACHER_AVATARS.abdullah,
  time: "07:30 PM",
  date: "Today",
  liveInMinutes: 45,
  studentsJoining: 128,
  cover:
    "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&h=520&fit=crop",
};

export const dashboardCommunities = [
  {
    id: "student-knowledge",
    title: "Student of Knowledge",
    titleAr: "طالب العلم",
    icon: "book-open",
    accent: "green",
    members: 142,
    lastActive: "2h ago",
    courseIds: ["quran", "aqeedah", "hadith", "manners"],
  },
  {
    id: "indian-community",
    title: "Indian Community",
    titleAr: "المجتمع الهندي",
    icon: "arabic",
    accent: "pink",
    members: 356,
    lastActive: "10m ago",
    courseIds: ["quran", "aqeedah", "manners"],
  },
  {
    id: "spanish-community",
    title: "Spanish Community",
    titleAr: "المجتمع الإسباني",
    icon: "book-open",
    accent: "blue",
    members: 218,
    lastActive: "1h ago",
    courseIds: ["quran", "hadith"],
  },
  {
    id: "new-muslim",
    title: "New Muslim Community",
    titleAr: "مجتمع المسلمين الجدد",
    icon: "heart",
    accent: "peach",
    members: 198,
    lastActive: "30m ago",
    courseIds: ["aqeedah", "manners"],
  },
  {
    id: "quran-community",
    title: "Qur'an",
    titleAr: "القرآن",
    icon: "globe",
    accent: "neutral",
    members: 412,
    lastActive: "5m ago",
    courseIds: ["quran"],
  },
];

export function getDashboardCommunityCourses(dashboardCommunityId) {
  const entry = dashboardCommunities.find((c) => c.id === dashboardCommunityId);
  if (!entry?.courseIds?.length) return [];
  return entry.courseIds
    .map((id) => communities.find((c) => c.id === id))
    .filter(Boolean);
}

export const courseModules = [
  {
    id: "m1",
    title: "Module 1: Foundations",
    titleAr: "الوحدة الأولى: الأساسيات",
    desc: "Building the basics for confident recitation and understanding",
    descAr: "بناء الأساسيات للتلاوة والفهم بثقة",
    completed: 4,
    total: 4,
    expanded: true,
    lessons: [
      { id: "l1", title: "Introduction to Juz Amma", titleAr: "مقدمة في جزء عم", status: "completed" },
      { id: "l2", title: "Surah Al-Fatihah", titleAr: "سورة الفاتحة", status: "completed" },
      { id: "l3", title: "Surah Al-Kahf", titleAr: "سورة الكهف", status: "progress" },
      { id: "l4", title: "Surah Al-Ikhlas", titleAr: "سورة الإخلاص", status: "locked" },
      {
        id: "t1",
        assessmentId: "t1",
        moduleId: "m1",
        title: "Module 1 Assessment",
        titleAr: "اختبار الوحدة الأولى",
        status: "test",
      },
    ],
  },
  {
    id: "m2",
    title: "Module 2: Tajweed Essentials",
    titleAr: "الوحدة الثانية: أساسيات التجويد",
    desc: "Master pronunciation rules for clear, accurate recitation",
    descAr: "إتقان قواعد النطق للتلاوة الواضحة والدقيقة",
    completed: 2,
    total: 5,
    expanded: false,
    lessons: [
      { id: "l5", title: "Introduction to Tajweed", titleAr: "مقدمة في التجويد", status: "completed" },
      { id: "l6", title: "Makharij — Points of Articulation", titleAr: "مخارج الحروف", status: "completed" },
      { id: "l7", title: "Rules of Noon Sakinah", titleAr: "أحكام النون الساكنة", status: "progress" },
      { id: "l8", title: "Rules of Meem Sakinah", titleAr: "أحكام الميم الساكنة", status: "locked" },
      { id: "l9", title: "Qalqalah & Ghunnah", titleAr: "القلقلة والغنة", status: "locked" },
      {
        id: "t2",
        assessmentId: "t2",
        moduleId: "m2",
        title: "Module 2 Assessment",
        titleAr: "اختبار الوحدة الثانية",
        status: "test",
      },
    ],
  },
  {
    id: "m3",
    title: "Module 3: Memorization & Application",
    titleAr: "الوحدة الثالثة: الحفظ والتطبيق",
    desc: "Apply memorization techniques and daily revision habits",
    descAr: "تطبيق طرق الحفظ وعادات المراجعة اليومية",
    completed: 0,
    total: 6,
    expanded: false,
    lessons: [
      { id: "l10", title: "Introduction to Memorization", titleAr: "مقدمة في الحفظ", status: "locked" },
      { id: "l11", title: "Surah An-Nas", titleAr: "سورة الناس", status: "locked" },
      { id: "l12", title: "Surah Al-Falaq", titleAr: "سورة الفلق", status: "locked" },
      { id: "l13", title: "Surah An-Nasr", titleAr: "سورة النصر", status: "locked" },
      { id: "l14", title: "Surah Al-Masad", titleAr: "سورة المسد", status: "locked" },
      { id: "l15", title: "Revision & Daily Practice", titleAr: "المراجعة والتطبيق اليومي", status: "locked" },
      {
        id: "t3",
        assessmentId: "t3",
        moduleId: "m3",
        title: "Module 3 Assessment",
        titleAr: "اختبار الوحدة الثالثة",
        status: "test",
      },
    ],
  },
];

export const verseOptions = [
  { id: "a", text: "الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا" },
  { id: "b", text: "قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ" },
  { id: "c", text: "لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ" },
  { id: "d", text: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ" },
];

const tajweedOptions = [
  { id: "a", text: "Izhaar — clear pronunciation" },
  { id: "b", text: "Idghaam — merging into the following letter" },
  { id: "c", text: "Iqlaab — turning noon into meem" },
  { id: "d", text: "Ikhfaa — hiding the sound" },
];

const memorizationOptions = [
  { id: "a", text: "سُورَةُ النَّاسِ" },
  { id: "b", text: "سُورَةُ الفَلَقِ" },
  { id: "c", text: "سُورَةُ النَّصْرِ" },
  { id: "d", text: "سُورَةُ المَسَدِ" },
];

/** Per-module mock assessments (session state until hard refresh) */
export const assessmentTests = {
  t1: {
    id: "t1",
    moduleId: "m1",
    title: "Module 1 Assessment",
    titleAr: "اختبار الوحدة الأولى",
    subtitle: "Foundations — Surah Al-Fatihah & Juz Amma introduction",
    subtitleAr: "الأساسيات — سورة الفاتحة ومقدمة جزء عم",
    passingScore: 70,
    initialSession: {
      currentQuestionId: 4,
      answers: { 1: "b", 2: "b", 3: "a" },
      revealed: { 1: true, 2: true, 3: true },
    },
    questions: [
      {
        id: 1,
        type: "listen_mcq",
        prompt: "Select the correct opening of Surah Al-Fatihah.",
        audioLabel: "Surah Al-Fatihah — opening",
        options: verseOptions,
        correct: "b",
      },
      {
        id: 2,
        type: "listen_mcq",
        prompt: "Which verse follows the Basmalah in Al-Fatihah?",
        audioLabel: "Surah Al-Fatihah — Verse 2",
        options: verseOptions,
        correct: "b",
      },
      {
        id: 3,
        type: "mcq",
        prompt: "What is the meaning of “Rabb” in the first verse?",
        audioLabel: null,
        options: [
          { id: "a", text: "The Creator and Master" },
          { id: "b", text: "A tribal leader only" },
          { id: "c", text: "An angel" },
          { id: "d", text: "A prophet" },
        ],
        correct: "a",
      },
      {
        id: 4,
        type: "listen_mcq",
        prompt: "Write the next verse after the one you heard.",
        audioLabel: "Surah Al-Ikhlas — Verse 1",
        options: verseOptions,
        correct: "b",
      },
      {
        id: 5,
        type: "mcq",
        prompt: "How many verses are in Surah Al-Ikhlas?",
        audioLabel: null,
        options: [
          { id: "a", text: "3 verses" },
          { id: "b", text: "4 verses" },
          { id: "c", text: "5 verses" },
          { id: "d", text: "6 verses" },
        ],
        correct: "b",
      },
      {
        id: 6,
        type: "listen_mcq",
        prompt: "Identify the surah from the recitation.",
        audioLabel: "Short surah — review clip",
        options: verseOptions,
        correct: "c",
      },
      {
        id: 7,
        type: "mcq",
        prompt: "Juz Amma is also known as:",
        audioLabel: null,
        options: [
          { id: "a", text: "The 30th part of the Qur'an" },
          { id: "b", text: "The first juz only" },
          { id: "c", text: "Medinan surahs only" },
          { id: "d", text: "Prophetic traditions" },
        ],
        correct: "a",
      },
      {
        id: 8,
        type: "listen_mcq",
        prompt: "Choose the verse that completes the passage.",
        audioLabel: "Surah Al-Kahf — excerpt",
        options: verseOptions,
        correct: "a",
      },
      {
        id: 9,
        type: "mcq",
        prompt: "Before reciting the Qur'an, a student should:",
        audioLabel: null,
        options: [
          { id: "a", text: "Seek refuge from Shaytan (Isti'aadhah)" },
          { id: "b", text: "Skip any preparation" },
          { id: "c", text: "Recite in any language" },
          { id: "d", text: "Read backwards" },
        ],
        correct: "a",
      },
      {
        id: 10,
        type: "listen_mcq",
        prompt: "Final review: select the correct closing verse heard.",
        audioLabel: "Closing verse — assessment",
        options: verseOptions,
        correct: "d",
      },
    ],
  },
  t2: {
    id: "t2",
    moduleId: "m2",
    title: "Module 2 Assessment",
    titleAr: "اختبار الوحدة الثانية",
    subtitle: "Tajweed essentials — noon & meem rules",
    subtitleAr: "أساسيات التجويد — أحكام النون والميم",
    passingScore: 70,
    questions: [
      {
        id: 1,
        type: "mcq",
        prompt: "Makharij refers to:",
        audioLabel: null,
        options: [
          { id: "a", text: "Points of articulation for letters" },
          { id: "b", text: "Types of surahs" },
          { id: "c", text: "Prayer times" },
          { id: "d", text: "Memorization schedules" },
        ],
        correct: "a",
      },
      {
        id: 2,
        type: "listen_mcq",
        prompt: "Which tajweed rule applies in this sample?",
        audioLabel: "Noon sakinah — sample",
        options: tajweedOptions,
        correct: "d",
      },
      {
        id: 3,
        type: "mcq",
        prompt: "Ghunnah is held for approximately:",
        audioLabel: null,
        options: [
          { id: "a", text: "2 counts (harakat)" },
          { id: "b", text: "Half a count" },
          { id: "c", text: "6 counts always" },
          { id: "d", text: "No duration" },
        ],
        correct: "a",
      },
      {
        id: 4,
        type: "listen_mcq",
        prompt: "Identify the rule demonstrated.",
        audioLabel: "Meem sakinah — sample",
        options: tajweedOptions,
        correct: "b",
      },
      {
        id: 5,
        type: "mcq",
        prompt: "Qalqalah letters are also called:",
        audioLabel: null,
        options: [
          { id: "a", text: "Echo letters" },
          { id: "b", text: "Silent letters" },
          { id: "c", text: "Long vowels only" },
          { id: "d", text: "Optional stops" },
        ],
        correct: "a",
      },
      {
        id: 6,
        type: "listen_mcq",
        prompt: "Select the rule you hear applied.",
        audioLabel: "Ikhfaa practice clip",
        options: tajweedOptions,
        correct: "d",
      },
      {
        id: 7,
        type: "mcq",
        prompt: "Idghaam with ghunnah occurs with letters:",
        audioLabel: null,
        options: [
          { id: "a", text: "ي ن م و" },
          { id: "b", text: "ق ط ب ج" },
          { id: "c", text: "All 28 letters" },
          { id: "d", text: "None" },
        ],
        correct: "a",
      },
      {
        id: 8,
        type: "listen_mcq",
        prompt: "Final tajweed check: which rule is used?",
        audioLabel: "Mixed rules — assessment",
        options: tajweedOptions,
        correct: "c",
      },
    ],
  },
  t3: {
    id: "t3",
    moduleId: "m3",
    title: "Module 3 Assessment",
    titleAr: "اختبار الوحدة الثالثة",
    subtitle: "Memorization & daily revision",
    subtitleAr: "الحفظ والمراجعة اليومية",
    passingScore: 70,
    questions: [
      {
        id: 1,
        type: "mcq",
        prompt: "The best time for new memorization (hifdh) is often:",
        audioLabel: null,
        options: [
          { id: "a", text: "After Fajr when the mind is fresh" },
          { id: "b", text: "Only after midnight" },
          { id: "c", text: "During rushed errands" },
          { id: "d", text: "Never in the morning" },
        ],
        correct: "a",
      },
      {
        id: 2,
        type: "listen_mcq",
        prompt: "Which surah name matches the recitation?",
        audioLabel: "Surah An-Nas — opening",
        options: memorizationOptions,
        correct: "a",
      },
      {
        id: 3,
        type: "listen_mcq",
        prompt: "Identify the surah from the audio clip.",
        audioLabel: "Surah Al-Falaq — opening",
        options: memorizationOptions,
        correct: "b",
      },
      {
        id: 4,
        type: "mcq",
        prompt: "Muraja'ah (revision) should be:",
        audioLabel: null,
        options: [
          { id: "a", text: "Regular and smaller portions daily" },
          { id: "b", text: "Skipped until the exam" },
          { id: "c", text: "Only once a year" },
          { id: "d", text: "Replaced by listening to music" },
        ],
        correct: "a",
      },
      {
        id: 5,
        type: "listen_mcq",
        prompt: "Select the surah you hear.",
        audioLabel: "Surah An-Nasr — opening",
        options: memorizationOptions,
        correct: "c",
      },
      {
        id: 6,
        type: "listen_mcq",
        prompt: "Final memorization check: name this surah.",
        audioLabel: "Surah Al-Masad — opening",
        options: memorizationOptions,
        correct: "d",
      },
    ],
  },
};

/** @deprecated Use getAssessmentQuestions(testId) */
export const testQuestions = assessmentTests.t1.questions.map((q, i) => ({
  id: q.id,
  status:
    i < 3 ? "answered" : i === 3 ? "current" : "unanswered",
}));

/** @deprecated Use question.correct on assessment questions */
export const testCorrectAnswers = Object.fromEntries(
  assessmentTests.t1.questions.map((q) => [q.id, q.correct])
);
testCorrectAnswers.default = "b";

/** @deprecated Use getListedLiveClasses('all') — kept for any legacy imports */
export const upcomingClasses = getListedLiveClasses("all");

export const profileStats = {
  lessonsCompleted: { value: 49, total: 72, percent: 68 },
  testsPassed: { value: 8, total: 12, percent: 66 },
};
