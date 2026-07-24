import { courseModules, communities } from "@/data/mockData";
import { buildEmptyTestSession } from "@/lib/assessments";

const STORAGE_KEY = "mas_session_progress_v1";

function buildInitialLessonStatuses() {
  const statuses = {};
  for (const course of communities) {
    for (const mod of courseModules) {
      for (const lesson of mod.lessons) {
        if (lesson.status === "test") continue;
        if (mod.id === "m1") {
          statuses[`${course.id}:${lesson.id}`] = lesson.status;
        } else {
          statuses[`${course.id}:${lesson.id}`] = "locked";
        }
      }
    }
  }
  return statuses;
}

function buildInitialTestSessions() {
  const sessions = {};
  for (const course of communities) {
    for (const mod of courseModules) {
      for (const lesson of mod.lessons) {
        if (lesson.status !== "test") continue;
        const assessmentId = lesson.assessmentId ?? lesson.id;
        sessions[`${course.id}:${assessmentId}`] = buildEmptyTestSession(assessmentId);
      }
    }
  }
  return sessions;
}

export function createDefaultProgressState() {
  return {
    lessonStatuses: buildInitialLessonStatuses(),
    testSessions: buildInitialTestSessions(),
  };
}

export function loadSessionProgress() {
  if (typeof window === "undefined") return createDefaultProgressState();
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgressState();
    const parsed = JSON.parse(raw);
    if (!parsed?.lessonStatuses || !parsed?.testSessions) {
      return createDefaultProgressState();
    }
    const defaults = createDefaultProgressState();
    return {
      lessonStatuses: { ...defaults.lessonStatuses, ...parsed.lessonStatuses },
      testSessions: { ...defaults.testSessions, ...parsed.testSessions },
    };
  } catch {
    return createDefaultProgressState();
  }
}

export function saveSessionProgress(state) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lessonStatuses: state.lessonStatuses,
        testSessions: state.testSessions,
      })
    );
  } catch {
    /* quota or private mode */
  }
}

export function clearSessionProgress() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
}
