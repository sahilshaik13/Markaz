/** Map shared CMS/API community + course records into student UI shapes. */

export function mapAccent(color) {
  if (color === "pink") return "pink";
  if (color === "blue" || color === "teal") return "blue";
  if (color === "orange") return "peach";
  if (color === "peach") return "peach";
  return "green";
}

export function titleCaseStatus(status) {
  const s = String(status || "scheduled").trim().toLowerCase();
  if (s === "live") return "Live";
  if (s === "completed" || s === "complete" || s === "past") return "Completed";
  if (s === "cancelled" || s === "canceled") return "Cancelled";
  if (s === "published") return "Published";
  if (s === "draft") return "Draft";
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Scheduled";
}

export function isPublishedStatus(status) {
  if (!status) return true;
  const s = String(status).toLowerCase().trim();
  // Treat Active / empty as visible; only Draft (and similar) stay hidden
  if (s === "draft" || s === "archived" || s === "unpublished") return false;
  return true;
}

export function mapApiCourse(course) {
  if (!course) return null;
  return {
    id: course.id,
    title: course.name || course.title || "",
    titleAr: course.name_ar || course.title_ar || course.name || "",
    accent: mapAccent(course.color),
    icon: course.icon || "book-open",
    communityId: course.community_id,
    status: titleCaseStatus(course.status),
    lessonsCount: course.lessons_count ?? 0,
    chaptersCount: course.chapters_count ?? 0,
  };
}

export function mapApiCommunity(community, courses = []) {
  if (!community) return null;
  const mappedCourses = (courses || [])
    .map(mapApiCourse)
    .filter(Boolean)
    .filter((c) => isPublishedStatus(c.status));

  return {
    id: community.id,
    title: community.name || community.title || "",
    titleAr: community.name_ar || community.title_ar || community.name || "",
    icon: community.icon || "book-open",
    accent: mapAccent(community.color),
    members: community.students_count ?? community.members_count ?? community.courses_count ?? 0,
    membershipStatus: community.membership_status || null,
    courses: mappedCourses,
    gender: community.gender || "Mixed",
    raw: community,
  };
}

export function normalizeStudentLiveClass(row) {
  if (!row) return null;
  const status = titleCaseStatus(row.status);
  const start = row.starts_at ? new Date(row.starts_at) : null;
  const validStart = start && !Number.isNaN(start.getTime()) ? start : null;
  const scheduledDate = validStart
    ? `${validStart.getFullYear()}-${String(validStart.getMonth() + 1).padStart(2, "0")}-${String(validStart.getDate()).padStart(2, "0")}`
    : "";
  const time = validStart
    ? validStart.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : row.start || "";
  const date = validStart
    ? validStart.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })
    : row.date || "";
  const dateLong = validStart
    ? validStart.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" })
    : date;
  const audience = row.audience || "Mixed";
  const meetingLink = row.meeting_link || row.meeting_url || row.meetingUrl || "";

  return {
    id: row.id,
    title: row.title || "",
    titleAr: row.title_ar || row.title || "",
    category: row.category || audience || "LIVE",
    teacher: row.teacher_name || row.teacher || "Teacher",
    teacherName: row.teacher_name || row.teacher || "Teacher",
    teacherAr: row.teacher_name_ar || row.teacher_name || "Teacher",
    teacherRole: row.teacher_role || "Instructor",
    teacherAvatar:
      row.teacher_avatar ||
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces",
    scheduledDate,
    date,
    dateAr: date,
    dateLong,
    time,
    accent: audience === "Women Only" ? "pink" : audience === "Men Only" ? "blue" : "green",
    studentsJoining: row.students_count || 0,
    canJoin: status === "Live" || status === "Scheduled",
    isHero: status === "Live" || status === "Scheduled",
    audience,
    status,
    meetingLink,
    meeting_link: meetingLink,
    startsAt: row.starts_at,
    starts_at: row.starts_at,
    raw: row,
  };
}

export function pickUpcomingLiveClass(rows = []) {
  const list = (Array.isArray(rows) ? rows : [])
    .map(normalizeStudentLiveClass)
    .filter(Boolean)
    .filter((r) => r.status !== "Cancelled" && r.status !== "Completed");

  const now = Date.now();
  const upcoming = [...list].sort((a, b) => {
    const at = a.startsAt ? new Date(a.startsAt).getTime() : 0;
    const bt = b.startsAt ? new Date(b.startsAt).getTime() : 0;
    return at - bt;
  });

  const next =
    upcoming.find((r) => {
      const ts = r.startsAt ? new Date(r.startsAt).getTime() : 0;
      return ts >= now - 60 * 60 * 1000;
    }) ||
    upcoming.find((r) => r.status === "Live") ||
    upcoming[0] ||
    null;

  return next;
}

export function mapApiCourseDetail(doc) {
  if (!doc) return null;
  const chapters = doc.chapters || [];
  const modules = chapters.map((ch, idx) => {
    const lessons = (ch.lessons || []).map((lesson) => ({
      id: lesson.id,
      title: lesson.name || lesson.title || "Lesson",
      titleAr: lesson.name_ar || lesson.title_ar || lesson.name || "",
      status: idx === 0 ? "progress" : "locked",
      type: lesson.type || "Video",
      youtube: lesson.youtube || "",
      bunnyVideoId: lesson.bunny_video_id || lesson.bunnyVideoId || "",
      materials: Array.isArray(lesson.materials) ? lesson.materials : [],
      description: lesson.description || "",
      testId: lesson.test_id || null,
    }));
    const testId = ch.test_id || ch.test?.test_id || ch.test?.id;
    if (testId) {
      lessons.push({
        id: testId,
        assessmentId: testId,
        moduleId: ch.id,
        title: ch.test?.name || "Chapter assessment",
        titleAr: ch.test?.name_ar || "اختبار الفصل",
        status: "test",
      });
    }
    return {
      id: ch.id,
      title: ch.name || `Chapter ${idx + 1}`,
      titleAr: ch.name_ar || ch.name || "",
      desc: ch.description || "",
      descAr: ch.description_ar || "",
      completed: 0,
      total: Math.max(lessons.filter((l) => l.status !== "test").length, 1),
      expanded: idx === 0,
      lessons,
    };
  });

  return {
    id: doc.id,
    title: doc.name || doc.title || "",
    titleAr: doc.name_ar || doc.title_ar || doc.name || "",
    subtitle: doc.description || "",
    subtitleAr: doc.description_ar || "",
    category: "COURSE",
    accent: mapAccent(doc.color),
    icon: doc.icon || "book-open",
    communityId: doc.community_id,
    status: titleCaseStatus(doc.status),
    modules,
    raw: doc,
  };
}

function parseJsonField(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
}

/** Map BFF test + questions into student assessment shape. */
export function mapApiTest(doc) {
  if (!doc) return null;
  const rawQuestions = doc.questions || [];
  const questions = rawQuestions.map((q, i) => {
    let options = parseJsonField(q.options, []) || [];
    const type = q.type || "Multiple Choice";
    if (
      (type === "True / False" || type === "True/False") &&
      (!options || options.length === 0)
    ) {
      options = [
        { id: "true", text: "True" },
        { id: "false", text: "False" },
      ];
    }
    const correctRaw = parseJsonField(q.correct_answer, q.correct_answer);
    let correct = correctRaw;
    if (correctRaw && typeof correctRaw === "object" && !Array.isArray(correctRaw)) {
      correct = correctRaw.id ?? correctRaw.value ?? JSON.stringify(correctRaw);
    }
    const pairs = parseJsonField(q.pairs, null) || parseJsonField(q.matching, []) || [];
    return {
      id: q.id,
      number: i + 1,
      type,
      prompt: q.text || q.prompt || q.name || `Question ${i + 1}`,
      promptAr: q.text_ar || q.prompt_ar || "",
      options: (options || []).map((o) => ({
        id: o.id,
        text: o.text || o.label || "",
        textAr: o.text_ar || "",
      })),
      pairs,
      matchOptions: options,
      correct,
    };
  });

  return {
    id: doc.id,
    title: doc.name || doc.title || "Assessment",
    titleAr: doc.name_ar || doc.title_ar || "",
    subtitle: doc.description || "",
    subtitleAr: doc.description_ar || "",
    passingScore: doc.pass_mark ?? 70,
    chapterId: doc.chapter_id,
    courseId: doc.course_id,
    questions,
  };
}
