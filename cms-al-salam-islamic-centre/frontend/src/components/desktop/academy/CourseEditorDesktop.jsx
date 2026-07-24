import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import CourseFormDesktop from '@/components/shared/academy/CourseFormDesktop';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { useCourseEditor } from '@/hooks/useCourseEditor';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

export default function CourseEditorDesktop() {
  const { communityId, courseId } = useParams();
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
    statusOptions,
    colorOptions,
  } = useCourseEditor(courseId);

  const community = context?.community;
  const teachers = context?.teachers || [];
  const selectedTeacher = teachers.find((teacher) => teacher.id === form.teacher_id) || context?.course?.teacher;

  const communityLabel = community
    ? localizedCommunityName(community, i18n.language)
    : t('common.loading');
  const courseName = localizedCourseName(context?.course, i18n.language) || form.name || t('common.loading');
  const communityLink = `/academy/communities/${communityId}`;
  const courseLink = `/academy/communities/${communityId}/courses/${courseId}`;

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
    <div className="academy-page" data-testid="course-editor-desktop">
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
              { label: communityLabel, to: communityLink },
              { label: t('courses.title'), to: `${communityLink}/courses` },
              { label: courseName, to: courseLink },
              { label: t('course.editBreadcrumb') },
            ]}
          />
          <h1 className="academy-title mt-4 mb-1">{t('course.editTitle')}</h1>
          <p className="text-[var(--ink-muted)]">{t('course.editSubtitle')}</p>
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

      <CourseFormDesktop
        t={t}
        form={form}
        patchForm={patchForm}
        isLoading={isLoading}
        statusOptions={statusOptions}
        colorOptions={colorOptions}
        teachers={teachers}
        selectedTeacher={selectedTeacher}
      />
    </div>
  );
}
