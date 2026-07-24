import React, { Suspense, useState } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { LayoutGrid, BookOpen, Users, Video, ClipboardCheck, Settings, Menu, X, LogOut, Clapperboard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LoginLogo } from '@/components/login/LoginLogo';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { AppLink } from '@/components/shared/AppLink';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LangContext';
import { PageTransition } from '@/components/shared/PageTransition';
import { PageLoader } from '@/components/shared/PageLoader';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { m, AnimatePresence } from 'framer-motion';

const TABS = [
  { to: '/academy', icon: LayoutGrid, key: 'overview', exact: true },
  { to: '/academy/communities', icon: BookOpen, key: 'communities' },
  { to: '/academy/people', icon: Users, key: 'people' },
  { to: '/academy/live', icon: Video, key: 'liveClasses' },
  { to: '/academy/tests', icon: ClipboardCheck, key: 'testsGrading' },
];

export const MobileShell = () => {
  const location = useLocation();
  const navigate = useAppNavigate();
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { dir } = useLang();
  const [drawer, setDrawer] = useState(false);
  const isAr = i18n.language === 'ar';

  const isActive = (it) => it.exact ? location.pathname === it.to : location.pathname.startsWith(it.to);

  return (
    <div
      dir={dir}
      lang={isAr ? 'ar' : 'en'}
      className="flex flex-col h-[100svh] overflow-hidden mas-garden-surface"
      data-testid="mobile-shell"
    >
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-md border-b border-[var(--outline)]/40 z-30">
        <button data-testid="menu-btn" onClick={() => setDrawer(true)} className="p-2 rounded-lg hover:bg-[var(--mas-primary)]/40">
          <Menu size={20} />
        </button>
        <LoginLogo className="max-w-[120px]" />
        <LanguageToggle compact />
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pb-20" data-scroll-root>
        <PageTransition>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </PageTransition>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[var(--outline)]/40 flex z-40">
        {TABS.map(tab => (
          <AppLink key={tab.key} to={tab.to} data-testid={`mtab-${tab.key}`} className={`mobile-tab ${isActive(tab) ? 'active' : ''}`}>
            <tab.icon size={20} />
            <span className="line-clamp-1">{t(`nav.${tab.key}`)}</span>
          </AppLink>
        ))}
        <button data-testid="mtab-more" onClick={() => setDrawer(true)} className="mobile-tab">
          <Settings size={20} />
          <span>{t('nav.more')}</span>
        </button>
      </nav>

      {/* Drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <m.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => setDrawer(false)}
            />
            <m.aside
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 0.9, 0.3, 1] }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-white z-50 flex flex-col"
              data-testid="mobile-drawer"
            >
              <div className="flex items-center justify-between px-5 py-5 border-b border-[var(--outline)]/40">
                <LoginLogo className="max-w-[160px]" />
                <button onClick={() => setDrawer(false)} className="p-2"><X size={18} /></button>
              </div>
              <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
                <AppLink to="/academy/stream" onClick={() => setDrawer(false)} className={`sidebar-item ${isActive({to:'/academy/stream'})? 'active':''}`}><Clapperboard size={18} /> {t('nav.stream')}</AppLink>
                <AppLink to="/academy/people" onClick={() => setDrawer(false)} className={`sidebar-item ${isActive({to:'/academy/people'})? 'active':''}`}><Users size={18} /> {t('nav.people')}</AppLink>
                <AppLink to="/academy/settings" onClick={() => setDrawer(false)} className={`sidebar-item ${isActive({to:'/academy/settings'})? 'active':''}`}><Settings size={18} /> {t('nav.settings')}</AppLink>
                <AppLink to="/app-selector" onClick={() => setDrawer(false)} className="sidebar-item">Switch Workspace</AppLink>
              </nav>
              <div className="p-3 border-t border-[var(--outline)]/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-soft)] text-[var(--brand-sage)] flex items-center justify-center font-bold text-sm">{user?.initials || 'MA'}</div>
                <div className="flex-1 leading-tight">
                  <div className="font-bold text-sm">{user?.name}</div>
                  <div className="text-[11px] text-[var(--ink-soft)]">Administrator</div>
                </div>
                <button data-testid="m-logout-btn" onClick={() => { logout(); navigate('/login'); }} className="p-1.5">
                  <LogOut size={16} />
                </button>
              </div>
            </m.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
