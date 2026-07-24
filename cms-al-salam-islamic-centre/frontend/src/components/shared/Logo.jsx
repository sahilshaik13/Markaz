import React from 'react';
import { BRAND_ASSETS } from '@/lib/assets';

/** Markaz Al Salam logo mark — colorful diamond bouquet from logo-6.svg.
 * For the marketing/login screens we use the full color asset.
 * For sidebars and small chrome we use a compact green icon stack. */
export const MasFullLogo = ({ className = '', height = 48 }) => (
  <img src={BRAND_ASSETS.logoMas} alt="Markaz Al Salam" height={height} className={className} style={{ height, width: 'auto' }} />
);

/** Compact monogram for sidebar — sage square with stylized "M" leaves icon. */
export const MasMark = ({ size = 40, className = '' }) => (
  <div className={`relative rounded-2xl flex items-center justify-center ${className}`} style={{ width: size, height: size, background: '#EAF1D8' }}>
    <svg viewBox="0 0 32 32" width={size * 0.6} height={size * 0.6} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 4 L24 14 L20 22 L16 16 L12 22 L8 14 Z" fill="#54643B" />
      <circle cx="16" cy="6" r="2" fill="#E63B6A" />
    </svg>
  </div>
);

export const MasWordmark = ({ small = false }) => (
  <div className="leading-tight">
    <div className={`font-display tracking-[0.2em] ${small ? 'text-[10px]' : 'text-xs'} text-[var(--ink)]`}>MARKAZ AL SALAM</div>
    <div className={`font-display tracking-[0.3em] ${small ? 'text-[8px]' : 'text-[10px]'} text-[var(--ink-muted)]`}>ACADEMY</div>
  </div>
);
