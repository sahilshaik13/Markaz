import React from 'react';
import { useTranslation } from 'react-i18next';
import { LoginLogo } from '@/components/login/LoginLogo';
import { SITE_BRAND } from '@/lib/assets';

/**
 * Branded loading UI.
 * @param {'full' | 'inset'} variant — full viewport splash or in-shell content area
 */
export function LoadingScreen({ variant = 'full', className = '' }) {
  const { t } = useTranslation();
  const isFull = variant === 'full';

  return (
    <div
      className={`loading-screen loading-screen--${variant} mas-garden-surface ${className}`.trim()}
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label={t('common.loading')}
    >
      <div className="loading-screen__card">
        <LoginLogo
          className={isFull ? 'loading-screen__logo loading-screen__logo--full' : 'loading-screen__logo'}
        />
        {isFull ? (
          <img src={SITE_BRAND.birds} alt="" className="w-24 mx-auto mb-3 opacity-90" decoding="async" />
        ) : null}
        <div className="loading-screen__spinner" aria-hidden="true" />
        <p className="loading-screen__label">{t('common.loading')}</p>
      </div>

      {!isFull && (
        <div className="loading-screen__skeleton" aria-hidden="true">
          <div className="loading-screen__skeleton-bar" />
          <div className="loading-screen__skeleton-block" />
          <div className="loading-screen__skeleton-block loading-screen__skeleton-block--short" />
        </div>
      )}
    </div>
  );
}

/** Route-level loader inside the academy shell. */
export function PageLoader() {
  return <LoadingScreen variant="inset" />;
}
