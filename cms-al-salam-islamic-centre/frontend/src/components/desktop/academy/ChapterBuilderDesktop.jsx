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
  ClipboardList,
  ChevronDown,
  X,
  Lock,
  Globe,
  Eye,
  Clock,
  Play,
  FileText,
  Headphones,
  File,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { localizedName } from '@/lib/content';
import { useChapterBuilder } from '@/hooks/useChapterBuilder';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

const TYPE_STYLE = {
  Video: { Icon: Play, badge: 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]', icon: 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]' },
  Text: { Icon: FileText, badge: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]', icon: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]' },
  Audio: { Icon: Headphones, badge: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]', icon: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]' },
  PDF: { Icon: File, badge: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]', icon: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]' },
  Document: { Icon: FileText, badge: 'bg-[var(--surface-container)] text-[var(--ink-muted)]', icon: 'bg-[var(--surface-container)] text-[var(--ink-muted)]' },
};

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

export default function ChapterBuilderDesktop() {
  const { communityId, courseId, chapterId: chapterIdParam } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    moveLesson,
    orderedLessons,
    attachedTest,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    addLesson,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
    isNew,
    statusOptions,
    chapterId,
  } = useChapterBuilder(chapterIdParam);

  const { data: communityFromUrl } = useSWR(
    communityId ? ['community-info', communityId] : null,
    () => api.community(communityId)
  );
  const { data: courseFromUrl } = useSWR(
    courseId ? ['course', courseId] : null,
    () => api.course(courseId)
  );

  const course = context?.course || courseFromUrl;
  const community = context?.community || communityFromUrl;
  const availableTests = context?.availableTests || [];

  const courseName = course ? localizedCourseName(course, i18n.language) : t('common.loading');
  const communityLabel = community ? localizedCommunityName(community, i18n.language) : t('common.loading');
  const chapterDetailLink = isNew
    ? `/academy/communities/${communityId}/courses/${courseId}`
    : `/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}`;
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

  const saveDisabled = saving || isLoading || (!!form.name.trim() && !isDirty);
  const addLessonDisabled = saving || isLoading;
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
    <div className="academy-page" data-testid="chapter-builder-desktop">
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
              { label: courseName || t('common.loading'), to: `/academy/communities/${communityId}/courses/${courseId}` },
              ...(isNew
                ? [{ label: t('chapter.addChapterBreadcrumb') }]
                : [
                    { label: form.name || t('common.loading'), to: chapterDetailLink },
                    { label: t('chapter.builderBreadcrumb') },
                  ]),
            ]}
          />
          <h1 className="academy-title mt-4 mb-1">
            {isNew ? t('chapter.addChapterTitle') : t('chapter.builderTitle')}
          </h1>
          <p className="text-[var(--ink-muted)]">
            {isNew ? t('chapter.addChapterSubtitle') : t('chapter.builderSubtitle')}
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
            disabled={saveDisabled}
            onClick={publish}
          >
            <Send size={14} /> {isNew ? t('chapter.createChapter') : t('common.publish')}
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--ink-muted)] mb-6 px-4 py-3 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline)]/30">
        {t('chapter.contentOptionalHint')}
      </p>

      <div className="academy-split">
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.05}>
            <div className="card-soft p-6 space-y-5">
              <h2 className="font-bold text-base">{t('chapter.details')}</h2>
              <div data-field="chapter-name" className="rounded-xl">
                <label className="block text-sm font-medium mb-1">
                  {t('chapter.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => patchForm({ name: e.target.value })}
                  className="input-field"
                  disabled={isLoading}
                  data-testid="chapter-name-input"
                  aria-invalid={nameRequiredFeedback}
                />
                {nameRequiredFeedback && (
                  <p className="mt-2 text-xs font-medium text-[var(--brand-pink)]" role="alert">
                    {t('chapter.nameRequiredForLesson')}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('chapter.descriptionLabel')}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => patchForm({ description: e.target.value.slice(0, 300) })}
                  className="input-field resize-none h-24"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-3">{t('chapter.publishStatus')}</label>
                <div className="flex items-center gap-8 flex-wrap">
                  {statusOptions.map((s) => (
                    <label key={s} className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="chapter-status"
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
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="card-soft overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--outline)]/40 bg-white flex items-center justify-between gap-3">
                <h2 className="font-bold text-base">
                  {t('chapter.lessons')} ({orderedLessons.length})
                </h2>
                <button
                  type="button"
                  className="btn-primary !py-1.5 !px-3 !text-xs"
                  disabled={addLessonDisabled}
                  onClick={addLesson}
                >
                  <Plus size={14} /> {t('chapter.addLesson')}
                </button>
              </div>
              <div className="divide-y divide-[var(--outline)]/30">
                {orderedLessons.map((l, idx) => {
                  const ts = TYPE_STYLE[l.type] || TYPE_STYLE.Document;
                  const TypeIcon = ts.Icon;
                  return (
                    <div
                      key={l.id}
                      className="flex flex-wrap items-center gap-3 px-4 py-4 hover:bg-[var(--surface-container-low)]/50 transition-colors group lg:flex-nowrap lg:gap-4"
                    >
                      <GripVertical size={16} className="text-[var(--outline-strong)] opacity-40 group-hover:opacity-100 shrink-0" />
                      <div className="w-11 h-11 bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] font-bold rounded-xl flex items-center justify-center text-sm shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${ts.icon}`}>
                        <TypeIcon size={16} />
                      </div>
                      <div className="flex-1 min-w-[10rem]">
                        <h3 className="font-bold text-sm leading-snug">{localizedName(l, i18n.language)}</h3>
                        <span className={`inline-block mt-1 px-2 py-0.5 text-[11px] font-semibold rounded-md ${ts.badge}`}>
                          {l.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-[var(--ink-muted)] w-16 shrink-0">
                        <Clock size={13} className="text-[var(--ink-soft)]" />
                        {l.duration || '—'}
                      </div>
                      <StatusPill status={l.status} className="shrink-0" />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          className="btn-outline-soft !p-1.5 !text-xs"
                          disabled={idx === 0}
                          onClick={() => moveLesson(l.id, 'up')}
                          aria-label={t('chapter.moveUp')}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn-outline-soft !p-1.5 !text-xs"
                          disabled={idx === orderedLessons.length - 1}
                          onClick={() => moveLesson(l.id, 'down')}
                          aria-label={t('chapter.moveDown')}
                        >
                          <ArrowDown size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto sm:ml-auto">
                        <Link
                          to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`}
                          className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                        >
                          <Edit size={11} /> {t('common.edit')}
                        </Link>
                        <Link
                          to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`}
                          className="btn-primary !py-1.5 !px-3 !text-xs"
                        >
                          {t('common.open')} <ArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
                {!orderedLessons.length && (
                  <div className="px-5 py-10 text-center space-y-4">
                    <p className="text-sm text-[var(--ink-muted)]">{t('chapter.noLessonsYet')}</p>
                    <button
                      type="button"
                      className="btn-primary !py-2 !px-4 !text-xs"
                      disabled={addLessonDisabled}
                      onClick={addLesson}
                    >
                      <Plus size={14} /> {t('chapter.addLesson')}
                    </button>
                  </div>
                )}
              </div>
              <div className="px-5 py-4 border-t border-[var(--outline)]/40 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2 bg-[var(--surface-container-low)]/30">
                <Lock size={13} />
                {t('chapter.reorderHint')}
              </div>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.15} className="min-w-0 space-y-5">
          <div className="card-soft p-5 overflow-hidden">
            <h3 className="font-bold text-base mb-5">{t('chapter.settings')}</h3>
            <div className="space-y-5">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0">
                  <Lock size={16} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm mb-1">{t('course.unlockRule')}</h4>
                  <p className="text-xs text-[var(--ink-muted)] mb-2 leading-relaxed">
                    {t('chapter.unlockRuleDesc')}
                  </p>
                  <span className="pill pill-success">{t('course.sequentialUnlock')}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 min-w-0 py-4 border-y border-[var(--outline)]/30">
                <div className="w-10 h-10 rounded-full bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] flex items-center justify-center shrink-0">
                  <Globe size={16} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm">{t('chapter.publishStatus')}</h4>
                  <StatusPill status={form.status} className="mt-1.5" />
                </div>
              </div>
              <div className="flex items-center gap-3 min-w-0">
                <Avatar initials={teacherInitials} color={teacherColor} size={40} />
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm">{t('chapter.assignedTeacher')}</h4>
                  <p className="text-xs text-[var(--ink-muted)] truncate">{teacherName}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-soft p-5 overflow-hidden">
            <h3 className="font-bold text-base mb-4">{t('chapter.attachedTest')}</h3>
            {attachedTest ? (
              <>
                <div className="flex items-start justify-between gap-3 mb-5 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0">
                      <ClipboardList size={16} />
                    </div>
                    <h4 className="font-bold text-sm break-words">{localizedName(attachedTest, i18n.language)}</h4>
                  </div>
                  <StatusPill status={attachedTest.status} className="shrink-0" />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-5 text-sm">
                  <div>
                    <p className="text-[var(--ink-muted)] text-xs mb-1">{t('chapter.passMark')}</p>
                    <p className="font-bold text-[var(--brand-pink)]">{attachedTest.pass_mark}%</p>
                  </div>
                  <div>
                    <p className="text-[var(--ink-muted)] text-xs mb-1">{t('chapter.gradingType')}</p>
                    <p className="font-bold">
                      {attachedTest.grading_type === 'Manual' ? t('chapter.manual') : t('chapter.auto')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Link
                    to={`/academy/tests/builder/${attachedTest.id}`}
                    className="btn-outline-soft w-full !justify-center"
                  >
                    <Eye size={13} /> {t('chapter.viewEditTest')}
                  </Link>
                  <button
                    type="button"
                    className="btn-outline-soft w-full !justify-center !text-[var(--brand-pink)]"
                    onClick={() => patchForm({ test_id: null })}
                  >
                    <X size={13} /> {t('chapter.detachTest')}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-[var(--ink-muted)]">{t('chapter.noTestAttached')}</p>
                <div className="relative">
                  <ClipboardList
                    size={14}
                    className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"
                  />
                  <select
                    value={form.test_id || ''}
                    onChange={(e) => patchForm({ test_id: e.target.value || null })}
                    className="input-field ltr:pl-9 rtl:pr-9 appearance-none text-sm"
                    disabled={isLoading}
                  >
                    <option value="">{t('chapter.selectTest')}</option>
                    {availableTests.map((tst) => (
                      <option key={tst.id} value={tst.id}>
                        {localizedName(tst, i18n.language)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
                  />
                </div>
                <Link
                  to={
                    chapterId && chapterId !== 'new'
                      ? `/academy/tests/builder/new?chapterId=${chapterId}&courseId=${courseId || ''}`
                      : '/academy/tests/builder/new'
                  }
                  className="btn-outline-soft w-full !justify-center !text-[var(--accent-teal)]"
                >
                  <Plus size={13} /> {t('chapter.createTest')}
                </Link>
              </div>
            )}
          </div>

          <div className="card-soft p-5">
            <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)] mb-2">
              <BookOpen size={14} className="text-[var(--brand-sage)]" />
              {orderedLessons.length} {t('chapter.lessons')}
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
              <ClipboardList size={14} className="text-[var(--brand-sage)]" />
              {attachedTest ? t('chapter.testAttachedLabel') : t('chapter.noTestAttached')}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
