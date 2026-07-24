function hashId(id) {
  let h = 0;
  for (let i = 0; i < (id || '').length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const byId = (list, id) => list.find((item) => item.id === id);

export const TEACHER_PERMISSION_KEYS = [
  'create_lessons',
  'grade_tests',
  'create_tests',
  'start_live_classes',
];

export function defaultTeacherPermissionFlags(teacher) {
  const isAssistant = teacher?.permission === 'Assistant';
  return {
    create_lessons: true,
    grade_tests: true,
    create_tests: !isAssistant,
    start_live_classes: true,
  };
}

export function resolveTeacherPermissionFlags(teacher) {
  const defaults = defaultTeacherPermissionFlags(teacher);
  const stored = teacher?.permission_flags || {};
  return { ...defaults, ...stored };
}

export function buildTeacherPermissions(teacher) {
  const flags = resolveTeacherPermissionFlags(teacher);
  return TEACHER_PERMISSION_KEYS.map((key) => ({
    key,
    enabled: Boolean(flags[key]),
  }));
}

const TEST_NAMES = [
  'Wudu Check',
  'Prayer Steps',
  'Beliefs Quiz',
  'Tajweed Basics',
  'Seerah Review',
  'Fiqh Fundamentals',
];

const TEST_DATES = [
  'May 5, 2024',
  'Apr 28, 2024',
  'Apr 20, 2024',
  'Mar 15, 2024',
  'Feb 10, 2024',
];

function formatGradeDate(isoOrDisplay) {
  if (!isoOrDisplay) return '';
  if (typeof isoOrDisplay === 'string' && !isoOrDisplay.includes('T')) return isoOrDisplay;
  const d = new Date(isoOrDisplay);
  if (Number.isNaN(d.getTime())) return String(isoOrDisplay);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function buildTestHistoryFromSubmissions(store, student) {
  return (store.submissions || [])
    .filter(
      (sub) =>
        sub.student_id === student.id &&
        (sub.status === 'Graded' || sub.status === 'Passed' || sub.status === 'Failed')
    )
    .map((sub) => {
      const test = byId(store.tests, sub.test_id);
      const passMark = test?.pass_mark ?? 70;
      const pct = sub.percentage ?? 0;
      const courseFromAttach = sub.attached_text?.split('|')[1]?.trim()?.split('•')[0]?.trim();
      return {
        submission_id: sub.id,
        test: test?.name || 'Assessment',
        course: test?.course || courseFromAttach || 'Course',
        date: formatGradeDate(sub.graded_at) || sub.submitted || '',
        score: `${pct}%`,
        result: sub.status === 'Failed' || pct < passMark ? 'Failed' : 'Passed',
        grading: sub.grading_type === 'Manual' ? 'Manual' : 'Automatic',
      };
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function buildSyntheticTestHistory(store, student) {
  const h = hashId(student.id);
  const course = byId(store.courses, student.course_id);
  const courseName = course?.name || 'Course';
  const chapter = store.chapters.find((ch) => ch.course_id === student.course_id);
  const tests = chapter?.test_id
    ? [byId(store.tests, chapter.test_id)].filter(Boolean)
    : store.tests.filter((t) => t.course_id === student.course_id).slice(0, 3);

  const count = Math.max(2, (h % 3) + 1);
  return Array.from({ length: count }, (_, i) => {
    const score = 55 + ((h + i * 17) % 45);
    const passed = score >= 70;
    return {
      test: tests[i]?.name || TEST_NAMES[(h + i) % TEST_NAMES.length],
      course: courseName,
      date: TEST_DATES[i % TEST_DATES.length],
      score: `${score}%`,
      result: passed ? 'Passed' : 'Failed',
      grading: i % 2 === 0 ? 'Automatic' : 'Manual',
    };
  });
}

function buildTestHistory(store, student) {
  const fromGrades = buildTestHistoryFromSubmissions(store, student);
  if (fromGrades.length) {
    const gradedTests = new Set(fromGrades.map((e) => e.test));
    const synthetic = buildSyntheticTestHistory(store, student).filter((e) => !gradedTests.has(e.test));
    return [...fromGrades, ...synthetic];
  }
  return buildSyntheticTestHistory(store, student);
}

function buildEnrollments(store, student) {
  const h = hashId(student.id);
  const primary = {
    community_id: student.community_id,
    community: byId(store.communities, student.community_id)?.name || 'Community',
    color: byId(store.communities, student.community_id)?.color || 'green',
    course_id: student.course_id,
    course: byId(store.courses, student.course_id)?.name || 'Course',
    progress: student.progress ?? 0,
  };

  const extras = [];
  const altCommunities = store.communities
    .filter((c) => c.id !== student.community_id)
    .slice(0, 2);

  altCommunities.forEach((comm, i) => {
    if ((h + i) % 3 !== 0) return;
    const course = store.courses.find((co) => co.community_id === comm.id);
    if (!course) return;
    extras.push({
      community_id: comm.id,
      community: comm.name,
      color: comm.color,
      course_id: course.id,
      course: course.name,
      progress: 15 + ((h + i * 11) % 70),
    });
  });

  return [primary, ...extras];
}

export function buildStudentMetrics(store, student, enrollments, testHistory) {
  const h = hashId(student.id);
  const avgProgress =
    enrollments.length > 0
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : student.progress ?? 0;

  return {
    courses_enrolled: enrollments.length,
    avg_progress: avgProgress,
    tests_taken: testHistory.length,
    tests_passed: testHistory.filter((t) => t.result === 'Passed').length,
    attendance_rate: 55 + (h % 45),
    lessons_completed: Math.round((avgProgress / 100) * (12 + (h % 8))),
  };
}

export function enrichStudent(store, student) {
  if (!student) return null;
  const community = student.community_id ? byId(store.communities, student.community_id) : null;
  const course = student.course_id ? byId(store.courses, student.course_id) : null;
  const enrollments = buildEnrollments(store, student);
  const test_history = buildTestHistory(store, student);
  const metrics = buildStudentMetrics(store, student, enrollments, test_history);

  const isActive = student.status === 'Active';
  const permissions = {
    can_login: isActive,
    can_join_live: isActive,
    can_take_tests: isActive,
  };

  return {
    ...student,
    community,
    course,
    enrollments,
    test_history,
    metrics,
    permissions,
    notes: student.notes || '',
  };
}

export function enrichTeacher(store, teacher) {
  if (!teacher) return null;
  const h = hashId(teacher.id);

  const assigned_communities = (teacher.communities || []).map((cid) => {
    const comm = byId(store.communities, cid);
    const base = store.students.filter((s) => s.community_id === cid).length;
    return {
      id: cid,
      name: comm?.name || cid,
      color: comm?.color || 'green',
      students_count: Math.max(base * 4 + (h % 20), 12),
    };
  });

  const assigned_courses = (teacher.courses || []).map((coid) => {
    const course = byId(store.courses, coid);
    const comm = course ? byId(store.communities, course.community_id) : null;
    return {
      id: coid,
      name: course?.name || coid,
      community_id: course?.community_id,
      community_name: comm?.name || '',
      color: course?.color || 'blue',
    };
  });

  const live_classes = store.live_classes
    .filter((lc) => lc.teacher_id === teacher.id)
    .map((lc) => {
      const comm = byId(store.communities, lc.community_id);
      return {
        id: lc.id,
        title: lc.title,
        community_name: comm?.name || '',
        date: lc.date,
        time: `${lc.start} (${lc.tz})`,
        status: lc.status,
      };
    });

  const permissions = buildTeacherPermissions(teacher);

  const metrics = {
    lessons_created: teacher.lessons_created ?? 0,
    tests_created: Math.round((teacher.lessons_created ?? 0) * 0.67),
    live_classes: live_classes.length,
    students_taught: teacher.students_taught ?? 0,
  };

  return {
    ...teacher,
    role: teacher.permission || 'Teacher',
    teacher_ref: teacher.id.replace('t-', '').toUpperCase().slice(0, 8),
    languages: teacher.languages || 'English, Urdu',
    timezone: teacher.timezone || 'GST (UTC+4)',
    bio: teacher.bio || 'Teaching with sincerity and helping students grow.',
    assigned_communities,
    assigned_courses,
    live_classes,
    permissions,
    metrics,
  };
}

export function enrichTeachersList(store, teachers) {
  return teachers.map((t) => {
    const communities = (t.communities || [])
      .map((cid) => byId(store.communities, cid))
      .filter(Boolean);
    const courses = (t.courses || [])
      .map((cid) => byId(store.courses, cid))
      .filter(Boolean);
    return { ...t, community_objects: communities, course_objects: courses };
  });
}
