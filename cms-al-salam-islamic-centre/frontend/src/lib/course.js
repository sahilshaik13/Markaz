import { COURSE_ILLUSTRATIONS, resolveIllustrationSrc } from '@/lib/assets';

export function localizedCourseName(course, language = 'en') {
  if (language === 'ar' && course?.name_ar) return course.name_ar;
  return course?.name || '';
}

export function matchesCourseSearch(course, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    (course.name || '').toLowerCase().includes(q) ||
    (course.name_ar || '').includes(query.trim())
  );
}

export function courseIllustrationSrc(course) {
  return (
    resolveIllustrationSrc(course?.illustration) ||
    (course?.id && COURSE_ILLUSTRATIONS[course.id]) ||
    null
  );
}
