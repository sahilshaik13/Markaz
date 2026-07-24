import React from 'react';
import { SITE_BRAND } from '@/lib/assets';

/** Soft garden atmosphere for shells / academy pages. */
export function BrandAtmosphere({ variant = 'page' }) {
  if (variant === 'sidebar') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--mas-primary)]/35 via-white to-[var(--mas-secondary)]/25" />
        <img
          src={SITE_BRAND.flowerHeadingLeft}
          alt=""
          className="absolute -bottom-4 -left-2 w-28 opacity-50"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="mas-garden-surface absolute inset-0" />
      <img
        src={SITE_BRAND.flowerHeading}
        alt=""
        className="mas-flower-corner top-0 right-0 w-40 sm:w-52 opacity-40"
        decoding="async"
      />
      <img
        src={SITE_BRAND.flowerHeadingLeft}
        alt=""
        className="mas-flower-corner bottom-0 left-0 w-36 sm:w-44 opacity-35"
        decoding="async"
      />
    </div>
  );
}
