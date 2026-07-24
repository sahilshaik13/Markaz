import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { filterLiveClassesForGender } from "@/lib/genderGuardrails";
import { normalizeStudentLiveClass } from "@/lib/mapApiContent";

export const LIVE_CLASS_FILTERS = [
  { key: "all", label: "All Classes" },
  { key: "today", label: "Today" },
  { key: "thisWeek", label: "This Week" },
  { key: "next7Days", label: "Next 7 Days" },
];

function isSameCalendarDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isInThisWeek(date, ref) {
  const start = new Date(ref);
  start.setDate(ref.getDate() - ref.getDay());
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return date >= start && date <= end;
}

function isInNext7Days(date, ref) {
  const start = new Date(ref);
  start.setHours(0, 0, 0, 0);
  const end = new Date(ref);
  end.setDate(ref.getDate() + 7);
  end.setHours(23, 59, 59, 999);
  return date >= start && date <= end;
}

function matchesFilter(session, filterKey, ref = new Date()) {
  if (!session.scheduledDate) return filterKey === "all";
  const [y, m, d] = session.scheduledDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (filterKey === "today") return isSameCalendarDay(date, ref);
  if (filterKey === "thisWeek") return isInThisWeek(date, ref);
  if (filterKey === "next7Days") return isInNext7Days(date, ref);
  return true;
}

export function useLiveClassFilter(initial = "all") {
  const { user, token } = useApp();
  const [filter, setFilter] = useState(initial);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    studentApi
      .liveClasses()
      .then((rows) => {
        if (cancelled) return;
        const visible = filterLiveClassesForGender(
          Array.isArray(rows) ? rows : [],
          user?.gender || "male"
        )
          .map(normalizeStudentLiveClass)
          .filter(Boolean);
        setSessions(visible);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Failed to load live classes");
        setSessions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, user?.gender]);

  const filtered = useMemo(
    () =>
      sessions
        .filter((s) => matchesFilter(s, filter))
        .sort((a, b) => {
          const dc = (a.scheduledDate || "").localeCompare(b.scheduledDate || "");
          if (dc !== 0) return dc;
          return (a.time || "").localeCompare(b.time || "");
        }),
    [sessions, filter]
  );

  const hero = useMemo(() => {
    if (filter !== "all" && filter !== "today") return null;
    return filtered.find((s) => s.status === "Live") || filtered.find((s) => s.canJoin) || filtered[0] || null;
  }, [filtered, filter]);

  const listed = useMemo(() => {
    if (!hero) return filtered;
    return filtered.filter((s) => s.id !== hero.id);
  }, [filtered, hero]);

  const activeFilter = LIVE_CLASS_FILTERS.find((f) => f.key === filter);

  return {
    filter,
    setFilter,
    filters: LIVE_CLASS_FILTERS,
    sessions,
    filtered,
    hero,
    listed,
    activeFilter,
    isEmpty: !loading && !hero && listed.length === 0,
    loading,
    error,
  };
}
