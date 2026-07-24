// sessionStorage: survives page refresh, cleared when the browser tab/window closes.
const STORAGE_KEY = 'cms_editor_session_v1';

function emptyStore() {
  return { lessons: {}, tests: {}, chapters: {}, courses: {}, communities: {} };
}

function normalizeStore(raw) {
  if (!raw || typeof raw !== 'object') return emptyStore();
  return {
    lessons: raw.lessons && typeof raw.lessons === 'object' ? raw.lessons : {},
    tests: raw.tests && typeof raw.tests === 'object' ? raw.tests : {},
    chapters: raw.chapters && typeof raw.chapters === 'object' ? raw.chapters : {},
    courses: raw.courses && typeof raw.courses === 'object' ? raw.courses : {},
    communities: raw.communities && typeof raw.communities === 'object' ? raw.communities : {},
  };
}

function readStore() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    const normalized = normalizeStore(parsed);
    if (
      !parsed.chapters ||
      typeof parsed.chapters !== 'object' ||
      !parsed.lessons ||
      typeof parsed.lessons !== 'object' ||
      !parsed.tests ||
      typeof parsed.tests !== 'object' ||
      !parsed.courses ||
      typeof parsed.courses !== 'object' ||
      !parsed.communities ||
      typeof parsed.communities !== 'object'
    ) {
      writeStore(normalized);
    }
    return normalized;
  } catch {
    return emptyStore();
  }
}

function writeStore(next) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeStore(next)));
}

export function lessonStorageKey(lessonId, chapterId) {
  return lessonId === 'new' ? `new:${chapterId || 'unknown'}` : lessonId;
}

export function getLessonDraft(key) {
  return readStore().lessons[key] || null;
}

export function setLessonDraft(key, draft) {
  const store = readStore();
  store.lessons[key] = draft;
  writeStore(store);
}

export function getTestDraft(testId) {
  return readStore().tests[testId] || null;
}

export function setTestDraft(testId, draft) {
  const store = readStore();
  store.tests[testId] = draft;
  writeStore(store);
}

export function getChapterDraft(chapterId) {
  if (!chapterId) return null;
  return readStore().chapters[chapterId] || null;
}

export function chapterStorageKey(chapterId, courseId) {
  return chapterId === 'new' ? `new:${courseId || 'unknown'}` : chapterId;
}

export function setChapterDraft(chapterId, draft) {
  if (!chapterId) return;
  const store = readStore();
  store.chapters[chapterId] = draft;
  writeStore(store);
}

export function getCommunityDraft(communityId) {
  if (!communityId) return null;
  return readStore().communities[communityId] || null;
}

export function setCommunityDraft(communityId, draft) {
  if (!communityId) return;
  const store = readStore();
  store.communities[communityId] = draft;
  writeStore(store);
}

export function getCourseDraft(courseId) {
  if (!courseId) return null;
  return readStore().courses[courseId] || null;
}

export function setCourseDraft(courseId, draft) {
  if (!courseId) return;
  const store = readStore();
  store.courses[courseId] = draft;
  writeStore(store);
}

export function mergeDraft(base, draft) {
  if (!draft?.data) return base;
  return { ...base, ...draft.data };
}
