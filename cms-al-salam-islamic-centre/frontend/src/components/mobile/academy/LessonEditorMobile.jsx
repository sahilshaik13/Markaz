import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send, Play, ChevronLeft } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedName } from '@/lib/content';
import { useLessonEditor } from '@/hooks/useLessonEditor';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';
import LessonBunnyUpload from '@/components/shared/academy/LessonBunnyUpload';
import LessonMaterialsUpload from '@/components/shared/academy/LessonMaterialsUpload';

export default function LessonEditorMobile() {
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
  const chapterLink = chapter
    ? `/academy/communities/${course?.community_id}/courses/${course?.id}/chapters/${chapter.id}`
    : '/academy/communities';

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

  return (
    <div className="pb-6" data-testid="lesson-editor-mobile">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link
          to={chapterLink}
          className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2"
        >
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{t('lesson.editTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {context?.lesson
            ? localizedName(context.lesson, i18n.language)
            : t('lesson.editSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.1} className="px-4 mt-4 space-y-4">
        <div className="card-soft p-4">
          <div className="aspect-video rounded-xl swatch-pink flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-[var(--brand-pink)] rounded-full flex items-center justify-center text-white">
              <Play size={18} className="ml-1" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.title')}</label>
          <input
            value={form.name}
            onChange={(e) => patchForm({ name: e.target.value })}
            className="input-field text-sm" data-field="lesson-name"
            disabled={isLoading}
          />
        </div>
        <LessonBunnyUpload
          compact
          videoId={form.bunny_video_id || ''}
          lessonTitle={form.name}
          disabled={isLoading}
          onChange={(guid) => patchForm({ bunny_video_id: guid })}
        />
        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.shortDesc')}</label>
          <textarea
            value={form.description}
            onChange={(e) => patchForm({ description: e.target.value.slice(0, 200) })}
            className="input-field resize-none h-24 text-sm"
            data-field="lesson-description"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.materials')}</label>
          <LessonMaterialsUpload
            materials={form.materials || []}
            onChange={(materials) => patchForm({ materials })}
            communityId={context?.course?.community_id || ''}
            courseId={context?.course?.id || ''}
            lessonId={lessonId}
            disabled={isLoading}
            compact
          />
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
