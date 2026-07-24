import React from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppLink } from '@/components/shared/AppLink';

const TABS = [
  { to: '/academy/people', exact: true, key: 'students' },
  { to: '/academy/people/admins', key: 'admins' },
];

export const PeopleTabs = ({ titleKey, subtitleKey, action, mobile = false }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const isActive = (it) =>
    it.exact ? location.pathname === it.to : location.pathname.startsWith(it.to);

  return (
    <div className={mobile ? 'px-4 pt-5 pb-3' : 'px-8 pt-8 pb-2'}>
      <div className="flex justify-between items-start mb-6 gap-3">
        <div>
          <h1 className={mobile ? 'text-lg font-bold' : 'academy-title mb-1'}>{t(titleKey)}</h1>
          {subtitleKey && (
            <p className={mobile ? 'text-xs text-[var(--ink-muted)]' : 'text-[var(--ink-muted)]'}>
              {t(subtitleKey)}
            </p>
          )}
        </div>
        {action}
      </div>
      <div
        className={`flex border-b border-[var(--outline)]/40 ${
          mobile ? 'overflow-x-auto scrollbar-hide' : 'w-fit'
        } mb-${mobile ? '0' : '4'}`}
      >
        {TABS.map((tb) => (
          <AppLink
            key={tb.key}
            to={tb.to}
            data-testid={`tab-${tb.key}`}
            className={`px-4 md:px-6 py-3 text-xs md:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
              isActive(tb)
                ? 'text-[var(--brand-pink)] border-[var(--brand-pink)]'
                : 'text-[var(--ink-muted)] border-transparent hover:text-[var(--ink)]'
            }`}
          >
            {t(`people.${tb.key}`)}
          </AppLink>
        ))}
      </div>
    </div>
  );
};
