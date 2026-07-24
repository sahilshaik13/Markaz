import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Calendar,
  Download,
  ChevronDown,
  ClipboardList,
  Video,
  ArrowRight,
  BookPlus,
  UserPlus,
  ClipboardCheck,
  AlertTriangle,
  UserPlus as UserPlusIcon,
  Book,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { XAxis, YAxis, Tooltip, Area, AreaChart, PieChart, Pie, Cell } from 'recharts';
import { FadeIn } from '@/components/shared/PageTransition';
import { ChartContainer } from '@/components/shared/ChartContainer';
import { OVERVIEW_STAT_CONFIG, OverviewKpiCard } from '@/components/shared/OverviewStatConfig';

const ACTIVITY_STYLES = {
  green: 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]',
  blue: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]',
  pink: 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]',
  orange: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]',
};

function ActivityIcon({ type }) {
  const cls = 'w-8 h-8 rounded-full flex items-center justify-center shrink-0';
  if (type === 'book') return <div className={`${cls} ${ACTIVITY_STYLES.green}`}><Book size={14} /></div>;
  if (type === 'user-plus') return <div className={`${cls} ${ACTIVITY_STYLES.blue}`}><UserPlusIcon size={14} /></div>;
  if (type === 'clipboard') return <div className={`${cls} ${ACTIVITY_STYLES.pink}`}><ClipboardList size={14} /></div>;
  if (type === 'video') return <div className={`${cls} ${ACTIVITY_STYLES.orange}`}><Video size={14} /></div>;
  return <div className={`${cls} ${ACTIVITY_STYLES.green}`}><Book size={14} /></div>;
}

export default function OverviewDesktop() {
  const { t } = useTranslation();
  const { data, isLoading } = useSWR('overview', api.overviewStats);
  const stats = data || {};

  const cards = [
    { value: stats.total_students, label: t('overview.totalStudents'), delta: t('overview.thisWeek', { count: stats.students_this_week || 0 }), key: 'totalStudents' },
    { value: stats.active_courses, label: t('overview.activeCourses'), delta: t('overview.thisWeek', { count: stats.courses_this_week || 0 }), key: 'activeCourses' },
    { value: stats.pending_grading, label: t('overview.pendingGrading'), delta: t('overview.needsReview'), key: 'pendingGrading', cta: { to: '/academy/tests/pending', label: t('overview.reviewNow') } },
    { value: stats.upcoming_classes, label: t('overview.upcomingClasses'), delta: t('overview.next7Days'), key: 'upcomingClasses' },
  ];

  if (isLoading && !data) {
    return (
      <div className="academy-page-fluid animate-pulse" data-testid="overview-desktop-skeleton" aria-hidden="true">
        <div className="h-8 w-64 bg-[var(--outline)]/40 rounded mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 shell-lg:grid-cols-4 gap-4 shell-lg:gap-6 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="overview-card h-28 bg-white/80" />
          ))}
        </div>
        <div className="grid grid-cols-1 shell-lg:grid-cols-12 gap-4">
          <div className="overview-card shell-lg:col-span-6 h-64" />
          <div className="overview-card shell-lg:col-span-3 h-64" />
          <div className="overview-card shell-lg:col-span-3 h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="academy-page-fluid" data-testid="overview-desktop">
      {/* Header */}
      <div className="flex flex-col gap-4 shell-lg:flex-row shell-lg:items-center shell-lg:justify-between mb-6 shell-lg:mb-8">
        <h1 className="font-display font-bold text-xl shell-lg:text-2xl tracking-[0.12em] shell-lg:tracking-[0.18em] uppercase text-[var(--ink)]" data-testid="overview-title">
          {t('overview.title')}
        </h1>
        <div className="flex flex-wrap items-center gap-2 shell-lg:gap-3">
          <button
            type="button"
            className="flex items-center gap-2 bg-white border border-[var(--outline)]/60 rounded-xl px-4 py-2 text-sm text-[var(--ink-muted)] hover:bg-[var(--surface-container)] transition-colors"
          >
            <Calendar size={14} />
            <span className="font-medium">May 12 - May 18, 2025</span>
            <ChevronDown size={12} className="opacity-60" />
          </button>
          <button type="button" className="btn-export">
            <Download size={16} />
            {t('common.export')}
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 shell-lg:grid-cols-4 gap-4 shell-lg:gap-6 mb-6 items-stretch">
        {cards.map((c, i) => {
          const cfg = OVERVIEW_STAT_CONFIG.find((s) => s.key === c.key);
          return (
            <FadeIn key={c.key} delay={0} className="h-full">
              <OverviewKpiCard cfg={cfg} label={c.label} value={c.value} delta={c.delta} cta={c.cta} />
            </FadeIn>
          );
        })}
      </div>

      {/* Charts + Recent Failures */}
      <div className="grid grid-cols-1 shell-lg:grid-cols-12 gap-4 shell-lg:gap-6 mb-6">
        <FadeIn delay={0} className="overview-card p-5 shell-lg:p-6 shell-lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-[var(--ink)]">{t('overview.studentProgress')}</h3>
            <button
              type="button"
              className="flex items-center gap-1 text-xs text-[var(--ink-muted)] border border-[var(--outline)]/60 rounded-lg px-3 py-1.5 bg-white hover:bg-[var(--surface-container)] transition-colors"
            >
              This Week <ChevronDown size={10} />
            </button>
          </div>
          <ChartContainer height={250}>
              <AreaChart data={stats.progress_chart || []}>
                <defs>
                  <linearGradient id="prog" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#f494a3" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#f494a3" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="#76786D" fontSize={12} dy={8} />
                <YAxis tickLine={false} axisLine={false} stroke="#76786D" fontSize={12} width={40} />
                <Tooltip cursor={{ stroke: '#f494a3', strokeWidth: 1, strokeDasharray: '3 3' }} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#e87c80"
                  strokeWidth={2.5}
                  fill="url(#prog)"
                  dot={{ fill: '#e87c80', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 5, fill: '#e87c80' }}
                />
              </AreaChart>
          </ChartContainer>
        </FadeIn>

        <FadeIn delay={0} className="overview-card p-5 shell-lg:p-6 shell-lg:col-span-3 flex flex-col">
          <h3 className="font-semibold text-[var(--ink)] mb-6">{t('overview.courseCompletion')}</h3>
          <div className="relative">
            <ChartContainer height={250}>
              <PieChart>
                <Pie
                  data={stats.completion_segments || []}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                  startAngle={90}
                  endAngle={-270}
                >
                  {(stats.completion_segments || []).map((seg, idx) => (
                    <Cell key={idx} fill={seg.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="academy-title text-[var(--ink)]">{stats.completion_pct}%</span>
              <span className="text-xs text-[var(--ink-muted)] font-medium">Completed</span>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0} className="overview-card p-5 shell-lg:p-6 shell-lg:col-span-3 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--ink)]">{t('overview.recentFailures')}</h3>
            <a href="#failures" className="text-xs font-semibold text-[#e87c80] hover:text-[var(--brand-pink)] inline-flex items-center gap-1 transition-colors">
              {t('common.viewAll')} <ArrowRight size={12} />
            </a>
          </div>
          <div className="space-y-3 flex-1">
            {(stats.recent_failures || []).map((f) => (
              <div
                key={f.id}
                className="flex items-start gap-3 p-3 rounded-xl border border-[var(--status-error-bg)] bg-[#fffaf9]"
              >
                <AlertTriangle size={16} className="text-[var(--status-error-text)] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">{f.title}</p>
                  <p className="text-[11px] text-[var(--ink-soft)] mt-0.5">{f.when}</p>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>

      {/* Quick Links + Recent Activity */}
      <div className="grid grid-cols-1 shell-lg:grid-cols-2 gap-4 shell-lg:gap-6">
        <FadeIn delay={0} className="overview-card p-6">
          <h3 className="font-semibold text-[var(--ink)] mb-6">{t('overview.quickLinks')}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              to="/academy/communities"
              className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--brand-pink-tint)] hover:bg-[var(--brand-pink-soft)]/60 border border-[var(--brand-pink-soft)]/50 transition-all text-center group"
            >
              <BookPlus size={24} className="text-[#e87c80] mb-3 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-[#e87c80] text-sm">{t('overview.addCourse')}</span>
            </Link>
            <Link
              to="/academy/people/student-invites"
              className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--brand-sage-tint)] hover:bg-[var(--brand-sage-soft)]/60 border border-[var(--brand-sage-soft)]/50 transition-all text-center group"
            >
              <UserPlus size={24} className="text-[var(--brand-sage)] mb-3 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-[var(--brand-sage)] text-sm">{t('overview.inviteStudent')}</span>
            </Link>
            <Link
              to="/academy/live"
              className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--accent-blue-tint)] hover:bg-[var(--accent-blue-soft)]/60 border border-[var(--accent-blue-soft)]/50 transition-all text-center group"
            >
              <Video size={24} className="text-[var(--accent-blue)] mb-3 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-[var(--accent-blue)] text-sm">{t('overview.createLiveClass')}</span>
            </Link>
            <Link
              to="/academy/tests/pending"
              className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--accent-orange-tint)] hover:bg-[var(--accent-orange-soft)]/60 border border-[var(--accent-orange-soft)]/50 transition-all text-center group"
            >
              <ClipboardCheck size={24} className="text-[var(--accent-orange)] mb-3 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-[var(--accent-orange)] text-sm">{t('overview.reviewTests')}</span>
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={0} className="overview-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--ink)]">{t('overview.recentActivity')}</h3>
            <a href="#activity" className="text-xs font-semibold text-[#e87c80] hover:text-[var(--brand-pink)] inline-flex items-center gap-1 transition-colors">
              {t('common.viewAll')} <ArrowRight size={12} />
            </a>
          </div>
          <div className="space-y-4 flex-1">
            {(stats.recent_activity || []).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <ActivityIcon type={a.icon} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--ink)] truncate">{a.text}</p>
                  <p className="text-[11px] text-[var(--ink-soft)]">by {a.by}</p>
                </div>
                <span className="text-[11px] text-[var(--ink-soft)] shrink-0">{a.when}</span>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
