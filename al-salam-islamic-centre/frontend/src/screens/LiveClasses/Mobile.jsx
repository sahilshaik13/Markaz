import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarDays,
  Clock,
  Users,
  BookOpen,
  ChevronDown,
  List,
} from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { useApp } from "@/context/AppContext";
import { getLiveClassDisplay } from "@/lib/liveClassI18n";
import { useLiveClassFilter } from "./useLiveClassFilter";
import LiveClassesMonthCalendar from "./LiveClassesMonthCalendar";
import { LiveClassesSkeleton } from "@/components/LoadingSkeletons";

const FILTER_KEYS = {
  all: "allClasses",
  today: "today",
  thisWeek: "thisWeek",
  next7Days: "next7",
};

const iconBgByAccent = {
  green: "bg-brand-green/40 text-brand-dark",
  blue: "bg-brand-blue/40 text-brand-dark",
  pink: "bg-brand-pink/50 text-brand-dark",
  peach: "bg-brand-peach/40 text-brand-dark",
};

export default function LiveClassesMobile() {
  const navigate = useNavigate();
  const { t, lang, isRTL } = useApp();
  const { filter, setFilter, filters, sessions, filtered, hero, listed, activeFilter, isEmpty, loading, error } =
    useLiveClassFilter();
  const [viewMode, setViewMode] = useState("calendar");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(null);

  const calendarClasses = useMemo(() => {
    const source = filter === "all" ? sessions : filtered;
    return source;
  }, [filter, sessions, filtered]);

  const dayClasses = useMemo(() => {
    if (!selectedDate) return [];
    return calendarClasses
      .filter((s) => s.scheduledDate === selectedDate)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  }, [calendarClasses, selectedDate]);

  return (
    <div className="page-surface bg-brand-surface" data-testid="live-classes-screen">
      <DashboardHeader />

      <main className="m-page w-full">
        <div className="flex flex-col gap-3 mb-6">
          <a
            href="/dashboard"
            data-testid="live-classes-home-link"
            onClick={(e) => {
              e.preventDefault();
              navigate("/dashboard");
            }}
            className="inline-flex items-center gap-1.5 text-xs text-brand-dark/60 font-medium nav-link"
          >
            {t("home")}
          </a>
          <h1 className="page-title">
            {t("liveClassesPageTitle")}
          </h1>
          <p className="text-brand-dark/55 text-sm">{t("liveClassesDescPage")}</p>
          <div className="flex gap-2 w-full">
            <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
            <button
              data-testid="back-to-dashboard-btn"
              onClick={() => navigate("/dashboard")}
              className="btn-pill ghost py-2 px-4 text-xs flex-1"
            >
              {isRTL ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              {t("backDashboard")}
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-5 overflow-x-auto pb-1 w-full" data-testid="live-class-filters">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              data-testid={`live-filter-${f.key}`}
              onClick={() => {
                setFilter(f.key);
                setSelectedDate(null);
              }}
              className={`btn-pill py-1.5 px-4 text-xs font-medium whitespace-nowrap shrink-0 ${
                filter === f.key ? "green" : "ghost"
              }`}
            >
              {t(FILTER_KEYS[f.key] ?? f.key)}
            </button>
          ))}
        </div>

        <div className="space-y-5">
          {loading && <LiveClassesSkeleton />}
          {!loading && error && (
            <p className="text-xs text-red-600 text-center">{error}</p>
          )}
          {error && <p className="text-xs text-red-600 text-center">{error}</p>}

          {viewMode === "calendar" ? (
            <>
              <LiveClassesMonthCalendar
                classes={calendarClasses}
                month={calendarMonth}
                onMonthChange={setCalendarMonth}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                lang={lang}
                compact
              />
              <div>
                <h3 className="text-lg text-brand-dark mb-1 font-display">
                  {selectedDate
                    ? new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })
                    : "Select a day"}
                </h3>
                <p className="text-xs text-brand-dark/55 mb-3">
                  {selectedDate
                    ? t("classesScheduled", { count: dayClasses.length })
                    : "Tap a highlighted day to see classes"}
                </p>
                {selectedDate && dayClasses.length === 0 ? (
                  <div className="bg-white rounded-xl border border-brand-gray-2/60 p-6 text-center text-sm text-brand-dark/55">
                    {t("noClassesInPeriod")}
                  </div>
                ) : selectedDate ? (
                  <div className="bg-white rounded-xl shadow-sm p-2 border border-brand-gray-2/60">
                    <div className="space-y-2">
                      {dayClasses.map((u) => (
                        <UpcomingItem key={u.id} u={u} lang={lang} t={t} />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              {hero && <HeroCard session={hero} t={t} lang={lang} />}

              <div>
                <h3 className="text-lg text-brand-dark mb-1 font-display">
                  {hero ? t("moreInView") : t(FILTER_KEYS[activeFilter?.key] ?? "classesLabel")}
                </h3>
                <p className="text-xs text-brand-dark/55 mb-3">
                  {t("classesScheduled", { count: listed.length })}
                </p>

                {isEmpty ? (
                  <div
                    className="bg-white rounded-xl border border-brand-gray-2/60 p-6 text-center text-sm text-brand-dark/55"
                    data-testid="live-classes-empty"
                  >
                    {t("noClassesInPeriod")}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm p-2 border border-brand-gray-2/60">
                    <div className="space-y-2">
                      {listed.map((u) => (
                        <UpcomingItem key={u.id} u={u} lang={lang} t={t} />
                      ))}
                    </div>
                    <div className="mt-3 text-center pb-1">
                      <button type="button" className="btn-pill ghost py-1.5 px-4 text-xs w-full">
                        {t("viewAllScheduled")}
                        <ChevronDown size={12} strokeWidth={1.7} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function ViewToggle({ viewMode, setViewMode }) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-brand-gray-2 bg-white overflow-hidden shrink-0"
      data-testid="live-view-toggle"
      role="group"
      aria-label="View mode"
    >
      <button
        type="button"
        data-testid="view-list"
        onClick={() => setViewMode("list")}
        className={`inline-flex items-center gap-1 py-1.5 px-3 text-xs font-medium transition-colors duration-300 ${
          viewMode === "list" ? "bg-brand-green/40 text-brand-dark" : "text-brand-dark/55"
        }`}
      >
        <List size={13} strokeWidth={1.7} />
        List
      </button>
      <button
        type="button"
        data-testid="view-calendar"
        onClick={() => setViewMode("calendar")}
        className={`inline-flex items-center gap-1 py-1.5 px-3 text-xs font-medium transition-colors duration-300 ${
          viewMode === "calendar" ? "bg-brand-green/40 text-brand-dark" : "text-brand-dark/55"
        }`}
      >
        <CalendarDays size={13} strokeWidth={1.7} />
        Calendar
      </button>
    </div>
  );
}

function HeroCard({ session, t, lang }) {
  const d = getLiveClassDisplay(session, lang);

  return (
    <div
      className="bg-white rounded-xl p-4 shadow-sm relative overflow-hidden border border-brand-gray-2/60"
      data-testid="today-live-card"
    >
      <div className="absolute bottom-0 end-0 w-24 h-24 bg-brand-green/30 rounded-tl-full opacity-50 z-0" />
      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-bold tracking-wider text-brand-dark/55 uppercase">
            {session.isLive ? t("todayLive") : t("featuredClass")}
          </span>
          {session.isLive && <span className="chip pink text-[9px] font-bold">{t("live")}</span>}
        </div>
        <h2 className="text-xl text-brand-dark mb-4 font-display">{d.title}</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <img src={session.teacherAvatar} alt={t("teacherAlt")} className="w-10 h-10 rounded-full object-cover" />
            <div>
              <div className="font-medium text-brand-dark text-sm">{d.teacher}</div>
              <div className="text-xs text-brand-dark/55">{d.teacherRole}</div>
            </div>
          </div>
          <div className="space-y-2">
            <InfoRow icon={Calendar} title={d.date} sub={d.dateLong} />
            <InfoRow icon={Clock} title={session.time} sub={t("omanTime")} />
            <InfoRow icon={Users} title={String(session.studentsJoining)} sub={t("studentsJoining")} />
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              data-testid="hero-join-class-btn"
              className="w-full py-2.5 px-3 bg-[#DAECB8] text-brand-dark rounded-xl font-medium flex items-center justify-center gap-2 text-sm"
            >
              {t("joinClass")}
              <ArrowRight size={14} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="w-full py-2.5 px-3 bg-white border border-brand-gray-2 text-brand-dark rounded-xl font-medium flex items-center justify-center gap-2 text-sm"
            >
              <Calendar size={14} strokeWidth={1.6} />
              {t("addCalendar")}
            </button>
            <button
              type="button"
              className="w-full py-2.5 px-3 bg-white border border-brand-gray-2 text-brand-dark rounded-xl font-medium flex items-center justify-center gap-2 text-sm"
            >
              {t("viewClassDetails")}
              <ArrowRight size={14} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, title, sub }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={16} strokeWidth={1.6} className="text-brand-dark/55 mt-0.5 shrink-0" />
      <div>
        <div className="font-medium text-brand-dark text-xs">{title}</div>
        <div className="text-xs text-brand-dark/55">{sub}</div>
      </div>
    </div>
  );
}

function UpcomingItem({ u, t, lang }) {
  const a = iconBgByAccent[u.accent] || iconBgByAccent.green;
  const d = getLiveClassDisplay(u, lang);

  return (
    <div
      className="flex flex-col gap-3 p-3 rounded-xl border border-brand-gray-2"
      data-testid={`upcoming-${u.id}`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${a}`}>
          <BookOpen size={18} strokeWidth={1.6} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-medium text-brand-dark text-sm">{d.title}</h4>
          <p className="text-xs text-brand-dark/55">{d.teacher}</p>
          {d.category && (
            <span className="text-[9px] font-bold uppercase tracking-wider text-brand-dark/45 mt-0.5 inline-block">
              {d.category}
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-4">
        <div className="flex items-center gap-1.5 text-xs">
          <Calendar size={12} strokeWidth={1.6} className="text-brand-dark/55" />
          <div>
            <div className="font-medium text-brand-dark">{d.date}</div>
            <div className="text-brand-dark/55 text-[10px]">{d.dateLong}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <Clock size={12} strokeWidth={1.6} className="text-brand-dark/55" />
          <div>
            <div className="font-medium text-brand-dark">{u.time}</div>
            <div className="text-brand-dark/55 text-[10px]">{t("omanTime")}</div>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          disabled={!u.canJoin}
          className={`px-3 py-1.5 bg-[#DAECB8] text-brand-dark rounded-lg text-xs font-medium flex items-center justify-center gap-1 ${
            u.canJoin ? "" : "opacity-60 cursor-not-allowed"
          }`}
        >
          {t("joinClass")}
          <ArrowRight size={11} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="px-3 py-1.5 bg-white border border-brand-gray-2 text-brand-dark/75 rounded-lg text-xs font-medium flex items-center justify-center gap-1"
        >
          {t("viewDetails")}
          <ArrowRight size={11} strokeWidth={1.7} />
        </button>
      </div>
    </div>
  );
}
