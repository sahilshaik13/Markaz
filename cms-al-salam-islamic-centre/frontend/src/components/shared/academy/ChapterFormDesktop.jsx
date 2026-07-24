import React from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Globe,
  ClipboardList,
  ChevronDown,
  Plus,
  X,
  Eye,
} from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { EditorTranslationHint } from '@/components/shared/EditorTranslationHint';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { localizedName } from '@/lib/content';

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

export default function ChapterFormDesktop({
  t,
  i18n,
  form,
  patchForm,
  isLoading,
  context,
  statusOptions,
  attachedTest,
  availableTests = [],
  teacherName = 'Markaz Admin',
  teacherInitials = 'MA',
  teacherColor = 'green',
  chapterId = '',
  courseId = '',
}) {
  return (
    <div className="academy-split">
      <FadeIn delay={0.05} className="min-w-0">
        <div className="card-soft p-6 space-y-5">
          <h2 className="font-bold text-base">{t('chapter.details')}</h2>
          <EditorTranslationHint />
          <div>
            <label className="block text-sm font-medium mb-1">
              {t('chapter.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              className="input-field"
              disabled={isLoading}
              data-testid="chapter-name-input"
              data-field="chapter-name"
            />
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

      <FadeIn delay={0.1} className="min-w-0 space-y-5">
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
                  <h4 className="font-bold text-sm break-words">
                    {localizedName(attachedTest, i18n.language)}
                  </h4>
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
      </FadeIn>
    </div>
  );
}
