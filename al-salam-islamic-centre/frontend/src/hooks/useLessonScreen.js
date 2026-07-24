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
    };
  }, [lesson, chapterName, lang, isLoading, error, lessonId, courseId]);
}
