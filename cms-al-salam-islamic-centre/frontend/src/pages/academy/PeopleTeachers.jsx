import React, { useMemo, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { Search, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { PeoplePagination } from '@/components/shared/PeoplePagination';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { localizedCourseName } from '@/lib/course';

const PERMISSION_PILL = {
  Teacher: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)] border-[var(--accent-orange-soft)]',
  'Lead Teacher':
    'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] border-[var(--accent-teal-soft)]',
  Assistant:
    'bg-[var(--accent-purple-tint)] text-[var(--accent-purple)] border-[var(--accent-purple-soft)]',
};

export default function PeopleTeachersPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: teachers = [] } = useSWR('teachers', api.teachers);
  const { data: communities = [] } = useSWR('communities', api.communities);

  const [search, setSearch] = useState('');
  const [communityFilter, setCommunityFilter] = useState('');
  const [permissionFilter, setPermissionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    return teachers.filter((tc) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        tc.name.toLowerCase().includes(q) ||
        tc.email?.toLowerCase().includes(q);
      const matchesCommunity =
        !communityFilter || (tc.communities || []).includes(communityFilter);
      const matchesPermission = !permissionFilter || tc.permission === permissionFilter;
      const matchesStatus = !statusFilter || tc.status === statusFilter;
      return matchesSearch && matchesCommunity && matchesPermission && matchesStatus;
    });
  }, [teachers, search, communityFilter, permissionFilter, statusFilter]);

  const { items, page, setPage, pageSize, setPageSize, total, totalPages, rangeStart, rangeEnd } =
    usePagination(filtered, { pageSize: 5 });

  const clearFilters = () => {
    setCommunityFilter('');
    setPermissionFilter('');
    setStatusFilter('');
    setSearch('');
    setPage(1);
  };

  const handleDeactivate = async (teacherId) => {
    try {
      await api.updateTeacherStatus(teacherId, 'Inactive');
      await mutate('teachers');
      toast.success(t('people.teacherDeactivated'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="people-teachers">
      <PeopleTabs
        titleKey="people.teachers"
        subtitleKey="people.teachersSubtitle"
        mobile={isMobile}
        action={
          <Link to="/academy/people/teacher-invites" className="btn-primary">
            <Plus size={14} /> {!isMobile && t('people.inviteTeacher')}
          </Link>
        }
      />

      <div className={isMobile ? 'px-4' : 'px-4 shell-lg:px-8'}>
        <div className="flex gap-3 items-center my-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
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
              placeholder={t('people.searchTeachers')}
              className="input-field ltr:pl-9 rtl:pr-9 text-sm"
            />
          </div>
          {!isMobile && (
            <div className="flex gap-2 flex-wrap">
              <select
                className="input-field !w-auto text-sm"
                value={communityFilter}
                onChange={(e) => {
                  setCommunityFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">{t('people.allCommunities')}</option>
                {communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="input-field !w-auto text-sm"
                value={permissionFilter}
                onChange={(e) => {
                  setPermissionFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">{t('people.allPermissions')}</option>
                <option value="Teacher">Teacher</option>
                <option value="Lead Teacher">Lead Teacher</option>
                <option value="Assistant">Assistant</option>
              </select>
              <select
                className="input-field !w-auto text-sm"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">{t('people.allStatuses')}</option>
                <option value="Active">{t('common.active')}</option>
                <option value="Inactive">{t('common.inactive')}</option>
              </select>
              <button type="button" className="btn-outline-soft !text-xs" onClick={clearFilters}>
                {t('people.clearFilters')}
              </button>
            </div>
          )}
        </div>

        {!isMobile && (
          <FadeIn delay={0.05} className="card-soft overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[var(--surface-container-low)] border-b border-[var(--outline)]/40 text-xs text-[var(--ink-soft)] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4 w-[30%]">{t('people.table.teacher')}</th>
                  <th className="px-6 py-4 w-[35%]">{t('people.table.assigned')}</th>
                  <th className="px-6 py-4 w-[15%]">{t('people.table.permissionLevel')}</th>
                  <th className="px-6 py-4 w-[10%]">{t('people.table.status')}</th>
                  <th className="px-6 py-4 w-[10%] text-right">{t('people.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--outline)]/30 text-sm">
                {items.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[var(--surface-container-low)]/40">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[var(--surface-container)] flex items-center justify-center font-bold border border-[var(--outline)]">
                          {tc.initials}
                        </div>
                        <div>
                          <div className="font-semibold">{tc.name}</div>
                          <div className="text-[var(--accent-blue)] text-sm">{tc.email}</div>
                          <div className="text-[var(--ink-soft)] text-xs">{tc.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2">
                        {(tc.community_objects || []).slice(0, 1).map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-md bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] text-xs font-medium"
                          >
                            {c.name}
                          </div>
                        ))}
                        <div className="flex items-center gap-2 flex-wrap">
                          {(tc.course_objects || []).slice(0, 2).map((co) => (
                            <div
                              key={co.id}
                              className="px-2.5 py-1 rounded-md bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] text-xs font-medium"
                            >
                              {localizedCourseName(co, i18n.language)}
                            </div>
                          ))}
                          {(tc.course_objects?.length || 0) > 2 && (
                            <span className="px-2 py-1 rounded-md border border-[var(--outline)] text-[var(--ink-soft)] text-xs">
                              +{tc.course_objects.length - 2}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium border ${
                          PERMISSION_PILL[tc.permission] || PERMISSION_PILL.Teacher
                        }`}
                      >
                        {tc.permission}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={tc.status} />
                      <div className="text-[10px] text-[var(--ink-soft)] mt-1">
                        {t('people.since')} {tc.since}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right align-top">
                      <div className="flex flex-col items-end gap-1">
                        <Link
                          to={`/academy/people/teachers/${tc.id}`}
                          className="text-xs px-3 py-1 border border-[var(--brand-pink)] text-[var(--brand-pink)] rounded-lg font-semibold hover:bg-[var(--brand-pink-tint)]"
                        >
                          {t('people.table.view')}
                        </Link>
                        {tc.status === 'Active' && (
                          <button
                            type="button"
                            className="text-xs px-3 py-1 text-[var(--brand-pink)] border border-[var(--brand-pink)] rounded-lg font-semibold hover:bg-[var(--brand-pink-tint)]"
                            onClick={() => handleDeactivate(tc.id)}
                          >
                            {t('teacherDetail.deactivate')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              label={t('people.teachers').toLowerCase()}
            />
          </FadeIn>
        )}

        {isMobile && (
          <div className="space-y-3 mt-2 pb-4">
            {items.map((tc) => (
              <Link
                key={tc.id}
                to={`/academy/people/teachers/${tc.id}`}
                className="card-soft p-3 flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-full bg-[var(--surface-container)] flex items-center justify-center font-bold text-sm">
                  {tc.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm">{tc.name}</div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">{tc.email}</div>
                  <span
                    className={`mt-1 inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                      PERMISSION_PILL[tc.permission] || PERMISSION_PILL.Teacher
                    }`}
                  >
                    {tc.permission}
                  </span>
                </div>
                <StatusPill status={tc.status} className="!text-[10px]" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
