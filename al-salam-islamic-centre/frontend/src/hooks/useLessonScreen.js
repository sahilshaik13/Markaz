import { useMemo } from "react";
import useSWR from "swr";
import { pickLocalized } from "@/lib/i18n";
import { studentApi } from "@/lib/studentApi";

export function useLessonScreen(courseId, lessonId, lang) {
  const {
    data: lesson,
    error,
    isLoading,
  } = useSWR(lessonId ? ["lesson", lessonId] : null, () => studentApi.lesson(lessonId));

  const { data: chapter } = useSWR(
    lesson?.chapter_id ? ["chapter", lesson.chapter_id] : null,
    () => studentApi.chapter(lesson.chapter_id)
  );

  const chapterTestId = chapter?.test_id || chapter?.test?.id || chapter?.test?.test_id || null;

  const { data: chapterTest } = useSWR(
    chapterTestId ? ["test", chapterTestId] : null,
    () => studentApi.test(chapterTestId)
  );

  const chapterName = chapter?.name || chapter?.title || "";

  return useMemo(() => {
    const title = lesson
      ? pickLocalized(
          {
            title: lesson.name || lesson.title || "",
            titleAr: lesson.name_ar || lesson.title_ar || "",
          },
          "title",
          lang
        )
      : "";

    const questions = Array.isArray(chapterTest?.questions) ? chapterTest.questions : [];
    const questionCount =
      questions.length ||
      Number(chapterTest?.questions_count) ||
      Number(chapter?.test?.questions_count) ||
      0;

    const attachedAssessment =
      chapterTestId && chapterTest
        ? {
            id: chapterTestId,
            title:
              pickLocalized(
                {
                  title: chapterTest.name || chapterTest.title || "",
                  titleAr: chapterTest.name_ar || chapterTest.title_ar || "",
                },
                "title",
                lang
              ) || (lang === "ar" ? "اختبار الفصل" : "Chapter assessment"),
            questionCount,
          }
        : null;

    return {
      loading: Boolean(lessonId) && isLoading && !lesson,
      error: error?.message || "",
      lesson: lesson || null,
      lessonTitle: title,
      moduleChip: chapterName || "Chapter",
      materialTitle: lang === "ar" ? "ملحق الدرس" : "Lesson handout",
      materialSub: lesson?.description
        ? String(lesson.description).slice(0, 80)
        : lang === "ar"
          ? "محتوى من المركز"
          : "Content from Markaz",
      materials: Array.isArray(lesson?.materials) ? lesson.materials : [],
      bunnyVideoId: lesson?.bunny_video_id || "",
      description: lesson?.description || "",
      attachedAssessment,
    };
  }, [lesson, chapter, chapterName, chapterTest, chapterTestId, lang, isLoading, error, lessonId]);
}
