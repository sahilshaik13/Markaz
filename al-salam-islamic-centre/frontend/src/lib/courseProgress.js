import { courseModules } from "@/data/mockData";
import { getAssessment } from "@/lib/assessments";
import { getQuestionCorrectAnswer } from "@/lib/assessments";

/** Ordered path items: lessons then module test, per module */
export function getCoursePath() {
  const path = [];
  for (const mod of courseModules) {
    for (const lesson of mod.lessons) {
      const isTest = lesson.status === "test";
      path.push({
        id: isTest ? lesson.assessmentId ?? lesson.id : lesson.id,
        title: lesson.title,
        titleAr: lesson.titleAr,
        moduleId: mod.id,
        moduleTitle: mod.title,
        moduleTitleAr: mod.titleAr,
        type: isTest ? "test" : "lesson",
        assessmentId: isTest ? lesson.assessmentId ?? lesson.id : null,
      });
    }
  }
  return path;
}

/** @deprecated Use getCoursePath — lessons only */
export function getFlatCourseLessons() {
  return getCoursePath().filter((item) => item.type === "lesson");
}

export function getLessonTitle(lessonId, lang = "en") {
  const item = getCoursePath().find((p) => p.id === lessonId);
  if (!item) return lang === "ar" ? "درس" : "Lesson";
  return lang === "ar" && item.titleAr ? item.titleAr : item.title;
}

export function findLessonById(lessonId) {
  for (const mod of courseModules) {
    const lesson = mod.lessons.find((l) => l.id === lessonId);
    if (lesson) return { lesson, module: mod };
  }
  return null;
}

export function getModuleById(moduleId) {
  return courseModules.find((m) => m.id === moduleId);
}

export function getModuleLessonIds(moduleId) {
  const mod = getModuleById(moduleId);
  if (!mod) return [];
  return mod.lessons.filter((l) => l.status !== "test").map((l) => l.id);
}

export function getModuleTestId(moduleId) {
  const mod = getModuleById(moduleId);
  const test = mod?.lessons.find((l) => l.status === "test");
  return test?.assessmentId ?? test?.id ?? null;
}

export function isModuleLessonsComplete(lessonStatuses, courseId, moduleId) {
  const lessonIds = getModuleLessonIds(moduleId);
  return lessonIds.every(
    (id) => lessonStatuses[`${courseId}:${id}`] === "completed"
  );
}

export function isTestPassed(testSessions, courseId, testId) {
  const session = testSessions[`${courseId}:${testId}`];
  if (!session?.submitted) return false;
  try {
    const assessment = getAssessment(testId);
    return (session.score ?? 0) >= (assessment.passingScore ?? 70);
  } catch {
    return (session.score ?? 0) >= 70;
  }
}

export function getModuleIndex(moduleId) {
  return courseModules.findIndex((m) => m.id === moduleId);
}

export function isModuleUnlocked(lessonStatuses, testSessions, courseId, moduleId) {
  const idx = getModuleIndex(moduleId);
  if (idx <= 0) return true;
  const prevMod = courseModules[idx - 1];
  // Tests are optional — next chapter unlocks when previous chapter lessons are complete
  return isModuleLessonsComplete(lessonStatuses, courseId, prevMod.id);
}

/** @param {string} testId */
export function getTestCorrectAnswer(questionId, testId = "t1") {
  return getQuestionCorrectAnswer(testId, questionId);
}
