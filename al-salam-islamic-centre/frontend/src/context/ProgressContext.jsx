import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { loadSessionProgress, saveSessionProgress } from "@/lib/sessionProgress";
import { courseModules, communities } from "@/data/mockData";
import {
  findAssessment,
  getAssessmentQuestions,
  computeAssessmentScore,
  buildEmptyTestSession,
} from "@/lib/assessments";
import {
  getCoursePath,
  getModuleLessonIds,
  getModuleTestId,
  isModuleLessonsComplete,
  isModuleUnlocked,
  isTestPassed,
  getLessonTitle,
} from "@/lib/courseProgress";
import { mutate as swrMutate } from "swr";
import { studentApi } from "@/lib/studentApi";

const ProgressContext = createContext(null);

function lessonKey(courseId, lessonId) {
  return `${courseId}:${lessonId}`;
}

function testKey(courseId, testId) {
  return `${courseId}:${testId}`;
}

function buildInitialLessonStatuses() {
  const statuses = {};
  for (const course of communities) {
    for (const mod of courseModules) {
      for (const lesson of mod.lessons) {
        if (lesson.status === "test") continue;
        if (mod.id === "m1") {
          statuses[lessonKey(course.id, lesson.id)] = lesson.status;
        } else {
          statuses[lessonKey(course.id, lesson.id)] = "locked";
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
        sessions[testKey(course.id, assessmentId)] = buildEmptyTestSession(assessmentId);
      }
    }
  }
  return sessions;
}

function getQuestionTrackerStatus(session, question, currentQuestionId) {
  if (question.id === currentQuestionId) return "current";
  if (session.revealed[question.id]) {
    return session.answers[question.id] === question.correct ? "correct" : "incorrect";
  }
  if (session.answers[question.id] != null) return "saved";
  return "pending";
}

function countCourseSteps(lessonStatuses, testSessions, courseId) {
  const path = getCoursePath();
  let completed = 0;
  let lessonsCompleted = 0;
  let lessonsTotal = 0;
  let assessmentsPassed = 0;
  let assessmentsTotal = 0;

  for (const item of path) {
    if (item.type === "lesson") {
      lessonsTotal += 1;
      if (lessonStatuses[lessonKey(courseId, item.id)] === "completed") {
        completed += 1;
        lessonsCompleted += 1;
      }
    } else {
      assessmentsTotal += 1;
      if (isTestPassed(testSessions, courseId, item.id)) {
        completed += 1;
        assessmentsPassed += 1;
      }
    }
  }

  const total = path.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  return {
    completed,
    total,
    percent,
    lessonsCompleted,
    lessonsTotal,
    assessmentsPassed,
    assessmentsTotal,
  };
}

function getPathItemTrackerStatus(item, lessonStatuses, testSessions, courseId, currentLessonId) {
  if (item.type === "lesson") {
    const status = lessonStatuses[lessonKey(courseId, item.id)] ?? "locked";
    if (status === "completed") return "completed";
    if (status === "progress" || item.id === currentLessonId) return "progress";
    if (status === "locked") return "locked";
    return "pending";
  }

  const modUnlocked = isModuleUnlocked(lessonStatuses, testSessions, courseId, item.moduleId);
  const lessonsDone = isModuleLessonsComplete(lessonStatuses, courseId, item.moduleId);
  const session = testSessions[testKey(courseId, item.id)];

  if (!modUnlocked || !lessonsDone) return "locked";
  if (session?.submitted) {
    return isTestPassed(testSessions, courseId, item.id) ? "test_passed" : "test_failed";
  }
  return "test_available";
}

let cachedSessionProgress = null;

function getInitialSessionProgress() {
  if (!cachedSessionProgress) {
    cachedSessionProgress = loadSessionProgress();
  }
  return cachedSessionProgress;
}

export function ProgressProvider({ children }) {
  const initial = useRef(getInitialSessionProgress());
  const [lessonStatuses, setLessonStatuses] = useState(initial.current.lessonStatuses);
  const [testSessions, setTestSessions] = useState(initial.current.testSessions);
  /** courseId → lessonId → { can_access, completed } from BFF */
  const [apiUnlockMaps, setApiUnlockMaps] = useState({});
  /** Courses the learner has actually started (progress or start click). */
  const [startedCourses, setStartedCourses] = useState(() => new Set());

  useEffect(() => {
    saveSessionProgress({ lessonStatuses, testSessions });
  }, [lessonStatuses, testSessions]);

  useEffect(() => {
    const token = localStorage.getItem("mas_student_token");
    if (!token) return;
    let cancelled = false;
    studentApi
      .progress()
      .then((data) => {
        if (cancelled) return;
        setLessonStatuses((prev) => {
          const next = { ...prev };
          for (const row of data.lessons || []) {
            if (row.course_id && row.lesson_id) {
              next[lessonKey(row.course_id, row.lesson_id)] = "completed";
            }
          }
          return next;
        });
        setTestSessions((prev) => {
          const next = { ...prev };
          for (const row of data.tests || []) {
            if (!row.test_id) continue;
            const key = testKey(row.course_id || "api", row.test_id);
            next[key] = {
              ...(next[key] || buildEmptyTestSession(row.test_id)),
              submitted: true,
              score: row.score ?? 0,
              answers: row.answers || {},
            };
          }
          return next;
        });
        const ids = new Set(data.started_courses || []);
        for (const row of data.lessons || []) {
          if (row.course_id) ids.add(row.course_id);
        }
        setStartedCourses(ids);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const hydrateCourseUnlock = useCallback(async (courseId) => {
    if (!courseId || !localStorage.getItem("mas_student_token")) return null;
    try {
      const data = await studentApi.courseProgress(courseId);
      const map = {};
      for (const ch of data.chapters || []) {
        const chapterOrder = Number(ch.order) || 0;
        for (const les of ch.lessons || []) {
          map[les.id] = {
            can_access: Boolean(les.can_access),
            completed: Boolean(les.completed),
            name: les.name || les.title || "",
            name_ar: les.name_ar || les.title_ar || "",
            order: Number(les.order) || 0,
            chapter_order: chapterOrder,
          };
        }
        const testId = ch.test?.test_id || ch.test_id;
        if (testId) {
          map[testId] = {
            can_access: Boolean(ch.test?.can_access),
            completed: Boolean(ch.test?.completed),
            is_test: true,
            name: ch.test?.name || ch.name || "Assessment",
            name_ar: ch.test?.name_ar || "",
            order: 999,
            chapter_order: chapterOrder,
          };
        }
      }
      setApiUnlockMaps((prev) => ({ ...prev, [courseId]: map }));
      setLessonStatuses((prev) => {
        const next = { ...prev };
        for (const [lid, st] of Object.entries(map)) {
          if (st.is_test) continue;
          const key = lessonKey(courseId, lid);
          if (st.completed) next[key] = "completed";
          else if (st.can_access && next[key] !== "completed") next[key] = "progress";
        }
        return next;
      });
      return map;
    } catch {
      return null;
    }
  }, []);

  const getLessonStatus = useCallback(
    (courseId, lessonId) =>
      lessonStatuses[lessonKey(courseId, lessonId)] ?? "locked",
    [lessonStatuses]
  );

  const getCourseProgress = useCallback(
    (courseId, lessonsTotalHint = 0) => {
      const map = apiUnlockMaps[courseId];
      if (map && Object.keys(map).length) {
        const lessons = Object.values(map).filter((st) => !st.is_test);
        const tests = Object.entries(map).filter(([, st]) => st.is_test);
        const lessonsTotal = lessons.length || Number(lessonsTotalHint) || 0;
        const lessonsCompleted = lessons.filter((st) => st.completed).length;
        let assessmentsPassed = 0;
        for (const [tid] of tests) {
          if (isTestPassed(testSessions, courseId, tid) || map[tid]?.completed) {
            assessmentsPassed += 1;
          }
        }
        const assessmentsTotal = tests.length;
        const completed = lessonsCompleted;
        const total = lessonsTotal;
        const percent = total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
        return {
          completed,
          total,
          percent,
          lessonsCompleted,
          lessonsTotal,
          assessmentsPassed,
          assessmentsTotal,
        };
      }

      const prefix = `${courseId}:`;
      const lessonsCompleted = Object.entries(lessonStatuses).filter(
        ([key, status]) => key.startsWith(prefix) && status === "completed"
      ).length;
      const hint = Number(lessonsTotalHint) || 0;
      if (hint > 0) {
        const percent = Math.min(100, Math.round((lessonsCompleted / hint) * 100));
        return {
          completed: lessonsCompleted,
          total: hint,
          percent,
          lessonsCompleted,
          lessonsTotal: hint,
          assessmentsPassed: 0,
          assessmentsTotal: 0,
        };
      }

      return countCourseSteps(lessonStatuses, testSessions, courseId);
    },
    [apiUnlockMaps, lessonStatuses, testSessions]
  );

  const hasStartedCourse = useCallback(
    (courseId) => {
      if (!courseId) return false;
      if (startedCourses.has(courseId)) return true;
      const prefix = `${courseId}:`;
      return Object.entries(lessonStatuses).some(
        ([key, status]) => key.startsWith(prefix) && status === "completed"
      );
    },
    [startedCourses, lessonStatuses]
  );

  const markCourseStarted = useCallback((courseId) => {
    if (!courseId) return;
    setStartedCourses((prev) => {
      if (prev.has(courseId)) return prev;
      const next = new Set(prev);
      next.add(courseId);
      return next;
    });
  }, []);

  const getModulesWithProgress = useCallback(
    (courseId) =>
      courseModules.map((mod) => {
        const moduleUnlocked = isModuleUnlocked(lessonStatuses, testSessions, courseId, mod.id);
        const lessonsDone = isModuleLessonsComplete(lessonStatuses, courseId, mod.id);
        const testId = getModuleTestId(mod.id);

        const lessons = mod.lessons.map((lesson) => {
          if (lesson.status === "test") {
            const assessmentId = lesson.assessmentId ?? lesson.id;
            const session = testSessions[testKey(courseId, assessmentId)];
            const assessment = findAssessment(assessmentId);
            const totalQ = assessment?.questions?.length ?? 0;
            const answered = session ? Object.keys(session.answers).length : 0;
            const checked = session
              ? Object.keys(session.revealed).filter((id) => session.revealed[id]).length
              : 0;
            const testAccessible = moduleUnlocked && lessonsDone;
            const testSubmitted = Boolean(session?.submitted);
            const testPassed = isTestPassed(testSessions, courseId, assessmentId);

            let testLabel = "Locked";
            if (!moduleUnlocked) testLabel = "Complete previous module";
            else if (!lessonsDone) testLabel = "Finish module lessons first";
            else if (testSubmitted) {
              testLabel = testPassed
                ? `Passed (${session.score}%)`
                : `Review (${session.score}%)`;
            } else if (checked > 0) {
              testLabel = `${checked} of ${totalQ} checked`;
            } else if (answered > 0) {
              testLabel = `${answered} of ${totalQ} in progress`;
            } else {
              testLabel = "Ready — take assessment";
            }

            return {
              ...lesson,
              status: "test",
              assessmentId,
              testLabel,
              testAccessible,
              testSubmitted,
              testPassed,
              testAnswered: answered,
              testChecked: checked,
              testTotal: totalQ,
              assessmentTitle: assessment?.title || lesson.title,
              assessmentTitleAr: assessment?.titleAr || lesson.titleAr,
              assessmentSubtitle: assessment?.subtitle || "",
              assessmentSubtitleAr: assessment?.subtitleAr || "",
            };
          }

          let status = getLessonStatus(courseId, lesson.id);
          if (!moduleUnlocked && status !== "completed") status = "locked";

          return { ...lesson, status };
        });

        const lessonOnly = lessons.filter((l) => l.status !== "test");
        const testItem = lessons.find((l) => l.status === "test");
        const lessonsCompleted = lessonOnly.filter((l) => l.status === "completed").length;
        const testStepDone = testItem?.testPassed ? 1 : 0;
        const completed = lessonsCompleted + testStepDone;
        const total = lessonOnly.length + 1;

        let moduleStatus = "active";
        if (!moduleUnlocked) moduleStatus = "locked";
        else if (completed === total) moduleStatus = "completed";

        return { ...mod, lessons, completed, total, moduleStatus, moduleUnlocked };
      }),
    [getLessonStatus, lessonStatuses, testSessions]
  );

  const getContinueTarget = useCallback(
    (courseId) => {
      const map = apiUnlockMaps[courseId];
      if (map && Object.keys(map).length) {
        const lessons = Object.entries(map)
          .filter(([, st]) => !st.is_test)
          .sort(
            (a, b) =>
              (a[1].chapter_order ?? 0) - (b[1].chapter_order ?? 0) ||
              (a[1].order ?? 0) - (b[1].order ?? 0)
          );

        const inProgress = lessons.find(([, st]) => st.can_access && !st.completed);
        if (inProgress) {
          return {
            type: "lesson",
            id: inProgress[0],
            title: inProgress[1].name || "Lesson",
          };
        }

        const nextLocked = lessons.find(([, st]) => !st.completed);
        if (nextLocked) {
          return {
            type: "lesson",
            id: nextLocked[0],
            title: nextLocked[1].name || "Lesson",
          };
        }

        const test = Object.entries(map).find(([, st]) => st.is_test && st.can_access && !st.completed);
        if (test) {
          return {
            type: "test",
            id: test[0],
            title: test[1].name || "Assessment",
          };
        }

        const last = lessons[lessons.length - 1];
        return {
          type: "lesson",
          id: last?.[0] ?? null,
          title: last?.[1]?.name || "",
        };
      }

      const modules = courseModules.map((mod) => {
        const moduleUnlocked = isModuleUnlocked(lessonStatuses, testSessions, courseId, mod.id);
        const lessonsDone = isModuleLessonsComplete(lessonStatuses, courseId, mod.id);
        const testId = getModuleTestId(mod.id);
        return { mod, moduleUnlocked, lessonsDone, testId };
      });

      for (const { mod, moduleUnlocked, lessonsDone, testId } of modules) {
        if (!moduleUnlocked) break;

        for (const lesson of mod.lessons) {
          if (lesson.status === "test") continue;
          const status = getLessonStatus(courseId, lesson.id);
          if (status === "progress") {
            return { type: "lesson", id: lesson.id, title: lesson.title };
          }
        }

        if (lessonsDone && testId) {
          const session = testSessions[testKey(courseId, testId)];
          if (!session?.submitted) {
            const testLesson = mod.lessons.find((l) => l.status === "test");
            return { type: "test", id: testId, title: testLesson?.title ?? "Assessment" };
          }
        }
      }

      for (const { mod, moduleUnlocked } of modules) {
        if (!moduleUnlocked) break;
        for (const lesson of mod.lessons) {
          if (lesson.status === "test") continue;
          if (getLessonStatus(courseId, lesson.id) === "progress") {
            return { type: "lesson", id: lesson.id, title: lesson.title };
          }
        }
      }

      // API courses without unlock yet — don't fall back to mock "Juz Amma" titles
      const mockCourseIds = new Set(communities.map((c) => c.id));
      if (!mockCourseIds.has(courseId)) {
        return { type: "lesson", id: null, title: "" };
      }

      const first = getCoursePath().find((p) => p.type === "lesson");
      return { type: "lesson", id: first?.id ?? "l1", title: first?.title ?? "Lesson" };
    },
    [apiUnlockMaps, getLessonStatus, lessonStatuses, testSessions]
  );

  const getContinueLessonId = useCallback(
    (courseId) => getContinueTarget(courseId).id,
    [getContinueTarget]
  );

  const canAccessLesson = useCallback(
    (courseId, lessonId) => {
      const api = apiUnlockMaps[courseId]?.[lessonId];
      if (api) return Boolean(api.can_access || api.completed);

      const item = getCoursePath().find((p) => p.id === lessonId && p.type === "lesson");
      if (!item) {
        // API course lesson: allow until unlock map says otherwise (hydrated on course open)
        return true;
      }
      if (!isModuleUnlocked(lessonStatuses, testSessions, courseId, item.moduleId)) return false;
      const status = getLessonStatus(courseId, lessonId);
      return status === "progress" || status === "completed";
    },
    [getLessonStatus, lessonStatuses, testSessions, apiUnlockMaps]
  );

  const canAccessTest = useCallback(
    (courseId, testId) => {
      if (!courseId || !testId) return false;
      const api = apiUnlockMaps[courseId]?.[testId];
      if (api) return Boolean(api.can_access || api.completed);

      const item = getCoursePath().find((p) => p.id === testId && p.type === "test");
      if (!item) {
        // API course: keep locked until unlock map hydrates with can_access
        return false;
      }
      if (!isModuleUnlocked(lessonStatuses, testSessions, courseId, item.moduleId)) return false;
      return isModuleLessonsComplete(lessonStatuses, courseId, item.moduleId);
    },
    [apiUnlockMaps, lessonStatuses, testSessions]
  );

  const getCourseTrackerItems = useCallback(
    (courseId) => {
      const continueTarget = getContinueTarget(courseId);
      const currentLessonId =
        continueTarget.type === "lesson" ? continueTarget.id : null;

      return getCoursePath().map((item) => {
        const trackerStatus = getPathItemTrackerStatus(
          item,
          lessonStatuses,
          testSessions,
          courseId,
          currentLessonId
        );
        const sublabels = {
          locked: "Locked",
          pending: "Not started",
          progress: "In progress",
          completed: "Completed",
          test_available: "Assessment ready",
          test_passed: "Assessment passed",
          test_failed: "Retry assessment",
        };
        return {
          id: item.id,
          type: item.type,
          label: item.title,
          sublabel: sublabels[trackerStatus] ?? "",
          trackerStatus,
          moduleId: item.moduleId,
        };
      });
    },
    [lessonStatuses, testSessions, getContinueTarget]
  );

  const markLessonComplete = useCallback(
    async (courseId, lessonId) => {
      if (localStorage.getItem("mas_student_token")) {
        await studentApi.completeLesson(courseId, lessonId);
        const map = await hydrateCourseUnlock(courseId);
        if (courseId) {
          await swrMutate(["course-unlock", courseId], map || {}, { revalidate: false });
        }
      }
      if (courseId) {
        setStartedCourses((prev) => {
          if (prev.has(courseId)) return prev;
          const next = new Set(prev);
          next.add(courseId);
          return next;
        });
      }

      setLessonStatuses((prev) => {
        const next = { ...prev };
        const key = lessonKey(courseId, lessonId);
        next[key] = "completed";

        const path = getCoursePath();
        const idx = path.findIndex((p) => p.id === lessonId && p.type === "lesson");
        if (idx < 0) return next;

        const following = path[idx + 1];
        if (following?.type === "lesson") {
          const followKey = lessonKey(courseId, following.id);
          if (next[followKey] === "locked") next[followKey] = "progress";
        }
        return next;
      });
    },
    [hydrateCourseUnlock]
  );

  const unlockNextModuleAfterTest = useCallback((courseId, testId) => {
    const path = getCoursePath();
    const testIdx = path.findIndex((p) => p.id === testId && p.type === "test");
    if (testIdx < 0) return;

    const nextLesson = path.slice(testIdx + 1).find((p) => p.type === "lesson");
    if (!nextLesson) return;

    setLessonStatuses((prev) => {
      const next = { ...prev };
      const followKey = lessonKey(courseId, nextLesson.id);
      if (next[followKey] === "locked") next[followKey] = "progress";
      return next;
    });
  }, []);

  const ensureTestSession = useCallback(
    (courseId, testId) => {
      const key = testKey(courseId, testId);
      if (testSessions[key]) return testSessions[key];
      return buildEmptyTestSession(testId);
    },
    [testSessions]
  );

  const getTestSession = useCallback(
    (courseId, testId) => {
      const key = testKey(courseId, testId);
      return testSessions[key] ?? buildEmptyTestSession(testId);
    },
    [testSessions]
  );

  const getTestQuestionsState = useCallback(
    (courseId, testId) => {
      const session = getTestSession(courseId, testId);
      return getAssessmentQuestions(testId).map((q) => {
        const trackerStatus = getQuestionTrackerStatus(
          session,
          q,
          session.currentQuestionId
        );
        let status = "unanswered";
        if (trackerStatus === "current") status = "current";
        else if (trackerStatus === "correct" || trackerStatus === "incorrect") status = "answered";
        else if (trackerStatus === "saved") status = "saved";
        return { ...q, status, trackerStatus };
      });
    },
    [getTestSession]
  );

  const updateTestSession = useCallback((courseId, testId, updater) => {
    const key = testKey(courseId, testId);
    setTestSessions((prev) => {
      const current = prev[key] ?? buildEmptyTestSession(testId);
      return { ...prev, [key]: updater(current) };
    });
  }, []);

  const setTestAnswer = useCallback(
    (courseId, testId, questionId, optionId) => {
      updateTestSession(courseId, testId, (s) => ({
        ...s,
        answers: { ...s.answers, [questionId]: optionId },
        revealed: { ...s.revealed, [questionId]: false },
      }));
    },
    [updateTestSession]
  );

  const revealTestAnswer = useCallback(
    (courseId, testId, questionId) => {
      updateTestSession(courseId, testId, (s) => ({
        ...s,
        revealed: { ...s.revealed, [questionId]: true },
      }));
    },
    [updateTestSession]
  );

  const goToTestQuestion = useCallback(
    (courseId, testId, questionId) => {
      updateTestSession(courseId, testId, (s) => ({
        ...s,
        currentQuestionId: questionId,
      }));
    },
    [updateTestSession]
  );

  const clearCurrentTestAnswer = useCallback(
    (courseId, testId, questionId) => {
      updateTestSession(courseId, testId, (s) => {
        const answers = { ...s.answers };
        const revealed = { ...s.revealed };
        delete answers[questionId];
        delete revealed[questionId];
        return { ...s, answers, revealed };
      });
    },
    [updateTestSession]
  );

  const submitTest = useCallback(
    async (courseId, testId, answersOverride = null) => {
      const key = testKey(courseId, testId);
      const current = testSessions[key] ?? buildEmptyTestSession(testId);
      const answers = answersOverride ?? current.answers ?? {};

      let score = 0;
      let passed = false;
      if (localStorage.getItem("mas_student_token")) {
        const row = await studentApi.submitTest(testId, {
          course_id: courseId,
          answers,
        });
        score = row.score ?? 0;
        passed = Boolean(row.passed);
      } else {
        score = computeAssessmentScore({ ...current, answers }, testId);
        const assessment = findAssessment(testId);
        passed = score >= (assessment?.passingScore ?? 70);
      }

      if (passed) unlockNextModuleAfterTest(courseId, testId);
      setTestSessions((prev) => ({
        ...prev,
        [key]: { ...current, answers, submitted: true, score },
      }));
      return { score, passed };
    },
    [unlockNextModuleAfterTest, testSessions]
  );

  const getProfileStats = useCallback(() => {
    let lessonsCompleted = 0;
    let lessonsTotal = 0;
    let testsPassed = 0;
    let testsTotal = 0;

    for (const course of communities) {
      const lp = countCourseSteps(lessonStatuses, testSessions, course.id);
      lessonsCompleted += lp.lessonsCompleted;
      lessonsTotal += lp.lessonsTotal;

      for (const mod of courseModules) {
        for (const lesson of mod.lessons) {
          if (lesson.status !== "test") continue;
          testsTotal += 1;
          const assessmentId = lesson.assessmentId ?? lesson.id;
          const session = testSessions[testKey(course.id, assessmentId)];
          if (session?.submitted) {
            const assessment = findAssessment(assessmentId);
            const passMark = assessment?.passingScore ?? 70;
            if ((session.score ?? 0) >= passMark) testsPassed += 1;
          }
        }
      }
    }

    return {
      lessonsCompleted: {
        value: lessonsCompleted,
        total: lessonsTotal,
        percent: lessonsTotal
          ? Math.round((lessonsCompleted / lessonsTotal) * 100)
          : 0,
      },
      testsPassed: {
        value: testsPassed,
        total: testsTotal,
        percent: testsTotal ? Math.round((testsPassed / testsTotal) * 100) : 0,
      },
    };
  }, [lessonStatuses, testSessions]);

  const value = useMemo(
    () => ({
      getLessonStatus,
      getCourseProgress,
      hasStartedCourse,
      markCourseStarted,
      getModulesWithProgress,
      getContinueLessonId,
      getContinueTarget,
      getCourseTrackerItems,
      canAccessLesson,
      canAccessTest,
      markLessonComplete,
      hydrateCourseUnlock,
      getTestSession,
      getTestQuestionsState,
      setTestAnswer,
      revealTestAnswer,
      goToTestQuestion,
      clearCurrentTestAnswer,
      submitTest,
      ensureTestSession,
      getProfileStats,
    }),
    [
      getLessonStatus,
      getCourseProgress,
      hasStartedCourse,
      markCourseStarted,
      getModulesWithProgress,
      getContinueLessonId,
      getContinueTarget,
      getCourseTrackerItems,
      canAccessLesson,
      canAccessTest,
      markLessonComplete,
      hydrateCourseUnlock,
      getTestSession,
      getTestQuestionsState,
      setTestAnswer,
      revealTestAnswer,
      goToTestQuestion,
      clearCurrentTestAnswer,
      submitTest,
      ensureTestSession,
      getProfileStats,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
