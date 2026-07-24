import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  ClipboardList,
  Edit,
  Copy,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  BookOpen,
  Layers,
  GraduationCap,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { colorFor } from '@/lib/colors';
import { localizedName, localizedDescription, localizedAttachTarget, matchesLocalizedSearch } from '@/lib/content';
import { sortTestsByCreatedDesc } from '@/lib/tests';

function parseAttachTarget(attachTarget) {
  const text = attachTarget || '';
  if (text.startsWith('Lesson:')) return { kind: 'lesson', label: text };
  if (text.startsWith('Chapter:')) return { kind: 'chapter', label: text };
  return { kind: 'chapter', label: text };
}

function TestRow({ tst, t, i18n, isMobile }) {
  const cc = colorFor(tst.color);
  const auto = tst.grading_type === 'Auto-graded';
  const attach = parseAttachTarget(localizedAttachTarget(tst, i18n.language));
  const AttachIcon = attach.kind === 'lesson' ? BookOpen : Layers;

  const handleDuplicate = () => {
    toast.success(t('tests.duplicated', { name: localizedName(tst, i18n.language) }));
  };

  if (isMobile) {
    return (
      <div className="card-soft p-4 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${cc.soft}80`, color: cc.accent }}
          >
            <ClipboardList size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm mb-0.5">{localizedName(tst, i18n.language)}</h3>
            <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mb-2">
              {localizedDescription(tst, i18n.language)}
            </p>
            <span className={`pill text-xs ${cc.tint} ${cc.text}`}>
              {t('tests.questionsCount', { count: tst.questions_count })}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-[var(--ink-soft)] mb-1">{t('tests.attachedTo')}</div>
            <div className="flex items-center gap-1.5 font-medium">
              <AttachIcon size={12} className="text-[var(--ink-muted)] shrink-0" />
              <span className="truncate">{attach.label}</span>
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-soft)] mb-1">{t('tests.gradingType')}</div>
            <span className={`pill !text-[10px] ${auto ? 'pill-success' : 'pill-warn'}`}>
              {auto ? t('tests.autoGraded') : t('tests.manualGraded')}
            </span>
            <div className="text-[var(--ink-muted)] mt-1">
              {t('tests.passMark')} {tst.pass_mark}%
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-soft)] mb-1">{t('tests.status')}</div>
            <span className={`pill !text-[10px] ${tst.status === 'Published' ? 'pill-success' : 'pill-warn'}`}>
              {tst.status}
            </span>
            <div className="text-[var(--ink-muted)] mt-1">
              {t('tests.created')} {tst.created}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-[var(--outline)]/30">
          <Link
            to={`/academy/tests/builder/${tst.id}`}
            className="btn-outline-soft !text-xs !py-2 !px-3 flex-1 !text-[var(--brand-pink)] !border-[var(--brand-pink)]/35"
          >
            <Edit size={12} /> {t('common.edit')}
          </Link>
          <button type="button" className="btn-outline-soft !text-xs !py-2 !px-3 flex-1" onClick={handleDuplicate}>
            <Copy size={12} /> {t('tests.duplicate')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card-soft p-5 flex items-center gap-5">
      <div
        className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${cc.soft}80`, color: cc.accent }}
      >
        <ClipboardList size={22} />
      </div>

      <div className="flex-1 min-w-0 max-w-[220px]">
        <h3 className="font-bold text-sm mb-0.5">{localizedName(tst, i18n.language)}</h3>
        <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mb-2 leading-relaxed">
          {localizedDescription(tst, i18n.language)}
        </p>
        <span className={`pill text-xs ${cc.tint} ${cc.text}`}>
          {t('tests.questionsCount', { count: tst.questions_count })}
        </span>
      </div>

      <div className="w-[200px] shrink-0">
        <div className="text-[11px] text-[var(--ink-soft)] mb-2">{t('tests.attachedTo')}</div>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <AttachIcon size={13} className="text-[var(--ink-muted)] shrink-0" />
            <span className="font-medium truncate">{attach.label}</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-muted)]">
            <GraduationCap size={13} className="shrink-0" />
            <span className="truncate">{tst.course}</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-muted)]">
            <Users size={13} className="shrink-0" />
            <span className="truncate">{tst.community}</span>
          </div>
        </div>
      </div>

      <div className="w-[130px] shrink-0">
        <div className="text-[11px] text-[var(--ink-soft)] mb-2">{t('tests.gradingType')}</div>
        <span className={`pill !text-[10px] ${auto ? 'pill-success' : 'pill-warn'}`}>
          {auto ? t('tests.autoGraded') : t('tests.manualGraded')}
        </span>
        <div className="text-xs text-[var(--ink-muted)] mt-2">
          {t('tests.passMark')} <span className="font-bold text-[var(--ink)]">{tst.pass_mark}%</span>
        </div>
      </div>

      <div className="w-[130px] shrink-0">
        <div className="text-[11px] text-[var(--ink-soft)] mb-2">{t('tests.status')}</div>
        <span className={`pill !text-[10px] ${tst.status === 'Published' ? 'pill-success' : 'pill-warn'}`}>
          {tst.status}
        </span>
        <div className="text-xs text-[var(--ink-muted)] mt-2">
          {t('tests.created')} <span className="font-medium text-[var(--ink)]">{tst.created}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          to={`/academy/tests/builder/${tst.id}`}
          className="btn-outline-soft !text-xs !py-2 !px-3 whitespace-nowrap !text-[var(--brand-pink)] !border-[var(--brand-pink)]/35 hover:!bg-[var(--metric-pink-tint)]"
        >
          <Edit size={12} /> {t('common.edit')}
        </Link>
        <button
          type="button"
          className="btn-outline-soft !text-xs !py-2 !px-3 whitespace-nowrap"
          onClick={handleDuplicate}
        >
          <Copy size={12} /> {t('tests.duplicate')}
        </button>
        <button
          type="button"
          className="flex items-center justify-center p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          aria-label={t('nav.more')}
        >
          <MoreVertical size={16} />
        </button>
      </div>
    </div>
  );
}

export default function TestsListPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const location = useLocation();
  const { data: tests = [] } = useSWR('tests', api.tests);

  const [search, setSearch] = useState('');
  const [attachFilter, setAttachFilter] = useState('');
  const [gradingFilter, setGradingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const attachOptions = useMemo(() => {
    const types = new Set();
    tests.forEach((tst) => {
      const target = tst.attach_target || '';
      if (target.startsWith('Lesson:')) types.add('Lesson');
      else if (target.startsWith('Chapter:')) types.add('Chapter');
    });
    return Array.from(types);
  }, [tests]);

  const filtered = useMemo(() => {
    const matches = tests.filter((tst) => {
      if (!matchesLocalizedSearch(tst, search, i18n.language)) return false;
      const target = tst.attach_target || '';
      if (attachFilter === 'Lesson' && !target.startsWith('Lesson:')) return false;
      if (attachFilter === 'Chapter' && !target.startsWith('Chapter:')) return false;
      if (gradingFilter && tst.grading_type !== gradingFilter) return false;
      if (statusFilter && tst.status !== statusFilter) return false;
      return true;
    });
    return sortTestsByCreatedDesc(matches);
  }, [tests, search, attachFilter, gradingFilter, statusFilter, i18n.language]);

  const { items, page, setPage, total, totalPages, rangeStart, rangeEnd } = usePagination(filtered, {
    pageSize: 10,
  });

  const clearFilters = () => {
    setSearch('');
    setAttachFilter('');
    setGradingFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const tabs = [
    { to: '/academy/tests', label: t('tests.tab'), active: location.pathname === '/academy/tests' },
    { to: '/academy/tests/pending', label: t('tests.pendingTab'), active: location.pathname.startsWith('/academy/tests/pending') },
  ];

  return (
    <div className={isMobile ? 'px-4 py-5 pb-8' : 'academy-page-wide'} data-testid="tests-list">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <h1 className={isMobile ? 'text-xl font-bold' : 'academy-title'}>{t('tests.title')}</h1>
        <Link to="/academy/tests/builder/new" className="btn-primary !text-xs shrink-0 self-start">
          <Plus size={14} /> {t('tests.createTest')}
        </Link>
      </div>

      <div className="flex border-b border-[var(--outline)]/40 mb-6">
        {tabs.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              tab.active
                ? 'border-[var(--brand-pink)] text-[var(--brand-pink)]'
                : 'border-transparent text-[var(--ink-muted)]'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="card-soft p-4 mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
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
            placeholder={t('tests.searchTitle')}
            className="input-field ltr:pl-9 rtl:pr-9 text-sm w-full"
          />
        </div>
        {!isMobile && (
          <>
            <select
              className="input-field !w-auto !min-w-[140px] text-sm"
              value={attachFilter}
              onChange={(e) => {
                setAttachFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">{t('tests.attachTarget')}: {t('common.all')}</option>
              {attachOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <select
              className="input-field !w-auto !min-w-[140px] text-sm"
              value={gradingFilter}
              onChange={(e) => {
                setGradingFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">{t('tests.gradingType')}: {t('common.all')}</option>
              <option value="Auto-graded">{t('tests.autoGraded')}</option>
              <option value="Manual">{t('tests.manualGraded')}</option>
            </select>
            <select
              className="input-field !w-auto !min-w-[120px] text-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">{t('tests.status')}: {t('common.all')}</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
            <button type="button" className="btn-outline-soft !text-xs shrink-0" onClick={clearFilters}>
              <Filter size={14} /> {t('tests.clearFilters')}
            </button>
          </>
        )}
      </div>

      <div className="space-y-4">
        {items.map((tst, i) => (
          <FadeIn key={tst.id} delay={i * 0.03}>
            <TestRow tst={tst} t={t} i18n={i18n} isMobile={isMobile} />
          </FadeIn>
        ))}
        {!items.length && (
          <div className="card-soft p-8 text-center text-sm text-[var(--ink-muted)]">{t('tests.noResults')}</div>
        )}
      </div>

      {total > 0 && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--ink-muted)]">
          <span>{t('tests.showingRange', { from: rangeStart, to: rangeEnd, total })}</span>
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
