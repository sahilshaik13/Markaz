import React from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useTranslation } from 'react-i18next';
import { GraduationCap, MonitorSmartphone, Smartphone, ArrowRight, Lock, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { LoginLogo } from '@/components/login/LoginLogo';
import { FadeIn } from '@/components/shared/PageTransition';

import { APP_SELECTOR_ASSETS } from '@/lib/assets';

const CARD_SHADOW = '0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.01)';

const Card = ({ active, icon: Icon, illustrationSrc, title, desc, cta, onClick, testid }) => (
  <div
    data-testid={testid}
    className={`app-selector-card group flex flex-col items-center text-center bg-white rounded-2xl shell-lg:rounded-[1.5rem] p-4 md:p-5 shell-lg:p-6 relative overflow-hidden ${
      active ? 'border-2 border-[#c5e1a5]' : 'border border-[#c4c8bc]/30'
    }`}
    style={{ boxShadow: CARD_SHADOW }}
  >
    <div
      className={`w-full h-28 sm:h-32 md:h-36 shell-lg:h-44 2xl:h-48 mb-4 shell-lg:mb-6 rounded-xl flex items-end justify-center p-3 shell-lg:p-4 overflow-hidden ${
        active ? 'bg-[#fdfaf6]' : 'bg-gray-50/80'
      }`}
    >
      <img
        src={illustrationSrc}
        alt=""
        className="h-full w-full max-w-[9rem] shell-lg:max-w-[200px] object-contain object-bottom"
        decoding="async"
      />
    </div>

    <div
      className={`w-12 h-12 shell-lg:w-14 shell-lg:h-14 rounded-full flex items-center justify-center -mt-10 shell-lg:-mt-12 mb-2 shell-lg:mb-4 relative z-10 border-4 border-white ${
        active ? 'bg-[#dcedc8] text-[#558b2f]' : 'bg-[#e5e7eb] text-gray-500'
      }`}
    >
      <Icon className="w-5 h-5 shell-lg:w-[22px] shell-lg:h-[22px]" />
    </div>

    <h2 className="text-lg shell-lg:text-xl font-bold mb-1.5 shell-lg:mb-2 text-[#1a1c18]">{title}</h2>
    <p className="text-xs shell-lg:text-sm text-[#74776d] mb-4 shell-lg:mb-8 px-1 shell-lg:px-2 flex-grow leading-relaxed">{desc}</p>

    {active ? (
      <button
        onClick={onClick}
        data-testid="selector-open-academy"
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-2.5 shell-lg:py-3 px-4 shell-lg:px-6 font-medium text-sm text-white bg-[var(--brand-pink)] transition-[background-color,color,box-shadow] duration-300 ease-in-out group-hover:bg-[#cce1bc] group-hover:text-[#54643B]"
      >
        {cta} <ArrowRight size={16} />
      </button>
    ) : (
      <button
        disabled
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-2.5 shell-lg:py-3 px-4 shell-lg:px-6 font-medium text-sm bg-[#f0f2f5] text-[#9ca3af] cursor-not-allowed"
      >
        <Lock size={14} /> {cta}
      </button>
    )}
  </div>
);

export default function AppSelectorPage() {
  const navigate = useAppNavigate();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isAr = i18n.language === 'ar';

  return (
    <div
      dir="ltr"
      lang={isAr ? 'ar' : 'en'}
      className="app-selector-page min-h-screen flex flex-col bg-[var(--surface)] text-[#1a1c18]"
      style={{
        backgroundImage: `url(${APP_SELECTOR_ASSETS.background})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'bottom center',
        backgroundSize: '100% auto',
      }}
    >
      <header className="relative z-10 shrink-0 w-full flex items-center justify-between px-4 sm:px-6 shell-lg:px-8 py-3 shell-lg:py-5">
        <LoginLogo className="max-w-[9.5rem] sm:max-w-[11rem] shell-lg:max-w-[220px]" />
        <div className="flex items-center gap-2 sm:gap-3 shell-lg:gap-4">
          <LanguageToggle />
          <div className="w-9 h-9 shell-lg:w-10 shell-lg:h-10 rounded-full bg-[var(--brand-pink)]/20 flex items-center justify-center text-xs shell-lg:text-sm font-medium">
            {user?.initials || 'AD'}
          </div>
          <div className="hidden sm:flex items-center gap-1 cursor-pointer">
            <span className="text-sm font-medium">{user?.name?.split(' ')[1] || 'Admin'}</span>
            <ChevronDown size={14} className="text-[#74776d]" />
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 sm:px-6 pb-6 shell-lg:pb-8 w-full max-w-7xl mx-auto overflow-y-auto overflow-x-hidden">
        <div className="w-full max-w-5xl mx-auto my-auto flex flex-col items-center py-4 shell-lg:py-6">
          <FadeIn className="text-center mb-5 shell-lg:mb-8 w-full">
            <h1
              className="text-xl sm:text-2xl shell-lg:text-3xl 2xl:text-4xl font-bold tracking-[0.12em] shell-lg:tracking-[0.18em] 2xl:tracking-[0.2em] uppercase text-[#1a1c18] mb-2"
              data-testid="selector-title"
            >
              {t('selector.title')}
            </h1>
            <p className="text-sm shell-lg:text-base text-[#74776d]">{t('selector.subtitle')}</p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 shell-lg:gap-8 w-full">
            <Card
              active
              icon={GraduationCap}
              illustrationSrc={APP_SELECTOR_ASSETS.academy}
              title={t('selector.academy.title')}
              desc={t('selector.academy.desc')}
              cta={t('selector.academy.cta')}
              onClick={() => navigate('/academy')}
              testid="card-academy"
            />
            <Card
              icon={MonitorSmartphone}
              illustrationSrc={APP_SELECTOR_ASSETS.website}
              title={t('selector.website.title')}
              desc={t('selector.website.desc')}
              cta={t('selector.website.cta')}
              testid="card-website"
            />
            <Card
              icon={Smartphone}
              illustrationSrc={APP_SELECTOR_ASSETS.mobile}
              title={t('selector.mobile.title')}
              desc={t('selector.mobile.desc')}
              cta={t('selector.mobile.cta')}
              testid="card-mobile"
            />
          </div>

          <div className="mt-5 shell-lg:mt-8 flex items-center justify-center gap-4 text-xs shell-lg:text-sm text-[#74776d]">
            <div className="h-px w-10 shell-lg:w-12 bg-[#74776d]/30 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--brand-pink)]/50" />
            </div>
            <span>{t('selector.footer')}</span>
            <div className="h-px w-10 shell-lg:w-12 bg-[#74776d]/30 relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--brand-pink)]/50" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
