import React from 'react';
import { SITE_BRAND } from '@/lib/assets';

/** Garden hero: tree scaled up slightly and bled off the right edge; birds above. */
export function LoginHero() {
  return (
    <div
      className="hidden lg:flex absolute inset-y-0 right-0 w-[52%] z-0 pointer-events-none overflow-hidden items-end justify-end bg-[var(--mas-primary)]/20"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[var(--surface)]/55" />

      {/* Tree — ~10% larger, shifted right so it clips off-screen */}
      <img
        src={SITE_BRAND.homeHero}
        alt=""
        className="relative z-[1] mb-[2%] h-[83%] w-auto max-w-none translate-x-[12%] object-contain object-bottom drop-shadow-sm opacity-95"
        decoding="async"
      />

      <img
        src={SITE_BRAND.birds}
        alt=""
        className="absolute z-[2] top-[6%] right-[22%] w-28 xl:w-36 drop-shadow-sm"
        decoding="async"
      />

      <img
        src={SITE_BRAND.flowerHeading}
        alt=""
        className="absolute z-[2] top-8 right-6 w-20 opacity-75"
        decoding="async"
      />
      <img
        src={SITE_BRAND.flowerHeadingLeft}
        alt=""
        className="absolute z-[2] bottom-10 left-6 w-16 opacity-65"
        decoding="async"
      />
    </div>
  );
}
