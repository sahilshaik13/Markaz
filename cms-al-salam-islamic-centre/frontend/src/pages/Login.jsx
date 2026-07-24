import React, { useState } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useTranslation } from 'react-i18next';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { LoginColorPalette } from '@/components/login/LoginColorPalette';
import { LoginHero } from '@/components/login/LoginHero';
import { LoginLogo } from '@/components/login/LoginLogo';

export default function LoginPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const navigate = useAppNavigate();
  const { login } = useAuth();
  const [show, setShow] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(identifier.trim(), password);
      navigate('/academy');
    } catch (err) {
      setError(err?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir="ltr"
      className="relative min-h-screen overflow-hidden bg-[var(--surface)]"
    >
      <LoginColorPalette />

      <LoginHero />

      {/* Language toggle */}
      <div className="absolute top-8 right-8 z-20">
        <LanguageToggle />
      </div>

      {/* Login form */}
      <main className="relative z-10 flex min-h-screen items-center justify-center lg:justify-start lg:pl-[calc(140px+5%)] xl:pl-[calc(148px+5%)]">
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          lang={isAr ? 'ar' : 'en'}
          className="w-full max-w-md px-8 py-12 bg-white/80 backdrop-blur-md rounded-3xl shadow-xl lg:bg-transparent lg:backdrop-blur-none lg:shadow-none lg:p-0"
          data-testid="login-card"
        >
          <header className="mb-10 text-center lg:text-start">
            <LoginLogo className="mb-10 mx-auto lg:mx-0 max-w-[320px]" />

            <h1
              className="text-4xl sm:text-5xl font-semibold text-gray-900 mb-2"
              data-testid="login-title"
            >
              {t('login.title')}
            </h1>
            <p className="text-[#6b7280] text-lg">{t('login.subtitle')}</p>
          </header>

          <form onSubmit={onSubmit} className="space-y-6" data-testid="login-form">
            <div className="relative group">
              <User
                size={20}
                className="absolute top-1/2 -translate-y-1/2 ltr:left-4 rtl:right-4 text-gray-400 group-focus-within:text-[var(--brand-pink)] transition-colors"
              />
              <input
                data-testid="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t('login.phoneOrEmail')}
                className="login-input ltr:pl-12 rtl:pr-12"
              />
            </div>

            <div className="relative group">
              <Lock
                size={20}
                className="absolute top-1/2 -translate-y-1/2 ltr:left-4 rtl:right-4 text-gray-400 group-focus-within:text-[var(--brand-pink)] transition-colors"
              />
              <input
                data-testid="login-password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.password')}
                className="login-input ltr:pl-12 ltr:pr-12 rtl:pr-12 rtl:pl-12"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute top-1/2 -translate-y-1/2 ltr:right-4 rtl:left-4 text-gray-400 hover:text-[var(--brand-pink)] transition-colors"
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {error ? (
              <p className="text-sm text-red-600" data-testid="login-error">
                {typeof error === 'string' ? error : 'Login failed'}
              </p>
            ) : null}

            <div className="pt-2">
              <button
                type="submit"
                data-testid="login-submit"
                disabled={busy || !identifier.trim() || !password}
                className="login-btn w-full"
              >
                {busy ? '…' : t('login.login')}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <a
              href="#"
              className="text-[var(--brand-pink)] hover:text-[var(--btn-pink-hover)] transition-colors border-b border-dotted border-[var(--brand-pink)] pb-0.5 text-lg inline-block"
            >
              {t('common.needHelp')}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
