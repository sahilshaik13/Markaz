import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import ChapterFormDesktop from '@/components/shared/academy/ChapterFormDesktop';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { localizedName } from '@/lib/content';
import { useChapterEditor } from '@/hooks/useChapterEditor';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

export default function ChapterEditorDesktop() {
  const { communityId, courseId, chapterId } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    attachedTest,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
    statusOptions,
  } = useChapterEditor(chapterId);

  const course = context?.course;
  const community = context?.community;
  const availableTests = context?.availableTests || [];

  const courseName = course ? localizedCourseName(course, i18n.language) : t('common.loading');
  const communityLabel = community
    ? localizedCommunityName(community, i18n.language)
    : t('common.loading');
  const chapterName = localizedName(context?.chapter, i18n.language) || form.name || t('common.loading');
  const courseLink = `/academy/communities/${communityId}/courses/${courseId}`;
  const chapterLink = `/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}`;
  const teacherName = course?.teacher?.name || 'Markaz Admin';
  const teacherInitials = course?.teacher?.initials || 'MA';
  const teacherColor = course?.teacher?.avatar_color || 'green';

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
      <div className="academy-page">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !form.name) {
    return <div className="academy-page">{t('common.loading')}</div>;
  }

  return (
    <div className="academy-page" data-testid="chapter-editor-desktop">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
        <div>
          <Breadcrumb
            items={[
              { label: t('nav.communities'), to: '/academy/communities' },
              { label: communityLabel, to: `/academy/communities/${communityId}` },
              { label: courseName, to: courseLink },
              { label: chapterName, to: chapterLink },
              { label: t('chapter.editBreadcrumb') },
            ]}
          />
          <h1 className="academy-title mt-4 mb-1">{t('chapter.editTitle')}</h1>
          <p className="text-[var(--ink-muted)]">{t('chapter.editSubtitle')}</p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3 shrink-0 flex-wrap">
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

      <ChapterFormDesktop
        t={t}
        i18n={i18n}
        form={form}
        patchForm={patchForm}
        isLoading={isLoading}
        context={context}
        statusOptions={statusOptions}
        attachedTest={attachedTest}
        availableTests={availableTests}
        teacherName={teacherName}
        teacherInitials={teacherInitials}
        teacherColor={teacherColor}
        chapterId={chapterId}
        courseId={courseId}
      />
    </div>
  );
}
