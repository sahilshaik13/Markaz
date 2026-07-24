export const TIMEZONE_OPTIONS = [
  { value: 'GST', label: 'GST (UTC+4)' },
  { value: 'PKT', label: 'PKT (UTC+5) Pakistan' },
  { value: 'UTC', label: 'UTC' },
  { value: 'EST', label: 'EST (UTC-5)' },
  { value: 'CST', label: 'CST (UTC-6)' },
  { value: 'MST', label: 'MST (UTC-7)' },
  { value: 'PST', label: 'PST (UTC-8)' },
  { value: 'GMT', label: 'GMT (UTC+0)' },
  { value: 'CET', label: 'CET (UTC+1)' },
  { value: 'IST', label: 'IST (UTC+5:30)' },
];

export const TIME_OPTIONS = (() => {
  const slots = [];
  for (let hour = 0; hour < 24; hour += 1) {
    for (const minute of [0, 30]) {
      const period = hour < 12 ? 'AM' : 'PM';
      const hour12 = hour % 12 === 0 ? 12 : hour % 12;
      slots.push(`${hour12}:${minute.toString().padStart(2, '0')} ${period}`);
    }
  }
  return slots;
})();

export function parseDisplayDateToIso(value) {
  if (!value) return '';
  if (value === 'Today') {
    const today = new Date();
    return toIsoDate(today);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = Date.parse(value);
  if (!Number.isNaN(parsed)) {
    return toIsoDate(new Date(parsed));
  }
  return '';
}

export function formatIsoToDisplayDate(iso, locale = 'en') {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale === 'ar' ? 'ar' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function normalizeTimeLabel(value) {
  if (!value) return '';
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return value;
  const hour = parseInt(match[1], 10);
  const minute = match[2];
  const period = match[3].toUpperCase();
  return `${hour}:${minute} ${period}`;
}

export function resolveTimeOption(value, fallback = '7:00 PM') {
  const normalized = normalizeTimeLabel(value);
  if (TIME_OPTIONS.includes(normalized)) return normalized;
  return TIME_OPTIONS.includes(fallback) ? fallback : TIME_OPTIONS[14];
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const TZ_OFFSET_MINUTES = {
  GST: 4 * 60,
  PKT: 5 * 60,
  '(GMT+5) Pakistan': 5 * 60,
  UTC: 0,
  GMT: 0,
  EST: -5 * 60,
  CST: -6 * 60,
  MST: -7 * 60,
  PST: -8 * 60,
  CET: 1 * 60,
  IST: 5 * 60 + 30,
};

export function getTimezoneOffsetMinutes(tz) {
  if (!tz) return 0;
  if (TZ_OFFSET_MINUTES[tz] !== undefined) return TZ_OFFSET_MINUTES[tz];
  const match = tz.match(/GMT([+-])(\d+(?:\.\d+)?)/i);
  if (match) {
    const sign = match[1] === '+' ? 1 : -1;
    return sign * parseFloat(match[2]) * 60;
  }
  return 0;
}

function parseTime12h(timeStr) {
  const normalized = normalizeTimeLabel(timeStr);
  const match = normalized.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  return { hour, minute };
}

export function getTodayIsoInTimezone(tz, now = Date.now()) {
  const offsetMin = getTimezoneOffsetMinutes(tz);
  const localMs = now + offsetMin * 60 * 1000;
  return toIsoDate(new Date(localMs));
}

export function classTimeToUtcMs(dateIso, timeStr, tz) {
  if (!dateIso || !timeStr) return null;
  const parsed = parseTime12h(timeStr);
  if (!parsed) return null;
  const [year, month, day] = dateIso.split('-').map(Number);
  if (!year || !month || !day) return null;
  const offsetMin = getTimezoneOffsetMinutes(tz);
  const localAsUtc = Date.UTC(year, month - 1, day, parsed.hour, parsed.minute);
  return localAsUtc - offsetMin * 60 * 1000;
}

export function resolveClassDateIso(lc) {
  if (!lc) return '';
  if (lc.starts_at) {
    const d = new Date(lc.starts_at);
    if (!Number.isNaN(d.getTime())) return toIsoDate(d);
  }
  if (!lc.date) return '';
  if (lc.date === 'Today') return getTodayIsoInTimezone(lc.tz);
  return parseDisplayDateToIso(lc.date);
}

export function getEffectiveLiveStatus(lc, now = Date.now()) {
  if (!lc) return 'Scheduled';
  if (lc.status === 'Completed') return 'Completed';

  const dateIso = resolveClassDateIso(lc);
  const startMs = classTimeToUtcMs(dateIso, lc.start, lc.tz);
  const endMs = classTimeToUtcMs(dateIso, lc.end, lc.tz);
  if (startMs == null || endMs == null) return lc.status || 'Scheduled';

  const end = endMs <= startMs ? endMs + 24 * 60 * 60 * 1000 : endMs;
  if (now >= end) return 'Completed';
  if (now >= startMs) return 'Live';
  if (lc.status === 'Live') return 'Live';
  return 'Scheduled';
}

export function applyEffectiveLiveStatus(lc, now = Date.now()) {
  return { ...lc, status: getEffectiveLiveStatus(lc, now) };
}
