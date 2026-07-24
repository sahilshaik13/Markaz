import React, { useEffect, useMemo, useState } from "react";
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

export default function LiveClassesDesktop() {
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

  // Prefer today, else first day in the current month that has classes
  useEffect(() => {
    if (selectedDate || !calendarClasses.length) return;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (calendarClasses.some((s) => s.scheduledDate === today)) {
      setSelectedDate(today);
      return;
    }
    const inMonth = calendarClasses
      .map((s) => s.scheduledDate)
      .filter(Boolean)
      .filter((iso) => {
        const d = new Date(`${iso}T12:00:00`);
        return d.getFullYear() === calendarMonth.getFullYear() && d.getMonth() === calendarMonth.getMonth();
      })
      .sort();
    if (inMonth[0]) setSelectedDate(inMonth[0]);
  }, [calendarClasses, calendarMonth, selectedDate]);

  const dayClasses = useMemo(() => {
    if (!selectedDate) return [];
    return calendarClasses
      .filter((s) => s.scheduledDate === selectedDate)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  }, [calendarClasses, selectedDate]);

  const selectedLabel = selectedDate
    ? new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "Select a day";

  return (
    <div className="page-surface min-h-screen flex flex-col bg-brand-surface" data-testid="live-classes-screen">
      <DashboardHeader />

      <main className="app-shell--wide app-shell py-8 sm:py-10 flex flex-col items-center">
        <div className="flex flex-row items-center justify-between mb-8 gap-4 w-full">
          <div>
            <a
              href="/dashboard"
              data-testid="live-classes-home-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("/dashboard");
              }}
              className="inline-flex items-center gap-2 text-sm text-brand-dark/60 hover:text-brand-dark mb-2 font-medium nav-link"
            >
              {t("home")}
            </a>
            <h1 className="page-title mb-2">
              {t("liveClassesPageTitle")}
            </h1>
            <p className="text-brand-dark/55 max-w-md">{t("liveClassesDescPage")}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
            <button
              data-testid="back-to-dashboard-btn"
              onClick={() => navigate("/dashboard")}
              className="btn-pill ghost py-2.5 px-5 text-sm"
            >
              {isRTL ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
              {t("backDashboard")}
            </button>
          </div>
        </div>

        <div className="flex gap-3 mb-8 justify-center w-full flex-wrap" data-testid="live-class-filters">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              data-testid={`live-filter-${f.key}`}
              onClick={() => {
                setFilter(f.key);
                setSelectedDate(null);
              }}
              className={`btn-pill py-2 px-5 text-sm font-medium whitespace-nowrap ${
                filter === f.key ? "green" : "ghost"
              }`}
            >
              {t(FILTER_KEYS[f.key] ?? f.key)}
            </button>
          ))}
        </div>

        <div className="w-full space-y-8">
          {loading && <LiveClassesSkeleton />}
          {error && !loading && (
            <p className="text-sm text-red-600 text-center">{error}</p>
          )}

          {!loading && viewMode === "calendar" ? (
            <div
              className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] gap-6 items-start w-full"
              data-testid="live-calendar-split"
            >
              <LiveClassesMonthCalendar
                classes={calendarClasses}
                month={calendarMonth}
                onMonthChange={(next) => {
                  setCalendarMonth(next);
                  setSelectedDate(null);
                }}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                lang={lang}
                compact
                markersOnly
              />

              <aside
                className="bg-white rounded-2xl border border-brand-gray-2/60 shadow-sm p-5 lg:sticky lg:top-6 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
                data-testid="live-day-panel"
              >
                <h3 className="section-title mb-1">{selectedLabel}</h3>
                <p className="page-subtitle mb-4">
                  {selectedDate
                    ? t("classesScheduled", { count: dayClasses.length })
                    : "Select a highlighted day to see class details"}
                </p>

                {!selectedDate ? (
                  <div className="rounded-xl border border-dashed border-brand-gray-2 p-8 text-center text-sm text-brand-dark/50">
                    Pick a day on the calendar
                  </div>
                ) : dayClasses.length === 0 ? (
                  <div className="rounded-xl border border-brand-gray-2/60 p-8 text-center text-sm text-brand-dark/55">
                    {t("noClassesInPeriod")}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dayClasses.map((u) => (
                      <DayDetailCard key={u.id} u={u} t={t} lang={lang} />
                    ))}
                  </div>
                )}
              </aside>
            </div>
          ) : (
            <>
              {hero && <HeroCard session={hero} t={t} lang={lang} />}

              <div>
                <h3 className="section-title mb-1">
                  {hero ? t("moreInView") : t(FILTER_KEYS[activeFilter?.key] ?? "classesLabel")}
                </h3>
                <p className="page-subtitle mb-4">
                  {t("classesScheduled", { count: listed.length })}
                </p>

                {isEmpty ? (
                  <div
                    className="bg-white rounded-2xl border border-brand-gray-2/60 p-10 text-center text-brand-dark/55"
                    data-testid="live-classes-empty"
                  >
                    {t("noClassesInPeriod")}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl shadow-sm p-2 border border-brand-gray-2/60">
                    <div className="space-y-2">
                      {listed.map((u) => (
                        <UpcomingItem key={u.id} u={u} t={t} lang={lang} />
                      ))}
                    </div>
                    <div className="mt-4 text-center pb-2">
                      <button type="button" className="btn-pill ghost py-2 px-5 text-sm">
                        {t("viewAllScheduled")}
                        <ChevronDown size={14} strokeWidth={1.7} />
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
      className="inline-flex items-center rounded-full border border-brand-gray-2 bg-white overflow-hidden"
      data-testid="live-view-toggle"
      role="group"
      aria-label="View mode"
    >
      <button
        type="button"
        data-testid="view-list"
        onClick={() => setViewMode("list")}
        className={`inline-flex items-center gap-1.5 py-2 px-4 text-sm font-medium transition-colors duration-300 ${
          viewMode === "list" ? "bg-brand-green/40 text-brand-dark" : "text-brand-dark/55 hover:bg-brand-surface-soft"
        }`}
      >
        <List size={15} strokeWidth={1.7} />
        List
      </button>
      <button
        type="button"
        data-testid="view-calendar"
        onClick={() => setViewMode("calendar")}
        className={`inline-flex items-center gap-1.5 py-2 px-4 text-sm font-medium transition-colors duration-300 ${
          viewMode === "calendar" ? "bg-brand-green/40 text-brand-dark" : "text-brand-dark/55 hover:bg-brand-surface-soft"
        }`}
      >
        <CalendarDays size={15} strokeWidth={1.7} />
        Calendar
      </button>
    </div>
  );
}

function HeroCard({ session, t, lang }) {
  const d = getLiveClassDisplay(session, lang);

  return (
    <div
      className="bg-white rounded-2xl p-7 shadow-sm relative overflow-hidden border border-brand-gray-2/60 card-interactive"
      data-testid="today-live-card"
    >
      <div className="absolute bottom-0 end-0 w-32 h-32 bg-brand-green/30 rounded-tl-full opacity-50 z-0" />
      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs font-bold tracking-wider text-brand-dark/55 uppercase">
            {session.isLive ? t("todayLive") : t("featuredClass")}
          </span>
          {session.isLive && <span className="chip pink text-[10px] font-bold">{t("live")}</span>}
        </div>
        <h2 className="section-title mb-6">{d.title}</h2>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <img src={session.teacherAvatar} alt={t("teacherAlt")} className="w-12 h-12 rounded-full object-cover" />
              <div>
                <div className="font-medium text-brand-dark">{d.teacher}</div>
                <div className="text-sm text-brand-dark/55">{d.teacherRole}</div>
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <InfoRow icon={Calendar} title={d.date} sub={d.dateLong} />
              <InfoRow icon={Clock} title={session.time} sub={t("omanTime")} />
              <InfoRow icon={Users} title={String(session.studentsJoining)} sub={t("studentsJoining")} />
            </div>
          </div>

          <div className="flex flex-col gap-3 justify-center">
            <button
              type="button"
              data-testid="hero-join-class-btn"
              className="w-full py-3 px-4 bg-[#DAECB8] hover:bg-[#FAD8DF] text-brand-dark rounded-xl font-medium flex items-center justify-center gap-2 transition-colors duration-200"
            >
              {t("joinClass")}
              <ArrowRight size={15} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="w-full py-3 px-4 bg-white border border-brand-gray-2 hover:bg-brand-surface-soft/60 text-brand-dark rounded-xl font-medium flex items-center justify-center gap-2 transition-colors duration-500"
            >
              <Calendar size={15} strokeWidth={1.6} />
              {t("addCalendar")}
            </button>
            <button
              type="button"
              className="w-full py-3 px-4 bg-white border border-brand-gray-2 hover:bg-brand-surface-soft/60 text-brand-dark rounded-xl font-medium flex items-center justify-center gap-2 transition-colors duration-500"
            >
              {t("viewClassDetails")}
              <ArrowRight size={15} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, title, sub }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={18} strokeWidth={1.6} className="text-brand-dark/55 mt-0.5" />
      <div>
        <div className="font-medium text-brand-dark text-sm">{title}</div>
        <div className="text-sm text-brand-dark/55">{sub}</div>
      </div>
    </div>
  );
}

function DayDetailCard({ u, t, lang }) {
  const a = iconBgByAccent[u.accent] || iconBgByAccent.green;
  const d = getLiveClassDisplay(u, lang);

  return (
    <div
      className="rounded-xl border border-brand-gray-2 p-4 hover:bg-brand-surface-soft/50 transition-colors duration-300"
      data-testid={`day-class-${u.id}`}
    >
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${a}`}>
          <BookOpen size={18} strokeWidth={1.6} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-medium text-brand-dark text-sm leading-snug">{d.title}</h4>
          <p className="text-xs text-brand-dark/55 mt-0.5">{d.teacher}</p>
          {d.category && (
            <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-brand-dark/45">
              {d.category}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-brand-dark/65 mb-3">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={13} strokeWidth={1.6} />
          {u.time || "—"} · {t("omanTime")}
        </span>
        {u.isLive && <span className="chip pink text-[10px] font-bold">{t("live")}</span>}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!u.canJoin}
          className={`flex-1 px-3 py-2 bg-[#DAECB8] text-brand-dark rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 transition-all duration-500 ${
            u.canJoin ? "hover:bg-[#FAD8DF]" : "opacity-60 cursor-not-allowed"
          }`}
        >
          {t("joinClass")}
          <ArrowRight size={12} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="flex-1 px-3 py-2 bg-white border border-brand-gray-2 text-brand-dark/75 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 hover:bg-brand-surface-soft/60 transition-colors duration-500"
        >
          {t("viewDetails")}
          <ArrowRight size={12} strokeWidth={1.7} />
        </button>
      </div>
    </div>
  );
}

function UpcomingItem({ u, t, lang }) {
  const a = iconBgByAccent[u.accent] || iconBgByAccent.green;
  const d = getLiveClassDisplay(u, lang);

  return (
    <div
      className="flex flex-row items-center justify-between p-4 rounded-xl border border-brand-gray-2 hover:bg-brand-surface-soft/60 transition-colors duration-500 gap-4"
      data-testid={`upcoming-${u.id}`}
    >
      <div className="flex items-center gap-4 w-1/3 min-w-0">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${a}`}>
          <BookOpen size={20} strokeWidth={1.6} />
        </div>
        <div className="min-w-0">
          <h4 className="font-medium text-brand-dark text-sm">{d.title}</h4>
          <p className="text-xs text-brand-dark/55">{d.teacher}</p>
          {d.category && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-dark/45">
              {d.category}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2 text-sm">
          <Calendar size={14} strokeWidth={1.6} className="text-brand-dark/55" />
          <div>
            <div className="font-medium text-brand-dark">{d.date}</div>
            <div className="text-brand-dark/55 text-xs">{d.dateLong}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Clock size={14} strokeWidth={1.6} className="text-brand-dark/55" />
          <div>
            <div className="font-medium text-brand-dark">{u.time}</div>
            <div className="text-brand-dark/55 text-xs">{t("omanTime")}</div>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <button
          type="button"
          disabled={!u.canJoin}
          className={`px-4 py-1.5 bg-[#DAECB8] text-brand-dark rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-all duration-500 ${
            u.canJoin ? "hover:bg-[#FAD8DF]" : "opacity-60 cursor-not-allowed"
          }`}
        >
          {t("joinClass")}
          <ArrowRight size={12} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="px-4 py-1.5 bg-white border border-brand-gray-2 text-brand-dark/75 rounded-lg text-xs font-medium flex items-center justify-center gap-1 hover:bg-brand-surface-soft/60 transition-colors duration-500"
        >
          {t("viewDetails")}
          <ArrowRight size={12} strokeWidth={1.7} />
        </button>
      </div>
    </div>
  );
}
