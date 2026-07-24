import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR, { mutate } from 'swr';
import { toast } from 'sonner';
import {
  Phone,
  Mail,
  KeyRound,
  UserMinus,
  ChevronLeft,
  CheckCircle2,
  BookOpen,
  ClipboardCheck,
  TrendingUp,
  Video,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { Avatar, ProgressBar, StatusPill } from '@/components/shared/Pills';
import { MetricCard } from '@/components/shared/MetricCard';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';

export default function StudentDetailPage() {
  const { studentId } = useParams();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: s } = useSWR(['student', studentId], () => api.student(studentId));

  if (!s) return <div className="p-4">{t('common.loading')}</div>;

  const handleIssueCode = async () => {
    try {
      await api.issueAccessCode(studentId);
      await mutate(['student', studentId]);
      await mutate('students');
      toast.success(t('studentDetail.codeIssued'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveAccess = async () => {
    try {
      await api.updateStudentStatus(studentId, 'Inactive');
      await mutate(['student', studentId]);
      await mutate('students');
      toast.success(t('studentDetail.accessRemoved'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const metrics = s.metrics || {};

  return (
    <div className={isMobile ? 'pb-6' : 'academy-page-fluid'} data-testid="student-detail">
      {!isMobile && (
        <div className="max-w-[1200px] mx-auto mb-4">
          <Breadcrumb
            items={[
              { label: t('nav.people'), to: '/academy/people' },
              { label: t('people.students'), to: '/academy/people' },
              { label: s.name },
            ]}
          />
        </div>
      )}

      {isMobile && (
        <div className="px-4 pt-4">
          <Link
            to="/academy/people"
            className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-3"
          >
            <ChevronLeft size={14} /> {t('common.back')}
          </Link>
        </div>
      )}

      <FadeIn>
        <div
          className={`card-soft p-6 lg:p-8 flex flex-col lg:flex-row gap-8 ${
            isMobile ? 'mx-4' : 'max-w-[1200px] mx-auto'
          }`}
        >
          <div className="flex items-start gap-4 flex-1">
            <Avatar initials={s.initials} color={s.avatar_color} size={isMobile ? 70 : 96} />
            <div className="flex flex-col gap-3">
              <h1 className={isMobile ? 'text-xl font-bold' : 'academy-title'}>{s.name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--ink-muted)]">
                <span className="flex items-center gap-1.5">
                  <Phone size={13} /> {s.phone}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail size={13} /> {s.email}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill pill-info">
                  {t('studentDetail.language')}: {s.language}
                </span>
                <span className="pill pill-pink">
                  {t('studentDetail.gender')}: {s.gender}
                </span>
                <StatusPill status={s.status} dot />
              </div>
            </div>
          </div>
          {!isMobile && (
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-8 gap-y-3 text-sm min-w-[250px] lg:border-l lg:border-[var(--outline)]/40 lg:pl-8">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.joinedOn')}</span>
                <span className="font-medium">{s.joined}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.lastActive')}</span>
                <span className="font-medium">{s.last_active}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.accessCode')}</span>
                <span className="font-medium">
                  {s.access_code || '—'}
                  {s.code_type && (
                    <span className="text-[var(--brand-sage)] text-xs ml-1">({s.code_type})</span>
                  )}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.codeExpires')}</span>
                <span className="font-medium">{s.code_expires || '—'}</span>
              </div>
            </div>
          )}
          {!isMobile && (
            <div className="flex gap-2 self-start">
              <button type="button" className="btn-primary !text-xs" onClick={handleIssueCode}>
                <KeyRound size={12} /> {t('studentDetail.issueCode')}
              </button>
              <button
                type="button"
                className="btn-outline-soft !text-xs !text-[var(--brand-pink)] !border-[var(--brand-pink)]"
                onClick={handleRemoveAccess}
              >
                <UserMinus size={12} /> {t('studentDetail.removeAccess')}
              </button>
            </div>
          )}
        </div>
      </FadeIn>

      {!isMobile && (
        <FadeIn delay={0.08} className="max-w-[1200px] mx-auto mt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon={BookOpen}
              value={metrics.courses_enrolled}
              label={t('studentDetail.metrics.coursesEnrolled')}
              accent="var(--brand-sage)"
              tint="var(--brand-sage-tint)"
            />
            <MetricCard
              icon={TrendingUp}
              value={`${metrics.avg_progress}%`}
              label={t('studentDetail.metrics.avgProgress')}
              accent="var(--accent-blue)"
              tint="var(--accent-blue-tint)"
            />
            <MetricCard
              icon={ClipboardCheck}
              value={`${metrics.tests_passed}/${metrics.tests_taken}`}
              label={t('studentDetail.metrics.testsPassed')}
              accent="var(--accent-orange)"
              tint="var(--accent-orange-tint)"
            />
            <MetricCard
              icon={Video}
              value={`${metrics.attendance_rate}%`}
              label={t('studentDetail.metrics.attendance')}
              accent="var(--brand-pink)"
              tint="var(--brand-pink-tint)"
              highlight
            />
          </div>
        </FadeIn>
      )}

      <div
        className={`grid grid-cols-1 shell-lg:grid-cols-3 gap-4 shell-lg:gap-6 mt-6 ${
          isMobile ? 'px-4' : 'max-w-[1200px] mx-auto'
        }`}
      >
        <FadeIn delay={0.1} className="xl:col-span-2 space-y-6">
          <div className="card-soft p-6">
            <h2 className="text-lg font-bold mb-6">{t('studentDetail.enrolled')}</h2>
            <div className="divide-y divide-[var(--outline)]/30">
              {(s.enrollments || []).map((e, i) => {
                const cc = colorFor(e.color);
                return (
                  <div key={i} className="flex items-center justify-between py-4 first:pt-0">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                        style={{ background: `${cc.soft}70`, color: cc.accent }}
                      >
                        •
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm truncate">{e.community}</h4>
                        <p className="text-xs text-[var(--ink-muted)]">{e.course}</p>
                      </div>
                    </div>
                    <div className="w-32 px-4">
                      <div className="text-xs mb-1 font-medium" style={{ color: cc.accent }}>
                        {e.progress}%
                      </div>
                      <ProgressBar value={e.progress} color={e.color} />
                    </div>
                    {e.course_id && (
                      <Link
                        to={`/academy/communities/${e.community_id}/courses/${e.course_id}`}
                        className="px-3 py-1.5 border border-[var(--brand-pink)] text-[var(--brand-pink)] rounded-md text-xs font-medium hover:bg-[var(--brand-pink-tint)]"
                      >
                        {t('people.table.view')}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card-soft p-6">
            <h2 className="text-lg font-bold mb-4">{t('studentDetail.testHistory')}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-[var(--ink-muted)] uppercase border-b border-[var(--outline)]/30">
                  <tr>
                    <th className="py-3 text-left">{t('studentDetail.testName')}</th>
                    <th className="py-3 text-left">{t('studentDetail.course')}</th>
                    <th className="py-3 text-left">{t('studentDetail.attemptedOn')}</th>
                    <th className="py-3 text-left">{t('studentDetail.score')}</th>
                    <th className="py-3 text-left">{t('studentDetail.result')}</th>
                    <th className="py-3 text-left">{t('studentDetail.grading')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--outline)]/30">
                  {(s.test_history || []).map((h, i) => (
                    <tr key={i}>
                      <td className="py-3 font-medium">{h.test}</td>
                      <td className="py-3 text-[var(--ink-muted)]">{h.course}</td>
                      <td className="py-3 text-[var(--ink-muted)]">{h.date}</td>
                      <td className="py-3">{h.score}</td>
                      <td className="py-3">
                        <StatusPill status={h.result} />
                      </td>
                      <td className="py-3 text-[var(--ink-muted)]">{h.grading}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.16} className="space-y-6">
          <div className="card-soft p-6">
            <h2 className="text-lg font-bold mb-4">{t('studentDetail.accessStatus')}</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.accessType')}</span>
                <span className="pill pill-success">{s.code_type || t('studentDetail.permanent')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.accessCode')}</span>
                <span className="font-medium">{s.access_code || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">{t('studentDetail.codeExpires')}</span>
                <span className="font-medium">{s.code_expires || '—'}</span>
              </div>
              <hr className="border-[var(--outline)]/30 my-2" />
              {[
                ['canLogin', t('studentDetail.canLogin'), s.permissions?.can_login],
                ['canJoinLive', t('studentDetail.canJoinLive'), s.permissions?.can_join_live],
                ['canTakeTests', t('studentDetail.canTakeTests'), s.permissions?.can_take_tests],
              ].map(([k, label, enabled]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">{label}</span>
                  <div
                    className={`flex items-center font-medium ${
                      enabled ? 'text-[var(--brand-sage)]' : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    <CheckCircle2 size={14} className="mr-1.5" />
                    {enabled ? t('common.yes') : t('common.no')}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card-soft p-6">
            <h2 className="text-lg font-bold mb-4">{t('studentDetail.studentDetails')}</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)] w-1/3">{t('studentDetail.fullName')}</span>
                <span className="font-medium text-right flex-1">{s.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)] w-1/3">{t('studentDetail.dob')}</span>
                <span className="text-[var(--accent-blue)] text-right flex-1">{s.dob || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)] w-1/3">{t('studentDetail.country')}</span>
                <span className="text-[var(--accent-blue)] text-right flex-1">{s.country}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)] w-1/3">{t('studentDetail.parent')}</span>
                <span className="text-[var(--accent-blue)] text-right flex-1">{s.parent || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-muted)] w-1/3">{t('studentDetail.notes')}</span>
                <span className="font-medium text-right flex-1">{s.notes || '—'}</span>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
