import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Plus,
  Calendar,
  CalendarDays,
  Clock,
  Video,
  Radio,
  PlayCircle,
  ChevronRight,
  ChevronLeft,
  Download,
  User,
  List,
  BookOpen,
} from 'lucide-react';
import { api } from '@/lib/api';
import { StatusPill, CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';
import { localizedCourseName } from '@/lib/course';
import { resolveClassDateIso } from '@/lib/liveClassSchedule';

const SECTIONS = [
  { key: 'upcoming', status: 'Scheduled', icon: Calendar, accent: 'var(--accent-blue)' },
  { key: 'liveNow', status: 'Live', icon: Radio, accent: 'var(--brand-sage)', highlight: true },
  { key: 'past', status: 'Completed', icon: PlayCircle, accent: 'var(--accent-purple)' },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function classDateIso(cls) {
  return resolveClassDateIso(cls) || cls.date_iso || '';
}

function LiveClassRow({ cls, t, i18n, onStartClass, starting }) {
  const cc = colorFor(cls.color);
  const SectionIcon = cls.status === 'Live' ? Radio : cls.status === 'Completed' ? PlayCircle : Calendar;

  return (
    <div className="card-soft p-4 flex flex-col lg:flex-row lg:items-center gap-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${cc.soft}80`, color: cc.accent }}
      >
        <SectionIcon size={20} />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-sm mb-1">{cls.title}</h3>
        {cls.teacher && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] mb-2">
            <User size={12} />
            {cls.teacher.name}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {cls.community && <CategoryPill label={cls.community.name} color={cls.community.color} />}
          {cls.course && (
            <CategoryPill
              label={localizedCourseName(cls.course, i18n.language)}
              color={cls.course.color || 'blue'}
            />
          )}
          {cls.chapter && (
            <span className="pill bg-[var(--accent-orange-tint)] text-[var(--accent-orange)] text-xs">
              {cls.chapter.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center gap-3 shrink-0">
        <div className="text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock size={12} />
            {cls.date} | {cls.start} – {cls.end} {cls.tz}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusPill status={cls.status} className="!text-[10px]" />
            {cls.status === 'Live' && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--brand-sage)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-sage)] animate-pulse" />
                {t('live.liveNow')}
              </span>
            )}
            {cls.recording_available && (
              <span className="text-[10px] text-[var(--ink-soft)]">{t('live.recordingAvailable')}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cls.status === 'Live' && (
            <button
              type="button"
              className="btn-primary !text-xs !py-2 !px-3"
              disabled={starting}
              onClick={() => onStartClass(cls)}
            >
              <Video size={12} /> {t('live.startClass')}
            </button>
          )}
          <Link
            to={`/academy/live/${cls.id}`}
            className="btn-outline-soft !text-xs !py-2 !px-3 whitespace-nowrap"
          >
            {t('live.openDetail')} <ChevronRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}

function DayClassCard({ cls, t, i18n, onStartClass, starting }) {
  const cc = colorFor(cls.color);

  return (
    <div
      className="rounded-xl border border-[var(--outline)]/60 p-4 hover:bg-[var(--surface-container-low)]/50 transition-colors"
      data-testid={`day-class-${cls.id}`}
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${cc.soft}80`, color: cc.accent }}
        >
          <BookOpen size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-sm leading-snug">{cls.title}</h4>
          {cls.teacher?.name && (
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">{cls.teacher.name}</p>
          )}
          {cls.community && (
            <div className="mt-1.5">
              <CategoryPill label={cls.community.name} color={cls.community.color} />
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)] mb-3">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={12} />
          {cls.start || '—'}
          {cls.end ? ` – ${cls.end}` : ''} {cls.tz || ''}
        </span>
        <StatusPill status={cls.status} className="!text-[10px]" />
      </div>
      <div className="flex gap-2">
        {cls.status === 'Live' && (
          <button
            type="button"
            className="btn-primary !text-xs !py-2 !px-3 flex-1"
            disabled={starting}
            onClick={() => onStartClass(cls)}
          >
            <Video size={12} /> {t('live.startClass')}
          </button>
        )}
        <Link
          to={`/academy/live/${cls.id}`}
          className="btn-outline-soft !text-xs !py-2 !px-3 flex-1 justify-center"
        >
          {t('live.openDetail')} <ChevronRight size={12} />
        </Link>
      </div>
    </div>
  );
}

/** Compact month grid — markers only; details live in the side panel. */
function LiveClassesMonthCalendar({
  classes,
  month,
  onMonthChange,
  selectedDate,
  onSelectDate,
  t,
}) {
  const todayIso = toIsoDate(new Date());

  const byDate = useMemo(() => {
    const map = {};
    classes.forEach((cls) => {
      const iso = classDateIso(cls);
      if (!iso) return;
      if (!map[iso]) map[iso] = [];
      map[iso].push(cls);
    });
    return map;
  }, [classes]);

  const cells = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const first = new Date(year, m, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(year, m + 1, 0).getDate();
    const items = [];
    for (let i = 0; i < startPad; i += 1) {
      items.push({ key: `pad-${i}`, outside: true });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, m, day);
      const iso = toIsoDate(date);
      items.push({
        key: iso,
        outside: false,
        day,
        iso,
        classes: byDate[iso] || [],
        isToday: iso === todayIso,
      });
    }
    while (items.length % 7 !== 0) {
      items.push({ key: `trail-${items.length}`, outside: true });
    }
    return items;
  }, [month, byDate, todayIso]);

  const monthLabel = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="card-soft p-4 sm:p-5 h-full" data-testid="live-classes-calendar">
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          className="btn-outline-soft !p-2 !rounded-full"
          aria-label={t('live.prevMonth')}
          onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft size={16} />
        </button>
        <h2 className="text-sm font-bold">{monthLabel}</h2>
        <button
          type="button"
          className="btn-outline-soft !p-2 !rounded-full"
          aria-label={t('live.nextMonth')}
          onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-[10px] font-semibold text-[var(--ink-soft)] py-1 uppercase tracking-wider">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell) => {
          if (cell.outside) {
            return <div key={cell.key} className="min-h-[52px] sm:min-h-[64px] rounded-xl bg-[var(--surface-container-low)]/35" />;
          }
          const hasClasses = cell.classes.length > 0;
          const isSelected = selectedDate === cell.iso;
          return (
            <button
              key={cell.key}
              type="button"
              data-testid={`cal-day-${cell.iso}`}
              className={`min-h-[52px] sm:min-h-[64px] rounded-xl border p-1.5 text-center transition-colors flex flex-col items-center justify-center gap-1 ${
                isSelected
                  ? 'border-[var(--brand-pink)] border-2 bg-[var(--brand-pink-tint)]/50'
                  : cell.isToday
                    ? 'border-[var(--brand-pink)] bg-[var(--brand-pink-tint)]/35'
                    : hasClasses
                      ? 'border-[var(--outline)]/70 hover:border-[var(--brand-pink-soft)] hover:bg-[var(--surface-container-low)] cursor-pointer'
                      : 'border-[var(--outline)]/40 hover:border-[var(--outline)] hover:bg-[var(--surface-container-low)]/40 cursor-pointer'
              }`}
              onClick={() => onSelectDate?.(isSelected ? null : cell.iso)}
            >
              <span
                className={`text-xs font-semibold ${
                  isSelected || cell.isToday ? 'text-[var(--brand-pink)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                {cell.day}
              </span>
              {hasClasses && (
                <span className="flex items-center gap-0.5" aria-hidden>
                  {cell.classes.slice(0, 3).map((cls) => (
                    <span
                      key={cls.id}
                      className={`w-1.5 h-1.5 rounded-full ${
                        cls.status === 'Live' ? 'bg-[var(--brand-sage)]' : 'bg-[var(--brand-pink)]'
                      }`}
                    />
                  ))}
                  {cell.classes.length > 3 && (
                    <span className="text-[8px] text-[var(--ink-soft)] ms-0.5">+{cell.classes.length - 3}</span>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function LiveClassesPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const navigate = useNavigate();
  const { data: classes = [] } = useSWR('live-classes', api.liveClasses, { refreshInterval: 30000 });
  const { data: communities = [] } = useSWR('communities', api.communities);

  const [tab, setTab] = useState('all');
  const [viewMode, setViewMode] = useState('calendar');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(null);
  const [communityFilter, setCommunityFilter] = useState('');
  const [startingId, setStartingId] = useState(null);

  const filtered = useMemo(() => {
    return classes.filter((c) => {
      if (communityFilter && c.community_id !== communityFilter) return false;
      if (tab === 'upcoming') return c.status === 'Scheduled';
      if (tab === 'liveNow') return c.status === 'Live';
      if (tab === 'past') return c.status === 'Completed';
      return true;
    });
  }, [classes, communityFilter, tab]);

  const grouped = useMemo(() => {
    const map = {
      upcoming: filtered.filter((c) => c.status === 'Scheduled'),
      liveNow: filtered.filter((c) => c.status === 'Live'),
      past: filtered.filter((c) => c.status === 'Completed'),
    };
    if (tab !== 'all') {
      return { [tab]: map[tab] || [] };
    }
    return map;
  }, [filtered, tab]);

  // Prefer today, else first day in the visible month that has classes
  useEffect(() => {
    if (selectedDate || viewMode !== 'calendar' || !filtered.length) return;
    const today = toIsoDate(new Date());
    if (filtered.some((c) => classDateIso(c) === today)) {
      setSelectedDate(today);
      return;
    }
    const inMonth = filtered
      .map((c) => classDateIso(c))
      .filter(Boolean)
      .filter((iso) => {
        const d = new Date(`${iso}T12:00:00`);
        return d.getFullYear() === calendarMonth.getFullYear() && d.getMonth() === calendarMonth.getMonth();
      })
      .sort();
    if (inMonth[0]) setSelectedDate(inMonth[0]);
  }, [filtered, calendarMonth, selectedDate, viewMode]);

  const dayClasses = useMemo(() => {
    if (!selectedDate) return [];
    return filtered
      .filter((c) => classDateIso(c) === selectedDate)
      .sort((a, b) => String(a.start || '').localeCompare(String(b.start || '')));
  }, [filtered, selectedDate]);

  const selectedLabel = selectedDate
    ? new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
    : t('live.selectDay');

  const handleStartClass = async (cls) => {
    if (cls.status === 'Live' && cls.meeting_link) {
      window.open(cls.meeting_link, '_blank', 'noopener,noreferrer');
      return;
    }
    setStartingId(cls.id);
    try {
      await api.updateLiveClassStatus(cls.id, 'Live');
      await mutate('live-classes');
      toast.success(t('live.classStarted'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setStartingId(null);
    }
  };

  const handleExport = () => toast.success(t('live.exported'));

  const TABS = [
    { key: 'all', label: t('live.all') },
    { key: 'upcoming', label: t('live.upcoming') },
    { key: 'liveNow', label: t('live.liveNow') },
    { key: 'past', label: t('live.past') },
  ];

  return (
    <div className={isMobile ? 'px-4 py-5 pb-8' : 'academy-page-wide'} data-testid="live-classes-page">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className={isMobile ? 'text-xl font-bold' : 'text-3xl font-bold mb-1'}>{t('live.title')}</h1>
          <p className={isMobile ? 'text-xs text-[var(--ink-muted)]' : 'text-[var(--ink-muted)]'}>
            {t('live.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center border border-[var(--outline)] rounded-xl bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]'
                  : 'text-[var(--ink-soft)] hover:bg-[var(--surface-container-low)]'
              }`}
              aria-label={t('live.listView')}
            >
              <List size={16} />
            </button>
            <div className="w-px h-5 bg-[var(--outline)]" />
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`p-2.5 transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]'
                  : 'text-[var(--ink-soft)] hover:bg-[var(--surface-container-low)]'
              }`}
              aria-label={t('live.calendarView')}
            >
              <CalendarDays size={16} />
            </button>
          </div>
          {!isMobile && (
            <button type="button" className="btn-outline-soft !text-xs" onClick={handleExport}>
              <Download size={14} /> {t('common.export')}
            </button>
          )}
          <button type="button" className="btn-primary !text-xs" onClick={() => navigate('/academy/live/new')}>
            <Plus size={14} /> {t('live.schedule')}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 border-b border-[var(--outline)]/40">
        <div className="flex overflow-x-auto scrollbar-hide">
          {TABS.map((tb) => (
            <button
              key={tb.key}
              type="button"
              onClick={() => {
                setTab(tb.key);
                setSelectedDate(null);
              }}
              className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                tab === tb.key
                  ? 'text-[var(--brand-pink)] border-[var(--brand-pink)]'
                  : 'text-[var(--ink-muted)] border-transparent'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>
        {!isMobile && (
          <div className="flex items-center gap-2 pb-3 lg:pb-0">
            <select
              className="input-field !w-auto !py-2 !text-xs"
              value={communityFilter}
              onChange={(e) => {
                setCommunityFilter(e.target.value);
                setSelectedDate(null);
              }}
            >
              <option value="">{t('live.allCommunities')}</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {viewMode === 'calendar' ? (
        <FadeIn>
          <div
            className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)] gap-5 items-start"
            data-testid="live-calendar-split"
          >
            <LiveClassesMonthCalendar
              classes={filtered}
              month={calendarMonth}
              onMonthChange={(next) => {
                setCalendarMonth(next);
                setSelectedDate(null);
              }}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              t={t}
            />

            <aside
              className="card-soft p-4 sm:p-5 lg:sticky lg:top-6 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
              data-testid="live-day-panel"
            >
              <h3 className="text-sm font-bold mb-0.5">{selectedLabel}</h3>
              <p className="text-xs text-[var(--ink-muted)] mb-4">
                {selectedDate
                  ? t('live.classesOnDay', { count: dayClasses.length })
                  : t('live.pickDay')}
              </p>

              {!selectedDate ? (
                <div className="rounded-xl border border-dashed border-[var(--outline)] p-8 text-center text-sm text-[var(--ink-soft)]">
                  {t('live.pickDay')}
                </div>
              ) : dayClasses.length === 0 ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[var(--outline)]/60 p-6 text-center text-sm text-[var(--ink-muted)]">
                    {t('live.noClassesOnDay')}
                  </div>
                  <button
                    type="button"
                    className="btn-primary !text-xs w-full justify-center"
                    onClick={() => navigate(`/academy/live/new?date=${selectedDate}`)}
                  >
                    <Plus size={14} /> {t('live.scheduleForDay')}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {dayClasses.map((cls) => (
                    <DayClassCard
                      key={cls.id}
                      cls={cls}
                      t={t}
                      i18n={i18n}
                      onStartClass={handleStartClass}
                      starting={startingId === cls.id}
                    />
                  ))}
                  <button
                    type="button"
                    className="btn-outline-soft !text-xs w-full justify-center"
                    onClick={() => navigate(`/academy/live/new?date=${selectedDate}`)}
                  >
                    <Plus size={14} /> {t('live.scheduleForDay')}
                  </button>
                </div>
              )}
            </aside>
          </div>
        </FadeIn>
      ) : (
        <div className="space-y-8">
          {SECTIONS.filter((s) => grouped[s.key]?.length || tab === s.key || tab === 'all').map((section) => {
            const items = grouped[section.key] || [];
            if (!items.length) return null;
            const SectionIcon = section.icon;

            return (
              <FadeIn key={section.key}>
                <div
                  className={
                    section.highlight
                      ? 'rounded-2xl border-2 border-[var(--brand-sage-soft)] bg-[var(--brand-sage-tint)]/30 p-4 space-y-3'
                      : 'space-y-3'
                  }
                >
                  <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: section.accent }}>
                    <SectionIcon size={16} />
                    {t(`live.${section.key}`)} ({items.length})
                  </h2>
                  {items.map((cls) => (
                    <LiveClassRow
                      key={cls.id}
                      cls={cls}
                      t={t}
                      i18n={i18n}
                      onStartClass={handleStartClass}
                      starting={startingId === cls.id}
                    />
                  ))}
                </div>
              </FadeIn>
            );
          })}

          {!filtered.length && (
            <div className="card-soft p-8 text-center text-sm text-[var(--ink-muted)]">{t('live.noClasses')}</div>
          )}
        </div>
      )}
    </div>
  );
}
