import seedData from '@/data/seed.json';
import {
  getLessonDraft,
  getTestDraft,
  getChapterDraft,
  getCommunityDraft,
  getCourseDraft,
  lessonStorageKey,
  mergeDraft,
  setLessonDraft,
  setTestDraft,
  setChapterDraft,
  setCommunityDraft,
  setCourseDraft,
} from '@/lib/editorSession';
import { hydrateMockStore, persistMockStore } from '@/lib/mockStoreSession';
import { enrichStudent, enrichTeacher, enrichTeachersList } from '@/lib/peopleMetrics';
import { normalizeThemeColor } from '@/lib/colors';
import { enrichPayloadWithArabic } from '@/lib/contentTranslate';
import {
  daysUntil,
  formatExpiryDate,
  generateAccessCode,
  generateInviteToken,
  inviteLink,
  inviteStatus,
} from '@/lib/inviteUtils';
import { getEffectiveLiveStatus } from '@/lib/liveClassSchedule';
import { formatTestCreatedDate, sortTestsByCreatedDesc } from '@/lib/tests';
import {
  applyTestAttachmentFromFields,
  filterTestsForChapterAttach,
  resolveAttachmentForTest,
} from '@/lib/testAttach';

const delay = (ms = 80) => new Promise((r) => setTimeout(r, ms));

const SHOWCASE_TESTS = [
  {
    id: 'test-prayer-check',
    name: 'Prayer Check',
    description: 'Quick comprehension check on key prayer steps.',
    attach_target: 'Lesson: The Prayer (Lesson 3)',
    course: 'Prayer Basics',
    community: 'New Muslims',
    grading_type: 'Auto-graded',
    status: 'Published',
    pass_mark: 70,
    created: 'May 10, 2024',
    questions_count: 12,
    color: 'pink',
  },
  {
    id: 'test-wudu-quiz',
    name: 'Wudu Quiz',
    description: 'Check understanding of wudu steps and common mistakes.',
    attach_target: 'Chapter: Wudu',
    course: 'Prayer Basics',
    community: 'New Muslims',
    grading_type: 'Manual',
    status: 'Published',
    pass_mark: 70,
    created: 'May 8, 2024',
    questions_count: 3,
    color: 'teal',
  },
  {
    id: 'test-basics-reflection',
    name: 'Basics Reflection',
    description: 'Short reflection on pre-prayer preparation.',
    attach_target: 'Chapter: Before Prayer',
    course: 'Islamic Beliefs',
    community: 'New Muslims',
    grading_type: 'Manual',
    status: 'Published',
    pass_mark: 60,
    created: 'May 12, 2024',
    questions_count: 3,
    color: 'green',
  },
];

function mergeShowcaseTests(tests) {
  const ids = new Set(SHOWCASE_TESTS.map((t) => t.id));
  const rest = (tests || []).filter((t) => !ids.has(t.id));
  return [...SHOWCASE_TESTS, ...rest];
}

const SHOWCASE_TEST_QUESTIONS = {
  'test-wudu-quiz': [
    {
      id: 'wq1',
      type: 'Multiple Choice',
      text: 'Which of the following is the first act of wudu according to the Sunnah?',
      points: 2,
      required: true,
      options: [
        { id: 'a', text: 'Make the intention (Niyyah)', correct: true },
        { id: 'b', text: 'Washing the hands three times' },
        { id: 'c', text: 'Rinsing the mouth' },
        { id: 'd', text: 'Wiping the head' },
      ],
    },
    {
      id: 'wq2',
      type: 'Short Answer',
      text: 'List three common nullifiers of wudu in your own words.',
      points: 3,
      required: true,
      expected:
        'Any three valid nullifiers (e.g. passing wind, deep sleep, loss of consciousness).',
    },
    {
      id: 'wq3',
      type: 'Matching',
      text: 'Match each wudu step to its description.',
      points: 2,
      required: true,
      pairs: [
        { id: 'p1', left: 'Wash hands', right: 'First step' },
        { id: 'p2', left: 'Rinse mouth', right: 'Second step' },
        { id: 'p3', left: 'Wash face', right: 'Third step' },
      ],
    },
  ],
  'test-prayer-check': [
    {
      id: 'pq1',
      type: 'Multiple Choice',
      text: 'How many obligatory (fard) actions are in wudu?',
      points: 2,
      required: true,
      options: [
        { id: 'a', text: 'Four', correct: true },
        { id: 'b', text: 'Six' },
        { id: 'c', text: 'Eight' },
      ],
    },
    {
      id: 'pq2',
      type: 'Short Answer',
      text: 'What do you say when beginning wudu?',
      points: 2,
      required: true,
      expected: 'Bismillah (or Bismillah ir-Rahman ir-Raheem).',
    },
  ],
  'test-basics-reflection': [
    {
      id: 'br1',
      type: 'Long Answer',
      text: 'In your own words, what does the shahada mean to you as a new Muslim?',
      points: 5,
      required: true,
      expected:
        'Personal reflection mentioning testimony of faith, sincerity, and commitment to Islam.',
    },
    {
      id: 'br2',
      type: 'Long Answer',
      text: 'Why is spiritual preparation important before salah?',
      points: 5,
      required: true,
      expected:
        'Mentions focus, humility, leaving distractions, and approaching Allah with presence of heart.',
    },
    {
      id: 'br3',
      type: 'Short Answer',
      text: 'Name two things you do to prepare your heart before prayer.',
      points: 2,
      required: true,
      expected: 'Any two valid preparations (dhikr, wudu, quiet reflection, seeking forgiveness, etc.).',
    },
  ],
};

const SHOWCASE_SUBMISSIONS = [
  {
    id: 'sub-reflection-wudu',
    student_id: 's-amina',
    test_id: 'test-wudu-quiz',
    status: 'Pending Manual Grading',
    submitted: 'Today, 10:35 AM',
    ago: '1 hour ago',
    grading_type: 'Manual',
    attached_text: 'New Muslims | Prayer Basics • Ch. 2 Wudu',
    mine: true,
    answers: [
      {
        question_id: 'wq1',
        student_answer: 'Make the intention (Niyyah)',
        awarded: 2,
        max: 2,
        result: 'Correct',
        auto_graded: true,
        correct_answer: 'Make the intention (Niyyah)',
      },
      {
        question_id: 'wq2',
        student_answer:
          'Passing wind, using the toilet, and deep sleep. I think eating also breaks wudu but I am not fully sure.',
        awarded: 2,
        max: 3,
        result: 'Partial',
        auto_graded: false,
        expected_points:
          'Any three valid nullifiers (e.g. passing wind, deep sleep, loss of consciousness).',
      },
      {
        question_id: 'wq3',
        student_answer: 'Wash hands → First step · Rinse mouth → Third step · Wash face → Second step',
        awarded: 1,
        max: 2,
        result: 'Partial',
        auto_graded: false,
      },
    ],
    total: 5,
    max_total: 7,
    percentage: 71,
    retakes_remaining: 2,
    teacher_comment: '',
    grading_history: [
      {
        actor: 'Markaz Admin',
        action: 'Pending Manual Grading',
        at: 'Today, 10:42 AM',
      },
    ],
  },
  {
    id: 'sub-reflection-prayer',
    student_id: 's-aisha',
    test_id: 'test-prayer-check',
    status: 'Pending Manual Grading',
    submitted: 'Today, 9:15 AM',
    ago: '2 hours ago',
    grading_type: 'Manual',
    attached_text: 'New Muslims | Prayer Basics • Lesson 3 The Prayer',
    mine: true,
    answers: [
      {
        question_id: 'pq1',
        student_answer: 'Four',
        awarded: 2,
        max: 2,
        result: 'Correct',
        auto_graded: true,
        correct_answer: 'Four',
      },
      {
        question_id: 'pq2',
        student_answer: 'Bismillah ir-Rahman ir-Raheem',
        awarded: null,
        max: 2,
        result: 'Pending',
        auto_graded: false,
        expected_points: 'Bismillah (or Bismillah ir-Rahman ir-Raheem).',
      },
    ],
    total: 2,
    max_total: 4,
    percentage: 50,
    retakes_remaining: 3,
    grading_history: [
      {
        actor: 'Markaz Admin',
        action: 'Pending Manual Grading',
        at: 'Today, 9:22 AM',
      },
    ],
  },
  {
    id: 'sub-basics-reflection',
    student_id: 's-yusuf-m',
    test_id: 'test-basics-reflection',
    status: 'Overdue',
    submitted: 'Yesterday, 11:40 PM',
    ago: '12 hours ago',
    grading_type: 'Manual',
    attached_text: 'New Muslims | Islamic Beliefs • Ch. Before Prayer',
    mine: true,
    answers: [
      {
        question_id: 'br1',
        student_answer:
          'The shahada is my promise to Allah that I believe He is One and that Muhammad ﷺ is His messenger. It changed how I see my purpose — I try to live with more honesty and gratitude every day.',
        awarded: null,
        max: 5,
        result: 'Pending',
        auto_graded: false,
        expected_points:
          'Personal reflection mentioning testimony of faith, sincerity, and commitment to Islam.',
      },
      {
        question_id: 'br2',
        student_answer:
          'Before salah I want my heart to be calm, not distracted by my phone or work. Spiritual preparation helps me remember I am standing before Allah, so I take a moment to breathe and leave worldly worries behind.',
        awarded: null,
        max: 5,
        result: 'Pending',
        auto_graded: false,
        expected_points:
          'Mentions focus, humility, leaving distractions, and approaching Allah with presence of heart.',
      },
      {
        question_id: 'br3',
        student_answer: 'I make wudu and say a short dhikr quietly before the prayer begins.',
        awarded: null,
        max: 2,
        result: 'Pending',
        auto_graded: false,
        expected_points:
          'Any two valid preparations (dhikr, wudu, quiet reflection, seeking forgiveness, etc.).',
      },
    ],
    total: 0,
    max_total: 12,
    percentage: null,
    retakes_remaining: 1,
    grading_history: [
      {
        actor: 'Markaz Admin',
        action: 'Overdue',
        at: 'Yesterday, 11:55 PM',
      },
    ],
  },
];

function mergeShowcaseSubmissions(submissions) {
  const savedById = new Map((submissions || []).map((s) => [s.id, s]));
  const showcaseIds = new Set(SHOWCASE_SUBMISSIONS.map((s) => s.id));
  const mergedShowcase = SHOWCASE_SUBMISSIONS.map((showcase) => {
    const saved = savedById.get(showcase.id);
    if (!saved) return showcase;
    const merged = { ...showcase, ...saved };
    if (!saved.answers?.length && showcase.answers?.length) merged.answers = showcase.answers;
    if (!saved.max_total && showcase.max_total) merged.max_total = showcase.max_total;
    if (!saved.grading_history?.length && showcase.grading_history?.length) {
      merged.grading_history = showcase.grading_history;
    }
    if (saved.retakes_remaining == null && showcase.retakes_remaining != null) {
      merged.retakes_remaining = showcase.retakes_remaining;
    }
    return merged;
  });
  const rest = (submissions || [])
    .filter((s) => !showcaseIds.has(s.id))
    .map((s) => ({
      ...s,
      attached_text: s.attached_text?.includes('|')
        ? s.attached_text
        : `New Muslims | ${s.attached_text || ''}`,
      mine: s.grading_type === 'Manual',
    }));
  return [...mergedShowcase, ...rest];
}

const store = {
  communities: [...seedData.COMMUNITIES_SEED],
  courses: [...seedData.COURSES_SEED],
  chapters: [...seedData.CHAPTERS_SEED],
  lessons: [...seedData.LESSONS_SEED],
  students: [...seedData.STUDENTS_SEED],
  teachers: [...seedData.TEACHERS_SEED],
  invites: [...seedData.INVITES_SEED],
  live_classes: [...seedData.LIVE_CLASSES_SEED],
  tests: mergeShowcaseTests(seedData.TESTS_SEED),
  submissions: mergeShowcaseSubmissions(seedData.SUBMISSIONS_SEED),
  media: [...seedData.MEDIA_SEED],
  overview: { ...seedData.OVERVIEW_STATS },
  settings: { ...seedData.SETTINGS_SEED },
  test_questions: { ...seedData.TEST_QUESTIONS },
};

hydrateMockStore(store);
store.tests = mergeShowcaseTests(store.tests);
store.submissions = mergeShowcaseSubmissions(store.submissions);
store.test_questions = { ...store.test_questions, ...SHOWCASE_TEST_QUESTIONS };

function touchStore() {
  persistMockStore(store);
}

const byId = (list, id) => list.find((item) => item.id === id);

function syncLiveClassStatusesInStore() {
  let changed = false;
  store.live_classes = store.live_classes.map((lc) => {
    const status = getEffectiveLiveStatus(lc);
    if (status !== lc.status) {
      changed = true;
      return { ...lc, status };
    }
    return lc;
  });
  if (changed) touchStore();
}

function enrichLiveClass(doc) {
  if (!doc) return null;
  const next = { ...doc, status: getEffectiveLiveStatus(doc) };
  if (doc.teacher_id) next.teacher = byId(store.teachers, doc.teacher_id);
  if (doc.co_teacher_id) next.co_teacher = byId(store.teachers, doc.co_teacher_id);
  if (doc.community_id) next.community = byId(store.communities, doc.community_id);
  if (doc.course_id) next.course = byId(store.courses, doc.course_id);
  if (doc.chapter_id) next.chapter = byId(store.chapters, doc.chapter_id);
  return next;
}

function enrichInvite(inv) {
  const next = { ...inv };
  if (inv.community_id) next.community = byId(store.communities, inv.community_id);
  if (inv.course_id) next.course = byId(store.courses, inv.course_id);
  if (!next.link_token) next.link_token = `tok-${inv.id}`;
  if (!next.link) next.link = inviteLink(next.link_token);
  if (next.expires_date) {
    next.days_left = daysUntil(next.expires_date);
    next.status = inviteStatus(next.days_left, next.uses ?? 0, next.max_uses ?? 100);
  } else if (next.expires) {
    const parsed = new Date(next.expires);
    if (!Number.isNaN(parsed.getTime())) {
      next.expires_date = parsed.toISOString().slice(0, 10);
      next.days_left = daysUntil(next.expires_date);
      next.status = inviteStatus(next.days_left, next.uses ?? 0, next.max_uses ?? 100);
    }
  }
  return next;
}

function enrichInvites(type) {
  return store.invites
    .filter((i) => i.type === type)
    .map(enrichInvite);
}

function mergeLessonRecord(lesson) {
  if (!lesson) return lesson;
  return mergeDraft(lesson, getLessonDraft(lesson.id));
}

function mergeTestRecord(test, questions) {
  if (!test) return null;
  const base = { ...test, questions: questions || store.test_questions[test.id] || [] };
  const draft = getTestDraft(test.id);
  if (!draft?.data) return base;
  const merged = mergeDraft(base, draft);
  if (draft.data.questions) merged.questions = draft.data.questions;
  return merged;
}

function mergeCourseRecord(course, chapters) {
  if (!course?.id) return course;
  const base = { ...course, chapters };
  const draft = getCourseDraft(course.id);
  if (!draft?.data) return base;
  const merged = mergeDraft(base, draft.data);
  if (draft.data.chapter_order?.length) {
    const byIdMap = Object.fromEntries(chapters.map((ch) => [ch.id, ch]));
    merged.chapters = draft.data.chapter_order.map((id) => byIdMap[id]).filter(Boolean);
  }
  if (draft.data.teacher_id !== undefined) {
    merged.teacher_id = draft.data.teacher_id;
    merged.teacher = draft.data.teacher_id ? byId(store.teachers, draft.data.teacher_id) : null;
  }
  return merged;
}

function mergeChapterRecord(chapter, lessons, test) {
  if (!chapter?.id) return chapter;
  const base = { ...chapter, lessons, test };
  const draft = getChapterDraft(chapter.id);
  if (!draft?.data) return base;
  const merged = mergeDraft(base, draft.data);
  if (draft.data.lesson_order?.length) {
    const byIdMap = Object.fromEntries(lessons.map((l) => [l.id, l]));
    merged.lessons = draft.data.lesson_order.map((id) => byIdMap[id]).filter(Boolean);
  }
  if (draft.data.test_id !== undefined) {
    merged.test_id = draft.data.test_id;
    merged.test = draft.data.test_id ? byId(store.tests, draft.data.test_id) : null;
    merged.test_attached = !!draft.data.test_id;
  }
  return merged;
}

function chapterForTest(testId) {
  return store.chapters.find((ch) => ch.test_id === testId) || null;
}

function mergeCommunityRecord(community, courses) {
  if (!community?.id) return community;
  const base = { ...community, courses };
  const draft = getCommunityDraft(community.id);
  if (!draft?.data) return base;
  const merged = mergeDraft(base, draft.data);
  if (draft.data.course_order?.length) {
    const byIdMap = Object.fromEntries(courses.map((c) => [c.id, c]));
    merged.courses = draft.data.course_order.map((id) => byIdMap[id]).filter(Boolean);
  }
  return merged;
}

function enrichCourses(courses) {
  return courses.map((c) => {
    const next = { ...c };
    if (c.teacher_id) next.teacher = byId(store.teachers, c.teacher_id);
    return next;
  });
}

export const mockApi = {
  communities: async () => {
    await delay();
    return store.communities;
  },
  community: async (id) => {
    await delay();
    const doc = byId(store.communities, id);
    if (!doc) throw new Error('Community not found');
    const courses = enrichCourses(store.courses.filter((c) => c.community_id === id));
    const teacherIds = [...new Set(courses.map((c) => c.teacher_id).filter(Boolean))];
    const teachers = store.teachers.filter((t) => teacherIds.includes(t.id));
    return { ...mergeCommunityRecord(doc, courses), teachers };
  },
  communityContext: async (id) => {
    await delay();

    if (id === 'new') {
      const draft = getCommunityDraft('new');
      const community = draft?.data
        ? { id: 'new', courses: [], teachers_count: 0, courses_count: 0, ...draft.data }
        : {
            id: 'new',
            name: '',
            description: '',
            language: 'English',
            gender: 'Mixed',
            color: 'green',
            approval_required: false,
            invite_link: '',
            icon: 'mosque',
            courses: [],
            teachers_count: 0,
            courses_count: 0,
          };
      return { community, courses: [] };
    }

    const doc = byId(store.communities, id);
    if (!doc) throw new Error('Community not found');
    const courses = enrichCourses(
      store.courses.filter((c) => c.community_id === id).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    );
    const community = mergeCommunityRecord(doc, courses);
    return { community, courses: community.courses };
  },
  saveCommunity: async (id, payload, action) => {
    await delay();
    const translated = await enrichPayloadWithArabic(payload, 'community');
    const data = {
      ...translated,
      name: translated.name?.trim(),
      color: normalizeThemeColor(translated.color),
      logo: translated.logo || '',
      courses_count: translated.course_order?.length ?? 0,
      updated_at: new Date().toISOString(),
    };

    const draftKey = id === 'new' ? 'new' : id;
    setCommunityDraft(draftKey, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });

    if (id !== 'new') {
      const idx = store.communities.findIndex((c) => c.id === id);
      if (idx >= 0) {
        store.communities[idx] = {
          ...store.communities[idx],
          name: data.name,
          name_ar: data.name_ar,
          description: data.description,
          description_ar: data.description_ar,
          language: data.language,
          gender: data.gender,
          color: data.color,
          logo: data.logo,
          approval_required: data.approval_required,
          invite_link: data.invite_link,
          courses_count: data.courses_count,
        };
      }

      if (payload.course_order?.length) {
        payload.course_order.forEach((courseId, orderIdx) => {
          const courseIdx = store.courses.findIndex((c) => c.id === courseId);
          if (courseIdx >= 0) {
            store.courses[courseIdx] = { ...store.courses[courseIdx], order: orderIdx + 1 };
          }
        });
      }

      const doc = byId(store.communities, id);
      const courses = enrichCourses(
        store.courses.filter((c) => c.community_id === id).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      );
      touchStore();
      return { id, community: mergeCommunityRecord(doc, courses) };
    }

    const newId = `c-${Date.now()}`;
    const inviteLink =
      data.invite_link?.trim() ||
      `https://markazalsalam.academy/join/${data.name?.toLowerCase().replace(/\s+/g, '-') || newId}`;
    const newCommunity = {
      id: newId,
      name: data.name,
      name_ar: data.name_ar || '',
      description: data.description || '',
      description_ar: data.description_ar || '',
      language: data.language || 'English',
      gender: data.gender || 'Mixed',
      color: data.color || 'green',
      icon: 'mosque',
      teachers_count: 0,
      courses_count: 0,
      approval_required: !!data.approval_required,
      invite_link: inviteLink,
      logo: data.logo || '',
    };
    store.communities.push(newCommunity);
    setCommunityDraft(newId, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });
    touchStore();
    return { id: newId, community: mergeCommunityRecord(newCommunity, []) };
  },
  courses: async (communityId) => {
    await delay();
    const list = communityId
      ? store.courses.filter((c) => c.community_id === communityId)
      : store.courses;
    return enrichCourses(list);
  },
  course: async (id) => {
    await delay();
    const doc = byId(store.courses, id);
    if (!doc) throw new Error('Course not found');
    const chapters = store.chapters
      .filter((ch) => ch.course_id === id)
      .sort((a, b) => a.order - b.order);
    const next = { ...doc };
    if (doc.teacher_id) next.teacher = byId(store.teachers, doc.teacher_id);
    return mergeCourseRecord(next, chapters);
  },
  courseContext: async (id, communityId) => {
    await delay();

    if (id === 'new') {
      if (!communityId) throw new Error('Community is required for a new course');
      const community = byId(store.communities, communityId);
      if (!community) throw new Error('Community not found');
      const draft = getCourseDraft(`new:${communityId}`);
      const course = draft?.data
        ? { id: 'new', community_id: communityId, chapters: [], ...draft.data }
        : {
            id: 'new',
            community_id: communityId,
            name: '',
            description: '',
            status: 'Draft',
            teacher_id: null,
            pass_mark: 70,
            color: 'green',
            chapters: [],
          };
      const communityCourses = store.courses.filter((c) => c.community_id === communityId);
      const teacherIds = [...new Set(communityCourses.map((c) => c.teacher_id).filter(Boolean))];
      const teachers = store.teachers.filter((t) => teacherIds.includes(t.id));
      return { course, chapters: [], community, teachers };
    }

    const doc = byId(store.courses, id);
    if (!doc) throw new Error('Course not found');
    const chapters = store.chapters
      .filter((ch) => ch.course_id === id)
      .sort((a, b) => a.order - b.order);
    const course = mergeCourseRecord(
      { ...doc, teacher: doc.teacher_id ? byId(store.teachers, doc.teacher_id) : null },
      chapters
    );
    const community = byId(store.communities, doc.community_id);
    const communityCourses = store.courses.filter((c) => c.community_id === doc.community_id);
    const teacherIds = [...new Set(communityCourses.map((c) => c.teacher_id).filter(Boolean))];
    const teachers = store.teachers.filter((t) => teacherIds.includes(t.id));
    return { course, chapters: course.chapters, community, teachers };
  },
  saveCourse: async (id, communityId, payload, action) => {
    await delay();
    const status = action === 'publish' ? 'Published' : 'Draft';
    const translated = await enrichPayloadWithArabic(payload, 'course');
    const community = store.communities.find((c) => c.id === communityId);
    const inheritedColor = normalizeThemeColor(community?.color);
    const data = {
      ...translated,
      name: translated.name?.trim(),
      status,
      color: inheritedColor,
      chapters_count: translated.chapter_order?.length ?? 0,
      updated_at: new Date().toISOString(),
    };

    const draftKey = id === 'new' ? `new:${communityId || payload.community_id}` : id;
    setCourseDraft(draftKey, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });

    if (id !== 'new') {
      const idx = store.courses.findIndex((c) => c.id === id);
      if (idx >= 0) {
        store.courses[idx] = {
          ...store.courses[idx],
          name: data.name,
          name_ar: data.name_ar,
          description: data.description,
          description_ar: data.description_ar,
          status: data.status,
          teacher_id: data.teacher_id,
          pass_mark: data.pass_mark,
          color: data.color,
          chapters_count: data.chapters_count,
        };
      }

      if (payload.chapter_order?.length) {
        payload.chapter_order.forEach((chapterId, orderIdx) => {
          const chapterIdx = store.chapters.findIndex((ch) => ch.id === chapterId);
          if (chapterIdx >= 0) {
            store.chapters[chapterIdx] = { ...store.chapters[chapterIdx], order: orderIdx + 1 };
          }
        });
      }

      const doc = byId(store.courses, id);
      const chapters = store.chapters
        .filter((ch) => ch.course_id === id)
        .sort((a, b) => a.order - b.order);
      touchStore();
      return { id, course: mergeCourseRecord(doc, chapters) };
    }

    const resolvedCommunityId = communityId || payload.community_id;
    if (!resolvedCommunityId) throw new Error('Community is required for a new course');
    const communityCourses = store.courses.filter((c) => c.community_id === resolvedCommunityId);
    const newId = `co-${Date.now()}`;
    const newCourse = {
      id: newId,
      community_id: resolvedCommunityId,
      name: data.name,
      name_ar: data.name_ar || '',
      description: data.description || '',
      description_ar: data.description_ar || '',
      color: data.color || 'green',
      status: data.status,
      icon: 'book-open',
      teacher_id: data.teacher_id,
      chapters_count: 0,
      lessons_count: 0,
      students_count: 0,
      pass_mark: data.pass_mark ?? 70,
      order: communityCourses.length + 1,
    };
    store.courses.push(newCourse);
    setCourseDraft(newId, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });
    touchStore();
    return { id: newId, course: mergeCourseRecord(newCourse, []) };
  },
  chapters: async (courseId) => {
    await delay();
    const list = courseId
      ? store.chapters.filter((ch) => ch.course_id === courseId)
      : store.chapters;
    return list.sort((a, b) => a.order - b.order);
  },
  chapter: async (id) => {
    await delay();
    const doc = byId(store.chapters, id);
    if (!doc) throw new Error('Chapter not found');
    const lessons = store.lessons
      .filter((l) => l.chapter_id === id)
      .sort((a, b) => a.order - b.order)
      .map(mergeLessonRecord);
    const test = doc.test_id ? mergeTestRecord(byId(store.tests, doc.test_id)) : null;
    return mergeChapterRecord(doc, lessons, test);
  },
  chapterContext: async (id, courseId) => {
    await delay();

    if (id === 'new') {
      if (!courseId) throw new Error('Course is required for a new chapter');
      const courseDoc = byId(store.courses, courseId);
      if (!courseDoc) throw new Error('Course not found');
      const course = { ...courseDoc };
      if (course.teacher_id) course.teacher = byId(store.teachers, course.teacher_id);
      const community = byId(store.communities, course.community_id);
      const draft = getChapterDraft(`new:${courseId}`);
      const chapter = draft?.data
        ? { id: 'new', course_id: courseId, lessons: [], test: null, ...draft.data }
        : {
            id: 'new',
            course_id: courseId,
            name: '',
            description: '',
            status: 'Draft',
            test_id: null,
            lessons: [],
            test: null,
          };
      const allTests = store.tests.map((t) => mergeTestRecord(t)).filter(Boolean);
      const availableTests = filterTestsForChapterAttach(
        allTests,
        {
          communityId: community?.id || course.community_id,
          courseId,
          chapterId: 'new',
        },
        store,
        byId,
        { keepTestIds: [chapter.test_id] }
      );
      return { chapter, lessons: [], test: null, course, community, availableTests };
    }

    const doc = byId(store.chapters, id);
    if (!doc) throw new Error('Chapter not found');
    const lessons = store.lessons
      .filter((l) => l.chapter_id === id)
      .sort((a, b) => a.order - b.order)
      .map(mergeLessonRecord);
    const test = doc.test_id ? mergeTestRecord(byId(store.tests, doc.test_id)) : null;
    const chapter = mergeChapterRecord(doc, lessons, test);
    const course = byId(store.courses, doc.course_id);
    const community = course ? byId(store.communities, course.community_id) : null;
    if (course?.teacher_id) course.teacher = byId(store.teachers, course.teacher_id);
    const allTests = store.tests.map((t) => mergeTestRecord(t)).filter(Boolean);
    const availableTests = filterTestsForChapterAttach(
      allTests,
      {
        communityId: community?.id || course?.community_id,
        courseId: doc.course_id,
        chapterId: id,
      },
      store,
      byId,
      { keepTestIds: [doc.test_id, chapter.test_id] }
    );
    return { chapter, lessons: chapter.lessons, test: chapter.test, course, community, availableTests };
  },
  saveChapter: async (id, courseId, payload, action) => {
    await delay();
    const status = action === 'publish' ? 'Published' : 'Draft';
    const translated = await enrichPayloadWithArabic(payload, 'chapter');
    const data = {
      ...translated,
      name: translated.name?.trim(),
      status,
      test_attached: !!translated.test_id,
      lessons_count: translated.lesson_order?.length ?? 0,
      updated_at: new Date().toISOString(),
    };

    const draftKey = id === 'new' ? `new:${courseId || payload.course_id}` : id;
    setChapterDraft(draftKey, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });

    if (id !== 'new') {
      const idx = store.chapters.findIndex((c) => c.id === id);
      if (idx >= 0) {
        store.chapters[idx] = {
          ...store.chapters[idx],
          name: data.name,
          name_ar: data.name_ar,
          description: data.description,
          description_ar: data.description_ar,
          status: data.status,
          test_id: data.test_id,
          test_attached: data.test_attached,
          lessons_count: data.lessons_count,
        };
      }

      if (payload.lesson_order?.length) {
        payload.lesson_order.forEach((lessonId, orderIdx) => {
          const lessonIdx = store.lessons.findIndex((l) => l.id === lessonId);
          if (lessonIdx >= 0) {
            store.lessons[lessonIdx] = { ...store.lessons[lessonIdx], order: orderIdx + 1 };
          }
        });
      }

      const doc = byId(store.chapters, id);
      const lessons = store.lessons
        .filter((l) => l.chapter_id === id)
        .sort((a, b) => a.order - b.order)
        .map(mergeLessonRecord);
      const test = doc.test_id ? mergeTestRecord(byId(store.tests, doc.test_id)) : null;
      touchStore();
      return { id, chapter: mergeChapterRecord(doc, lessons, test) };
    }

    const resolvedCourseId = courseId || payload.course_id;
    if (!resolvedCourseId) throw new Error('Course is required for a new chapter');
    const courseChapters = store.chapters.filter((c) => c.course_id === resolvedCourseId);
    const newId = `ch-${Date.now()}`;
    const newChapter = {
      id: newId,
      course_id: resolvedCourseId,
      name: data.name,
      name_ar: data.name_ar || '',
      description: data.description || '',
      description_ar: data.description_ar || '',
      color: 'green',
      order: courseChapters.length + 1,
      status: data.status,
      lessons_count: 0,
      test_attached: data.test_attached,
      test_id: data.test_id,
    };
    store.chapters.push(newChapter);
    setChapterDraft(newId, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });
    touchStore();
    return { id: newId, chapter: mergeChapterRecord(newChapter, [], null) };
  },
  lessons: async (chapterId) => {
    await delay();
    const list = chapterId
      ? store.lessons.filter((l) => l.chapter_id === chapterId)
      : store.lessons;
    return list.sort((a, b) => a.order - b.order);
  },
  lesson: async (id) => {
    await delay();
    const doc = byId(store.lessons, id);
    if (!doc) throw new Error('Lesson not found');
    return mergeLessonRecord(doc);
  },
  lessonContext: async (id, chapterId) => {
    await delay();
    let lesson;
    let chapter;
    let course;

    if (id === 'new') {
      if (!chapterId) throw new Error('Chapter is required for a new lesson');
      chapter = byId(store.chapters, chapterId);
      if (!chapter) throw new Error('Chapter not found');
      course = byId(store.courses, chapter.course_id);
      const key = lessonStorageKey('new', chapterId);
      const draft = getLessonDraft(key);
      lesson = draft?.data || {
        id: 'new',
        chapter_id: chapterId,
        name: '',
        type: 'Video',
        status: 'Draft',
        youtube: '',
        description: '',
        test_id: chapter.test_id || null,
      };
    } else {
      const base = byId(store.lessons, id);
      if (!base) throw new Error('Lesson not found');
      lesson = mergeLessonRecord(base);
      chapter = byId(store.chapters, lesson.chapter_id);
      course = chapter ? byId(store.courses, chapter.course_id) : null;
    }

    const testId = lesson.test_id || chapter?.test_id;
    const test = testId ? byId(store.tests, testId) : null;
    return { lesson, chapter, course, test };
  },
  saveLesson: async (id, chapterId, payload, action) => {
    await delay();
    const key = lessonStorageKey(id, chapterId);
    const status = action === 'publish' ? 'Published' : 'Draft';
    const translated = await enrichPayloadWithArabic(payload, 'lesson');
    const data = {
      ...translated,
      name: translated.name?.trim(),
      status,
      updated_at: new Date().toISOString(),
    };

    setLessonDraft(key, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });

    if (id !== 'new') {
      const idx = store.lessons.findIndex((l) => l.id === id);
      if (idx >= 0) {
        store.lessons[idx] = { ...store.lessons[idx], ...data };
      }
      touchStore();
      return { id, lesson: mergeLessonRecord(store.lessons[idx]) };
    }

    const resolvedChapterId = chapterId || payload.chapter_id;
    const chapterLessons = store.lessons.filter((l) => l.chapter_id === resolvedChapterId);
    const newId = `l-${Date.now()}`;
    const newLesson = {
      id: newId,
      chapter_id: resolvedChapterId,
      order: chapterLessons.length + 1,
      duration: null,
      ...data,
    };
    store.lessons.push(newLesson);
    setLessonDraft(newId, {
      savedAt: new Date().toISOString(),
      action,
      data: newLesson,
    });
    touchStore();
    return { id: newId, lesson: newLesson };
  },
  students: async () => {
    await delay();
    return store.students.map((s) => enrichStudent(store, s));
  },
  student: async (id) => {
    await delay();
    const doc = byId(store.students, id);
    if (!doc) throw new Error('Student not found');
    return enrichStudent(store, doc);
  },
  teachers: async () => {
    await delay();
    return enrichTeachersList(store, store.teachers);
  },
  teacher: async (id) => {
    await delay();
    syncLiveClassStatusesInStore();
    const doc = byId(store.teachers, id);
    if (!doc) throw new Error('Teacher not found');
    return enrichTeacher(store, doc);
  },
  studentInvites: async () => {
    await delay();
    return enrichInvites('student');
  },
  teacherInvites: async () => {
    await delay();
    return enrichInvites('teacher');
  },
  translate: async (texts) => {
    const { translateBatch } = await import('@/lib/contentTranslate');
    const translations = await translateBatch(texts);
    return { translations };
  },
  createInvite: async (payload) => {
    await delay();
    if (
      payload.type === 'student' &&
      store.settings?.academy_defaults?.auto_enroll === false
    ) {
      throw new Error(
        'Auto-enroll via invite links is disabled. Enable it in Settings to create student invites.'
      );
    }
    const expiresDate = payload.expires_date || payload.expires;
    const daysLeft = daysUntil(expiresDate);
    const maxUses = Number(payload.max_uses) || (payload.type === 'teacher' ? 10 : 100);
    const token = generateInviteToken();
    const invite = {
      id: `inv-${Date.now()}`,
      type: payload.type,
      target_type: payload.target_type || (payload.course_id ? 'course' : 'community'),
      community_id: payload.community_id,
      course_id: payload.course_id || null,
      teacher_name: payload.teacher_name || null,
      teacher_contact: payload.teacher_contact || null,
      live_class_permission: payload.live_class_permission ?? false,
      expires: formatExpiryDate(expiresDate),
      expires_date: expiresDate,
      days_left: daysLeft,
      uses: 0,
      max_uses: maxUses,
      status: inviteStatus(daysLeft, 0, maxUses),
      link_token: token,
      link: inviteLink(token),
    };
    store.invites.unshift(invite);
    touchStore();
    return enrichInvite(invite);
  },
  expireInvite: async (id) => {
    await delay();
    const idx = store.invites.findIndex((i) => i.id === id);
    if (idx < 0) throw new Error('Invite not found');
    store.invites[idx] = {
      ...store.invites[idx],
      status: 'Expired',
      days_left: -1,
    };
    touchStore();
    return enrichInvite(store.invites[idx]);
  },
  resendAccessCode: async (studentId) => {
    await delay();
    const idx = store.students.findIndex((s) => s.id === studentId);
    if (idx < 0) throw new Error('Student not found');
    const code = store.students[idx].access_code || generateAccessCode();
    store.students[idx] = { ...store.students[idx], access_code: code };
    touchStore();
    return { access_code: code };
  },
  issueAccessCode: async (studentId) => {
    await delay();
    const idx = store.students.findIndex((s) => s.id === studentId);
    if (idx < 0) throw new Error('Student not found');
    const code = generateAccessCode();
    store.students[idx] = {
      ...store.students[idx],
      access_code: code,
      code_type: 'Permanent',
      code_expires: null,
      status: 'Active',
    };
    touchStore();
    return enrichStudent(store, store.students[idx]);
  },
  updateStudentStatus: async (studentId, status) => {
    await delay();
    const idx = store.students.findIndex((s) => s.id === studentId);
    if (idx < 0) throw new Error('Student not found');
    store.students[idx] = { ...store.students[idx], status };
    touchStore();
    return enrichStudent(store, store.students[idx]);
  },
  updateTeacherStatus: async (teacherId, status) => {
    await delay();
    const idx = store.teachers.findIndex((t) => t.id === teacherId);
    if (idx < 0) throw new Error('Teacher not found');
    store.teachers[idx] = { ...store.teachers[idx], status };
    touchStore();
    return enrichTeacher(store, store.teachers[idx]);
  },
  assignTeacherCommunity: async (teacherId, communityId) => {
    await delay();
    const idx = store.teachers.findIndex((t) => t.id === teacherId);
    if (idx < 0) throw new Error('Teacher not found');
    const comm = byId(store.communities, communityId);
    if (!comm) throw new Error('Community not found');
    const communities = store.teachers[idx].communities || [];
    if (communities.includes(communityId)) {
      return enrichTeacher(store, store.teachers[idx]);
    }
    store.teachers[idx] = {
      ...store.teachers[idx],
      communities: [...communities, communityId],
    };
    touchStore();
    return enrichTeacher(store, store.teachers[idx]);
  },
  removeTeacherCommunity: async (teacherId, communityId) => {
    await delay();
    const idx = store.teachers.findIndex((t) => t.id === teacherId);
    if (idx < 0) throw new Error('Teacher not found');
    const communityCourseIds = store.courses
      .filter((c) => c.community_id === communityId)
      .map((c) => c.id);
    const communities = (store.teachers[idx].communities || []).filter((id) => id !== communityId);
    const courses = (store.teachers[idx].courses || []).filter(
      (id) => !communityCourseIds.includes(id)
    );
    store.teachers[idx] = { ...store.teachers[idx], communities, courses };
    touchStore();
    return enrichTeacher(store, store.teachers[idx]);
  },
  assignTeacherCourse: async (teacherId, courseId) => {
    await delay();
    const idx = store.teachers.findIndex((t) => t.id === teacherId);
    if (idx < 0) throw new Error('Teacher not found');
    const course = byId(store.courses, courseId);
    if (!course) throw new Error('Course not found');
    const teacherCommunities = store.teachers[idx].communities || [];
    if (!teacherCommunities.includes(course.community_id)) {
      throw new Error('Teacher must be assigned to this community first');
    }
    const courses = store.teachers[idx].courses || [];
    if (!courses.includes(courseId)) {
      store.teachers[idx] = {
        ...store.teachers[idx],
        courses: [...courses, courseId],
      };
    }
    const courseIdx = store.courses.findIndex((c) => c.id === courseId);
    if (courseIdx >= 0) {
      store.courses[courseIdx] = { ...store.courses[courseIdx], teacher_id: teacherId };
    }
    touchStore();
    return enrichTeacher(store, store.teachers[idx]);
  },
  removeTeacherCourse: async (teacherId, courseId) => {
    await delay();
    const idx = store.teachers.findIndex((t) => t.id === teacherId);
    if (idx < 0) throw new Error('Teacher not found');
    const courses = (store.teachers[idx].courses || []).filter((id) => id !== courseId);
    store.teachers[idx] = { ...store.teachers[idx], courses };
    const courseIdx = store.courses.findIndex((c) => c.id === courseId);
    if (courseIdx >= 0 && store.courses[courseIdx].teacher_id === teacherId) {
      store.courses[courseIdx] = { ...store.courses[courseIdx], teacher_id: null };
    }
    touchStore();
    return enrichTeacher(store, store.teachers[idx]);
  },
  updateTeacherPermissions: async (teacherId, permissionFlags) => {
    await delay();
    const idx = store.teachers.findIndex((t) => t.id === teacherId);
    if (idx < 0) throw new Error('Teacher not found');
    store.teachers[idx] = {
      ...store.teachers[idx],
      permission_flags: {
        ...(store.teachers[idx].permission_flags || {}),
        ...permissionFlags,
      },
    };
    touchStore();
    return enrichTeacher(store, store.teachers[idx]);
  },
  liveClasses: async () => {
    await delay();
    syncLiveClassStatusesInStore();
    return store.live_classes.map((lc) => enrichLiveClass(lc));
  },
  liveClass: async (id) => {
    await delay();
    syncLiveClassStatusesInStore();
    if (id === 'new') {
      return {
        id: 'new',
        title: '',
        description: '',
        date: '',
        start: '7:00 PM',
        end: '8:00 PM',
        tz: 'GST',
        platform: 'Zoom',
        meeting_link: '',
        status: 'Scheduled',
        color: 'pink',
        teacher_id: null,
        co_teacher_id: null,
        community_id: null,
        course_id: null,
        chapter_id: null,
        recording_available: false,
      };
    }
    const doc = byId(store.live_classes, id);
    if (!doc) throw new Error('Class not found');
    return enrichLiveClass(doc);
  },
  saveLiveClass: async (id, payload) => {
    await delay();
    const title = payload.title?.trim();
    if (!title) throw new Error('Class title is required');
    if (!payload.teacher_id) throw new Error('Teacher is required');
    if (!payload.community_id) throw new Error('Community is required');
    if (!payload.course_id) throw new Error('Course is required');

    const data = {
      title,
      description: payload.description?.trim() || '',
      date: payload.date || '',
      start: payload.start || '',
      end: payload.end || '',
      tz: payload.tz || 'GST',
      platform: payload.platform || 'Zoom',
      meeting_link: payload.meeting_link?.trim() || '',
      teacher_id: payload.teacher_id,
      co_teacher_id: payload.co_teacher_id || null,
      community_id: payload.community_id,
      course_id: payload.course_id,
      chapter_id: payload.chapter_id || null,
      status: payload.status || 'Scheduled',
      color: payload.color || 'pink',
      recording_available: Boolean(payload.recording_available),
    };

    let doc;
    const existingIdx = id !== 'new' ? store.live_classes.findIndex((lc) => lc.id === id) : -1;
    if (existingIdx >= 0) {
      store.live_classes[existingIdx] = { ...store.live_classes[existingIdx], ...data };
      doc = store.live_classes[existingIdx];
    } else {
      const newId = id === 'new' ? `lc-${Date.now()}` : id;
      doc = { id: newId, ...data };
      store.live_classes.push(doc);
    }
    touchStore();
    return enrichLiveClass(doc);
  },
  deleteLiveClass: async (id) => {
    await delay();
    const idx = store.live_classes.findIndex((lc) => lc.id === id);
    if (idx < 0) throw new Error('Class not found');
    store.live_classes.splice(idx, 1);
    touchStore();
    return { ok: true };
  },
  deleteChapter: async (id) => {
    await delay();
    const idx = store.chapters.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error('Chapter not found');
    store.lessons = store.lessons.filter((l) => l.chapter_id !== id);
    store.chapters.splice(idx, 1);
    touchStore();
    return { ok: true, id };
  },
  deleteCourse: async (id) => {
    await delay();
    const idx = store.courses.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error('Course not found');
    const chapterIds = store.chapters.filter((ch) => ch.course_id === id).map((ch) => ch.id);
    store.lessons = store.lessons.filter((l) => !chapterIds.includes(l.chapter_id));
    store.chapters = store.chapters.filter((ch) => ch.course_id !== id);
    store.courses.splice(idx, 1);
    touchStore();
    return { ok: true, id };
  },
  deleteCommunity: async (id) => {
    await delay();
    const idx = store.communities.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error('Community not found');
    const courseIds = store.courses.filter((c) => c.community_id === id).map((c) => c.id);
    const chapterIds = store.chapters.filter((ch) => courseIds.includes(ch.course_id)).map((ch) => ch.id);
    store.lessons = store.lessons.filter((l) => !chapterIds.includes(l.chapter_id));
    store.chapters = store.chapters.filter((ch) => !courseIds.includes(ch.course_id));
    store.courses = store.courses.filter((c) => c.community_id !== id);
    store.communities.splice(idx, 1);
    touchStore();
    return { ok: true, id };
  },
  deleteLesson: async (id) => {
    await delay();
    const idx = store.lessons.findIndex((l) => l.id === id);
    if (idx < 0) throw new Error('Lesson not found');
    store.lessons.splice(idx, 1);
    touchStore();
    return { ok: true, id };
  },
  updateLiveClassStatus: async (id, status) => {
    await delay();
    const idx = store.live_classes.findIndex((lc) => lc.id === id);
    if (idx < 0) throw new Error('Class not found');
    store.live_classes[idx] = { ...store.live_classes[idx], status };
    touchStore();
    return enrichLiveClass(store.live_classes[idx]);
  },
  tests: async () => {
    await delay();
    return sortTestsByCreatedDesc(store.tests);
  },
  test: async (id) => {
    await delay();
    const doc = byId(store.tests, id);
    if (!doc) throw new Error('Test not found');
    return mergeTestRecord(doc);
  },
  testContext: async (id) => {
    await delay();
    const doc = byId(store.tests, id);
    if (!doc) throw new Error('Test not found');
    const test = mergeTestRecord(doc);
    const chapter = chapterForTest(id);
    const course = chapter ? byId(store.courses, chapter.course_id) : null;
    const attachment = resolveAttachmentForTest(doc, chapter, store, byId);
    return { test, chapter, course, attachment };
  },
  saveTest: async (id, payload, action) => {
    await delay();
    const status = action === 'publish' ? 'Published' : 'Draft';
    const translated = await enrichPayloadWithArabic(payload, 'test');
    const now = new Date();
    const data = {
      ...translated,
      name: translated.name?.trim(),
      status,
      questions_count: translated.questions?.length ?? 0,
      updated_at: now.toISOString(),
    };

    const existingIdx = id !== 'new' ? store.tests.findIndex((t) => t.id === id) : -1;
    const testId = existingIdx >= 0 ? id : id === 'new' ? `test-${Date.now()}` : id;

    setTestDraft(testId, {
      savedAt: now.toISOString(),
      action,
      data,
    });

    const attachment = applyTestAttachmentFromFields(
      store,
      testId,
      payload.attachment,
      byId
    );

    const patch = {
      name: data.name,
      name_ar: data.name_ar,
      description: data.description || '',
      description_ar: data.description_ar,
      grading_type: data.grading_type || 'Auto-graded',
      pass_mark: data.pass_mark ?? 70,
      retakes: data.retakes,
      teacher_comments: data.teacher_comments,
      status: data.status,
      questions_count: data.questions_count,
      updated_at: data.updated_at,
      ...attachment,
    };

    let doc;
    if (existingIdx >= 0) {
      store.tests[existingIdx] = { ...store.tests[existingIdx], ...patch };
      doc = store.tests[existingIdx];
    } else {
      doc = {
        id: testId,
        ...patch,
        color: payload.color || 'pink',
        created: formatTestCreatedDate(now),
        created_at: now.toISOString(),
      };
      store.tests.push(doc);
    }

    if (data.questions) {
      store.test_questions[testId] = data.questions;
    }

    touchStore();
    return { id: testId, test: mergeTestRecord(doc) };
  },
  gradingPending: async () => {
    await delay();
    return store.submissions.map((sub) => {
      const next = { ...sub };
      if (sub.student_id) next.student = byId(store.students, sub.student_id);
      if (sub.test_id) {
        const test = byId(store.tests, sub.test_id);
        next.test = test;
        if (!next.grading_type && test?.grading_type) next.grading_type = test.grading_type;
      }
      return next;
    });
  },
  gradingStats: async () => {
    await delay();
    const queue = store.submissions.filter((s) =>
      ['Pending', 'Pending Manual Grading', 'Overdue'].includes(s.status)
    );
    const today = new Date();
    const gradedToday = store.submissions.filter((s) => {
      if (!s.graded_at) return false;
      const d = new Date(s.graded_at);
      return (
        d.getFullYear() === today.getFullYear() &&
        d.getMonth() === today.getMonth() &&
        d.getDate() === today.getDate()
      );
    }).length;
    return {
      pending: queue.length,
      graded_today: gradedToday,
      average_time: '1h 24m',
      overdue: queue.filter((s) => s.status === 'Overdue').length,
    };
  },
  saveSubmissionGrade: async (id, payload) => {
    await delay();
    const idx = store.submissions.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error('Submission not found');

    const sub = store.submissions[idx];
    const test = byId(store.tests, sub.test_id);
    const questions = store.test_questions[sub.test_id] || [];
    const { applyGradeToSubmission } = await import('@/lib/testGrading');
    const graded = applyGradeToSubmission(sub, test, questions, payload);

    store.submissions[idx] = {
      ...sub,
      ...graded,
    };
    touchStore();

    return {
      submission: store.submissions[idx],
      student_id: graded.student_id,
      result: graded.result,
      percentage: graded.percentage,
    };
  },
  submission: async (id) => {
    await delay();
    const doc = byId(store.submissions, id);
    if (!doc) throw new Error('Submission not found');
    const test = doc.test_id ? byId(store.tests, doc.test_id) : null;
    const questions = doc.test_id ? store.test_questions[doc.test_id] || [] : [];
    const { enrichSubmissionAnswers } = await import('@/lib/testGrading');
    const enriched = enrichSubmissionAnswers(doc, test, questions);
    const next = { ...enriched };
    if (doc.student_id) next.student = byId(store.students, doc.student_id);
    if (test) next.test = { ...test, questions };
    return next;
  },
  overviewStats: async () => {
    await delay();
    return store.overview;
  },
  settings: async () => {
    await delay();
    return store.settings;
  },
  saveSettings: async (payload) => {
    await delay();
    store.settings = {
      ...store.settings,
      academy_defaults: {
        ...store.settings.academy_defaults,
        ...(payload.academy_defaults || {}),
      },
      language: {
        ...store.settings.language,
        ...(payload.language || {}),
      },
      roles: {
        ...store.settings.roles,
        ...(payload.roles || {}),
      },
      last_saved: payload.last_saved ?? store.settings.last_saved,
    };
    touchStore();
    return { ...store.settings };
  },
  media: async () => {
    await delay();
    return store.media;
  },
  bunnyConfig: async () => ({
    configured: false,
    libraryId: null,
    cdnHostname: null,
    pullZone: null,
    playerBase: 'https://player.mediadelivery.net',
  }),
  bunnyVideos: async () => ({ totalItems: 0, currentPage: 1, itemsPerPage: 24, items: [] }),
  bunnyVideo: async () => null,
  bunnyCreateVideo: async () => null,
  bunnyUpload: async () => null,
  bunnyDeleteVideo: async () => ({ ok: true }),
  bunnyStatistics: async () => ({
    viewsChart: {},
    watchTimeChart: {},
    countryViewCounts: {},
    countryWatchTime: {},
    engagementScore: null,
  }),
  bunnyPlay: async (id) => ({ videoId: id, embedUrl: null }),
};
