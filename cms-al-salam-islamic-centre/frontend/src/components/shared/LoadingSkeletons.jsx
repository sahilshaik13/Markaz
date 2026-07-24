import React from 'react';

/** Content-shaped placeholders for CMS academy screens. */
export function OverviewSkeleton({ mobile = false }) {
  if (mobile) {
    return (
      <div className="px-4 py-5 animate-pulse" data-testid="overview-mobile-skeleton" aria-hidden="true">
        <div className="h-6 w-40 bg-[var(--outline)]/40 rounded mb-5" />
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="overview-card h-24 bg-white/80" />
          ))}
        </div>
        <div className="overview-card h-40 mb-5" />
        <div className="overview-card h-40" />
      </div>
    );
  }
  return (
    <div className="academy-page-fluid animate-pulse" data-testid="overview-desktop-skeleton" aria-hidden="true">
      <div className="h-8 w-64 bg-[var(--outline)]/40 rounded mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 shell-lg:grid-cols-4 gap-4 shell-lg:gap-6 mb-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="overview-card h-28 bg-white/80" />
        ))}
      </div>
      <div className="grid grid-cols-1 shell-lg:grid-cols-12 gap-4">
        <div className="overview-card shell-lg:col-span-6 h-64" />
        <div className="overview-card shell-lg:col-span-3 h-64" />
        <div className="overview-card shell-lg:col-span-3 h-64" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6, cols = 'md:grid-cols-2 shell-lg:grid-cols-3' }) {
  return (
    <div className={`grid grid-cols-1 ${cols} gap-4 animate-pulse`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-44 rounded-2xl bg-[var(--outline)]/25 border border-[var(--outline)]/30" />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="space-y-3 animate-pulse" aria-hidden="true">
      <div className="h-10 rounded-xl bg-[var(--outline)]/30" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 rounded-xl bg-[var(--outline)]/20" />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="academy-page-fluid space-y-6 animate-pulse" aria-hidden="true">
      <div className="h-8 w-1/2 max-w-md bg-[var(--outline)]/40 rounded" />
      <div className="h-4 w-1/3 bg-[var(--outline)]/30 rounded" />
      <div className="h-48 rounded-2xl bg-[var(--outline)]/20" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded-xl bg-[var(--outline)]/20" />
        ))}
      </div>
    </div>
  );
}
