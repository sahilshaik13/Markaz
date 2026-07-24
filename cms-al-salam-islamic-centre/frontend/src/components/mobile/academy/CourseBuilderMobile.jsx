import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Save,
  Send,
  Plus,
  ChevronLeft,
  Edit,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { PublishScopeDialog } from '@/components/shared/PublishScopeDialog';
import { localizedName } from '@/lib/content';
import { colorFor } from '@/lib/colors';
import { useCourseBuilder } from '@/hooks/useCourseBuilder';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

export default function CourseBuilderMobile() {
  const { communityId, courseId: courseIdParam } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    moveChapter,
    orderedChapters,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    confirmPublish,
    publishDialogOpen,
    setPublishDialogOpen,
    publishItems,
    hasUnpublishedContent,
    addChapter,
    removeChapter,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
    isNew,
    courseId,
  } = useCourseBuilder(courseIdParam);

  const teachers = context?.teachers || [];
  const courseDetailLink = isNew
    ? `/academy/communities/${communityId}/courses`
    : `/academy/communities/${communityId}/courses/${courseId}`;
  const saveDisabled = saving || isLoading || (!!form.name.trim() && !isDirty);
  const publishDisabled = saving || isLoading || !form.name.trim() || (!isNew && !isDirty && !hasUnpublishedContent);
  const addChapterDisabled = saving || isLoading;
  const nameRequiredFeedback = feedback?.message === 'name_required';

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  if (error && !isLoading) {
    return (
      <div className="px-4 py-6">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !form.name && !isNew) {
    return <div className="px-4 py-6">{t('common.loading')}</div>;
  }

  return (
    <div className="pb-24" data-testid="course-builder-mobile">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link to={courseDetailLink} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2">
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{isNew ? t('course.addCourseTitle') : t('course.builderTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {isNew ? t('course.addCourseSubtitle') : t('course.builderSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.08} className="px-4 mt-4 space-y-4">
        <p className="text-xs text-[var(--ink-muted)] px-3 py-2.5 rounded-lg bg-[var(--surface-container-low)]">
          {t('course.contentOptionalHint')}
        </p>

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
        </div>

        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">
            {t('course.chaptersIn')} ({orderedChapters.length})
          </h3>
          <button
            type="button"
            className="btn-primary !py-1.5 !px-3 !text-xs"
            disabled={addChapterDisabled}
            onClick={addChapter}
          >
            <Plus size={12} /> {t('course.addChapter')}
          </button>
        </div>

        {nameRequiredFeedback && (
          <p className="text-xs text-[var(--brand-pink)]">{t('course.nameRequiredForChapter')}</p>
        )}

        <div className="space-y-2">
          {orderedChapters.map((ch, idx) => {
            const cc = colorFor(ch.color);
            return (
              <div key={ch.id} className="card-soft p-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg font-bold text-xs flex items-center justify-center shrink-0"
                    style={{ background: `${cc.soft}99`, color: cc.accent }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm truncate">{localizedName(ch, i18n.language)}</h4>
                    <StatusPill status={ch.status} className="mt-1" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      className="btn-outline-soft !p-1"
                      disabled={idx === 0}
                      onClick={() => moveChapter(ch.id, 'up')}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      className="btn-outline-soft !p-1"
                      disabled={idx === orderedChapters.length - 1}
                      onClick={() => moveChapter(ch.id, 'down')}
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Link
                    to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}/builder`}
                    className="btn-outline-soft flex-1 !py-2 !text-xs !justify-center"
                  >
                    <Edit size={11} /> {t('common.edit')}
                  </Link>
                  <Link
                    to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}`}
                    className="btn-primary flex-1 !py-2 !text-xs !justify-center"
                  >
                    {t('common.open')} <ArrowRight size={11} />
                  </Link>
                  <button
                    type="button"
                    className="btn-outline-soft !py-2 !px-3 !text-xs"
                    disabled={saving}
                    aria-label={t('common.delete')}
                    onClick={async () => {
                      const label = localizedName(ch, i18n.language) || ch.name;
                      if (!window.confirm(`${t('common.delete')} “${label}”?`)) return;
                      const ok = await removeChapter(ch.id);
                      if (ok) toast.success(t('common.deleted'));
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
          {!orderedChapters.length && (
            <div className="card-soft p-6 text-center space-y-3">
              <BookOpen size={24} className="mx-auto text-[var(--ink-soft)]" />
              <p className="text-xs text-[var(--ink-muted)]">{t('course.noChaptersYet')}</p>
              <button
                type="button"
                className="btn-primary w-full !py-2 !text-xs"
                disabled={addChapterDisabled}
                onClick={addChapter}
              >
                <Plus size={12} /> {t('course.addChapter')}
              </button>
            </div>
          )}
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button type="button" className="btn-outline-soft flex-1 !py-3" disabled={saveDisabled} onClick={saveDraft}>
          <Save size={14} /> {t('common.saveDraft')}
        </button>
        <button type="button" className="btn-wine flex-1 !py-3" disabled={publishDisabled} onClick={publish}>
          <Send size={14} /> {isNew ? t('course.createCourse') : t('common.publish')}
        </button>
      </div>

      <PublishScopeDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        items={publishItems}
        onConfirm={confirmPublish}
        confirming={saving}
      />
    </div>
  );
}
