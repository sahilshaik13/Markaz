import { assessmentTests, courseModules } from "@/data/mockData";
import {
  QUESTION_AR,
  OPTIONS_AR,
  TAJWEED_OPTIONS_AR,
} from "@/data/assessmentArabic";

const MODULE_TO_ASSESSMENT = Object.fromEntries(
  Object.values(assessmentTests).map((a) => [a.moduleId, a.id])
);

/** Scope question ids per module so sessions never collide (m1-q1, m2-q1, …) */
function normalizeAssessmentQuestions() {
  for (const assessment of Object.values(assessmentTests)) {
    const alreadyScoped =
      assessment.questions.length > 0 &&
      String(assessment.questions[0].id).includes("-q");
    if (alreadyScoped) continue;

    const legacyQuestions = [...assessment.questions];
    assessment.questions = legacyQuestions.map((q, index) => ({
      ...q,
      id: `${assessment.moduleId}-q${index + 1}`,
      number: index + 1,
    }));

    if (assessment.initialSession) {
      const { answers, revealed, currentQuestionId } = assessment.initialSession;
      const newAnswers = {};
      const newRevealed = {};
      legacyQuestions.forEach((legacyQ, index) => {
        const scopedId = assessment.questions[index].id;
        if (answers[legacyQ.id] != null) newAnswers[scopedId] = answers[legacyQ.id];
        if (revealed[legacyQ.id]) newRevealed[scopedId] = true;
      });
      const currentIndex = legacyQuestions.findIndex((q) => q.id === currentQuestionId);
      assessment.initialSession = {
        currentQuestionId:
          currentIndex >= 0
            ? assessment.questions[currentIndex].id
            : assessment.questions[0]?.id,
        answers: newAnswers,
        revealed: newRevealed,
      };
    }
  }
}

normalizeAssessmentQuestions();

function applyAssessmentArabic() {
  for (const assessment of Object.values(assessmentTests)) {
    for (const q of assessment.questions) {
      const ar = QUESTION_AR[q.id];
      if (ar) {
        if (ar.promptAr) q.promptAr = ar.promptAr;
        if (ar.audioLabelAr) q.audioLabelAr = ar.audioLabelAr;
      }
      const optAr = OPTIONS_AR[q.id];
      if (optAr && q.options) {
        q.options = q.options.map((o) => ({
          ...o,
          textAr: optAr[o.id] ?? o.textAr,
        }));
      }
      if (q.options?.length && q.options[0].text?.includes("Izhaar")) {
        q.options = q.options.map((o) => ({
          ...o,
          textAr: TAJWEED_OPTIONS_AR[o.id] ?? o.textAr,
        }));
      }
    }
  }
}

applyAssessmentArabic();

export function getAssessmentIdForModule(moduleId) {
  return MODULE_TO_ASSESSMENT[moduleId] ?? null;
}

export function getAssessmentForModule(moduleId) {
  const assessmentId = getAssessmentIdForModule(moduleId);
  return assessmentId ? getAssessment(assessmentId) : null;
}

/** API-loaded assessments (keyed by real test ids like test-tajweed-1). */
const runtimeAssessments = Object.create(null);

export const EMPTY_TEST_SESSION = {
  currentQuestionId: null,
  answers: {},
  revealed: {},
  submitted: false,
  score: null,
};

/** Keep API assessments in sync with mock helpers used by ProgressContext. */
export function registerAssessment(assessment) {
  if (!assessment?.id) return assessment;
  runtimeAssessments[assessment.id] = assessment;
  return assessment;
}

export function resolveAssessmentId(testOrLessonId, moduleId = null) {
  if (testOrLessonId && (assessmentTests[testOrLessonId] || runtimeAssessments[testOrLessonId])) {
    const assessment = assessmentTests[testOrLessonId] || runtimeAssessments[testOrLessonId];
    if (moduleId && assessment.moduleId && assessment.moduleId !== moduleId) return null;
    return testOrLessonId;
  }
  if (moduleId) return getAssessmentIdForModule(moduleId);
  return null;
}

export function findAssessment(testId) {
  if (!testId) return null;
  return assessmentTests[testId] || runtimeAssessments[testId] || null;
}

export function getAssessment(testId) {
  const assessment = findAssessment(testId);
  if (!assessment) {
    throw new Error(`Unknown assessment: ${testId}`);
  }
  return assessment;
}

export function getAssessmentQuestions(testId) {
  return findAssessment(testId)?.questions || [];
}

export function getAssessmentQuestionCount(testId) {
  return getAssessmentQuestions(testId).length;
}

export function getQuestionCorrectAnswer(testId, questionId) {
  const q = getAssessmentQuestions(testId).find((item) => item.id === questionId);
  return q?.correct ?? null;
}

export function computeAssessmentScore(session, testId) {
  const questions = getAssessmentQuestions(testId);
  if (!questions.length) return 0;
  let correct = 0;
  for (const q of questions) {
    if (String(session.answers[q.id]) === String(q.correct)) correct += 1;
  }
  return Math.round((correct / questions.length) * 100);
}

export function buildEmptyTestSession(testId) {
  const assessment = findAssessment(testId);
  if (!assessment) {
    return { ...EMPTY_TEST_SESSION, answers: {}, revealed: {} };
  }
  const init = assessment.initialSession;
  const firstQuestionId = assessment.questions[0]?.id ?? null;
  return {
    currentQuestionId: init?.currentQuestionId ?? firstQuestionId,
    answers: { ...(init?.answers ?? {}) },
    revealed: { ...(init?.revealed ?? {}) },
    submitted: false,
    score: null,
  };
}

export function getModuleAssessmentFromLesson(lesson) {
  const assessmentId = lesson.assessmentId ?? lesson.id;
  return {
    assessmentId,
    assessment: findAssessment(assessmentId),
  };
}

export function listModuleAssessments() {
  return courseModules
    .map((mod) => {
      const testLesson = mod.lessons.find((l) => l.status === "test");
      if (!testLesson) return null;
      const assessmentId = testLesson.assessmentId ?? testLesson.id;
      const assessment = findAssessment(assessmentId);
      if (!assessment) return null;
      return {
        moduleId: mod.id,
        moduleTitle: mod.title,
        assessmentId,
        assessment,
        lessonTitle: testLesson.title,
      };
    })
    .filter(Boolean);
}
