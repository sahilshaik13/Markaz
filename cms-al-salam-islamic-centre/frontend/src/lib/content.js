export function localizedName(item, language = 'en') {
  if (language === 'ar' && item?.name_ar) return item.name_ar;
  return item?.name || '';
}

export function localizedDescription(item, language = 'en') {
  if (language === 'ar' && item?.description_ar) return item.description_ar;
  return item?.description || '';
}

export function localizedAttachTarget(test, language = 'en') {
  if (language === 'ar' && test?.attach_target_ar) return test.attach_target_ar;
  return test?.attach_target || '';
}

export function matchesLocalizedSearch(item, query, language = 'en') {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    (item.name || '').toLowerCase().includes(q) ||
    (language === 'ar' && item.name_ar ? item.name_ar.includes(query.trim()) : false)
  );
}

export const LESSON_TYPE_KEYS = {
  Video: 'lesson.videoLesson',
  Audio: 'lesson.audioLesson',
  PDF: 'lesson.pdfLesson',
  Document: 'lesson.documentLesson',
  Text: 'lesson.textLesson',
};

export const MEDIA_TYPE_KEYS = {
  Image: 'media.types.image',
  Video: 'media.types.video',
  PDF: 'media.types.pdf',
  Audio: 'media.types.audio',
  Document: 'media.types.document',
};
