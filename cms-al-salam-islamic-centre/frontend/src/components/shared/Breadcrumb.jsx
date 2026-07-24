import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useLang } from '@/contexts/LangContext';

export const Breadcrumb = ({ items = [], accentLast = false }) => {
  const { dir } = useLang();
  const Chevron = dir === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <nav data-testid="breadcrumb" className="flex items-center flex-wrap gap-2 text-sm font-medium">
      {items.map((it, idx) => {
        const isLast = idx === items.length - 1;
        const lastClass = accentLast
          ? 'text-[var(--brand-pink)] font-semibold'
          : 'text-[var(--ink)] font-semibold';
        return (
          <React.Fragment key={idx}>
            {it.to && !isLast ? (
              <Link to={it.to} className="text-[var(--brand-pink)] hover:underline">{it.label}</Link>
            ) : (
              <span className={isLast ? lastClass : 'text-[var(--ink-muted)]'}>{it.label}</span>
            )}
            {!isLast && <Chevron size={14} className="text-[var(--ink-soft)]" />}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
