export const emptyAttachment = () => ({
  community_id: '',
  course_id: '',
  chapter_id: '',
  lesson_id: '',
});

export function buildAttachTargetLabel(attachment, store, byId) {
  const { chapter_id, lesson_id } = attachment || {};
  if (lesson_id) {
    const lesson = store.lessons?.find((l) => l.id === lesson_id);
    if (!lesson) return '';
    const lessons = (store.lessons || []).filter((l) => l.chapter_id === lesson.chapter_id);
    const idx = lessons.findIndex((l) => l.id === lesson_id);
    return `Lesson: ${lesson.name} (Lesson ${idx + 1})`;
  }
  if (chapter_id) {
    const chapter = byId(store.chapters, chapter_id);
    return chapter ? `Chapter: ${chapter.name}` : '';
  }
  return '';
}

export function resolveAttachmentForTest(test, linkedChapter, store, byId) {
  const empty = emptyAttachment();
  if (!test) return empty;

  let chapter_id = test.chapter_id || linkedChapter?.id || '';
  let lesson_id = test.lesson_id || '';

  if (lesson_id) {
    const lesson = store.lessons?.find((l) => l.id === lesson_id);
    chapter_id = lesson?.chapter_id || chapter_id;
  }

  const chapter = chapter_id ? byId(store.chapters, chapter_id) : null;
  const course_id = test.course_id || chapter?.course_id || '';
  const course = course_id ? byId(store.courses, course_id) : null;
  const community_id = test.community_id || course?.community_id || '';

  return {
    community_id: community_id || '',
    course_id: course_id || '',
    chapter_id: chapter_id || '',
    lesson_id: lesson_id || '',
  };
}

function resolveCommunityIdFromName(name, store) {
  if (!name) return '';
  return store.communities?.find((c) => c.name === name)?.id || '';
}

function resolveCourseIdFromName(name, communityId, store) {
  if (!name) return '';
  const matches = (store.courses || []).filter((c) => c.name === name);
  if (communityId) {
    const scoped = matches.find((c) => c.community_id === communityId);
    if (scoped) return scoped.id;
  }
  return matches[0]?.id || '';
}

function findChapterByName(chapterName, courseId, store) {
  if (!chapterName) return '';
  const chapters = (store.chapters || []).filter(
    (ch) => !courseId || ch.course_id === courseId
  );
  const exact = chapters.find((ch) => ch.name === chapterName);
  if (exact) return exact.id;
  const partial = chapters.find(
    (ch) => ch.name.includes(chapterName) || chapterName.includes(ch.name)
  );
  return partial?.id || '';
}

function resolveChapterIdFromAttachTarget(attachTarget, courseId, store) {
  if (!attachTarget) return '';
  const chapterMatch = attachTarget.match(/^Chapter:\s*(.+)$/i);
  if (chapterMatch) {
    return findChapterByName(chapterMatch[1].trim(), courseId, store);
  }
  const lessonMatch = attachTarget.match(/^Lesson:\s*(.+?)(?:\s*\(Lesson\s*\d+\))?$/i);
  if (lessonMatch) {
    const lessonName = lessonMatch[1].trim();
    const lesson = (store.lessons || []).find((l) => {
      if (courseId) {
        const chapter = store.chapters?.find((ch) => ch.id === l.chapter_id);
        if (chapter?.course_id !== courseId) return false;
      }
      return l.name === lessonName || l.name.includes(lessonName);
    });
    return lesson?.chapter_id || '';
  }
  return '';
}

export function resolveTestScope(test, store, byId) {
  if (!test?.id) {
    return { community_id: '', course_id: '', chapter_id: '', lesson_id: '' };
  }

  const linkedChapter = store.chapters?.find((ch) => ch.test_id === test.id) || null;
  const base = resolveAttachmentForTest(test, linkedChapter, store, byId);

  let community_id = base.community_id;
  let course_id = base.course_id;
  let chapter_id = base.chapter_id;
  const lesson_id = base.lesson_id;

  if (!community_id && test.community) {
    community_id = resolveCommunityIdFromName(test.community, store);
  }
  if (!course_id && test.course) {
    course_id = resolveCourseIdFromName(test.course, community_id, store);
  }
  if (!chapter_id && test.attach_target) {
    chapter_id = resolveChapterIdFromAttachTarget(test.attach_target, course_id, store);
  }
  if (!chapter_id && linkedChapter) {
    chapter_id = linkedChapter.id;
    course_id = course_id || linkedChapter.course_id;
  }
  if (!community_id && course_id) {
    const course = byId(store.courses, course_id);
    community_id = course?.community_id || '';
  }

  return { community_id, course_id, chapter_id, lesson_id };
}

function isChapterLevelTest(test, scope) {
  if (test.lesson_id || scope.lesson_id) return false;
  if (test.attach_target?.startsWith('Lesson:')) return false;
  return Boolean(scope.chapter_id);
}

export function testMatchesChapterAttachContext(test, context, store, byId) {
  const { communityId, courseId, chapterId } = context;
  const scope = resolveTestScope(test, store, byId);

  if (!isChapterLevelTest(test, scope)) return false;

  if (communityId && scope.community_id !== communityId) return false;
  if (courseId && scope.course_id !== courseId) return false;

  const effectiveChapterId = chapterId === 'new' ? null : chapterId;
  if (effectiveChapterId) {
    if (scope.chapter_id !== effectiveChapterId) return false;
    const boundElsewhere = store.chapters?.some(
      (ch) => ch.test_id === test.id && ch.id !== effectiveChapterId
    );
    return !boundElsewhere;
  }

  if (scope.chapter_id) return false;
  const boundToChapter = store.chapters?.some((ch) => ch.test_id === test.id);
  return !boundToChapter;
}

export function filterTestsForChapterAttach(
  tests,
  context,
  store,
  byId,
  { keepTestIds = [] } = {}
) {
  const keep = new Set(keepTestIds.filter(Boolean));
  return (tests || []).filter((test) => {
    if (keep.has(test.id)) return true;
    return testMatchesChapterAttachContext(test, context, store, byId);
  });
}

export function applyTestAttachmentFromFields(store, testId, attachment, byId) {
  store.chapters.forEach((ch) => {
    if (ch.test_id === testId) ch.test_id = null;
  });
  store.lessons.forEach((lesson) => {
    if (lesson.test_id === testId) lesson.test_id = null;
  });

  const { community_id, course_id, chapter_id, lesson_id } = attachment || emptyAttachment();
  const course = course_id ? byId(store.courses, course_id) : null;
  const community = community_id
    ? byId(store.communities, community_id)
    : course?.community_id
      ? byId(store.communities, course.community_id)
      : null;

  if (!chapter_id && !lesson_id) {
    return {
      attach_target: '',
      course: '',
      community: '',
      chapter_id: null,
      lesson_id: null,
      community_id: null,
      course_id: null,
    };
  }

  if (lesson_id) {
    const lesson = store.lessons.find((l) => l.id === lesson_id);
    if (lesson) lesson.test_id = testId;
  } else if (chapter_id) {
    const chapter = store.chapters.find((ch) => ch.id === chapter_id);
    if (chapter) chapter.test_id = testId;
  }

  return {
    attach_target: buildAttachTargetLabel(attachment, store, byId),
    course: course?.name || '',
    community: community?.name || '',
    chapter_id: chapter_id || null,
    lesson_id: lesson_id || null,
    community_id: community_id || course?.community_id || null,
    course_id: course_id || null,
  };
}
