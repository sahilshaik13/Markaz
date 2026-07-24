import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import LessonFormDesktop from '@/components/shared/academy/LessonFormDesktop';
import { localizedCourseName } from '@/lib/course';
import { localizedName } from '@/lib/content';
import { useLessonEditor } from '@/hooks/useLessonEditor';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

export default function LessonEditorDesktop() {
  const { lessonId } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
  } = useLessonEditor(lessonId);

  const course = context?.course;
  const chapter = context?.chapter;

  const courseName = localizedCourseName(course, i18n.language);
  const chapterName = localizedName(chapter, i18n.language);
  const chapterLink = chapter
    ? `/academy/communities/${course?.community_id}/courses/${course?.id}/chapters/${chapter.id}`
    : '#';
  const courseLink = course
    ? `/academy/communities/${course.community_id}/courses/${course.id}`
    : '#';

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  if (error) {
    return (
      <div className="academy-page max-w-full shell-lg:max-w-7xl">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  return (
    <div className="academy-page max-w-full shell-lg:max-w-7xl" data-testid="lesson-editor-desktop">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="flex items-start justify-between mb-8">
        <div>
          <Breadcrumb
            items={[
              { label: t('nav.communities'), to: '/academy/communities' },
              { label: courseName || t('common.loading'), to: courseLink },
              { label: chapterName || t('common.loading'), to: chapterLink },
              { label: localizedName(context?.lesson, i18n.language) || t('lesson.breadcrumbLesson') },
            ]}
          />
          <h2 className="academy-title mt-4 mb-1">{t('lesson.editTitle')}</h2>
          <p className="text-[var(--ink-muted)]">{t('lesson.editSubtitle')}</p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn-outline-soft !px-6 !py-2.5"
            disabled={saving || isLoading || (!!form.name.trim() && !isDirty)}
            onClick={saveDraft}
          >
            <Save size={14} /> {t('common.saveDraft')}
          </button>
          <button
            type="button"
            className="btn-wine !px-6 !py-2.5"
            disabled={saving || isLoading || (!!form.name.trim() && !isDirty)}
            onClick={publish}
          >
            <Send size={14} /> {t('common.publish')}
          </button>
        </div>
      </div>

      <LessonFormDesktop
        t={t}
        i18n={i18n}
        form={form}
        patchForm={patchForm}
        isLoading={isLoading}
        context={context}
        courseName={courseName}
        chapterName={chapterName}
        courseLink={courseLink}
        chapterLink={chapterLink}
      />
    </div>
  );
}
