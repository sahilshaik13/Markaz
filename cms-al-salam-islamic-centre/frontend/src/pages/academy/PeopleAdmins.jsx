import React, { useMemo, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Search, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { PeoplePagination } from '@/components/shared/PeoplePagination';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { usePagination } from '@/hooks/usePagination';
import { useAuth } from '@/contexts/AuthContext';
import { TableSkeleton } from '@/components/shared/LoadingSkeletons';

export default function PeopleAdminsPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { user } = useAuth();
  const { data, error, isLoading } = useSWR('admins', api.admins);
  const admins = useMemo(() => data || [], [data]);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const selfId = user?.id || null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (admins || []).filter((a) => {
      if (!q) return true;
      return (
        (a.name || '').toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q)
      );
    });
  }, [admins, search]);

  const { items, page, setPage, pageSize, setPageSize, total, totalPages, rangeStart, rangeEnd } =
    usePagination(filtered, { pageSize: 10 });

  const handleDelete = async (admin) => {
    if (selfId && String(admin.id) === String(selfId)) {
      toast.error(t('people.cannotDeleteSelf'));
      return;
    }
    const label = admin.name || admin.email || admin.id;
    if (!window.confirm(t('people.deleteAdminConfirm', { name: label }))) return;
    setDeletingId(admin.id);
    try {
      await api.deleteAdmin(admin.id);
      await mutate('admins');
      toast.success(t('people.adminDeleted'));
    } catch (err) {
      toast.error(err?.response?.data?.detail || err.message || t('people.deleteFailed'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div data-testid="people-admins">
      <PeopleTabs
        titleKey="people.admins"
        subtitleKey="people.adminsSubtitle"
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
              placeholder={t('people.searchAdmins')}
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
              {items.map((a) => {
                const isSelf = selfId && String(a.id) === String(selfId);
                return (
                  <li key={a.id} className="p-4 flex justify-between gap-2 items-start">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{a.name}</p>
                      <p className="text-xs text-[var(--ink-muted)] truncate">{a.email}</p>
                      {isSelf && (
                        <p className="text-[11px] text-[var(--brand-sage)] mt-1">{t('people.you')}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn-outline-soft !text-xs !text-[var(--status-error-text)] shrink-0"
                      disabled={isSelf || deletingId === a.id}
                      onClick={() => handleDelete(a)}
                    >
                      <Trash2 size={12} /> {t('common.delete')}
                    </button>
                  </li>
                );
              })}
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
                    <th className="px-4 py-3 font-semibold w-28">{t('common.delete')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((a) => {
                    const isSelf = selfId && String(a.id) === String(selfId);
                    return (
                      <tr
                        key={a.id}
                        className="border-b border-[var(--outline)]/30 hover:bg-[var(--surface-container-low)]/30"
                        data-testid={`admin-row-${a.id}`}
                      >
                        <td className="px-4 py-3 font-medium">
                          {a.name}
                          {isSelf && (
                            <span className="ms-2 text-[11px] text-[var(--brand-sage)]">
                              ({t('people.you')})
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[var(--ink-muted)]">{a.email}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            className="btn-outline-soft !text-xs !text-[var(--status-error-text)]"
                            disabled={isSelf || deletingId === a.id}
                            onClick={() => handleDelete(a)}
                            data-testid={`delete-admin-${a.id}`}
                          >
                            <Trash2 size={12} /> {t('common.delete')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!isLoading && !items.length && (
                    <tr>
                      <td colSpan={3} className="px-4 py-10 text-center text-[var(--ink-muted)]">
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
          label={t('people.admins').toLowerCase()}
        />
        ) : null}
      </div>
    </div>
  );
}
