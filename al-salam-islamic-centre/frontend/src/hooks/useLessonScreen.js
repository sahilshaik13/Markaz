import { useEffect, useMemo, useState } from "react";
import { pickLocalized } from "@/lib/i18n";
import { studentApi } from "@/lib/studentApi";

export function useLessonScreen(courseId, lessonId, lang) {
  const [lesson, setLesson] = useState(null);
  const [chapterName, setChapterName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!lessonId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    studentApi
      .lesson(lessonId)
      .then(async (doc) => {
        if (cancelled) return;
        setLesson(doc);
        if (doc?.chapter_id) {
          try {
            const ch = await studentApi.chapter(doc.chapter_id);
            if (!cancelled) setChapterName(ch?.name || ch?.title || "");
          } catch {
            if (!cancelled) setChapterName("");
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Lesson not found");
        setLesson(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, courseId]);

  return useMemo(() => {
    const title = lesson
      ? pickLocalized(
          { title: lesson.name || lesson.title || "", titleAr: lesson.name_ar || lesson.title_ar || "" },
          "title",
          lang
        )
      : "";
    return {
      loading,
      error,
      lesson,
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
  }, [lesson, chapterName, lang, loading, error]);
}
