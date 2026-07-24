import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ScreenShare } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardCommunitiesGrid from "@/components/DashboardCommunitiesGrid";
import { DashboardSkeleton } from "@/components/LoadingSkeletons";
import { useApp } from "@/context/AppContext";
import { pickLocalized } from "@/lib/i18n";
import { useDashboardCommunityExpand } from "@/hooks/useDashboardCommunityExpand";
import { useDashboardData } from "@/hooks/useDashboardData";

function useCountdown(startsAt) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const calc = () => {
      if (!startsAt) {
        setSeconds(0);
        return;
      }
      const diff = Math.max(0, Math.floor((new Date(startsAt).getTime() - Date.now()) / 1000));
      setSeconds(diff);
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [startsAt]);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => n.toString().padStart(2, "0"));
}

export default function DashboardDesktop() {
  const navigate = useNavigate();
  const { t, lang } = useApp();
  const { communities, liveClass, loading, error } = useDashboardData();
  const communityIds = useMemo(() => communities.map((c) => c.id), [communities]);
  const { expandedCommunityId, toggleCommunity } = useDashboardCommunityExpand(communityIds);
  const [hh, mm, ss] = useCountdown(liveClass?.startsAt);

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface" data-testid="dashboard-screen">
      <DashboardHeader />
      <main className="app-shell flex-grow py-6 sm:py-8 space-y-6 sm:space-y-8">
        {loading && !liveClass && !communities.length ? (
          <DashboardSkeleton variant="desktop" />
        ) : (
          <>
        {liveClass && (
          <section
            className="bg-brand-sage-tint rounded-[1.875em] p-8 border border-[#DAECB8]/60 relative overflow-hidden card-interactive"
            data-testid="live-class-hero"
          >
            <div className="absolute bottom-0 right-0 opacity-25 pointer-events-none">
              <svg width="200" height="200" viewBox="0 0 200 200" fill="none" aria-hidden="true">
                <path
                  d="M150 200C150 150 200 150 200 100C150 100 150 50 100 50C100 100 50 100 50 150C100 150 100 200 150 200Z"
                  fill="#DAECB8"
                />
              </svg>
            </div>
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  <span className="text-xs font-bold tracking-wider text-brand-dark/60 uppercase">
                    {t("todayLive")}
                  </span>
                  <span className="bg-[#FAD8DF] text-brand-dark text-xs font-bold px-3 py-1 rounded-full">
                    {liveClass.status === "Live" ? t("live") : liveClass.status || t("live")}
                  </span>
                  {liveClass.category && (
                    <span className="bg-[#DAECB8] text-brand-dark text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {liveClass.category}
                    </span>
                  )}
                </div>
                <h2 className="section-title mb-4">
                  {pickLocalized(liveClass, "title", lang) || liveClass.title}
                </h2>
                <div className="flex items-center gap-4 mb-6">
                  <img
                    alt="Teacher Avatar"
                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                    src={liveClass.teacherAvatar}
                  />
                  <div>
                    <p className="font-semibold text-brand-dark">{liveClass.teacherName}</p>
                    <p className="text-sm text-brand-dark/60">{t("quranTeacher")}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-row items-end justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 text-brand-dark shrink-0">
                    <Calendar size={22} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="font-bold text-brand-dark text-lg">{liveClass.time || "—"}</p>
                    <p className="text-sm text-brand-dark/55">{liveClass.date || t("today")}</p>
                  </div>
                </div>
                <div
                  className="flex items-center gap-3 bg-white/70 p-2 rounded-xl backdrop-blur-sm border border-white"
                  data-testid="live-countdown"
                >
                  <TimerBox value={hh} label={t("hours")} />
                  <span className="text-brand-dark/40 font-bold">:</span>
                  <TimerBox value={mm} label={t("minutes")} />
                  <span className="text-brand-dark/40 font-bold">:</span>
                  <TimerBox value={ss} label={t("seconds")} />
                </div>
              </div>
              <div className="mt-6">
                <button
                  data-testid="join-class-btn"
                  type="button"
                  onClick={() => {
                    if (liveClass.meetingLink) {
                      window.open(liveClass.meetingLink, "_blank", "noopener,noreferrer");
                    } else {
                      navigate("/live");
                    }
                  }}
                  className="w-full bg-[#DAECB8] hover:bg-[#FAD8DF] text-brand-dark font-medium py-3.5 px-6 rounded-full shadow-sm transition-colors duration-200 flex items-center justify-center gap-2 capitalize"
                >
                  {t("joinClass")} <ScreenShare size={18} strokeWidth={1.7} />
                </button>
              </div>
            </div>
          </section>
        )}

        <section data-testid="my-communities">
          <div className="flex flex-row items-end justify-between gap-4 mb-6">
            <h2 className="page-kicker">
              {t("myCommunities")}
            </h2>
            <button
              data-testid="browse-more-communities-btn"
              onClick={() => navigate("/communities")}
              className="px-5 py-2 border border-[#DAECB8] text-brand-dark hover:bg-[#FAD8DF] rounded-full text-sm font-medium transition-colors duration-200 capitalize"
            >
              {t("browseMore")}
            </button>
          </div>
          {loading && !communities.length && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-[1.25em] bg-white/80 border border-brand-form-border/30 h-36" />
              ))}
            </div>
          )}
          {error && <p className="text-sm text-brand-pink mb-3">{error}</p>}
          {!loading && !communities.length && (
            <div className="rounded-[1.5em] border border-dashed border-[#DAECB8] bg-white/70 p-8 text-center">
              <p className="text-brand-dark/70 mb-4">Join a community to see it here.</p>
              <button
                type="button"
                onClick={() => navigate("/communities")}
                className="px-5 py-2 bg-[#DAECB8] text-brand-dark rounded-full text-sm font-medium"
              >
                {t("browseMore")}
              </button>
            </div>
          )}
          {!!communities.length && (
            <DashboardCommunitiesGrid
              communities={communities}
              expandedCommunityId={expandedCommunityId}
              onToggle={toggleCommunity}
              variant="desktop"
            />
          )}
        </section>
          </>
        )}
      </main>
      <footer className="border-t border-brand-form-border/20 mt-6">
        <div className="app-shell py-6 flex flex-row flex-wrap items-center justify-between gap-3 text-sm text-brand-dark/60">
          <span className="font-display uppercase tracking-wide text-brand-dark/80">{t("brandAcademy")}</span>
          <div className="flex items-center gap-5">
            <a href="#" className="nav-link hover:text-brand-dark">
              {t("privacyPolicy")}
            </a>
            <a href="#" className="nav-link hover:text-brand-dark">
              {t("termsOfService")}
            </a>
            <a href="#" className="nav-link hover:text-brand-dark">
              {t("supportLink")}
            </a>
          </div>
          <span>{t("copyrightText")}</span>
        </div>
      </footer>
    </div>
  );
}

function TimerBox({ value, label }) {
  return (
    <div className="flex flex-col items-center bg-white px-3 py-1.5 rounded-lg shadow-sm min-w-[60px]">
      <span className="font-bold text-xl text-brand-dark tabular-nums">{value}</span>
      <span className="text-[10px] text-brand-dark/55 font-semibold uppercase tracking-wider">{label}</span>
    </div>
  );
}
