import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getLiveClassDisplay } from "@/lib/liveClassI18n";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIso(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function todayIso() {
  const n = new Date();
  return toIso(n.getFullYear(), n.getMonth(), n.getDate());
}

/**
 * Month grid for student live classes. Click a day with classes to select it.
 * When markersOnly, cells show dots/count (details live in the side panel).
 */
export default function LiveClassesMonthCalendar({
  classes = [],
  month,
  onMonthChange,
  selectedDate,
  onSelectDate,
  lang,
  compact = false,
  markersOnly = false,
}) {
  const byDate = useMemo(() => {
    const map = {};
    for (const cls of classes) {
      const key = cls.scheduledDate;
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(cls);
    }
    return map;
  }, [classes]);

  const today = todayIso();

  const cells = useMemo(() => {
    const y = month.getFullYear();
    const m = month.getMonth();
    const firstDow = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const items = [];

    for (let i = 0; i < firstDow; i += 1) {
      items.push({ key: `lead-${i}`, outside: true });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIso(y, m, day);
      items.push({
        key: iso,
        outside: false,
        day,
        iso,
        classes: byDate[iso] || [],
        isToday: iso === today,
      });
    }
    while (items.length % 7 !== 0) {
      items.push({ key: `trail-${items.length}`, outside: true });
    }
    return items;
  }, [month, byDate, today]);

  const monthLabel = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const cellMin = markersOnly
    ? "min-h-[44px] sm:min-h-[52px]"
    : compact
      ? "min-h-[52px]"
      : "min-h-[72px] sm:min-h-[88px]";

  return (
    <div
      className="bg-white rounded-2xl border border-brand-gray-2/60 shadow-sm p-4 sm:p-5 h-full"
      data-testid="live-classes-calendar"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          className="btn-pill ghost py-1.5 px-2.5"
          aria-label="Previous month"
          onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft size={16} strokeWidth={1.7} />
        </button>
        <h2 className="section-title">{monthLabel}</h2>
        <button
          type="button"
          className="btn-pill ghost py-1.5 px-2.5"
          aria-label="Next month"
          onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          <ChevronRight size={16} strokeWidth={1.7} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-[10px] font-semibold text-brand-dark/45 py-1 uppercase tracking-wider">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          if (cell.outside) {
            return <div key={cell.key} className={`${cellMin} rounded-lg bg-brand-surface-soft/40`} />;
          }
          const hasClasses = cell.classes.length > 0;
          const isSelected = selectedDate === cell.iso;
          return (
            <button
              key={cell.key}
              type="button"
              data-testid={`cal-day-${cell.iso}`}
              disabled={!hasClasses}
              onClick={() => {
                if (!hasClasses) return;
                onSelectDate?.(isSelected ? null : cell.iso);
              }}
              className={`${cellMin} rounded-lg border p-1.5 text-start transition-colors duration-300 flex flex-col ${
                markersOnly ? "items-center justify-center gap-1" : "gap-0.5"
              } ${
                isSelected
                  ? "border-brand-dark border-2 bg-brand-green/20"
                  : cell.isToday
                    ? "border-brand-pink/60 bg-brand-pink/15"
                    : hasClasses
                      ? "border-brand-gray-2 hover:border-brand-green/50 hover:bg-brand-green/10 cursor-pointer"
                      : "border-transparent bg-transparent opacity-50 cursor-default"
              }`}
            >
              <span
                className={`text-xs font-semibold ${
                  isSelected ? "text-brand-dark" : cell.isToday ? "text-brand-dark" : "text-brand-dark/55"
                }`}
              >
                {cell.day}
              </span>
              {hasClasses && markersOnly && (
                <span className="flex items-center gap-0.5" aria-hidden>
                  {cell.classes.slice(0, 3).map((cls) => (
                    <span
                      key={cls.id}
                      className={`w-1.5 h-1.5 rounded-full ${
                        cls.isLive ? "bg-brand-pink" : "bg-brand-green-deep"
                      }`}
                    />
                  ))}
                  {cell.classes.length > 3 && (
                    <span className="text-[8px] text-brand-dark/45 ms-0.5">+{cell.classes.length - 3}</span>
                  )}
                </span>
              )}
              {hasClasses && !markersOnly && (
                <div className="flex flex-col gap-0.5 w-full min-w-0">
                  {cell.classes.slice(0, compact ? 1 : 2).map((cls) => {
                    const d = getLiveClassDisplay(cls, lang);
                    return (
                      <span
                        key={cls.id}
                        className="block truncate rounded px-1 py-0.5 text-[9px] sm:text-[10px] font-medium leading-tight bg-brand-green/35 text-brand-dark"
                        title={`${d.title} · ${cls.time || ""}`}
                      >
                        {cls.time ? `${cls.time} · ` : ""}
                        {d.title}
                      </span>
                    );
                  })}
                  {cell.classes.length > (compact ? 1 : 2) && (
                    <span className="text-[9px] text-brand-dark/45 px-0.5">
                      +{cell.classes.length - (compact ? 1 : 2)}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
