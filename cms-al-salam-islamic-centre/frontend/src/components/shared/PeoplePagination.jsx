import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function PeoplePagination({
  rangeStart,
  rangeEnd,
  total,
  page,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  label,
}) {
  const { t } = useTranslation();

  return (
    <div className="border-t border-[var(--outline)]/40 p-4 flex items-center justify-between text-sm text-[var(--ink-muted)] flex-wrap gap-3">
      <div>
        {t('common.showing')} {rangeStart} {t('common.to')} {rangeEnd} {t('common.of')} {total} {label}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="w-8 h-8 rounded-lg border border-[var(--outline)] flex items-center justify-center disabled:opacity-40"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
        >
          <ChevronLeft size={12} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .slice(0, 5)
          .map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`w-8 h-8 rounded-lg font-bold flex items-center justify-center text-xs ${
                p === page
                  ? 'bg-[var(--brand-pink)] text-white'
                  : 'border border-[var(--outline)] hover:bg-[var(--surface-container-low)]'
              }`}
            >
              {p}
            </button>
          ))}
        <button
          type="button"
          className="w-8 h-8 rounded-lg border border-[var(--outline)] flex items-center justify-center disabled:opacity-40"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
        >
          <ChevronRight size={12} />
        </button>
      </div>
      <div className="flex items-center gap-3">
        <span>{t('common.rowsPerPage')}</span>
        <select
          className="border border-[var(--outline)] rounded-lg py-1 px-2"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[5, 10, 20].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
