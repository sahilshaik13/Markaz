import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Search,
  ClipboardList,
  Upload,
  Filter,
  Calendar,
  Clock,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { colorFor } from '@/lib/colors';
import { localizedName, matchesLocalizedSearch } from '@/lib/content';

const QUEUE_STATUSES = ['Pending', 'Pending Manual Grading', 'Overdue'];

function GradingMetric({ icon: Icon, value, title, subtitle, accent, tint }) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-1 min-w-0"
      style={{ background: tint, border: `2px solid ${accent}` }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center mb-1"
        style={{ background: `${accent}22`, color: accent }}
      >
        <Icon size={18} />
      </div>
      <div className="text-2xl font-bold" style={{ color: accent }}>
        {value}
      </div>
      <div className="text-sm font-semibold text-[var(--ink)]">{title}</div>
      <div className="text-xs text-[var(--ink-muted)]">{subtitle}</div>
    </div>
  );
}

function statusPillClass(status) {
  if (status === 'Overdue') return 'pill-error';
  if (status === 'Pending Manual Grading' || status === 'Pending') return 'pill-warn';
  return 'pill-neutral';
}

function displayStatus(status) {
  if (status === 'Pending Manual Grading') return 'Pending';
  return status;
}

function SubmissionRow({ sub, t, i18n, isMobile }) {
  const test = sub.test;
  const cc = colorFor(test?.color || 'pink');
  const auto = (sub.grading_type || test?.grading_type) === 'Auto-graded';

  if (isMobile) {
    return (
      <Link
        to={`/academy/tests/pending/${sub.id}`}
        className="card-soft p-4 flex items-center gap-3"
      >
        <Avatar initials={sub.student?.initials} color={sub.student?.avatar_color} />
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm truncate">{sub.student?.name}</div>
          <div className="text-xs text-[var(--ink-muted)] truncate">
            {localizedName(test, i18n.language)}
          </div>
          <div className="text-[11px] text-[var(--ink-soft)]">{sub.ago}</div>
        </div>
        <span className={`pill !text-[10px] ${statusPillClass(sub.status)}`}>
          {displayStatus(sub.status)}
        </span>
      </Link>
    );
  }

  return (
    <tr className="border-t border-[var(--outline)]/30 hover:bg-[var(--surface-container-low)]/40">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <Avatar initials={sub.student?.initials} color={sub.student?.avatar_color} />
          <div className="min-w-0">
            <div className="font-semibold text-sm">{sub.student?.name}</div>
            <div className="text-xs text-[var(--ink-muted)]">{sub.student?.phone}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${cc.soft}80`, color: cc.accent }}
          >
            <ClipboardList size={16} />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-sm mb-1">
              {localizedName(test, i18n.language) || '—'}
            </div>
            <span className={`pill !text-[10px] ${auto ? 'pill-success' : 'pill-warn'}`}>
              {auto ? t('tests.autoGraded') : t('tests.manualGraded')}
            </span>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-start gap-2 text-xs text-[var(--ink-muted)] max-w-[200px]">
          <BookOpen size={14} className="shrink-0 mt-0.5 text-[var(--ink-soft)]" />
          <span className="leading-relaxed">{sub.attached_text || '—'}</span>
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-start gap-2 text-xs">
          <Calendar size={14} className="shrink-0 mt-0.5 text-[var(--ink-soft)]" />
          <div>
            <div className="text-[var(--ink)]">{sub.submitted}</div>
            <div className="text-[var(--ink-muted)]">{sub.ago}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className={`pill !text-[10px] ${statusPillClass(sub.status)}`}>
          {displayStatus(sub.status)}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center justify-end gap-2">
          <Link
            to={`/academy/tests/pending/${sub.id}`}
            className="btn-outline-soft !text-xs !py-2 !px-3 whitespace-nowrap"
          >
            {t('grading.openSubmission')}
          </Link>
          <button
            type="button"
            className="p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            aria-label={t('nav.more')}
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function PendingGradingPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const location = useLocation();
  const { data: submissions = [] } = useSWR('grading-pending', api.gradingPending);
  const { data: stats } = useSWR('grading-stats', api.gradingStats);

  const [search, setSearch] = useState('');
  const [queueTab, setQueueTab] = useState('all');

  const overdueCount = useMemo(
    () => submissions.filter((s) => s.status === 'Overdue').length,
    [submissions]
  );

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      if (!QUEUE_STATUSES.includes(s.status)) return false;
      if (queueTab === 'mine' && !s.mine) return false;
      if (queueTab === 'overdue' && s.status !== 'Overdue') return false;

      const q = search.toLowerCase();
      return (
        s.student?.name?.toLowerCase().includes(q) ||
        s.student?.phone?.toLowerCase().includes(q) ||
        (s.test && matchesLocalizedSearch(s.test, search, i18n.language)) ||
        s.attached_text?.toLowerCase().includes(q)
      );
    });
  }, [submissions, search, queueTab, i18n.language]);

  const { items, page, setPage, total, totalPages, rangeStart, rangeEnd } = usePagination(filtered, {
    pageSize: 5,
  });

  const handleExport = () => toast.success(t('common.export'));

  const QUEUE_TABS = [
    { key: 'all', label: t('grading.tabAll') },
    { key: 'mine', label: t('grading.tabMine') },
    { key: 'overdue', label: t('grading.tabOverdue'), badge: overdueCount },
  ];

  return (
    <div className={isMobile ? 'px-4 py-5 pb-8' : 'academy-page-wide'} data-testid="pending-grading">
      {!isMobile && (
        <div className="mb-4">
          <Breadcrumb
            items={[
              { to: '/academy/tests', label: t('nav.testsGrading') },
              { label: t('grading.title') },
            ]}
          />
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <h1 className={isMobile ? 'text-xl font-bold' : 'academy-title'}>{t('grading.title')}</h1>
        {!isMobile && (
          <button type="button" className="btn-outline-soft !text-xs shrink-0" onClick={handleExport}>
            <Upload size={14} /> {t('common.export')}
          </button>
        )}
      </div>

      <div className="flex border-b border-[var(--outline)]/40 mb-6">
        <Link
          to="/academy/tests"
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            location.pathname === '/academy/tests'
              ? 'border-[var(--brand-pink)] text-[var(--brand-pink)]'
              : 'border-transparent text-[var(--ink-muted)]'
          }`}
        >
          {t('tests.tab')}
        </Link>
        <Link
          to="/academy/tests/pending"
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            location.pathname.startsWith('/academy/tests/pending')
              ? 'border-[var(--brand-pink)] text-[var(--brand-pink)]'
              : 'border-transparent text-[var(--ink-muted)]'
          }`}
        >
          {t('tests.pendingTab')}
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {QUEUE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setQueueTab(tab.key);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors inline-flex items-center gap-2 ${
                queueTab === tab.key
                  ? 'bg-[var(--brand-pink-tint)] border-[var(--brand-pink)] text-[var(--brand-pink)]'
                  : 'bg-white border-[var(--outline)] text-[var(--ink-muted)] hover:border-[var(--brand-pink)]/40'
              }`}
            >
              {tab.label}
              {tab.badge > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--brand-pink)] text-white text-[10px] font-bold flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {!isMobile && (
          <div className="flex items-center gap-2">
            <div className="relative min-w-[240px]">
              <Search
                size={16}
                className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
              />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t('grading.search')}
                className="input-field ltr:pl-9 rtl:pr-9 text-sm w-full"
              />
            </div>
            <button type="button" className="btn-outline-soft !text-xs shrink-0">
              <Filter size={14} /> {t('common.filter')}
            </button>
          </div>
        )}
      </div>

      {isMobile && (
        <div className="relative mb-5">
          <Search
            size={16}
            className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t('grading.search')}
            className="input-field ltr:pl-9 rtl:pr-9 text-sm w-full"
          />
        </div>
      )}

      {!isMobile && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <GradingMetric
            icon={ClipboardList}
            value={stats?.pending ?? filtered.length}
            title={t('grading.pending')}
            subtitle={t('grading.needsAttention')}
            accent="var(--brand-sage)"
            tint="var(--brand-sage-tint)"
          />
          <GradingMetric
            icon={Calendar}
            value={stats?.graded_today ?? 7}
            title={t('grading.gradedToday')}
            subtitle={t('grading.submissionsGraded')}
            accent="var(--accent-blue)"
            tint="var(--accent-blue-tint)"
          />
          <GradingMetric
            icon={Clock}
            value={stats?.average_time ?? '1h 24m'}
            title={t('grading.averageTimeToGrade')}
            subtitle={t('grading.forManualTests')}
            accent="var(--accent-orange)"
            tint="var(--accent-orange-tint)"
          />
        </div>
      )}

      <FadeIn>
        {!isMobile ? (
          <div className="card-soft overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[var(--surface-container-low)] text-[var(--ink-muted)] text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-start px-6 py-3 font-semibold">{t('grading.studentCol')}</th>
                  <th className="text-start px-4 py-3 font-semibold">{t('grading.testCol')}</th>
                  <th className="text-start px-4 py-3 font-semibold">{t('grading.attachedCol')}</th>
                  <th className="text-start px-4 py-3 font-semibold">{t('grading.submittedCol')}</th>
                  <th className="text-start px-4 py-3 font-semibold">{t('grading.statusCol')}</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {items.map((sub) => (
                  <SubmissionRow key={sub.id} sub={sub} t={t} i18n={i18n} isMobile={false} />
                ))}
              </tbody>
            </table>
            {!items.length && (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">{t('common.noResults')}</div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((sub) => (
              <SubmissionRow key={sub.id} sub={sub} t={t} i18n={i18n} isMobile />
            ))}
            {!items.length && (
              <div className="card-soft p-8 text-center text-sm text-[var(--ink-muted)]">
                {t('common.noResults')}
              </div>
            )}
          </div>
        )}
      </FadeIn>

      {total > 0 && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--ink-muted)]">
          <span>{t('grading.showingOf', { from: rangeStart, to: rangeEnd, total })}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="w-8 h-8 rounded-lg border border-[var(--outline)] flex items-center justify-center disabled:opacity-40 hover:bg-[var(--surface-container-low)]"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(0, 5)
              .map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg font-bold flex items-center justify-center text-xs transition-colors ${
                    p === page
                      ? 'border-2 border-[var(--brand-pink)] text-[var(--brand-pink)] bg-white'
                      : 'border border-[var(--outline)] hover:bg-[var(--surface-container-low)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            <button
              type="button"
              className="w-8 h-8 rounded-lg border border-[var(--outline)] flex items-center justify-center disabled:opacity-40 hover:bg-[var(--surface-container-low)]"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
