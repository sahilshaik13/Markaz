import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send, ChevronLeft } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCourseName } from '@/lib/course';
import { colorFor } from '@/lib/colors';
import { useCourseEditor } from '@/hooks/useCourseEditor';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

export default function CourseEditorMobile() {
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
    colorOptions,
  } = useCourseEditor(courseId);

  const teachers = context?.teachers || [];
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
      <div className="px-4 py-6">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !form.name) {
    return <div className="px-4 py-6">{t('common.loading')}</div>;
  }

  return (
    <div className="pb-24" data-testid="course-editor-mobile">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link to={courseLink} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2">
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{t('course.editTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {context?.course
            ? localizedCourseName(context.course, i18n.language)
            : t('course.editSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.08} className="px-4 mt-4 space-y-4">
        <div className="card-soft p-4 space-y-3">
          <h2 className="font-bold text-sm">{t('course.details')}</h2>
          <div>
            <label className="block text-xs font-medium mb-1">{t('course.nameLabel')}</label>
            <input
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              className="input-field text-sm" data-field="course-name"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('course.descriptionLabel')}</label>
            <textarea
              value={form.description}
              onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })}
              className="input-field resize-none h-20 text-sm"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-2">{t('course.publishStatus')}</label>
            <div className="space-y-2">
              {STATUS_OPTIONS.map((s) => (
                <label key={s} className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="course-status"
                    checked={form.status === s}
                    onChange={() => patchForm({ status: s })}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-medium">{t(`common.${s.toLowerCase()}`)}</div>
                    <div className="text-[11px] text-[var(--ink-soft)]">{statusDesc(t, s)}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('course.teacherLabel')}</label>
            <select
              value={form.teacher_id || ''}
              onChange={(e) => patchForm({ teacher_id: e.target.value || null })}
              className="input-field text-sm"
              disabled={isLoading}
            >
              <option value="">{t('course.selectTeacher')}</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('course.passMarkLabel')}</label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.pass_mark}
              onChange={(e) => patchForm({ pass_mark: Number(e.target.value) || 0 })}
              className="input-field text-sm"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-2">{t('course.colorLabel')}</label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => {
                const cc = colorFor(color);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => patchForm({ color })}
                    className={`w-8 h-8 rounded-full border-2 ${
                      form.color === color ? 'border-[var(--brand-pink)]' : 'border-transparent'
                    }`}
                    style={{ background: cc.soft, boxShadow: `inset 0 0 0 2px ${cc.accent}44` }}
                    aria-label={color}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button
          type="button"
          className="btn-outline-soft flex-1 !py-3"
          disabled={saving || isLoading || (!!form.name.trim() && !isDirty)}
          onClick={saveDraft}
        >
          <Save size={14} /> {t('common.saveDraft')}
        </button>
        <button
          type="button"
          className="btn-wine flex-1 !py-3"
          disabled={saving || isLoading || (!!form.name.trim() && !isDirty)}
          onClick={publish}
        >
          <Send size={14} /> {t('common.publish')}
        </button>
      </div>
    </div>
  );
}
