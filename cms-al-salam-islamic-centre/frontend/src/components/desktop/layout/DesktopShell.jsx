import React, { Suspense } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import {
  LayoutGrid,
  BookOpen,
  Video,
  ClipboardCheck,
  ChevronDown,
  Clapperboard,
  Users,
  LogOut,
  LayoutTemplate,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LoginLogo } from '@/components/login/LoginLogo';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { AppLink } from '@/components/shared/AppLink';
import { BrandAtmosphere } from '@/components/shared/BrandAtmosphere';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LangContext';
import { PageTransition } from '@/components/shared/PageTransition';
import { PageLoader } from '@/components/shared/PageLoader';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const NAV = [
  { to: '/academy', icon: LayoutGrid, key: 'overview', exact: true },
  { to: '/academy/communities', icon: BookOpen, key: 'communities' },
  { to: '/academy/people', icon: Users, key: 'people' },
  { to: '/academy/live', icon: Video, key: 'liveClasses' },
  { to: '/academy/stream', icon: Clapperboard, key: 'stream' },
  { to: '/academy/tests', icon: ClipboardCheck, key: 'testsGrading' },
];

function UserMenu({ variant = 'sidebar' }) {
  const { t } = useTranslation();
  const navigate = useAppNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const triggerClass =
    variant === 'sidebar'
      ? 'w-full flex items-center justify-between cursor-pointer hover:bg-white/70 p-2 rounded-xl transition-colors'
      : 'flex items-center gap-2 cursor-pointer hover:bg-[var(--surface-container)] px-2 py-1.5 rounded-lg transition-colors';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={triggerClass} data-testid={`user-menu-${variant}`}>
          {variant === 'sidebar' ? (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[var(--mas-secondary)] text-[var(--brand-pink)] flex items-center justify-center font-bold text-sm shrink-0">
                  {user?.initials || 'MA'}
                </div>
                <div className="text-left leading-tight min-w-0">
                  <p className="font-semibold text-sm text-[var(--ink)] truncate">
                    {user?.name || 'Markaz Admin'}
                  </p>
                  <p className="text-xs text-[var(--ink-soft)]">Admin</p>
                </div>
              </div>
              <ChevronDown size={14} className="text-[var(--ink-soft)] shrink-0" />
            </>
          ) : (
            <>
              <div className="w-8 h-8 rounded-full bg-[var(--mas-lightblue)] text-[var(--mas-dark)] flex items-center justify-center font-bold text-xs border border-[var(--mas-lightblue)]">
                {user?.initials || 'MA'}
              </div>
              <span className="font-medium text-sm text-[var(--ink)]">{user?.name || 'Markaz Admin'}</span>
              <ChevronDown size={12} className="text-[var(--ink-soft)]" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === 'sidebar' ? 'start' : 'end'}
        side={variant === 'sidebar' ? 'top' : 'bottom'}
        className="min-w-[11rem] rounded-xl border-[var(--outline)]/50 bg-white p-1.5 shadow-md"
      >
        <DropdownMenuItem
          className="cursor-pointer rounded-lg gap-2 text-sm"
          onSelect={() => navigate('/app-selector')}
        >
          <LayoutTemplate size={15} />
          {t('appSelector.title')}
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-[var(--outline)]/40" />
        <DropdownMenuItem
          data-testid="logout-btn"
          className="cursor-pointer rounded-lg gap-2 text-sm text-[var(--brand-pink)] focus:text-[var(--brand-pink)]"
          onSelect={handleLogout}
        >
          <LogOut size={15} />
          {t('nav.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const DesktopShell = () => {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { dir } = useLang();
  const isAr = i18n.language === 'ar';

  const isActive = (item) => (item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to));

  return (
    <div
      dir={dir}
      lang={isAr ? 'ar' : 'en'}
      className="flex h-screen overflow-hidden mas-garden-surface"
      data-testid="desktop-shell"
    >
      <aside className="desktop-sidebar relative w-[13.25rem] shell-lg:w-64 shrink-0 flex flex-col border-r border-[var(--outline)]/40 overflow-hidden">
        <BrandAtmosphere variant="sidebar" />
        <div className="relative z-10 px-4 shell-lg:px-6 pt-5 shell-lg:pt-6 pb-0 mb-6 shell-lg:mb-8">
          <LoginLogo className="max-w-[9.5rem] shell-lg:max-w-[190px]" />
        </div>

        <nav className="relative z-10 px-3 shell-lg:px-4 flex-1 space-y-1">
          {NAV.map((item) => (
            <AppLink
              key={item.key}
              to={item.to}
              data-testid={`nav-${item.key}`}
              className={`sidebar-item ${isActive(item) ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{t(`nav.${item.key}`)}</span>
            </AppLink>
          ))}
        </nav>

        <div className="relative z-10 p-4 border-t border-[var(--outline)]/40 bg-white/50 backdrop-blur-sm">
          <UserMenu variant="sidebar" />
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-12 shell-lg:h-14 shrink-0 border-b border-[var(--outline)]/40 bg-white/80 backdrop-blur-md flex items-center justify-end px-4 shell-lg:px-8 gap-3 shell-lg:gap-4">
          <LanguageToggle compact />
          <UserMenu variant="header" />
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden relative" data-scroll-root>
          <PageTransition>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </PageTransition>
        </main>
      </div>
    </div>
  );
};
