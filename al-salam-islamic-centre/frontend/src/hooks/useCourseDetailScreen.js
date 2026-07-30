import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useSWR from "swr";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCourseDetail } from "@/lib/mapApiContent";
import { pickLocalized } from "@/lib/i18n";

export function useCourseDetailScreen(courseId) {
  const navigate = useNavigate();
  const { t, lang, l } = useApp();
  const {
    hydrateCourseUnlock,
    getLessonStatus,
    canAccessLesson,
    canAccessTest,
    hasStartedCourse,
    markCourseStarted,
  } = useProgress();
  const [expanded, setExpanded] = useState({});

  const {
    data: courseDoc,
    error: courseError,
    isLoading: courseLoading,
  } = useSWR(courseId ? ["course", courseId] : null, () => studentApi.course(courseId));

  const { data: unlockData } = useSWR(
    courseId ? ["course-unlock", courseId] : null,
    () => hydrateCourseUnlock(courseId).catch(() => ({}))
  );
  const unlockMap = useMemo(() => unlockData || {}, [unlockData]);

  const course = useMemo(
    () => (courseDoc ? mapApiCourseDetail(courseDoc) : null),
    [courseDoc]
  );

  useEffect(() => {
    if (!course?.modules?.length) return;
    const firstId = course.modules[0]?.id;
    setExpanded((prev) => (Object.keys(prev).length ? prev : firstId ? { [firstId]: true } : {}));
  }, [course]);

  const loading = Boolean(courseId) && courseLoading && !courseDoc;
  const error = courseError?.message || "";

  const courseModules = useMemo(() => {
    if (!course?.modules) return [];
    return course.modules.map((mod, idx) => {
      const lessons = (mod.lessons || []).map((lesson) => {
        if (lesson.status === "test") {
          const chapterLessons = (mod.lessons || []).filter((x) => x.status !== "test");
          const allDone = chapterLessons.every((x) => {
            const st = unlockMap[x.id];
            if (st) return st.completed;
            return getLessonStatus(courseId, x.id) === "completed";
          });
          return {
            ...lesson,
            title: l(lesson, "title"),
            testLabel: allDone
              ? t("readyAssessment") || "Ready — take assessment"
              : t("finishLessonsFirst") || "Finish chapter lessons first",
            moduleStatus: allDone ? "active" : "locked",
          };
        }

        const api = unlockMap[lesson.id];
        let status = "locked";
        if (api?.completed || getLessonStatus(courseId, lesson.id) === "completed") {
          status = "completed";
        } else if (api?.can_access) {
          status = "progress";
        } else if (!Object.keys(unlockMap).length && idx === 0) {
          const firstLesson = (mod.lessons || []).find((x) => x.status !== "test");
          status = firstLesson?.id === lesson.id ? "progress" : "locked";
        }

        return {
          ...lesson,
          title: l(lesson, "title"),
          status,
        };
      });

      const hasProgress = lessons.some(
        (x) => x.status === "progress" || x.status === "completed" || x.moduleStatus === "active"
      );
      return {
        ...mod,
        title: l(mod, "title"),
        desc: pickLocalized(mod, "desc", lang),
        moduleStatus: hasProgress || idx === 0 ? "active" : "locked",
        lessons,
      };
    });
  }, [course, lang, l, t, unlockMap, courseId, getLessonStatus]);

  const flatLessons = useMemo(
    () => courseModules.flatMap((m) => m.lessons.filter((x) => x.status !== "test")),
    [courseModules]
  );

  const progress = useMemo(() => {
    const total = flatLessons.length;
    const completed = flatLessons.filter((x) => x.status === "completed").length;
    return {
      completed,
      total,
      percent: total ? Math.round((completed / total) * 100) : 0,
      lessonsCompleted: completed,
      lessonsTotal: total,
      assessmentsPassed: 0,
      assessmentsTotal: courseModules.filter((m) => m.lessons.some((lesson) => lesson.status === "test"))
        .length,
    };
  }, [flatLessons, courseModules]);

  const trackerItems = useMemo(
    () =>
      courseModules.flatMap((mod) =>
        mod.lessons.map((lesson) => ({
          id: lesson.assessmentId || lesson.id,
          type: lesson.status === "test" ? "test" : "lesson",
          label: lesson.title,
          sublabel: lesson.status === "test" ? lesson.testLabel || "" : lesson.status,
          trackerStatus:
            lesson.status === "test"
              ? lesson.moduleStatus === "active"
                ? "test_available"
                : "locked"
              : lesson.status,
        }))
      ),
    [courseModules]
  );

  const continueTarget = useMemo(() => {
    const next = flatLessons.find((x) => x.status === "progress") || flatLessons.find((x) => x.status !== "completed");
    if (!next) {
      const test = courseModules
        .flatMap((m) => m.lessons)
        .find((x) => x.status === "test" && x.moduleStatus === "active");
      if (test) return { type: "test", id: test.assessmentId || test.id, title: test.title };
      const last = flatLessons[flatLessons.length - 1];
      return { type: "lesson", id: last?.id ?? null, title: last?.title ?? "" };
    }
    return { type: "lesson", id: next.id, title: next.title };
  }, [flatLessons, courseModules]);

  const goLesson = useCallback(
    (lessonId) => {
      if (!canAccessLesson(courseId, lessonId)) {
        toast.message(t("unlockLessonToast"));
        return;
      }
      navigate(`/course/${courseId}/lesson/${lessonId}`);
    },
    [navigate, courseId, canAccessLesson, t]
  );

  const goTest = useCallback(
    (assessmentId) => {
      if (!canAccessTest(courseId, assessmentId)) {
        toast.message(t("finishLessonsToast"));
        return;
      }
      navigate(`/course/${courseId}/test/${assessmentId}`);
    },
    [navigate, courseId, canAccessTest, t]
  );

  const handleContinue = useCallback(() => {
    const started = hasStartedCourse(courseId);
    studentApi.trackClick({
      event: started ? "resume_course" : "start_course",
      target_type: "course",
      target_id: courseId,
      path: window.location.pathname,
    });
    if (!started) markCourseStarted(courseId);
    if (continueTarget.type === "test") goTest(continueTarget.id);
    else if (continueTarget.id) goLesson(continueTarget.id);
  }, [continueTarget, goTest, goLesson, courseId, hasStartedCourse, markCourseStarted]);

  const continueLabel = continueTarget.title
    ? t("continueTo", { title: continueTarget.title })
    : hasStartedCourse(courseId)
      ? t("resumeCourse")
      : t("startCourse");

  return {
    course,
    loading,
    error,
    courseModules,
    progress,
    continueTarget,
    trackerItems,
    expanded,
    setExpanded,
    goLesson,
    goTest,
    handleContinue,
    continueLabel,
    // Screens call with one id; ProgressContext expects (courseId, id).
    canAccessLesson: (lessonOrCourseId, maybeLessonId) => {
      if (maybeLessonId !== undefined) {
        return canAccessLesson(lessonOrCourseId || courseId, maybeLessonId);
      }
      return canAccessLesson(courseId, lessonOrCourseId);
    },
    canAccessTest: (testOrCourseId, maybeTestId) => {
      if (maybeTestId !== undefined) {
        return canAccessTest(testOrCourseId || courseId, maybeTestId);
      }
      return canAccessTest(courseId, testOrCourseId);
    },
  };
}
