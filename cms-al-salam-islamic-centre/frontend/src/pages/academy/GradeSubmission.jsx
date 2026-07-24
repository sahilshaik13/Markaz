import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Check,
  RefreshCw,
  ClipboardList,
  BookOpen,
  Calendar,
  Lightbulb,
  Minus,
  Plus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Avatar } from '@/components/shared/Pills';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { localizedName } from '@/lib/content';
import { colorFor } from '@/lib/colors';
import {
  correctMcText,
  needsTeacherScore as answerNeedsTeacherScore,
  hasScoreForAnswer,
} from '@/lib/testGrading';

const GRADED_STATUSES = ['Passed', 'Failed', 'Graded'];
const COMMENT_MAX = 300;

function statusPillClass(status) {
  if (status === 'Overdue') return 'pill-error';
  if (status === 'Pending Manual Grading' || status === 'Pending') return 'pill-warn';
  if (status === 'Passed') return 'pill-success';
  if (status === 'Failed') return 'pill-error';
  return 'pill-neutral';
}

function displayStatus(status, t) {
  if (status === 'Pending' || status === 'Pending Manual Grading') return t('grading.pendingManual');
  return status;
}

function parseAttachment(text) {
  if (!text) return { community: '', course: '' };
  const [community, course] = text.split('|').map((s) => s.trim());
  return { community: community || '', course: course || text };
}

function questionIndexColor(answer, question) {
  if (answer.result === 'Correct') return { bg: '#E8F5E9', text: '#2E7D32', border: '#A5D6A7' };
  if (question?.type === 'Matching') return { bg: '#E3F2FD', text: '#1565C0', border: '#90CAF9' };
  if (answer.result === 'Partial' || answer.result === 'Incorrect') {
    return { bg: '#FCE4EC', text: '#C2185B', border: '#F8BBD9' };
  }
  return { bg: '#FFF3E0', text: '#E65100', border: '#FFCC80' };
}

function scoreBadgeClass(result) {
  if (result === 'Correct') return 'bg-[#E8F5E9] text-[#2E7D32]';
  if (result === 'Partial') return 'bg-[#FCE4EC] text-[#C2185B]';
  if (result === 'Incorrect') return 'bg-[#FFEBEE] text-[#C62828]';
  return 'bg-[#FFF8E1] text-[#F57F17]';
}

function resultTextClass(result) {
  if (result === 'Correct') return 'text-[#2E7D32]';
  if (result === 'Partial') return 'text-[#E65100]';
  if (result === 'Incorrect') return 'text-[#C62828]';
  return 'text-[var(--ink-muted)]';
}

function answerBoxClass(answer, question) {
  if (answer.result === 'Correct') return 'bg-[#F1F8F4] border-[#C8E6C9]';
  if (question?.type === 'Short Answer' || question?.type === 'Long Answer') {
    return 'bg-[#FFF5F8] border-[#F8BBD9]';
  }
  return 'bg-[var(--surface-container-low)] border-[var(--outline)]/30';
}

function displayAwarded(answer, manualMarks, readOnly) {
  if (answer.auto_graded === true) return answer.awarded ?? null;
  if (!readOnly && answerNeedsTeacherScore(answer)) {
    const manual = manualMarks[answer.question_id];
    return manual !== '' && manual != null ? Number(manual) : null;
  }
  return answer.awarded ?? null;
}

function McAnswerOptions({ question, answer }) {
  const options = question?.options || [];
  if (!options.length) {
    return <p className="text-sm">{answer.student_answer || '—'}</p>;
  }
  const correctText = correctMcText(question);
  return (
    <div className="space-y-1.5">
      {options.map((opt) => {
        const selected = answer.student_answer?.trim() === opt.text?.trim();
        const isCorrectOpt = opt.correct || opt.text === correctText;
        return (
          <div
            key={opt.id}
            className={`flex items-center gap-2 text-sm rounded-md px-2 py-1.5 ${
              selected
                ? answer.result === 'Correct'
                  ? 'bg-[#E8F5E9]/90'
                  : 'bg-[#FFEBEE]/90'
                : ''
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                selected
                  ? answer.result === 'Correct'
                    ? 'border-[#2E7D32] bg-[#2E7D32]'
                    : 'border-[#C62828] bg-[#C62828]'
                  : 'border-[var(--outline)]'
              }`}
            >
              {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
            </span>
            <span className={selected && !isCorrectOpt ? 'text-[#C62828]' : ''}>{opt.text}</span>
          </div>
        );
      })}
    </div>
  );
}

function QuestionCard({
  answer,
  question,
  index,
  t,
  manualMarks,
  onManualMarkChange,
  readOnly,
  expanded,
  onToggle,
}) {
  const colors = questionIndexColor(answer, question);
  const awarded = displayAwarded(answer, manualMarks, readOnly);
  const isAutoGraded = answer.auto_graded === true;
  const isPending = !readOnly && answerNeedsTeacherScore(answer);
  const isMc = question?.type === 'Multiple Choice';
  const showResult = answer.result && answer.result !== 'Pending';

  return (
    <div className="card-soft overflow-hidden">
      <button
        type="button"
        className="w-full text-left p-4 flex items-start gap-3"
        onClick={onToggle}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 border"
          style={{ background: colors.bg, color: colors.text, borderColor: colors.border }}
        >
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-snug mb-1">
            {question?.text || `Question ${answer.question_id}`}
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            {t('grading.typeMarks', { type: question?.type || 'Question', n: answer.max })}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          {awarded != null ? (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${scoreBadgeClass(answer.result)}`}>
              +{awarded} / {answer.max}
            </span>
          ) : (
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FFF8E1] text-[#F57F17]">
              ? / {answer.max}
            </span>
          )}
          {showResult && (
            <span className={`text-[11px] font-semibold ${resultTextClass(answer.result)}`}>
              {answer.result === 'Correct'
                ? t('grading.correct')
                : answer.result === 'Partial'
                  ? t('grading.partial')
                  : answer.result}
            </span>
          )}
          {isAutoGraded && (
            <span className="text-[11px] font-semibold text-[#2E7D32]">{t('grading.autoGradedLabel')}</span>
          )}
          {isPending && !showResult && !isAutoGraded && (
            <span className="text-[11px] font-semibold text-[#F57F17]">{t('grading.needsGrading')}</span>
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-[var(--outline)]/20">
          <div className={`rounded-lg border p-3 mt-3 ${answerBoxClass(answer, question)}`}>
            <p className="text-[10px] font-bold uppercase text-[var(--ink-soft)] mb-2 tracking-wide">
              {t('grading.studentAnswer')}
            </p>
            {isMc ? (
              <McAnswerOptions question={question} answer={answer} />
            ) : (
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {answer.student_answer || '—'}
              </p>
            )}
          </div>

          {answer.correct_answer && (
            <p className="text-xs text-[var(--ink-muted)] mt-3">
              {t('grading.correctAnswer')}:{' '}
              <span className="font-medium text-[#2E7D32]">{answer.correct_answer}</span>
            </p>
          )}

          {(answer.expected_points || question?.expected) && (
            <div className="mt-3">
              <p className="text-[10px] font-bold uppercase text-[var(--ink-soft)] mb-1 tracking-wide">
                {t('grading.expectedPoints')}
              </p>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                {answer.expected_points || question?.expected}
              </p>
            </div>
          )}

          {isAutoGraded && !isPending && (
            <div className="flex items-center justify-between text-xs pt-3 mt-3 border-t border-[var(--outline)]/20">
              <span className="text-[var(--ink-muted)]">
                {t('grading.awardMarks', { n: answer.max })}:{' '}
                <span className="font-bold text-[var(--ink)]">
                  {answer.awarded}/{answer.max}
                </span>
              </span>
              <span className={`pill !text-[10px] ${scoreBadgeClass(answer.result)}`}>
                {answer.result}
              </span>
            </div>
          )}

          {isPending && (
            <div className="flex items-center gap-3 mt-4 pt-3 border-t border-[var(--outline)]/20">
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                {t('grading.awardMarks', { n: answer.max })}
              </span>
              <button
                type="button"
                className="w-7 h-7 rounded-lg border border-[var(--outline)]/50 flex items-center justify-center text-[var(--ink-muted)] hover:border-[var(--brand-pink)]"
                onClick={() => {
                  const cur = manualMarks[answer.question_id] ?? answer.awarded ?? 0;
                  onManualMarkChange(answer.question_id, Math.max(0, Number(cur) - 1));
                }}
              >
                <Minus size={12} />
              </button>
              <input
                type="number"
                min={0}
                max={answer.max}
                value={manualMarks[answer.question_id] ?? answer.awarded ?? ''}
                onChange={(e) =>
                  onManualMarkChange(
                    answer.question_id,
                    e.target.value === ''
                      ? ''
                      : Math.min(answer.max, Math.max(0, parseInt(e.target.value, 10) || 0))
                  )
                }
                className="input-field !w-14 !py-1 !text-sm text-center"
              />
              <button
                type="button"
                className="w-7 h-7 rounded-lg border border-[var(--outline)]/50 flex items-center justify-center text-[var(--ink-muted)] hover:border-[var(--brand-pink)]"
                onClick={() => {
                  const cur = manualMarks[answer.question_id] ?? answer.awarded ?? 0;
                  onManualMarkChange(answer.question_id, Math.min(answer.max, Number(cur) + 1));
                }}
              >
                <Plus size={12} />
              </button>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        className="w-full flex justify-end px-4 pb-3 text-[var(--ink-soft)]"
        onClick={onToggle}
        aria-label={expanded ? t('grading.collapseAll') : t('grading.expandAll')}
      >
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
    </div>
  );
}

function MetaColumn({ label, children }) {
  return (
    <div className="min-w-0 flex-1 px-4 py-4 border-e border-[var(--outline)]/25 last:border-e-0">
      <p className="text-[10px] font-bold uppercase text-[var(--ink-soft)] mb-2 tracking-wide">{label}</p>
      {children}
    </div>
  );
}

export default function GradeSubmissionPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: sub } = useSWR(['submission', submissionId], () => api.submission(submissionId));

  const isGraded = sub && GRADED_STATUSES.includes(sub.status);
  const answers = useMemo(() => sub?.answers || [], [sub?.answers]);
  const questionsById = useMemo(() => {
    const map = {};
    (sub?.test?.questions || []).forEach((q) => {
      map[q.id] = q;
    });
    return map;
  }, [sub?.test?.questions]);

  const [manualMarks, setManualMarks] = useState({});
  const [comment, setComment] = useState('');
  const [passOverride, setPassOverride] = useState(null);
  const [awardTotal, setAwardTotal] = useState(null);
  const [expandedIds, setExpandedIds] = useState({});
  const [allExpanded, setAllExpanded] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (sub?.teacher_comment) setComment(sub.teacher_comment);
  }, [sub?.teacher_comment]);

  useEffect(() => {
    if (!answers.length) return;
    const initial = {};
    answers.forEach((a) => {
      if (a.auto_graded === false && a.awarded != null) {
        initial[a.question_id] = a.awarded;
      }
    });
    setManualMarks((prev) => ({ ...initial, ...prev }));
    const allPending = answers.every(
      (a) => a.result === 'Pending' || a.awarded == null
    );
    const defaultExpanded = {};
    answers.forEach((a, idx) => {
      defaultExpanded[a.question_id] = allPending ? true : idx < answers.length - 1;
    });
    setExpandedIds(defaultExpanded);
    setAllExpanded(allPending);
  }, [answers]);

  const gradedTotal = useMemo(() => {
    if (awardTotal != null && !isGraded) return awardTotal;
    let total = 0;
    answers.forEach((a) => {
      const val = displayAwarded(a, manualMarks, isGraded);
      if (val != null) total += val;
    });
    return total;
  }, [answers, manualMarks, awardTotal, isGraded]);

  const maxTotal = sub?.max_total ?? answers.reduce((sum, a) => sum + (a.max || 0), 0);
  const percentage = maxTotal ? Math.round((gradedTotal / maxTotal) * 100) : null;
  const passMark = sub?.test?.pass_mark ?? 70;
  const autoPassed = percentage != null && percentage >= passMark;
  const effectivePassed = passOverride != null ? passOverride === 'pass' : autoPassed;

  const pendingManual =
    !isGraded && answers.some((a) => !hasScoreForAnswer(a, manualMarks));

  const isAutoGradedTest =
    sub?.grading_type === 'Auto-graded' ||
    sub?.test?.grading_type === 'Auto-graded' ||
    answers.some((a) => a.auto_graded === true);

  const attachment = parseAttachment(sub?.attached_text);
  const testColor = colorFor(sub?.test?.color || 'teal');

  const toggleExpandAll = () => {
    const next = !allExpanded;
    setAllExpanded(next);
    const nextIds = {};
    answers.forEach((a) => {
      nextIds[a.question_id] = next;
    });
    setExpandedIds(nextIds);
  };

  const adjustAwardTotal = (delta) => {
    const next = Math.min(maxTotal, Math.max(0, gradedTotal + delta));
    setAwardTotal(next);
    const editable = answers.filter((a) => answerNeedsTeacherScore(a));
    if (!editable.length) return;
    const autoSum = answers
      .filter((a) => a.auto_graded === true && a.result !== 'Pending')
      .reduce((s, a) => s + (a.awarded ?? 0), 0);
    const manualBudget = next - autoSum;
    const target = editable[editable.length - 1];
    setManualMarks((prev) => ({
      ...prev,
      [target.question_id]: Math.min(target.max, Math.max(0, manualBudget)),
    }));
  };

  const buildManualMarksPayload = () => {
    const marks = {};
    answers.forEach((a) => {
      if (a.auto_graded === true) return;
      const manual = manualMarks[a.question_id];
      if (manual !== '' && manual != null) {
        marks[a.question_id] = manual;
      } else if (a.awarded != null && a.result !== 'Pending') {
        marks[a.question_id] = a.awarded;
      }
    });
    return marks;
  };

  const handleSaveGrade = async () => {
    if (isGraded || saving) return;
    if (pendingManual) {
      toast.error(t('grading.scoreAllManual'));
      return;
    }
    setSaving(true);
    try {
      const result = await api.saveSubmissionGrade(submissionId, {
        manualMarks: buildManualMarksPayload(),
        comment,
        passed: effectivePassed,
      });
      await Promise.all([
        mutate(['submission', submissionId]),
        mutate('grading-pending'),
        mutate('grading-stats'),
        result.student_id ? mutate(['student', result.student_id]) : Promise.resolve(),
        mutate('students'),
      ]);
      toast.success(t('grading.gradeSaved'));
      navigate('/academy/tests/pending');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestRetake = () => {
    toast.success(t('grading.retakeRequested'));
  };

  if (!sub) return <div className="p-4">{t('common.loading')}</div>;

  return (
    <div className={isMobile ? 'px-4 py-5 pb-24' : 'academy-page-wide'} data-testid="grade-submission">
      {!isMobile && (
        <div className="mb-4">
          <Breadcrumb
            accentLast
            items={[
              { to: '/academy/tests', label: t('nav.testsGrading') },
              { to: '/academy/tests/pending', label: t('grading.title') },
              { label: t('grading.submission') },
            ]}
          />
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
        <h1 className={isMobile ? 'text-xl font-bold' : 'academy-title'}>
          {t('grading.gradeSubmission')}
        </h1>
        {!isGraded && (
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" className="btn-outline-soft !text-xs" onClick={handleRequestRetake}>
              <RefreshCw size={14} /> {t('grading.requestRetake')}
            </button>
            <button
              type="button"
              className="btn-primary !text-xs"
              disabled={pendingManual || saving}
              onClick={handleSaveGrade}
            >
              <Check size={14} /> {t('grading.saveGrade')}
            </button>
          </div>
        )}
      </div>

      <Link
        to="/academy/tests/pending"
        className="btn-outline-soft !text-xs mb-6 inline-flex"
      >
        <ChevronLeft size={14} /> {t('grading.backToQueue')}
      </Link>

      <FadeIn>
        <div className="card-soft mb-6 flex flex-col lg:flex-row overflow-hidden">
          <MetaColumn label={t('grading.studentLabel')}>
            <div className="flex items-center gap-2">
              <Avatar initials={sub.student?.initials} color={sub.student?.avatar_color} size={36} />
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{sub.student?.name}</p>
                <p className="text-xs text-[var(--ink-muted)]">{sub.student?.phone}</p>
              </div>
            </div>
          </MetaColumn>
          <MetaColumn label={t('grading.testLabel')}>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${testColor.soft}80`, color: testColor.accent }}
              >
                <ClipboardList size={14} />
              </div>
              <p className="text-sm font-semibold">{localizedName(sub.test, i18n.language)}</p>
            </div>
          </MetaColumn>
          <MetaColumn label={t('grading.attachedTo')}>
            <div className="flex items-start gap-2 text-xs">
              <BookOpen size={14} className="shrink-0 mt-0.5 text-[var(--ink-soft)]" />
              <div>
                {attachment.community && (
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-semibold mb-1">
                    {attachment.community}
                  </span>
                )}
                <p className="text-[var(--ink-muted)]">{attachment.course}</p>
              </div>
            </div>
          </MetaColumn>
          <MetaColumn label={t('grading.submitted')}>
            <div className="flex items-start gap-2 text-xs">
              <Calendar size={14} className="shrink-0 mt-0.5 text-[var(--ink-soft)]" />
              <div>
                <p className="text-[var(--ink)] font-medium">{sub.submitted}</p>
                <p className="text-[var(--ink-muted)]">{sub.ago}</p>
              </div>
            </div>
          </MetaColumn>
          <div className="px-4 py-4 flex items-center lg:justify-end shrink-0">
            <span className={`pill !text-[11px] whitespace-nowrap ${statusPillClass(sub.status)}`}>
              {displayStatus(sub.status, t)}
            </span>
          </div>
        </div>

        <div className={`grid gap-4 shell-lg:gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 shell-lg:grid-cols-3'}`}>
          <div className={isMobile ? 'space-y-4' : 'col-span-2 space-y-4'}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">{t('grading.studentAnswers')}</h2>
              <button
                type="button"
                className="text-xs font-semibold text-[var(--brand-pink)] hover:underline"
                onClick={toggleExpandAll}
              >
                {allExpanded ? t('grading.collapseAll') : t('grading.expandAll')}
              </button>
            </div>
            <div className="space-y-3">
              {answers.length ? (
                answers.map((a, idx) => (
                  <QuestionCard
                    key={a.question_id || idx}
                    answer={a}
                    question={questionsById[a.question_id]}
                    index={idx}
                    t={t}
                    manualMarks={manualMarks}
                    readOnly={isGraded}
                    expanded={expandedIds[a.question_id] ?? true}
                    onToggle={() =>
                      setExpandedIds((prev) => ({
                        ...prev,
                        [a.question_id]: !prev[a.question_id],
                      }))
                    }
                    onManualMarkChange={(qid, val) => {
                      if (!isGraded) {
                        setAwardTotal(null);
                        setManualMarks((prev) => ({ ...prev, [qid]: val }));
                      }
                    }}
                  />
                ))
              ) : (
                <div className="card-soft p-8 text-center">
                  <p className="text-sm text-[var(--ink-muted)]">{t('grading.noAnswers')}</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="card-soft p-5">
              <h3 className="font-bold mb-2">{t('grading.summary')}</h3>
              {isAutoGradedTest && (
                <p className="text-xs text-[var(--ink-muted)] mb-4 leading-relaxed">
                  {t('grading.autoGradedHint')}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="rounded-lg border border-[var(--outline)]/30 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase text-[var(--ink-soft)] mb-0.5">
                    {t('grading.totalMarks')}
                  </p>
                  <p className="text-lg font-bold">
                    {gradedTotal} <span className="text-sm font-medium text-[var(--ink-muted)]">/ {maxTotal}</span>
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--outline)]/30 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase text-[var(--ink-soft)] mb-0.5">
                    {t('grading.percentage')}
                  </p>
                  <p className="text-lg font-bold">{percentage != null ? `${percentage}%` : '—'}</p>
                </div>
              </div>

              <p className="text-xs font-semibold text-[var(--ink-muted)] mb-2">{t('grading.passFail')}</p>
              <div className="flex rounded-lg border border-[var(--outline)]/40 overflow-hidden mb-5">
                <button
                  type="button"
                  disabled={isGraded}
                  className={`flex-1 py-2 text-sm font-semibold transition-colors ${
                    effectivePassed
                      ? 'bg-[#E8F5E9] text-[#2E7D32]'
                      : 'bg-transparent text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]'
                  }`}
                  onClick={() => setPassOverride('pass')}
                >
                  {t('grading.pass')}
                </button>
                <button
                  type="button"
                  disabled={isGraded}
                  className={`flex-1 py-2 text-sm font-semibold transition-colors border-s border-[var(--outline)]/40 ${
                    !effectivePassed
                      ? 'bg-[#FCE4EC] text-[#C2185B]'
                      : 'bg-transparent text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]'
                  }`}
                  onClick={() => setPassOverride('fail')}
                >
                  {t('grading.fail')}
                </button>
              </div>

              <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                {t('grading.awardMarks', { n: maxTotal })}
              </label>
              <div className="flex items-center gap-2 mb-5">
                <button
                  type="button"
                  disabled={isGraded}
                  className="w-9 h-9 rounded-lg border border-[var(--outline)]/50 flex items-center justify-center hover:border-[var(--brand-pink)] disabled:opacity-50"
                  onClick={() => adjustAwardTotal(-1)}
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  min={0}
                  max={maxTotal}
                  value={gradedTotal}
                  readOnly
                  className="input-field flex-1 text-center font-bold"
                />
                <button
                  type="button"
                  disabled={isGraded}
                  className="w-9 h-9 rounded-lg border border-[var(--outline)]/50 flex items-center justify-center hover:border-[var(--brand-pink)] disabled:opacity-50"
                  onClick={() => adjustAwardTotal(1)}
                >
                  <Plus size={14} />
                </button>
              </div>

              <label className="block text-xs font-semibold mb-1">
                {t('grading.teacherComment')}{' '}
                <span className="font-normal text-[var(--ink-muted)]">{t('grading.visibleToStudent')}</span>
              </label>
              <textarea
                value={isGraded ? sub.teacher_comment || '' : comment}
                onChange={(e) => setComment(e.target.value.slice(0, COMMENT_MAX))}
                className="input-field min-h-[88px] text-sm resize-none"
                placeholder="Good effort! Please review the lesson..."
                readOnly={isGraded}
              />
              <p className="text-[10px] text-[var(--ink-soft)] text-end mt-1">
                {t('grading.charCount', {
                  n: (isGraded ? sub.teacher_comment || '' : comment).length,
                  max: COMMENT_MAX,
                })}
              </p>

              {sub.retakes_remaining != null && (
                <div className="flex items-start gap-2 mt-4 p-3 rounded-lg bg-[#FFF8E1] border border-[#FFE082]">
                  <Lightbulb size={16} className="text-[#F9A825] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#5D4037] leading-relaxed">
                    {t('grading.retakesRemaining', { n: sub.retakes_remaining })}
                  </p>
                </div>
              )}

              {!isGraded && (
                <>
                  {pendingManual && (
                    <p className="text-xs text-[#E65100] mt-4 leading-relaxed">
                      {t('grading.scoreAllManual')}
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn-primary w-full mt-4"
                    disabled={pendingManual || saving}
                    onClick={handleSaveGrade}
                  >
                    <Check size={14} /> {t('grading.saveGrade')}
                  </button>
                </>
              )}

              {isGraded && (
                <Link
                  to={`/academy/people/students/${sub.student_id}`}
                  className="btn-outline-soft w-full mt-4 !justify-center"
                >
                  {t('grading.viewStudent')}
                </Link>
              )}
            </div>

            {(sub.grading_history || []).length > 0 && (
              <div className="card-soft p-5">
                <h3 className="font-bold text-sm mb-3">{t('grading.history')}</h3>
                <div className="space-y-3">
                  {(sub.grading_history || []).map((entry, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <div className="w-7 h-7 rounded-full bg-[var(--brand-pink)]/15 text-[var(--brand-pink)] flex items-center justify-center text-[10px] font-bold shrink-0">
                        {entry.actor?.charAt(0) || 'A'}
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--ink)]">{entry.actor}</p>
                        <p className="text-[var(--ink-muted)]">{entry.action}</p>
                        <p className="text-[var(--ink-soft)]">{entry.at}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
