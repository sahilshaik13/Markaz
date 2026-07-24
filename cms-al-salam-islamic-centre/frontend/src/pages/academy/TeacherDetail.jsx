import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR, { mutate } from 'swr';
import { toast } from 'sonner';
import {
  Mail,
  Phone,
  ChevronLeft,
  BookOpen,
  Users,
  Video,
  Plus,
  X,
  Shield,
  BarChart3,
  FileText,
  ClipboardList,
  ChevronDown,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill } from '@/components/shared/Pills';
import { MetricCard } from '@/components/shared/MetricCard';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';
import { localizedCourseName } from '@/lib/course';
import { localizedCommunityName } from '@/lib/community';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';

export default function TeacherDetailPage() {
  const { teacherId } = useParams();
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: tc } = useSWR(['teacher', teacherId], () => api.teacher(teacherId));
  const { data: allCommunities = [] } = useSWR('communities', api.communities);

  const [communityDialogOpen, setCommunityDialogOpen] = useState(false);
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [selectedCourseCommunityId, setSelectedCourseCommunityId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [editingPermissions, setEditingPermissions] = useState(false);
  const [draftPermissions, setDraftPermissions] = useState({});
  const [saving, setSaving] = useState(false);

  const assignedCommunityIds = useMemo(
    () => new Set((tc?.assigned_communities || []).map((c) => c.id)),
    [tc?.assigned_communities]
  );
  const assignedCourseIds = useMemo(
    () => new Set((tc?.assigned_courses || []).map((c) => c.id)),
    [tc?.assigned_courses]
  );

  const availableCommunities = useMemo(
    () => allCommunities.filter((c) => !assignedCommunityIds.has(c.id)),
    [allCommunities, assignedCommunityIds]
  );

  const teacherCommunityIds = useMemo(
    () => (tc?.assigned_communities || []).map((c) => c.id),
    [tc?.assigned_communities]
  );

  const { data: communityCourses = [] } = useSWR(
    selectedCourseCommunityId ? ['courses', selectedCourseCommunityId] : null,
    () => api.courses(selectedCourseCommunityId)
  );

  const availableCourses = useMemo(
    () => communityCourses.filter((c) => !assignedCourseIds.has(c.id)),
    [communityCourses, assignedCourseIds]
  );

  const refreshTeacher = async () => {
    await mutate(['teacher', teacherId]);
    await mutate('teachers');
  };

  const handleDeactivate = async () => {
    try {
      await api.updateTeacherStatus(teacherId, 'Inactive');
      await refreshTeacher();
      toast.success(t('people.teacherDeactivated'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openCommunityDialog = () => {
    setSelectedCommunityId(availableCommunities[0]?.id || '');
    setCommunityDialogOpen(true);
  };

  const openCourseDialog = () => {
    const firstCommunity = teacherCommunityIds[0] || '';
    setSelectedCourseCommunityId(firstCommunity);
    setSelectedCourseId('');
    setCourseDialogOpen(true);
  };

  const handleAssignCommunity = async () => {
    if (!selectedCommunityId) return;
    setSaving(true);
    try {
      await api.assignTeacherCommunity(teacherId, selectedCommunityId);
      await refreshTeacher();
      setCommunityDialogOpen(false);
      toast.success(t('teacherDetail.communityAssigned'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveCommunity = async (communityId) => {
    try {
      await api.removeTeacherCommunity(teacherId, communityId);
      await refreshTeacher();
      toast.success(t('teacherDetail.communityRemoved'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAssignCourse = async () => {
    if (!selectedCourseId) return;
    setSaving(true);
    try {
      await api.assignTeacherCourse(teacherId, selectedCourseId);
      await refreshTeacher();
      setCourseDialogOpen(false);
      toast.success(t('teacherDetail.courseAssigned'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveCourse = async (courseId) => {
    try {
      await api.removeTeacherCourse(teacherId, courseId);
      await refreshTeacher();
      toast.success(t('teacherDetail.courseRemoved'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startEditingPermissions = () => {
    const flags = {};
    (tc?.permissions || []).forEach((p) => {
      flags[p.key] = p.enabled;
    });
    setDraftPermissions(flags);
    setEditingPermissions(true);
  };

  const cancelEditingPermissions = () => {
    setEditingPermissions(false);
    setDraftPermissions({});
  };

  const handleSavePermissions = async () => {
    setSaving(true);
    try {
      await api.updateTeacherPermissions(teacherId, draftPermissions);
      await refreshTeacher();
      setEditingPermissions(false);
      toast.success(t('teacherDetail.permissionsSaved'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!tc) return <div className="p-4">{t('common.loading')}</div>;

  const metrics = tc.metrics || {};

  return (
    <div className={isMobile ? 'pb-6' : 'academy-page-fluid'} data-testid="teacher-detail">
      {!isMobile && (
        <div className="max-w-[1200px] mx-auto mb-4 flex items-start justify-between">
          <div>
            <Breadcrumb
              items={[
                { label: t('nav.people'), to: '/academy/people/teachers' },
                { label: t('people.teachers'), to: '/academy/people/teachers' },
                { label: tc.name },
              ]}
            />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-primary !text-xs" onClick={openCourseDialog}>
              <Plus size={12} /> {t('teacherDetail.assignCourse')}
            </button>
            {tc.status === 'Active' && (
              <button
                type="button"
                className="btn-outline-soft !text-xs !text-[var(--brand-pink)]"
                onClick={handleDeactivate}
              >
                {t('teacherDetail.deactivate')}
              </button>
            )}
          </div>
        </div>
      )}

      {isMobile && (
        <div className="px-4 pt-4">
          <Link
            to="/academy/people/teachers"
            className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)]"
          >
            <ChevronLeft size={14} /> {t('common.back')}
          </Link>
        </div>
      )}

      <FadeIn className={`card-soft p-6 lg:p-8 ${isMobile ? 'mx-4 mt-2' : 'max-w-[1200px] mx-auto'}`}>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-24 h-24 rounded-full bg-[var(--surface-container)] flex items-center justify-center text-3xl font-bold border-2 border-[var(--outline)]/40 shrink-0">
            {tc.initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl lg:text-3xl font-bold">{tc.name}</h1>
              <StatusPill status={tc.status} dot />
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-[var(--ink-muted)]">
              <span className="flex items-center gap-1.5">
                <Mail size={13} /> {tc.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone size={13} /> {tc.phone}
              </span>
              <span>{tc.languages}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
              <div>
                <div className="text-[var(--ink-muted)] text-xs">{t('teacherDetail.role')}</div>
                <div className="font-semibold">{tc.role}</div>
              </div>
              <div>
                <div className="text-[var(--ink-muted)] text-xs">{t('teacherDetail.joinDate')}</div>
                <div className="font-semibold">{tc.since}</div>
              </div>
              <div>
                <div className="text-[var(--ink-muted)] text-xs">{t('teacherDetail.teacherId')}</div>
                <div className="font-semibold">{tc.teacher_ref}</div>
              </div>
              <div>
                <div className="text-[var(--ink-muted)] text-xs">{t('teacherDetail.timezone')}</div>
                <div className="font-semibold">{tc.timezone}</div>
              </div>
            </div>
          </div>
          {!isMobile && (
            <blockquote className="text-sm text-[var(--ink-muted)] italic border-l-2 border-[var(--brand-pink)] pl-4 max-w-xs">
              &ldquo;{tc.bio}&rdquo;
            </blockquote>
          )}
        </div>
      </FadeIn>

      <div
        className={`grid grid-cols-1 shell-lg:grid-cols-3 gap-4 shell-lg:gap-6 mt-6 ${
          isMobile ? 'px-4' : 'max-w-[1200px] mx-auto'
        }`}
      >
        <FadeIn delay={0.1} className="xl:col-span-2 space-y-6">
          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Users size={18} className="text-[var(--brand-sage)]" />
                {t('teacherDetail.assignedCommunities')}
              </h2>
              <button type="button" className="btn-outline-soft !text-xs" onClick={openCommunityDialog}>
                <Plus size={12} /> {t('common.addNew')}
              </button>
            </div>
            <div className="space-y-3">
              {(tc.assigned_communities || []).length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">{t('teacherDetail.noCommunities')}</p>
              ) : (
                tc.assigned_communities.map((c) => {
                  const cc = colorFor(c.color);
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between border-b border-[var(--outline)]/30 last:border-0 pb-3 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{ background: `${cc.soft}70`, color: cc.accent }}
                        >
                          <Users size={14} />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{c.name}</div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            {c.students_count} {t('teacherDetail.students')}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="p-1 text-[var(--ink-soft)] hover:text-[var(--brand-pink)]"
                        onClick={() => handleRemoveCommunity(c.id)}
                        aria-label={t('teacherDetail.removeCommunity')}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <BookOpen size={18} className="text-[var(--accent-blue)]" />
                {t('teacherDetail.assignedCourses')}
              </h2>
              <button type="button" className="btn-outline-soft !text-xs" onClick={openCourseDialog}>
                <Plus size={12} /> {t('teacherDetail.assignCourse')}
              </button>
            </div>
            <div className="space-y-3">
              {(tc.assigned_courses || []).length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">{t('teacherDetail.noCourses')}</p>
              ) : (
                tc.assigned_courses.map((co) => {
                  const cc = colorFor(co.color);
                  return (
                    <div key={co.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ background: `${cc.soft}70`, color: cc.accent }}
                        >
                          <BookOpen size={14} />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">
                            {localizedCourseName(co, i18n.language)}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)]">{co.community_name}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="p-1 text-[var(--ink-soft)] hover:text-[var(--brand-pink)]"
                        onClick={() => handleRemoveCourse(co.id)}
                        aria-label={t('teacherDetail.removeCourse')}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Video size={18} className="text-[var(--accent-orange)]" />
                {t('teacherDetail.liveClasses')}
              </h2>
              <Link
                to={`/academy/live/new?teacherId=${teacherId}${
                  tc.assigned_communities?.[0] ? `&communityId=${tc.assigned_communities[0].id}` : ''
                }`}
                className="btn-outline-soft !text-xs"
              >
                <Plus size={12} /> {t('teacherDetail.createClass')}
              </Link>
            </div>
            <div className="space-y-3">
              {(tc.live_classes || []).length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">{t('teacherDetail.noLiveClasses')}</p>
              ) : (
                tc.live_classes.map((lc) => (
                  <div
                    key={lc.id}
                    className="flex items-center justify-between gap-3 border-b border-[var(--outline)]/30 last:border-0 pb-3 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm">{lc.title}</div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {lc.community_name} · {lc.date}, {lc.time}
                      </div>
                    </div>
                    <StatusPill status={lc.status} className="!text-[10px] shrink-0" />
                    <Link
                      to={`/academy/live/${lc.id}?teacherId=${teacherId}`}
                      className="text-xs px-3 py-1 border border-[var(--brand-pink)] text-[var(--brand-pink)] rounded-lg font-semibold hover:bg-[var(--brand-pink-tint)] shrink-0"
                    >
                      {t('common.edit')}
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15} className="space-y-6">
          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Shield size={18} className="text-[var(--brand-pink)]" />
                {t('teacherDetail.permissions')}
              </h2>
              {!editingPermissions && (
                <button type="button" className="btn-outline-soft !text-xs" onClick={startEditingPermissions}>
                  {t('teacherDetail.editPermissions')}
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--ink-muted)] mb-4">{t('teacherDetail.permissionsDesc')}</p>
            <div className="grid grid-cols-1 gap-3">
              {(tc.permissions || []).map((p) => {
                const enabled = editingPermissions ? Boolean(draftPermissions[p.key]) : p.enabled;
                return (
                  <div
                    key={p.key}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg bg-[var(--surface-container-low)]/50"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm">{t(`teacherDetail.perm.${p.key}.label`)}</div>
                      <div className="text-xs text-[var(--ink-muted)]">{t(`teacherDetail.perm.${p.key}.desc`)}</div>
                    </div>
                    <Switch
                      checked={enabled}
                      disabled={!editingPermissions}
                      onCheckedChange={(checked) =>
                        setDraftPermissions((prev) => ({ ...prev, [p.key]: checked }))
                      }
                      className="data-[state=checked]:bg-[var(--brand-pink)] shrink-0 disabled:opacity-80 disabled:cursor-not-allowed"
                      aria-label={t(`teacherDetail.perm.${p.key}.label`)}
                    />
                  </div>
                );
              })}
            </div>
            {editingPermissions && (
              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[var(--outline)]/30">
                <button
                  type="button"
                  className="btn-outline-soft !text-xs"
                  onClick={cancelEditingPermissions}
                  disabled={saving}
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="button"
                  className="btn-primary !text-xs"
                  onClick={handleSavePermissions}
                  disabled={saving}
                >
                  {t('common.save')}
                </button>
              </div>
            )}
          </div>

          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <BarChart3 size={18} className="text-[var(--accent-teal)]" />
                {t('teacherDetail.activitySummary')}
              </h2>
              <select className="input-field !w-auto !py-1 !text-xs">
                <option>{t('teacherDetail.last30Days')}</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <MetricCard
                icon={FileText}
                value={metrics.lessons_created}
                label={t('teacherDetail.metrics.lessonsCreated')}
                accent="var(--brand-sage)"
                tint="var(--brand-sage-tint)"
              />
              <MetricCard
                icon={ClipboardList}
                value={metrics.tests_created}
                label={t('teacherDetail.metrics.testsCreated')}
                accent="var(--accent-blue)"
                tint="var(--accent-blue-tint)"
              />
              <MetricCard
                icon={Video}
                value={metrics.live_classes}
                label={t('teacherDetail.metrics.liveClasses')}
                accent="var(--accent-orange)"
                tint="var(--accent-orange-tint)"
              />
              <MetricCard
                icon={Users}
                value={metrics.students_taught}
                label={t('teacherDetail.metrics.studentsTaught')}
                accent="var(--brand-pink)"
                tint="var(--brand-pink-tint)"
                highlight
              />
            </div>
          </div>
        </FadeIn>
      </div>

      <Dialog open={communityDialogOpen} onOpenChange={setCommunityDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('teacherDetail.addCommunityTitle')}</DialogTitle>
            <DialogDescription>{t('teacherDetail.addCommunityDesc')}</DialogDescription>
          </DialogHeader>
          {availableCommunities.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">{t('teacherDetail.allCommunitiesAssigned')}</p>
          ) : (
            <div className="relative">
              <select
                className="input-field appearance-none pr-10"
                value={selectedCommunityId}
                onChange={(e) => setSelectedCommunityId(e.target.value)}
              >
                {availableCommunities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {localizedCommunityName(c, i18n.language)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
              />
            </div>
          )}
          <DialogFooter>
            <button
              type="button"
              className="btn-outline-soft"
              onClick={() => setCommunityDialogOpen(false)}
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={!selectedCommunityId || saving}
              onClick={handleAssignCommunity}
            >
              {t('common.addNew')}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={courseDialogOpen} onOpenChange={setCourseDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('teacherDetail.assignCourseTitle')}</DialogTitle>
            <DialogDescription>{t('teacherDetail.assignCourseDesc')}</DialogDescription>
          </DialogHeader>
          {teacherCommunityIds.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">{t('teacherDetail.assignCommunityFirst')}</p>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('invites.community')}</label>
                <div className="relative">
                  <select
                    className="input-field appearance-none pr-10"
                    value={selectedCourseCommunityId}
                    onChange={(e) => {
                      setSelectedCourseCommunityId(e.target.value);
                      setSelectedCourseId('');
                    }}
                  >
                    {(tc.assigned_communities || []).map((c) => (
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
              <div>
                <label className="block text-sm font-medium mb-1">{t('invites.course')}</label>
                <div className="relative">
                  <select
                    className="input-field appearance-none pr-10"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    disabled={!availableCourses.length}
                  >
                    <option value="">
                      {availableCourses.length
                        ? t('teacherDetail.selectCourse')
                        : t('teacherDetail.noCoursesAvailable')}
                    </option>
                    {availableCourses.map((c) => (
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
              </div>
            </div>
          )}
          <DialogFooter>
            <button type="button" className="btn-outline-soft" onClick={() => setCourseDialogOpen(false)}>
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={!selectedCourseId || saving}
              onClick={handleAssignCourse}
            >
              {t('teacherDetail.assignCourse')}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
