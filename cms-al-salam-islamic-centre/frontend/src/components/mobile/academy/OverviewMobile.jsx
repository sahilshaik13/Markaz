import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Video, ArrowRight, BookPlus, UserPlus, ClipboardCheck, AlertTriangle, Book } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { AreaChart, Area, XAxis, PieChart, Pie, Cell } from 'recharts';
import { FadeIn } from '@/components/shared/PageTransition';
import { ChartContainer } from '@/components/shared/ChartContainer';
import { OVERVIEW_STAT_CONFIG, OverviewKpiCard } from '@/components/shared/OverviewStatConfig';
import { OverviewSkeleton } from '@/components/shared/LoadingSkeletons';

export default function OverviewMobile() {
  const { t } = useTranslation();
  const { data, isLoading } = useSWR('overview', api.overviewStats);
  const stats = data || {};

  if (isLoading && !data) {
    return <OverviewSkeleton mobile />;
  }

  const KPIS = [
    { k: 'totalStudents', v: stats.total_students, d: t('overview.thisWeek', { count: stats.students_this_week || 0 }) },
    { k: 'activeCourses', v: stats.active_courses, d: t('overview.thisWeek', { count: stats.courses_this_week || 0 }) },
    { k: 'pendingGrading', v: stats.pending_grading, d: t('overview.needsReview'), cta: { to: '/academy/tests/pending', label: t('overview.reviewNow') } },
    { k: 'upcomingClasses', v: stats.upcoming_classes, d: t('overview.next7Days') },
  ];

  return (
    <div className="px-4 py-5" data-testid="overview-mobile">
      <h1 className="font-display font-bold text-xl tracking-[0.15em] uppercase mb-1">{t('overview.title')}</h1>
      <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1 mb-5">
        <Calendar size={12} /> May 12 - May 18, 2025
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5 items-stretch">
        {KPIS.map((c, i) => {
          const cfg = OVERVIEW_STAT_CONFIG.find((s) => s.key === c.k);
          return (
            <FadeIn key={c.k} delay={0} className="h-full">
              <OverviewKpiCard
                cfg={cfg}
                label={t(`overview.${c.k}`)}
                value={c.v}
                delta={c.d}
                cta={c.cta}
                compact
              />
            </FadeIn>
          );
        })}
      </div>

      <FadeIn delay={0} className="overview-card p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">{t('overview.studentProgress')}</h3>
        <ChartContainer height={160}>
            <AreaChart data={stats.progress_chart || []}>
              <defs>
                <linearGradient id="pmob" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#f494a3" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#f494a3" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} stroke="#76786D" />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#e87c80"
                strokeWidth={2.5}
                fill="url(#pmob)"
                dot={{ fill: '#e87c80', strokeWidth: 0, r: 3 }}
              />
            </AreaChart>
        </ChartContainer>
      </FadeIn>

      <FadeIn delay={0} className="overview-card p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">{t('overview.courseCompletion')}</h3>
        <div className="relative">
          <ChartContainer height={160}>
            <PieChart>
              <Pie
                data={stats.completion_segments || []}
                dataKey="value"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={3}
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
            <span className="text-2xl font-bold">{stats.completion_pct}%</span>
            <span className="text-[11px] text-[var(--ink-muted)]">Completed</span>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0}>
        <h3 className="font-semibold text-sm mb-3">{t('overview.quickLinks')}</h3>
        <div className="grid grid-cols-2 gap-3 mb-5">
          <Link to="/academy/communities" className="overview-card p-4 text-center">
            <BookPlus size={20} className="text-[#e87c80] mx-auto mb-2" />
            <span className="font-semibold text-xs text-[#e87c80]">{t('overview.addCourse')}</span>
          </Link>
          <Link to="/academy/people/student-invites" className="overview-card p-4 text-center">
            <UserPlus size={20} className="text-[var(--brand-sage)] mx-auto mb-2" />
            <span className="font-semibold text-xs text-[var(--brand-sage)]">{t('overview.inviteStudent')}</span>
          </Link>
          <Link to="/academy/live" className="overview-card p-4 text-center">
            <Video size={20} className="text-[var(--accent-blue)] mx-auto mb-2" />
            <span className="font-semibold text-xs text-[var(--accent-blue)]">{t('overview.createLiveClass')}</span>
          </Link>
          <Link to="/academy/tests/pending" className="overview-card p-4 text-center">
            <ClipboardCheck size={20} className="text-[var(--accent-orange)] mx-auto mb-2" />
            <span className="font-semibold text-xs text-[var(--accent-orange)]">{t('overview.reviewTests')}</span>
          </Link>
        </div>
      </FadeIn>

      <FadeIn delay={0} className="overview-card p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">{t('overview.recentFailures')}</h3>
        <div className="space-y-2">
          {(stats.recent_failures || []).map((f) => (
            <div key={f.id} className="flex items-start gap-2 p-3 rounded-xl border border-[var(--status-error-bg)] bg-[#fffaf9]">
              <AlertTriangle size={14} className="text-[var(--status-error-text)] mt-0.5" />
              <div className="flex-1">
                <div className="text-xs font-semibold">{f.title}</div>
                <div className="text-[10px] text-[var(--ink-soft)]">{f.when}</div>
              </div>
            </div>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}
