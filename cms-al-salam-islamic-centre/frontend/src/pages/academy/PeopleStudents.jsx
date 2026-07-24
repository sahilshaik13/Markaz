import React, { useMemo, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Search, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { PeoplePagination } from '@/components/shared/PeoplePagination';
import { ProgressBar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { TableSkeleton } from '@/components/shared/LoadingSkeletons';

export default function PeopleStudentsPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data, error, isLoading } = useSWR('students', api.students);
  const students = useMemo(() => data || [], [data]);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (students || []).filter((s) => {
      if (!q) return true;
      return (
        (s.name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.community_label || '').toLowerCase().includes(q)
      );
    });
  }, [students, search]);

  const { items, page, setPage, pageSize, setPageSize, total, totalPages, rangeStart, rangeEnd } =
    usePagination(filtered, { pageSize: 10 });

  const handleDelete = async (student) => {
    const label = student.name || student.email || student.id;
    if (!window.confirm(t('people.deleteStudentConfirm', { name: label }))) return;
    setDeletingId(student.id);
    try {
      await api.deleteStudent(student.id);
      await mutate('students');
      toast.success(t('people.studentDeleted'));
    } catch (err) {
      toast.error(err?.response?.data?.detail || err.message || t('people.deleteFailed'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div data-testid="people-students">
      <PeopleTabs
        titleKey="people.students"
        subtitleKey="people.studentsListSubtitle"
        mobile={isMobile}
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
              className="input-field ltr:pl-9 rtl:pr-9 w-full"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-[var(--status-error-text)] mb-3">
            {error.message || t('people.loadFailed')}
          </p>
        )}

        {isLoading && !data ? (
          <TableSkeleton />
        ) : (
        <FadeIn className="bg-white border border-[var(--outline)]/50 rounded-2xl overflow-hidden">
          {isMobile ? (
            <ul className="divide-y divide-[var(--outline)]/40">
              {items.map((s) => (
                <li key={s.id} className="p-4 space-y-2">
                  <div className="flex justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{s.name}</p>
                      <p className="text-xs text-[var(--ink-muted)] truncate">{s.email}</p>
                    </div>
                    <button
                      type="button"
                      className="btn-outline-soft !text-xs !text-[var(--status-error-text)] shrink-0"
                      disabled={deletingId === s.id}
                      onClick={() => handleDelete(s)}
                    >
                      <Trash2 size={12} /> {t('common.delete')}
                    </button>
                  </div>
                  <p className="text-xs text-[var(--ink-soft)]">
                    {t('people.community')}: {s.community_label || '—'}
                  </p>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span>{t('people.progress')}</span>
                      <span>{s.progress_label || `${s.progress || 0}%`}</span>
                    </div>
                    <ProgressBar value={s.progress || 0} />
                  </div>
                </li>
              ))}
              {!isLoading && !items.length && (
                <li className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  {t('common.noResults')}
                </li>
              )}
            </ul>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[var(--ink-muted)] border-b border-[var(--outline)]/40 bg-[var(--surface-container-low)]/50">
                    <th className="px-4 py-3 font-semibold">{t('people.colName')}</th>
                    <th className="px-4 py-3 font-semibold">{t('people.colEmail')}</th>
                    <th className="px-4 py-3 font-semibold">{t('people.community')}</th>
                    <th className="px-4 py-3 font-semibold min-w-[140px]">{t('people.progress')}</th>
                    <th className="px-4 py-3 font-semibold w-28">{t('common.delete')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((s) => (
                    <tr
                      key={s.id}
                      className="border-b border-[var(--outline)]/30 hover:bg-[var(--surface-container-low)]/30"
                      data-testid={`student-row-${s.id}`}
                    >
                      <td className="px-4 py-3 font-medium">{s.name}</td>
                      <td className="px-4 py-3 text-[var(--ink-muted)]">{s.email}</td>
                      <td className="px-4 py-3">{s.community_label || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 min-w-[80px]">
                            <ProgressBar value={s.progress || 0} />
                          </div>
                          <span className="text-xs text-[var(--ink-soft)] whitespace-nowrap">
                            {s.progress_label || `${s.progress || 0}%`}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          className="btn-outline-soft !text-xs !text-[var(--status-error-text)]"
                          disabled={deletingId === s.id}
                          onClick={() => handleDelete(s)}
                          data-testid={`delete-student-${s.id}`}
                        >
                          <Trash2 size={12} /> {t('common.delete')}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!isLoading && !items.length && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-[var(--ink-muted)]">
                        {t('common.noResults')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </FadeIn>
        )}

        {!isLoading && data ? (
        <PeoplePagination
          page={page}
          totalPages={totalPages}
          pageSize={pageSize}
          total={total}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          onPageChange={setPage}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
          label={t('people.students').toLowerCase()}
        />
        ) : null}
      </div>
    </div>
  );
}
