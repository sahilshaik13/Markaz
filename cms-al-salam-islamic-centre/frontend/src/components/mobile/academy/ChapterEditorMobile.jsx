import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send, ChevronLeft, ClipboardList, ChevronDown, Plus, X } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { StatusPill } from '@/components/shared/Pills';
import { localizedName } from '@/lib/content';
import { useChapterEditor } from '@/hooks/useChapterEditor';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

export default function ChapterEditorMobile() {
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
  } = useChapterEditor(chapterId);

  const availableTests = context?.availableTests || [];
  const chapterLink = `/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}`;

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
    <div className="pb-24" data-testid="chapter-editor-mobile">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link to={chapterLink} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2">
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{t('chapter.editTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {context?.chapter
            ? localizedName(context.chapter, i18n.language)
            : t('chapter.editSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.08} className="px-4 mt-4 space-y-4">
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
          <div>
            <label className="block text-xs font-semibold mb-2">{t('chapter.publishStatus')}</label>
            <div className="space-y-2">
              {STATUS_OPTIONS.map((s) => (
                <label key={s} className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="chapter-status"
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
        </div>

        <div className="card-soft p-4">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
            <ClipboardList size={14} /> {t('chapter.attachedTest')}
          </h3>
          {attachedTest ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-sm">{localizedName(attachedTest, i18n.language)}</p>
                <StatusPill status={attachedTest.status} />
              </div>
              <Link
                to={`/academy/tests/builder/${attachedTest.id}`}
                className="btn-outline-soft w-full !justify-center !text-xs"
              >
                {t('chapter.viewEditTest')}
              </Link>
              <button
                type="button"
                className="btn-outline-soft w-full !justify-center !text-xs"
                onClick={() => patchForm({ test_id: null })}
              >
                <X size={12} /> {t('chapter.detachTest')}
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
