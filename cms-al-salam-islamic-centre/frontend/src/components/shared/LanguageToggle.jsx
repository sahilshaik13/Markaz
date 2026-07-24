import React from 'react';
import { useLang } from '@/contexts/LangContext';

export const LanguageToggle = ({ compact = false }) => {
  const { lang, set } = useLang();
  return (
    <div
      data-testid="language-toggle"
      className={`inline-flex items-center rounded-lg bg-white/80 backdrop-blur p-1 border border-[var(--outline)] shadow-sm ${compact ? 'text-[11px]' : 'text-xs'}`}
    >
      <button
        data-testid="lang-en-btn"
        onClick={() => set('en')}
        className={`px-3 py-1 rounded-md font-bold transition-all ${lang === 'en' ? 'bg-[var(--brand-pink)] text-white' : 'text-[var(--ink-muted)]'}`}
      >EN</button>
      <button
        data-testid="lang-ar-btn"
        onClick={() => set('ar')}
        className={`px-3 py-1 rounded-md font-bold transition-all ${lang === 'ar' ? 'bg-[var(--brand-pink)] text-white' : 'text-[var(--ink-muted)]'}`}
      >AR</button>
    </div>
  );
};
