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

export default function DashboardMobile() {
  const navigate = useNavigate();
  const { t, lang } = useApp();
  const { communities, liveClass, loading, error } = useDashboardData();
  const communityIds = useMemo(() => communities.map((c) => c.id), [communities]);
  const { expandedCommunityId, toggleCommunity } = useDashboardCommunityExpand(communityIds);
  const [hh, mm, ss] = useCountdown(liveClass?.startsAt);

  return (
    <div className="page-surface bg-brand-surface" data-testid="dashboard-screen">
      <DashboardHeader />
      <main className="m-page m-stack-lg w-full">
        {loading && !liveClass && !communities.length ? (
          <DashboardSkeleton variant="mobile" />
        ) : (
          <>
        {liveClass && (
          <section
            className="m-card bg-brand-sage-tint border border-[#DAECB8]/60 relative overflow-hidden"
            data-testid="live-class-hero"
          >
            <div className="relative z-10 m-stack">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold tracking-wider text-brand-dark/60 uppercase">
                  {t("todayLive")}
                </span>
                <span className="bg-[#FAD8DF] text-brand-dark text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {liveClass.status === "Live" ? t("live") : liveClass.status || t("live")}
                </span>
                {liveClass.category && (
                  <span className="bg-[#DAECB8] text-brand-dark text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                    {liveClass.category}
                  </span>
                )}
              </div>
              <h2 className="page-title">
                {pickLocalized(liveClass, "title", lang) || liveClass.title}
              </h2>
              <div className="flex items-center gap-3">
                <img
                  alt="Teacher"
                  className="w-10 h-10 rounded-full object-cover border-2 border-white"
                  src={liveClass.teacherAvatar}
                />
                <div>
                  <p className="font-semibold text-sm text-brand-dark">{liveClass.teacherName}</p>
                  <p className="text-xs text-brand-dark/60">{t("quranTeacher")}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-100 shrink-0">
                  <Calendar size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-bold text-brand-dark">{liveClass.time || "—"}</p>
                  <p className="text-xs text-brand-dark/55">{liveClass.date || t("today")}</p>
                </div>
              </div>
              <div
                className="timer-row-mobile flex items-center gap-2 bg-white/70 p-2 rounded-xl border border-white w-full justify-center"
                data-testid="live-countdown"
              >
                <TimerBox value={hh} label={t("hrs")} />
                <span className="text-brand-dark/40 font-bold">:</span>
                <TimerBox value={mm} label={t("min")} />
                <span className="text-brand-dark/40 font-bold">:</span>
                <TimerBox value={ss} label={t("sec")} />
              </div>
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
                className="w-full bg-[#DAECB8] text-brand-dark font-medium py-3 px-4 rounded-full flex items-center justify-center gap-2 text-sm"
              >
                {t("joinClass")} <ScreenShare size={16} strokeWidth={1.7} />
              </button>
            </div>
          </section>
        )}

        <section data-testid="my-communities">
          <div className="flex flex-col gap-3 mb-4">
            <h2 className="font-display m-title-section text-brand-dark/55 uppercase">{t("myCommunities")}</h2>
            <button
              data-testid="browse-more-communities-btn"
              onClick={() => navigate("/communities")}
              className="w-full px-3 py-2 border border-[#DAECB8] text-brand-dark rounded-full m-text-caption font-medium"
            >
              {t("browseMore")}
            </button>
          </div>
          {loading && !communities.length && (
            <div className="grid grid-cols-2 gap-3 animate-pulse" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl bg-white/80 border border-brand-form-border/30 h-28" />
              ))}
            </div>
          )}
          {error && <p className="text-xs text-red-500 mb-2">{error}</p>}
          {!loading && !communities.length && (
            <div className="rounded-2xl border border-dashed border-[#DAECB8] bg-white/70 p-5 text-center">
              <p className="text-sm text-brand-dark/70 mb-3">Join a community to see it here.</p>
              <button
                type="button"
                onClick={() => navigate("/communities")}
                className="w-full px-3 py-2 bg-[#DAECB8] text-brand-dark rounded-full text-sm font-medium"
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
              variant="mobile"
            />
          )}
        </section>
          </>
        )}
      </main>
    </div>
  );
}

function TimerBox({ value, label }) {
  return (
    <div className="timer-box-mobile flex flex-col items-center bg-white px-2 py-1 rounded-lg shadow-sm">
      <span className="timer-value font-bold text-brand-dark tabular-nums">{value}</span>
      <span className="text-[9px] text-brand-dark/55 font-semibold uppercase">{label}</span>
    </div>
  );
}
