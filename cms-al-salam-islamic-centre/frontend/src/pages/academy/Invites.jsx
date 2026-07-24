import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useSWR, { mutate } from 'swr';
import { toast } from 'sonner';
import {
  Mail,
  ChevronDown,
  Users,
  BookOpen,
  Calendar,
  User,
  Send,
  Info,
  Link as LinkIcon,
  MoreHorizontal,
  Plus,
  Clock,
  Copy,
} from 'lucide-react';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { PeoplePagination } from '@/components/shared/PeoplePagination';
import { Avatar, StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { colorFor } from '@/lib/colors';
import { copyToClipboard } from '@/lib/inviteUtils';
import { localizedCourseName } from '@/lib/course';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

function defaultExpiryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

const InviteForm = ({ type = 'student', communities = [], courses = [], onCreated }) => {
  const { t, i18n } = useTranslation();
  const [target, setTarget] = useState('community');
  const [communityId, setCommunityId] = useState(communities[0]?.id || '');
  const [courseId, setCourseId] = useState('');
  const [expiresDate, setExpiresDate] = useState(defaultExpiryDate());
  const [maxUses, setMaxUses] = useState(type === 'teacher' ? 10 : 100);
  const [teacherName, setTeacherName] = useState('');
  const [teacherContact, setTeacherContact] = useState('');
  const [liveClassPermission, setLiveClassPermission] = useState(true);
  const [saving, setSaving] = useState(false);

  const communityCourses = useMemo(
    () => courses.filter((c) => c.community_id === communityId),
    [courses, communityId]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!communityId) {
      toast.error(t('invites.communityRequired'));
      scrollToRequiredField('invite-community');
      return;
    }
    setSaving(true);
    try {
      await api.createInvite({
        type,
        target_type: target === 'course' && courseId ? 'course' : 'community',
        community_id: communityId,
        course_id: target === 'course' && courseId ? courseId : null,
        expires_date: expiresDate,
        max_uses: maxUses,
        teacher_name: type === 'teacher' ? teacherName : null,
        teacher_contact: type === 'teacher' ? teacherContact : null,
        live_class_permission: type === 'teacher' ? liveClassPermission : null,
      });
      await mutate(type === 'student' ? 'student-invites' : 'teacher-invites');
      toast.success(t('invites.created'));
      setCourseId('');
      setTeacherName('');
      setTeacherContact('');
      onCreated?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {type === 'teacher' && (
        <>
          <div>
            <label className="block text-sm font-semibold mb-1">
              {t('invites.teacherName')}{' '}
              <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span>
            </label>
            <input
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder={t('invites.teacherNamePlaceholder')}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">{t('invites.teacherContact')}</label>
            <input
              value={teacherContact}
              onChange={(e) => setTeacherContact(e.target.value)}
              placeholder={t('invites.teacherContactPlaceholder')}
              className="input-field"
            />
          </div>
        </>
      )}

      {type === 'student' && (
        <div>
          <label className="block text-sm font-semibold mb-1">{t('invites.target')}</label>
          <div className="relative">
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="input-field appearance-none pr-10"
            >
              <option value="community">{t('invites.community')}</option>
              <option value="course">{t('invites.course')}</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
            />
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.targetHelp')}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold mb-1">{t('invites.community')}</label>
        <div className="relative">
          <div className="absolute inset-y-0 ltr:left-1 rtl:right-1 my-1 w-8 rounded-lg bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center">
            <Users size={12} />
          </div>
          <select
            value={communityId}
            data-field="invite-community"
            onChange={(e) => {
              setCommunityId(e.target.value);
              setCourseId('');
            }}
            className="input-field appearance-none ltr:pl-12 rtl:pr-12 pr-10"
          >
            {communities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
          />
        </div>
      </div>

      {(type === 'student' ? target === 'course' : true) && (
        <div>
          <label className="block text-sm font-semibold mb-1">
            {t('invites.course')}{' '}
            <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 ltr:left-1 rtl:right-1 my-1 w-8 rounded-lg bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center">
              <BookOpen size={12} />
            </div>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="input-field appearance-none ltr:pl-12 rtl:pr-12 pr-10"
            >
              <option value="">{t('invites.allCoursesInCommunity')}</option>
              {communityCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {localizedCourseName(c, i18n.language)}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
            />
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.courseHelp')}</p>
        </div>
      )}

      {type === 'teacher' && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface-container-low)]/50">
          <div>
            <div className="font-semibold text-sm">{t('invites.liveClassPermission')}</div>
            <div className="text-xs text-[var(--ink-muted)]">{t('invites.liveClassPermissionDesc')}</div>
          </div>
          <button
            type="button"
            onClick={() => setLiveClassPermission((v) => !v)}
            className={`w-10 h-6 rounded-full relative ${
              liveClassPermission ? 'bg-[var(--brand-pink)]' : 'bg-[var(--outline)]'
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${
                liveClassPermission ? 'right-1' : 'left-1'
              }`}
            />
          </button>
        </div>
      )}

      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-semibold mb-1">{t('invites.expiry')}</label>
          <div className="relative">
            <Calendar
              size={14}
              className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
            />
            <input
              type="date"
              value={expiresDate}
              onChange={(e) => setExpiresDate(e.target.value)}
              className="input-field ltr:pl-9 rtl:pr-9 text-sm"
            />
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.expiryHelp')}</p>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-semibold mb-1">{t('invites.maxUses')}</label>
          <div className="relative">
            <User
              size={14}
              className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
            />
            <input
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(Number(e.target.value))}
              className="input-field ltr:pl-9 rtl:pr-9 text-sm"
            />
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.maxUsesHelp')}</p>
        </div>
      </div>

      <div className="bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-soft)] rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-[var(--accent-blue)] mt-0.5 shrink-0" />
        <div>
          <p className="text-sm text-[var(--accent-blue)] font-semibold">
            {t(type === 'student' ? 'invites.studentInfo' : 'invites.teacherInfo')}
          </p>
          <p className="text-sm text-[var(--accent-blue)]/80 mt-1">
            {t(type === 'student' ? 'invites.studentInfoDesc' : 'invites.teacherInfoDesc')}
          </p>
        </div>
      </div>

      <button type="submit" className="btn-primary w-full !py-3" disabled={saving}>
        {type === 'teacher' ? <Plus size={14} /> : <Send size={14} />}
        {saving ? t('common.loading') : t('common.createInvite')}
      </button>
    </form>
  );
};

const InvitesPage = ({ type }) => {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const swrKey = type === 'student' ? 'student-invites' : 'teacher-invites';
  const { data: invites = [] } = useSWR(
    swrKey,
    type === 'student' ? api.studentInvites : api.teacherInvites
  );
  const { data: communities = [] } = useSWR('communities', api.communities);
  const { data: courses = [] } = useSWR(
    communities.length ? ['all-courses', communities.map((c) => c.id).join(',')] : null,
    async () => {
      const all = await Promise.all(communities.map((c) => api.courses(c.id)));
      return all.flat();
    }
  );

  const [statusFilter, setStatusFilter] = useState('');
  const filtered = useMemo(() => {
    if (!statusFilter) return invites;
    return invites.filter((i) => i.status === statusFilter);
  }, [invites, statusFilter]);

  const {
    items,
    page,
    setPage,
    pageSize,
    setPageSize,
    total,
    totalPages,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { pageSize: 5 });

  const handleCopy = async (inv) => {
    try {
      await copyToClipboard(inv.link);
      toast.success(t('invites.linkCopied'));
    } catch {
      toast.error(t('invites.copyFailed'));
    }
  };

  const handleExpire = async (id) => {
    try {
      await api.expireInvite(id);
      await mutate(swrKey);
      toast.success(t('invites.expiredSuccess'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid={`invites-${type}`}>
      <PeopleTabs
        titleKey={type === 'student' ? 'people.studentInvites' : 'people.teacherInvites'}
        subtitleKey={type === 'student' ? 'invites.studentSubtitle' : 'invites.teacherSubtitle'}
        mobile={isMobile}
        action={
          !isMobile ? (
            <button type="button" className="btn-primary" onClick={() => document.getElementById('invite-form')?.scrollIntoView()}>
              <Plus size={14} /> {t('common.createInvite')}
            </button>
          ) : null
        }
      />

      <div className={`flex gap-4 shell-lg:gap-6 ${isMobile ? 'flex-col px-4 pb-4' : 'px-4 shell-lg:px-8 pb-6 shell-lg:pb-8'}`}>
        <FadeIn
          delay={0.05}
          id="invite-form"
          className={`${isMobile ? 'w-full' : 'w-[420px]'} shrink-0 card-soft p-6`}
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center">
              <Mail size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {type === 'teacher' ? t('invites.createTeacherInvite') : t('invites.createNew')}
              </h3>
              <p className="text-sm text-[var(--ink-muted)]">
                {t(type === 'student' ? 'invites.studentSubtitle' : 'invites.teacherSubtitle')}
              </p>
            </div>
          </div>
          <InviteForm type={type} communities={communities} courses={courses} />
        </FadeIn>

        <FadeIn delay={0.1} className="flex-1 card-soft min-h-[400px] flex flex-col">
          <div className="px-6 py-5 border-b border-[var(--outline)]/40 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <LinkIcon size={18} className="text-[var(--brand-pink)]" />
                {t('invites.activeLinks')}
              </h3>
              <p className="text-sm text-[var(--ink-muted)] mt-1">
                {t(type === 'student' ? 'invites.activeLinksDesc' : 'invites.activeLinksDescTeacher')}
              </p>
            </div>
            <select
              className="input-field !w-auto !py-1.5 !text-xs"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">{t('invites.allStatus')}</option>
              <option value="Active">{t('common.active')}</option>
              <option value="Expiring Soon">{t('invites.expiringSoon')}</option>
              <option value="Expired">{t('common.expired')}</option>
            </select>
          </div>

          {!isMobile ? (
            <div className="overflow-x-auto flex-1">
              <table className="w-full">
                <thead className="bg-[var(--surface-container-low)]/40 text-xs text-[var(--ink-soft)] uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      {type === 'teacher' ? t('invites.teacher') : t('invites.target')}
                    </th>
                    <th className="px-6 py-4 text-left">{t('invites.details')}</th>
                    <th className="px-6 py-4 text-left">{t('invites.expires')}</th>
                    <th className="px-6 py-4 text-center">{t('invites.uses')}</th>
                    <th className="px-6 py-4 text-center">{t('people.table.status')}</th>
                    <th className="px-6 py-4 text-right">{t('people.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--outline)]/30 text-sm">
                  {items.map((inv) => {
                    const isExpired = inv.status === 'Expired';
                    const c = inv.community ? colorFor(inv.community.color) : colorFor('green');
                    return (
                      <tr
                        key={inv.id}
                        className={`hover:bg-[var(--surface-container-low)]/40 ${isExpired ? 'opacity-60' : ''}`}
                      >
                        <td className="px-6 py-4">
                          {type === 'teacher' ? (
                            <div className="flex items-center gap-3">
                              <Avatar
                                initials={
                                  (inv.teacher_name || inv.community?.name || 'T')
                                    .split(' ')
                                    .map((w) => w[0])
                                    .join('')
                                    .slice(0, 2)
                                }
                                color="teal"
                                size={40}
                              />
                              <div>
                                <div className="font-bold">{inv.teacher_name || t('invites.openInvite')}</div>
                                <div className="text-[var(--ink-muted)] text-xs">
                                  {inv.teacher_contact || '—'}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                style={{ background: `${c.soft}70`, color: c.accent }}
                              >
                                {inv.target_type === 'course' ? (
                                  <BookOpen size={14} />
                                ) : (
                                  <Users size={14} />
                                )}
                              </div>
                              <div>
                                <div className="font-bold capitalize text-[var(--ink)]">
                                  {inv.target_type}
                                </div>
                                <div className="text-[var(--ink-muted)] text-xs">
                                  {inv.course
                                    ? localizedCourseName(inv.course, i18n.language)
                                    : inv.community?.name}
                                </div>
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {type === 'teacher' ? (
                            <div className="flex flex-wrap gap-1.5">
                              {inv.community && (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] text-xs">
                                  {inv.community.name}
                                </span>
                              )}
                              {inv.course && (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] text-xs">
                                  {localizedCourseName(inv.course, i18n.language)}
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded-md text-xs ${
                                  inv.live_class_permission
                                    ? 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]'
                                    : 'bg-[var(--surface-container)] text-[var(--ink-muted)]'
                                }`}
                              >
                                {inv.live_class_permission
                                  ? t('invites.liveClassesEnabled')
                                  : t('invites.liveClassesDisabled')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[var(--ink-muted)]">
                              {inv.target_type === 'course'
                                ? t('invites.onlyCourse')
                                : t('invites.allCourses')}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div>{inv.expires}</div>
                          <div
                            className={`text-xs ${
                              isExpired
                                ? 'text-[var(--status-error-text)] font-medium'
                                : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            {isExpired
                              ? t('common.expired')
                              : t('invites.daysLeft', { count: inv.days_left })}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {inv.uses} / {inv.max_uses}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <StatusPill status={inv.status} />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isExpired}
                              onClick={() => handleCopy(inv)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                                isExpired
                                  ? 'opacity-50 cursor-not-allowed text-[var(--ink-soft)] border border-[var(--outline)]'
                                  : 'text-[var(--brand-pink)] border border-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)]'
                              }`}
                            >
                              <Copy size={11} /> {t('common.copyLink')}
                            </button>
                            {!isExpired && (
                              <button
                                type="button"
                                onClick={() => handleExpire(inv.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--outline)] text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]"
                              >
                                <Clock size={11} /> {t('invites.expire')}
                              </button>
                            )}
                            <button type="button" className="p-1.5 hover:bg-[var(--surface-container-low)] rounded-lg">
                              <MoreHorizontal size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 space-y-3 flex-1">
              {items.map((inv) => {
                const c = inv.community ? colorFor(inv.community.color) : colorFor('green');
                return (
                  <div key={inv.id} className="card-soft p-3">
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: `${c.soft}70`, color: c.accent }}
                      >
                        {inv.target_type === 'course' ? <BookOpen size={14} /> : <Users size={14} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm">
                          {inv.teacher_name || inv.course?.name || inv.community?.name}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {inv.uses}/{inv.max_uses} · {inv.expires}
                        </div>
                      </div>
                      <StatusPill status={inv.status} className="!text-[10px]" />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(inv)}
                      className="btn-outline-soft !text-xs w-full"
                    >
                      <Copy size={11} /> {t('common.copyLink')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <PeoplePagination
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            total={total}
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            label={t('invites.invitesLabel')}
          />
        </FadeIn>
      </div>
    </div>
  );
};

export const StudentInvitesPage = () => <InvitesPage type="student" />;
export const TeacherInvitesPage = () => <InvitesPage type="teacher" />;
export default StudentInvitesPage;
