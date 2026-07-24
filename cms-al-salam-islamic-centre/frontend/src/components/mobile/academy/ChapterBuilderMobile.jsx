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
  ClipboardList,
  ChevronDown,
  Play,
  FileText,
  File,
  Headphones,
} from 'lucide-react';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedName } from '@/lib/content';
import { useChapterBuilder } from '@/hooks/useChapterBuilder';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

const TYPE_ICON = { Video: Play, Text: FileText, PDF: File, Audio: Headphones };

export default function ChapterBuilderMobile() {
  const { communityId, courseId, chapterId: chapterIdParam } = useParams();
  const { t, i18n } = useTranslation();
  const {
    form,
    patchForm,
    moveLesson,
    orderedLessons,
    attachedTest,
    context,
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
    chapterId,
  } = useChapterBuilder(chapterIdParam);

  const availableTests = context?.availableTests || [];

  const chapterDetailLink = isNew
    ? `/academy/communities/${communityId}/courses/${courseId}`
    : `/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}`;
  const saveDisabled = saving || isLoading || (!!form.name.trim() && !isDirty);
  const addLessonDisabled = saving || isLoading;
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
    <div className="pb-24" data-testid="chapter-builder-mobile">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link to={chapterDetailLink} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2">
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{isNew ? t('chapter.addChapterTitle') : t('chapter.builderTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {isNew ? t('chapter.addChapterSubtitle') : t('chapter.builderSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.08} className="px-4 mt-4 space-y-4">
        <p className="text-xs text-[var(--ink-muted)] px-3 py-2.5 rounded-lg bg-[var(--surface-container-low)]">
          {t('chapter.contentOptionalHint')}
        </p>

        <div className="card-soft p-4 space-y-3">
          <h2 className="font-bold text-sm">{t('chapter.details')}</h2>
          <div>
            <label className="block text-xs font-medium mb-1">{t('chapter.nameLabel')}</label>
            <input
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              className="input-field text-sm" data-field="chapter-name"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('chapter.descriptionLabel')}</label>
            <textarea
              value={form.description}
              onChange={(e) => patchForm({ description: e.target.value.slice(0, 300) })}
              className="input-field resize-none h-20 text-sm"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">
            {t('chapter.lessons')} ({orderedLessons.length})
          </h3>
          <button
            type="button"
            className="btn-primary !py-1.5 !px-3 !text-xs"
            disabled={addLessonDisabled}
            onClick={addLesson}
          >
            <Plus size={12} /> {t('chapter.addLesson')}
          </button>
        </div>

        {nameRequiredFeedback && (
          <p className="text-xs text-[var(--brand-pink)]">{t('chapter.nameRequiredForLesson')}</p>
        )}

        <div className="space-y-2">
          {orderedLessons.map((l, idx) => {
            const Icon = TYPE_ICON[l.type] || FileText;
            return (
              <div key={l.id} className="card-soft p-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center font-bold text-xs shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0">
                    <Icon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm truncate">{localizedName(l, i18n.language)}</h4>
                    <StatusPill status={l.status} className="mt-1" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      className="btn-outline-soft !p-1"
                      disabled={idx === 0}
                      onClick={() => moveLesson(l.id, 'up')}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      className="btn-outline-soft !p-1"
                      disabled={idx === orderedLessons.length - 1}
                      onClick={() => moveLesson(l.id, 'down')}
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Link to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`} className="btn-outline-soft flex-1 !py-2 !text-xs !justify-center">
                    <Edit size={11} /> {t('common.edit')}
                  </Link>
                  <Link to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`} className="btn-primary flex-1 !py-2 !text-xs !justify-center">
                    {t('common.open')} <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            );
          })}
          {!orderedLessons.length && (
            <div className="card-soft p-6 text-center space-y-3">
              <p className="text-xs text-[var(--ink-muted)]">{t('chapter.noLessonsYet')}</p>
              <button
                type="button"
                className="btn-primary w-full !py-2 !text-xs"
                disabled={addLessonDisabled}
                onClick={addLesson}
              >
                <Plus size={12} /> {t('chapter.addLesson')}
              </button>
            </div>
          )}
        </div>

        <div className="card-soft p-4">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
            <ClipboardList size={14} /> {t('chapter.attachedTest')}
          </h3>
          {attachedTest ? (
            <div className="space-y-3">
              <p className="font-semibold text-sm">{localizedName(attachedTest, i18n.language)}</p>
              <Link to={`/academy/tests/builder/${attachedTest.id}`} className="btn-outline-soft w-full !justify-center !text-xs">
                {t('chapter.viewEditTest')}
              </Link>
              <button
                type="button"
                className="btn-outline-soft w-full !justify-center !text-xs"
                onClick={() => patchForm({ test_id: null })}
              >
                {t('chapter.detachTest')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[var(--ink-muted)]">{t('chapter.noTestAttached')}</p>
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
                className="btn-outline-soft w-full !justify-center !text-xs"
              >
                <Plus size={12} /> {t('chapter.createTest')}
              </Link>
            </div>
          )}
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button type="button" className="btn-outline-soft flex-1 !py-3" disabled={saveDisabled} onClick={saveDraft}>
          <Save size={14} /> {t('common.saveDraft')}
        </button>
        <button type="button" className="btn-wine flex-1 !py-3" disabled={saveDisabled} onClick={publish}>
          <Send size={14} /> {isNew ? t('chapter.createChapter') : t('common.publish')}
        </button>
      </div>
    </div>
  );
}
