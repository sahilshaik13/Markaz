import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Save,
  Send,
  ChevronDown,
  Plus,
  Trash2,
  GripVertical,
  Circle,
  CheckCircle2,
  Link as LinkIcon,
  Users,
  BookOpen,
  FileText,
  Play,
  ClipboardList,
} from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { StatusPill } from '@/components/shared/Pills';
import { useViewport } from '@/contexts/ViewportContext';
import { useTestBuilder } from '@/hooks/useTestBuilder';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { localizedName } from '@/lib/content';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

const QUESTION_TYPES = ['Multiple Choice', 'Short Answer', 'Long Answer', 'Matching', 'True / False'];
const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function SectionHeader({ icon: Icon, title, color }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}18`, color }}
      >
        <Icon size={18} />
      </div>
      <h3 className="font-bold text-base">{title}</h3>
    </div>
  );
}

export default function TestBuilderPage() {
  const { testId } = useParams();
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const {
    communities,
    courses,
    chapters,
    lessons,
    attachment,
    patchAttachment,
    selectedCommunity,
    selectedCourse,
    selectedChapter,
    selectedLesson,
    title,
    setTitle,
    desc,
    setDesc,
    questions,
    settings,
    patchSettings,
    updateQ,
    addQ,
    delQ,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
  } = useTestBuilder(testId);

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
      <div className={isMobile ? 'px-4 py-6' : 'academy-page'}>
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  return (
    <div className={isMobile ? 'pb-6' : 'academy-page'} data-testid="test-builder">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className={`flex justify-between items-start mb-6 ${isMobile ? 'px-4 pt-4' : ''}`}>
        <div>
          <h1 className={isMobile ? 'text-lg font-bold' : 'text-2xl font-bold mb-1'}>
            {t('builder.title')}
          </h1>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-outline-soft !text-xs"
            disabled={saving || isLoading || (!!title.trim() && !isDirty)}
            onClick={saveDraft}
          >
            <Save size={12} /> {!isMobile && t('common.saveDraft')}
          </button>
          <button
            type="button"
            className="btn-wine !text-xs"
            disabled={saving || isLoading || (!!title.trim() && !isDirty)}
            onClick={publish}
          >
            <Send size={12} /> {!isMobile && t('common.publish')}
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 shell-lg:grid-cols-3 gap-4 shell-lg:gap-6 ${isMobile ? 'px-4' : ''}`}>
        <FadeIn delay={0.05} className="lg:col-span-2 space-y-5">
          <div className="card-soft p-5">
            <label className="block text-sm font-semibold mb-1">
              {t('builder.testTitle')} <span className="text-[var(--brand-pink)]">*</span>
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field mb-4"
              data-field="test-title"
              disabled={isLoading}
            />
            <label className="block text-sm font-semibold mb-1">{t('builder.descriptionOptional')}</label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={t('builder.descPlaceholder')}
              className="input-field resize-none h-20"
              disabled={isLoading}
            />
          </div>

          <div className="card-soft p-5">
            <SectionHeader
              icon={LinkIcon}
              title={t('builder.attachment')}
              color="var(--brand-pink)"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.community')}</label>
                <select
                  className="input-field text-sm"
                  value={attachment.community_id}
                  onChange={(e) => patchAttachment({ community_id: e.target.value })}
                  disabled={isLoading}
                >
                  <option value="">{t('live.selectCommunity')}</option>
                  {communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {localizedCommunityName(c, i18n.language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.course')}</label>
                <select
                  className="input-field text-sm"
                  value={attachment.course_id}
                  onChange={(e) => patchAttachment({ course_id: e.target.value })}
                  disabled={isLoading || !attachment.community_id}
                >
                  <option value="">{t('live.selectCourse')}</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {localizedCourseName(c, i18n.language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.chapter')}</label>
                <select
                  className="input-field text-sm"
                  value={attachment.chapter_id}
                  onChange={(e) => patchAttachment({ chapter_id: e.target.value })}
                  disabled={isLoading || !attachment.course_id}
                >
                  <option value="">{t('live.chapterOptional')}</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {localizedName(ch, i18n.language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('builder.lesson')}</label>
                <select
                  className="input-field text-sm"
                  value={attachment.lesson_id}
                  onChange={(e) => patchAttachment({ lesson_id: e.target.value })}
                  disabled={isLoading || !attachment.chapter_id}
                >
                  <option value="">{t('builder.lessonOptional')}</option>
                  {lessons.map((lesson, idx) => (
                    <option key={lesson.id} value={lesson.id}>
                      {localizedName(lesson, i18n.language)} ({t('builder.lesson')} {idx + 1})
                    </option>
                  ))}
                </select>
              </div>
              <p className="sm:col-span-2 text-xs text-[var(--ink-muted)]">{t('builder.attachmentHint')}</p>
            </div>
          </div>

          {questions.map((q, i) => (
            <div key={q.id} className="card-soft p-5">
              <div className="flex items-start gap-3 mb-4">
                <button type="button" className="text-[var(--outline-strong)] mt-1 cursor-grab">
                  <GripVertical size={16} />
                </button>
                <span className="w-7 h-7 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] font-bold text-sm flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <div className="relative">
                      <select
                        value={q.type}
                        onChange={(e) => updateQ(q.id, { type: e.target.value })}
                        className="input-field !py-1.5 !pl-3 !pr-8 !text-xs appearance-none"
                      >
                        {QUESTION_TYPES.map((qt) => (
                          <option key={qt}>{qt}</option>
                        ))}
                      </select>
                      <ChevronDown
                        size={12}
                        className="absolute top-1/2 -translate-y-1/2 right-2 text-[var(--ink-soft)] pointer-events-none"
                      />
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">{t('builder.points')}:</span>
                    <input
                      type="number"
                      value={q.points}
                      onChange={(e) => updateQ(q.id, { points: parseInt(e.target.value, 10) || 0 })}
                      className="input-field !w-16 !py-1 !text-xs"
                    />
                    <label className="flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={q.required}
                        onChange={(e) => updateQ(q.id, { required: e.target.checked })}
                      />{' '}
                      {t('builder.required')}
                    </label>
                  </div>
                  <input
                    value={q.text}
                    onChange={(e) => updateQ(q.id, { text: e.target.value })}
                    placeholder="Question text…"
                    className="input-field mb-3 font-medium"
                  />

                  {q.type === 'Multiple Choice' && (
                    <div className="space-y-2">
                      {(q.options || []).map((opt, oi) => (
                        <div key={opt.id} className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateQ(q.id, {
                                options: q.options.map((o, j) => ({ ...o, correct: j === oi })),
                              })
                            }
                            className="shrink-0"
                          >
                            {opt.correct ? (
                              <CheckCircle2 size={18} className="text-[var(--brand-sage)]" />
                            ) : (
                              <Circle size={18} className="text-[var(--ink-soft)]" />
                            )}
                          </button>
                          <input
                            value={opt.text}
                            onChange={(e) =>
                              updateQ(q.id, {
                                options: q.options.map((o, j) =>
                                  j === oi ? { ...o, text: e.target.value } : o
                                ),
                              })
                            }
                            className="input-field !py-1.5 text-sm flex-1"
                          />
                          {opt.correct && (
                            <span className="pill pill-success !text-[10px]">{t('builder.correct')}</span>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateQ(q.id, {
                            options: [...(q.options || []), { id: `o${Date.now()}`, text: '' }],
                          })
                        }
                        className="text-xs text-[var(--brand-pink)] font-semibold inline-flex items-center gap-1 mt-2"
                      >
                        <Plus size={11} /> {t('builder.addOption')}
                      </button>
                    </div>
                  )}
                  {q.type === 'Short Answer' && (
                    <input
                      disabled
                      placeholder={t('builder.shortAnswerText')}
                      className="input-field !text-sm bg-[var(--surface-container-low)]"
                    />
                  )}
                  {q.type === 'Long Answer' && (
                    <textarea
                      disabled
                      placeholder={t('builder.longAnswerText')}
                      className="input-field resize-none h-20 bg-[var(--surface-container-low)]"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => delQ(q.id)}
                  className="text-[var(--ink-soft)] hover:text-[var(--brand-pink)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addQ}
            className="w-full py-4 border-2 border-dashed border-[var(--outline)] rounded-2xl text-[var(--brand-pink)] font-semibold flex items-center justify-center gap-2 hover:bg-[var(--brand-pink-tint)]/40"
          >
            <Plus size={16} /> {t('builder.addQuestion')}
          </button>
        </FadeIn>

        <FadeIn delay={0.15} className="space-y-5">
          <div className="card-soft overflow-hidden sticky top-6">
            <div className="h-32 bg-gradient-to-br from-[var(--brand-pink-tint)] to-[var(--accent-blue-tint)] flex items-center justify-center">
              <ClipboardList size={36} className="text-[var(--brand-pink)] opacity-60" />
            </div>
            <div className="p-5 space-y-4">
              <div>
                <h3 className="font-bold text-lg">{title || t('builder.testTitle')}</h3>
                <StatusPill status={settings.status} className="mt-2 !text-[10px]" />
              </div>
              <div className="space-y-2.5 text-sm">
                {[
                  [Users, selectedCommunity ? `${t('live.community')}: ${localizedCommunityName(selectedCommunity, i18n.language)}` : '—'],
                  [BookOpen, selectedCourse ? `${t('live.course')}: ${localizedCourseName(selectedCourse, i18n.language)}` : '—'],
                  [FileText, selectedChapter ? `${t('live.chapter')}: ${localizedName(selectedChapter, i18n.language)}` : '—'],
                  [Play, selectedLesson ? `${t('builder.lesson')}: ${localizedName(selectedLesson, i18n.language)}` : '—'],
                  [ClipboardList, t('builder.questionsCount', { count: questions.length })],
                ].map(([Icon, text], idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[var(--ink-muted)]">
                    <Icon size={14} className="shrink-0 text-[var(--ink-soft)]" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-soft p-5">
            <h3 className="font-bold mb-4">{t('builder.settings')}</h3>
            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.gradingType')}</label>
                <select
                  value={settings.grading_type}
                  onChange={(e) => patchSettings({ grading_type: e.target.value })}
                  className="input-field text-sm"
                >
                  <option value="Auto-graded">{t('tests.autoGraded')}</option>
                  <option value="Manual">{t('tests.manualGraded')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.passingMark')}</label>
                <input
                  type="number"
                  value={settings.pass_mark}
                  onChange={(e) =>
                    patchSettings({ pass_mark: parseInt(e.target.value, 10) || 0 })
                  }
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.retakes')}</label>
                <input
                  type="number"
                  value={settings.retakes}
                  onChange={(e) => patchSettings({ retakes: parseInt(e.target.value, 10) || 0 })}
                  className="input-field text-sm"
                />
              </div>
              <label className="flex items-start gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.teacher_comments}
                  onChange={(e) => patchSettings({ teacher_comments: e.target.checked })}
                  className="mt-0.5"
                />
                <div>
                  <div className="font-semibold">{t('builder.teacherComments')}</div>
                  <div className="text-[var(--ink-muted)]">{t('builder.teacherCommentsDesc')}</div>
                </div>
              </label>
            </div>
          </div>

          <div className="card-soft p-5">
            <h3 className="font-bold mb-3">{t('builder.publishStatus')}</h3>
            <div className="space-y-2 text-sm">
              {STATUS_OPTIONS.map((s) => (
                <label key={s} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="pubst"
                    checked={settings.status === s}
                    onChange={() => patchSettings({ status: s })}
                  />{' '}
                  {t(`common.${s.toLowerCase()}`)}
                </label>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
