import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import {
  Save,
  Send,
  Plus,
  GripVertical,
  Edit,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Lock,
  ClipboardList,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { PublishScopeDialog } from '@/components/shared/PublishScopeDialog';
import { localizedCommunityName } from '@/lib/community';
import { localizedName } from '@/lib/content';
import { colorFor } from '@/lib/colors';
import { useCourseBuilder } from '@/hooks/useCourseBuilder';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

export default function CourseBuilderDesktop() {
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
    statusOptions,
    colorOptions,
    courseId,
  } = useCourseBuilder(courseIdParam);

  const { data: communityFromUrl } = useSWR(
    communityId ? ['community-info', communityId] : null,
    () => api.community(communityId)
  );

  const community = context?.community || communityFromUrl;
  const teachers = context?.teachers || [];
  const communityLabel = community ? localizedCommunityName(community, i18n.language) : t('common.loading');
  const communityLink = `/academy/communities/${communityId}`;
  const courseDetailLink = isNew
    ? `${communityLink}/courses`
    : `${communityLink}/courses/${courseId}`;

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  const saveDisabled = saving || isLoading || (!!form.name.trim() && !isDirty);
  const publishDisabled = saving || isLoading || !form.name.trim() || (!isNew && !isDirty && !hasUnpublishedContent);
  const addChapterDisabled = saving || isLoading;
  const nameRequiredFeedback = feedback?.message === 'name_required';

  if (error && !isLoading) {
    return (
      <div className="academy-page">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !context && !form.name) {
    return <div className="academy-page">{t('common.loading')}</div>;
  }

  return (
    <div className="academy-page" data-testid="course-builder-desktop">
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
              ...(isNew
                ? [{ label: t('course.addCourseBreadcrumb') }]
                : [
                    { label: form.name || t('common.loading'), to: courseDetailLink },
                    { label: t('course.builderBreadcrumb') },
                  ]),
            ]}
          />
          <h1 className="academy-title mt-4 mb-1">
            {isNew ? t('course.addCourseTitle') : t('course.builderTitle')}
          </h1>
          <p className="text-[var(--ink-muted)]">
            {isNew ? t('course.addCourseSubtitle') : t('course.builderSubtitle')}
          </p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3 shrink-0 flex-wrap">
          <button
            type="button"
            className="btn-outline-soft !px-6 !py-2.5"
            disabled={saveDisabled}
            onClick={saveDraft}
          >
            <Save size={14} /> {t('common.saveDraft')}
          </button>
          <button
            type="button"
            className="btn-wine !px-6 !py-2.5"
            disabled={publishDisabled}
            onClick={publish}
          >
            <Send size={14} /> {isNew ? t('course.createCourse') : t('common.publish')}
          </button>
        </div>
      </div>

      <PublishScopeDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        items={publishItems}
        onConfirm={confirmPublish}
        confirming={saving}
      />

      <p className="text-sm text-[var(--ink-muted)] mb-6 px-4 py-3 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline)]/30">
        {t('course.contentOptionalHint')}
      </p>

      <div className="academy-split">
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.05}>
            <div className="card-soft p-6 space-y-5">
              <h2 className="font-bold text-base">{t('course.details')}</h2>
              <div data-field="course-name" className="rounded-xl">
                <label className="block text-sm font-medium mb-1">
                  {t('course.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => patchForm({ name: e.target.value })}
                  className="input-field"
                  disabled={isLoading}
                  data-testid="course-name-input"
                  aria-invalid={nameRequiredFeedback}
                />
                {nameRequiredFeedback && (
                  <p className="mt-2 text-xs font-medium text-[var(--brand-pink)]" role="alert">
                    {t('course.nameRequiredForChapter')}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('course.descriptionLabel')}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })}
                  className="input-field resize-none h-24"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-3">{t('course.publishStatus')}</label>
                <div className="flex items-center gap-8 flex-wrap">
                  {statusOptions.map((s) => (
                    <label key={s} className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="course-status"
                        checked={form.status === s}
                        onChange={() => patchForm({ status: s })}
                        className="mt-0.5"
                      />
                      <div>
                        <div className="text-sm font-medium">{t(`common.${s.toLowerCase()}`)}</div>
                        <div className="text-xs text-[var(--ink-soft)]">{statusDesc(t, s)}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('course.teacherLabel')}</label>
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
                  <label className="block text-sm font-medium mb-1">{t('course.passMarkLabel')}</label>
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
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="card-soft overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--outline)]/40 bg-white flex items-center justify-between gap-3">
                <h2 className="font-bold text-base">
                  {t('course.chaptersIn')} ({orderedChapters.length})
                </h2>
                <button
                  type="button"
                  className="btn-primary !py-1.5 !px-3 !text-xs"
                  disabled={addChapterDisabled}
                  onClick={addChapter}
                >
                  <Plus size={14} /> {t('course.addChapter')}
                </button>
              </div>
              <div className="divide-y divide-[var(--outline)]/30">
                {orderedChapters.map((ch, idx) => {
                  const cc = colorFor(ch.color);
                  return (
                    <div
                      key={ch.id}
                      className="flex flex-wrap items-center gap-3 px-4 py-4 hover:bg-[var(--surface-container-low)]/50 transition-colors group lg:flex-nowrap lg:gap-4"
                    >
                      <GripVertical size={16} className="text-[var(--outline-strong)] opacity-40 group-hover:opacity-100 shrink-0" />
                      <div
                        className="w-11 h-11 font-bold rounded-xl flex items-center justify-center text-sm shrink-0"
                        style={{ background: `${cc.soft}99`, color: cc.accent }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1 min-w-[10rem]">
                        <h3 className="font-bold text-sm leading-snug">{localizedName(ch, i18n.language)}</h3>
                        <p className="text-xs text-[var(--ink-muted)] mt-1 line-clamp-1">{ch.description}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)] shrink-0">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen size={12} /> {ch.lessons_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ClipboardList size={12} /> {ch.test_attached ? '1' : '0'}
                        </span>
                      </div>
                      <StatusPill status={ch.status} className="shrink-0" />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          className="btn-outline-soft !p-1.5 !text-xs"
                          disabled={idx === 0}
                          onClick={() => moveChapter(ch.id, 'up')}
                          aria-label={t('course.moveUp')}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn-outline-soft !p-1.5 !text-xs"
                          disabled={idx === orderedChapters.length - 1}
                          onClick={() => moveChapter(ch.id, 'down')}
                          aria-label={t('course.moveDown')}
                        >
                          <ArrowDown size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto sm:ml-auto">
                        <Link
                          to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}/builder`}
                          className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                        >
                          <Edit size={11} /> {t('common.edit')}
                        </Link>
                        <Link
                          to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}`}
                          className="btn-primary !py-1.5 !px-3 !text-xs"
                        >
                          {t('common.open')} <ArrowRight size={12} />
                        </Link>
                        <button
                          type="button"
                          className="w-8 h-8 border border-[var(--outline)] rounded-lg text-[var(--ink-soft)] hover:text-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)] flex items-center justify-center"
                          aria-label={t('common.delete')}
                          disabled={saving}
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
                  <div className="px-5 py-10 text-center space-y-4">
                    <p className="text-sm text-[var(--ink-muted)]">{t('course.noChaptersYet')}</p>
                    <button
                      type="button"
                      className="btn-primary !py-2 !px-4 !text-xs"
                      disabled={addChapterDisabled}
                      onClick={addChapter}
                    >
                      <Plus size={14} /> {t('course.addChapter')}
                    </button>
                  </div>
                )}
              </div>
              <div className="px-5 py-4 border-t border-[var(--outline)]/40 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2 bg-[var(--surface-container-low)]/30">
                <Lock size={13} />
                {t('course.reorderHint')}
              </div>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.15} className="min-w-0 space-y-5">
          <div className="card-soft p-5">
            <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
              <BookOpen size={14} className="text-[var(--brand-sage)]" />
              {orderedChapters.length} {t('courses.chapters')}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
