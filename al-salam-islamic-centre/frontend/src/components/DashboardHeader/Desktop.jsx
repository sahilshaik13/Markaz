import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, CalendarClock, Users } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import UserAvatar from "@/components/UserAvatar";
import { useApp } from "@/context/AppContext";

export default function DashboardHeaderDesktop() {
  const { t, user } = useApp();
  const navigate = useNavigate();

  const links = [
    { to: "/dashboard", label: t("dashboard"), icon: LayoutGrid },
    { to: "/communities", label: t("communities") || "Communities", icon: Users },
    { to: "/live-classes", label: t("liveClasses"), icon: CalendarClock },
  ];

  return (
    <header
      data-testid="dashboard-header"
      className="w-full bg-white/85 backdrop-blur-md sticky top-0 z-40 border-b border-[var(--outline)]/40"
    >
      <div className="max-w-[1200px] mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-10 h-[64px] flex items-center gap-3 sm:gap-4 lg:gap-6 relative">
        <img
          src="/assets/brand/site/heading-flower.svg"
          alt=""
          className="absolute right-2 top-0 h-14 opacity-30 pointer-events-none hidden lg:block"
          decoding="async"
          aria-hidden="true"
        />
        <button
          onClick={() => navigate("/dashboard")}
          data-testid="brand-tile"
          className="flex items-center min-w-0 h-[48px] max-w-[min(36vw,200px)] shrink-0 transition-transform duration-300 hover:-translate-y-0.5"
          aria-label={t("brandShort")}
        >
          <Logo constrained />
        </button>

        <nav
          className="flex items-center justify-center gap-4 lg:gap-8 flex-1 min-w-0"
          data-testid="desktop-main-nav"
        >
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              data-testid={`nav-${l.to.replace("/", "")}`}
              className={({ isActive }) =>
                `flex items-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors duration-300 relative px-1 ${
                  isActive ? "text-brand-green-deep" : "text-brand-muted hover:text-brand-dark"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <l.icon size={17} strokeWidth={1.7} className="shrink-0" />
                  <span>{l.label}</span>
                  <span
                    className={`absolute -bottom-2 left-0 right-0 h-0.5 bg-brand-green rounded-full transition-opacity duration-300 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 lg:gap-4 shrink-0">
          <LanguageSwitcher variant="plain" />
          <button onClick={() => navigate("/profile")} className="relative shrink-0" aria-label={t("openProfile")}>
            <UserAvatar
              name={user.name}
              src={user.avatar}
              className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm hover:border-brand-green transition-all duration-300"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-brand-green-deep ring-2 ring-white" />
          </button>
        </div>
      </div>
    </header>
  );
}
