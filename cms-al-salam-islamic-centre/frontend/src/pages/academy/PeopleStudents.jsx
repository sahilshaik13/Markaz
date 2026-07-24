import React, { useMemo, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Search, Download, Link2, SlidersHorizontal } from 'lucide-react';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { PeoplePagination } from '@/components/shared/PeoplePagination';
import { Avatar, CategoryPill, StatusPill, ProgressBar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { localizedCourseName } from '@/lib/course';

export default function PeopleStudentsPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: students = [] } = useSWR('students', api.students);
  const { data: communities = [] } = useSWR('communities', api.communities);

  const [search, setSearch] = useState('');
  const [communityFilter, setCommunityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q);
      const matchesCommunity = !communityFilter || s.community_id === communityFilter;
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesSearch && matchesCommunity && matchesStatus;
    });
  }, [students, search, communityFilter, statusFilter]);

  const { items, page, setPage, pageSize, setPageSize, total, totalPages, rangeStart, rangeEnd } =
    usePagination(filtered, { pageSize: 10 });

  const handleResend = async (studentId) => {
    try {
      const result = await api.resendAccessCode(studentId);
      await mutate('students');
      toast.success(t('people.codeResent', { code: result.access_code }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExport = () => {
    const rows = filtered.map((s) =>
      [s.name, s.email, s.community?.name, s.progress, s.status, s.last_active].join(',')
    );
    const csv = ['Name,Email,Community,Progress,Status,Last Active', ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('people.exported'));
  };

  return (
    <div data-testid="people-students">
      <PeopleTabs
        titleKey="people.students"
        subtitleKey="people.studentsSubtitle"
        mobile={isMobile}
        action={
          <div className="flex gap-2">
            {!isMobile && (
              <button type="button" className="btn-outline-soft" onClick={handleExport}>
                <Download size={14} /> {t('common.export')}
              </button>
            )}
            <Link to="/academy/people/student-invites" className="btn-primary">
              <Link2 size={14} /> {!isMobile && t('people.inviteStudent')}
            </Link>
          </div>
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
              placeholder={t('people.searchStudents')}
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
              <button type="button" className="btn-outline-soft !text-xs">
                <SlidersHorizontal size={12} /> {t('people.moreFilters')}
              </button>
            </div>
          )}
        </div>

        {!isMobile && (
          <FadeIn delay={0.05} className="card-soft overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-[var(--outline)]/40 bg-white text-[var(--ink-soft)] font-semibold text-xs tracking-wider uppercase">
              <div className="col-span-3">{t('people.table.student')}</div>
              <div className="col-span-2">{t('people.table.community')}</div>
              <div className="col-span-2">{t('people.table.courseProgress')}</div>
              <div className="col-span-1">{t('people.table.status')}</div>
              <div className="col-span-2">{t('people.table.lastActive')}</div>
              <div className="col-span-1">{t('people.table.accessCode')}</div>
              <div className="col-span-1 text-right">{t('people.table.actions')}</div>
            </div>
            <div className="divide-y divide-[var(--outline)]/30">
              {items.map((s) => (
                <div
                  key={s.id}
                  className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-[var(--surface-container-low)]/40"
                >
                  <div className="col-span-3 flex items-center gap-3">
                    <Avatar initials={s.initials} color={s.avatar_color} />
                    <div>
                      <div className="font-bold">{s.name}</div>
                      <div className="text-[var(--ink-muted)] text-xs">{s.email}</div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    {s.community && (
                      <CategoryPill label={s.community.name} color={s.community.color} />
                    )}
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm mb-1">
                      {s.course ? localizedCourseName(s.course, i18n.language) : '—'}
                    </div>
                    <div className="flex items-center gap-2">
                      <ProgressBar value={s.progress} color={s.community?.color || 'green'} />
                      <span className="text-xs text-[var(--ink-muted)] font-medium">
                        {s.progress}%
                      </span>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <StatusPill status={s.status} dot />
                  </div>
                  <div className="col-span-2 text-[var(--ink-muted)] text-sm">{s.last_active}</div>
                  <div className="col-span-1">
                    {s.access_code ? (
                      <>
                        <div className="text-[var(--accent-blue)] font-medium text-xs mb-0.5">
                          {s.access_code}
                        </div>
                        <button
                          type="button"
                          className="text-[var(--brand-pink)] text-xs hover:underline"
                          onClick={() => handleResend(s.id)}
                        >
                          {t('people.table.resend')}
                        </button>
                      </>
                    ) : (
                      <span className="text-[var(--ink-soft)]">—</span>
                    )}
                  </div>
                  <div className="col-span-1 text-right">
                    <Link
                      to={`/academy/people/students/${s.id}`}
                      className="px-4 py-1.5 border border-[var(--brand-pink)] text-[var(--brand-pink)] rounded-lg text-xs font-semibold hover:bg-[var(--brand-pink-tint)]"
                    >
                      {t('people.table.view')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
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
              label={t('people.students').toLowerCase()}
            />
          </FadeIn>
        )}

        {isMobile && (
          <div className="space-y-3 mt-2 pb-4">
            {items.map((s) => (
              <Link
                key={s.id}
                to={`/academy/people/students/${s.id}`}
                className="card-soft p-3 flex items-center gap-3"
              >
                <Avatar initials={s.initials} color={s.avatar_color} size={44} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-sm truncate">{s.name}</div>
                    <StatusPill status={s.status} className="!text-[10px]" />
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">{s.email}</div>
                  {s.course && (
                    <div className="mt-2">
                      <div className="text-[11px] text-[var(--ink-muted)] mb-1">
                        {localizedCourseName(s.course, i18n.language)} · {s.progress}%
                      </div>
                      <ProgressBar value={s.progress} color={s.community?.color || 'green'} />
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
