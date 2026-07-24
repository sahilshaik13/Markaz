import React from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  PlayCircle,
  Link as LinkIcon,
  Image as ImageIcon,
  ClipboardList,
  X,
  ChevronDown,
  BookOpen,
  Layers,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { EditorTranslationHint } from '@/components/shared/EditorTranslationHint';
import { localizedName } from '@/lib/content';
import LessonBunnyUpload from '@/components/shared/academy/LessonBunnyUpload';
import LessonMaterialsUpload from '@/components/shared/academy/LessonMaterialsUpload';
import BunnyPlayer from '@/components/shared/BunnyPlayer';
import useSWR from 'swr';
import { api } from '@/lib/api';

const LESSON_TYPES = ['Video', 'Audio', 'Document', 'PDF', 'Text'];
const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

function lessonTypeLabel(t, type) {
  if (type === 'Video') return t('lesson.videoLesson');
  if (type === 'Audio') return t('lesson.audioLesson');
  if (type === 'PDF') return t('lesson.pdfLesson');
  if (type === 'Document') return t('lesson.documentLesson');
  return t('lesson.textLesson');
}

export default function LessonFormDesktop({
  t,
  i18n,
  form,
  patchForm,
  isLoading,
  context,
  courseName,
  chapterName,
  courseLink,
  chapterLink,
}) {
  const course = context?.course;
  const attachedTest = context?.test;
  const selectedTest =
    form.test_id && attachedTest?.id === form.test_id
      ? attachedTest
      : form.test_id
        ? { id: form.test_id, name: localizedName(attachedTest, i18n.language) || attachedTest?.name || form.test_id }
        : null;

  const duration = context?.lesson?.duration
    ? `~ ${context.lesson.duration}`
    : form.type === 'Video' && form.bunny_video_id
      ? '~ --:--'
      : '—';

  const { data: bunnyConfig } = useSWR(
    form.type === 'Video' ? 'bunny-config' : null,
    api.bunnyConfig
  );

  return (
    <div className="grid grid-cols-1 shell-lg:grid-cols-3 gap-5 shell-lg:gap-8">
      <FadeIn delay={0.08} className="lg:col-span-2 space-y-6">
        <div className="card-soft p-6 space-y-6">
          <EditorTranslationHint />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t('lesson.title')} <span className="text-[var(--brand-pink)]">*</span>
              </label>
              <input
                value={form.name}
                onChange={(e) => patchForm({ name: e.target.value })}
                className="input-field"
                data-testid="lesson-title-input"
                data-field="lesson-name"
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('lesson.type')} <span className="text-[var(--brand-pink)]">*</span>
              </label>
              <div className="relative">
                <PlayCircle
                  size={14}
                  className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"
                />
                <select
                  value={form.type}
                  onChange={(e) => patchForm({ type: e.target.value })}
                  className="input-field ltr:pl-9 rtl:pr-9 appearance-none"
                  disabled={isLoading}
                >
                  {LESSON_TYPES.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
                />
              </div>
            </div>
          </div>

          {form.type === 'Video' && (
            <LessonBunnyUpload
              videoId={form.bunny_video_id || ''}
              lessonTitle={form.name}
              disabled={isLoading}
              onChange={(guid) => patchForm({ bunny_video_id: guid })}
            />
          )}

          <div>
            <label className="block text-sm font-medium mb-1">
              {t('lesson.shortDesc')} <span className="text-[var(--brand-pink)]">*</span>
            </label>
            <div className="relative">
              <textarea
                value={form.description}
                onChange={(e) => patchForm({ description: e.target.value.slice(0, 200) })}
                className="input-field resize-none h-24"
                data-field="lesson-description"
                disabled={isLoading}
              />
              <div className="absolute bottom-2 right-3 text-xs text-[var(--ink-soft)]">
                {form.description.length} / 200
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              {t('lesson.materials')}{' '}
              <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span>
            </label>
            <p className="text-xs text-[var(--ink-muted)] mb-2">{t('lesson.materialsDesc')}</p>
            <LessonMaterialsUpload
              materials={form.materials || []}
              onChange={(materials) => patchForm({ materials })}
              communityId={course?.community_id || ''}
              courseId={course?.id || ''}
              lessonId={context?.lesson?.id || ''}
              disabled={isLoading}
            />
            <div className="mt-2">
              <Link
                to={`/academy/communities/media?community=${course?.community_id || ''}&course=${course?.id || ''}`}
                className="btn-outline-soft !text-xs !text-[var(--accent-teal)]"
              >
                <ImageIcon size={12} /> {t('lesson.chooseMedia')}
              </Link>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              {t('lesson.attachTest')}{' '}
              <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span>
            </label>
            <p className="text-xs text-[var(--ink-muted)] mb-2">{t('lesson.attachTestDesc')}</p>
            <div className="flex gap-3 items-center">
              <div className="relative flex-1">
                <ClipboardList
                  size={14}
                  className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"
                />
                <input
                  readOnly
                  value={selectedTest?.name || ''}
                  placeholder={t('chapter.noTestAttached')}
                  className="input-field ltr:pl-9 rtl:pr-9 bg-white"
                />
                {selectedTest && (
                  <button
                    type="button"
                    onClick={() => patchForm({ test_id: null })}
                    className="absolute top-1/2 -translate-y-1/2 ltr:right-9 rtl:left-9 text-[var(--ink-soft)] hover:text-[var(--brand-pink)]"
                    aria-label={t('common.delete')}
                  >
                    <X size={12} />
                  </button>
                )}
                <ChevronDown
                  size={12}
                  className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)]"
                />
              </div>
              {attachedTest && !selectedTest && (
                <button
                  type="button"
                  className="btn-outline-soft !text-[var(--accent-teal)]"
                  onClick={() => patchForm({ test_id: attachedTest.id })}
                >
                  <LinkIcon size={12} /> {t('lesson.attachTest')}
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-3">{t('lesson.publishStatus')}</label>
            <div className="flex items-center gap-8 flex-wrap">
              {STATUS_OPTIONS.map((s) => (
                <label key={s} className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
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

      <FadeIn delay={0.18} className="lg:col-span-1">
        <div className="card-soft p-6 sticky top-6">
          <h3 className="text-lg font-bold mb-4">{t('lesson.preview')}</h3>
          {form.type === 'Video' && form.bunny_video_id ? (
            <div className="mb-5">
              <BunnyPlayer
                videoId={form.bunny_video_id}
                libraryId={bunnyConfig?.libraryId}
                title={form.name || t('lesson.videoLesson')}
              />
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden mb-5 aspect-video bg-[var(--surface-container)] border border-[var(--outline)]">
              <div className="absolute inset-0 swatch-pink flex items-center justify-center">
                {form.type === 'Video' && (
                  <div className="w-14 h-14 bg-[var(--brand-pink)] rounded-full flex items-center justify-center text-white shadow-lg shadow-[var(--brand-pink)]/30">
                    <Play size={22} className="ml-1" />
                  </div>
                )}
              </div>
            </div>
          )}
          <h4 className="text-xl font-bold mb-2">{form.name || t('lesson.title')}</h4>
          <span className="pill pill-pink mb-4">{lessonTypeLabel(t, form.type)}</span>
          <p className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
            {form.description || t('lesson.shortDesc')}
          </p>
          <div className="space-y-4 mb-6 text-sm">
            <div className="flex items-center">
              <BookOpen size={14} className="w-6 text-[var(--ink-soft)]" />
              <span className="text-[var(--ink-muted)] w-24">{t('lesson.course')}</span>
              <span className="font-medium">{courseName || '—'}</span>
            </div>
            <div className="flex items-center">
              <Layers size={14} className="w-6 text-[var(--ink-soft)]" />
              <span className="text-[var(--ink-muted)] w-24">{t('lesson.chapter')}</span>
              <span className="font-medium">{chapterName || '—'}</span>
            </div>
            <div className="flex items-center">
              <Clock size={14} className="w-6 text-[var(--ink-soft)]" />
              <span className="text-[var(--ink-muted)] w-24">{t('lesson.duration')}</span>
              <span className="font-medium">{duration}</span>
            </div>
            <div className="flex items-center">
              <div className="w-6 flex justify-center">
                <div
                  className={`w-2 h-2 rounded-full ${
                    form.status === 'Published'
                      ? 'bg-[var(--status-success-text)]'
                      : 'bg-[var(--ink-soft)]'
                  }`}
                />
              </div>
              <span className="text-[var(--ink-muted)] w-24">{t('lesson.status')}</span>
              <span className="font-medium">{t(`common.${form.status.toLowerCase()}`)}</span>
            </div>
          </div>
          {form.status === 'Published' ? (
            <div className="bg-[var(--brand-sage-tint)] border border-[var(--brand-sage-soft)] rounded-xl p-4 flex gap-3">
              <CheckCircle2 size={18} className="text-[var(--brand-sage)] mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[var(--brand-sage)]">
                  {t('lesson.readyToPublish')}
                </p>
                <p className="text-xs text-[var(--brand-sage)]/80 mt-1">
                  {t('lesson.readyToPublishDesc')}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[var(--surface-container-low)] border border-[var(--outline)] rounded-xl p-4 text-sm text-[var(--ink-muted)]">
              {statusDesc(t, form.status)}
            </div>
          )}
        </div>
      </FadeIn>
    </div>
  );
}
