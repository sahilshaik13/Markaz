/** Staff-selectable community themes (color drives banner + accents). */
export const THEME_OPTIONS = ['green', 'pink', 'blue', 'orange'];

const THEME_ALIASES = {
  teal: 'blue',
  purple: 'pink',
  peach: 'orange',
};

export const THEME_BACKGROUNDS = {
  green: '#f1f5e8',
  pink: '#faf0f4',
  blue: '#eef6fb',
  orange: '#fdf4ed',
};

export function normalizeThemeColor(color) {
  if (!color) return 'green';
  const key = String(color).toLowerCase();
  if (THEME_OPTIONS.includes(key)) return key;
  return THEME_ALIASES[key] || 'green';
}

// Mock helpers used in UI for demo-only structures not stored in MongoDB
export const COMMUNITY_COLORS = {
  green:  { bg: 'bg-[var(--brand-sage-soft)]', text: 'text-[var(--brand-sage)]', tint: 'bg-[var(--brand-sage-tint)]', accent: '#54643B', soft: '#DAECB8' },
  pink:   { bg: 'bg-[var(--brand-pink-soft)]', text: 'text-[var(--brand-pink)]', tint: 'bg-[var(--brand-pink-tint)]', accent: '#E63B6A', soft: '#E8A8B8' },
  blue:   { bg: 'bg-[var(--accent-blue-soft)]', text: 'text-[var(--accent-blue)]', tint: 'bg-[var(--accent-blue-tint)]', accent: '#2D8FCB', soft: '#DCEEF8' },
  orange: { bg: 'bg-[var(--accent-orange-soft)]', text: 'text-[var(--accent-orange)]', tint: 'bg-[var(--accent-orange-tint)]', accent: '#E08A4C', soft: '#F8DAC0' },
  teal:   { bg: 'bg-[var(--accent-teal-soft)]', text: 'text-[var(--accent-teal)]', tint: 'bg-[var(--accent-teal-tint)]', accent: '#009688', soft: '#C9ECE8' },
  purple: { bg: 'bg-[var(--accent-purple-soft)]', text: 'text-[var(--accent-purple)]', tint: 'bg-[var(--accent-purple-soft)]', accent: '#9C27B0', soft: '#F3D5F6' },
};

export const colorFor = (key) =>
  COMMUNITY_COLORS[normalizeThemeColor(key)] || COMMUNITY_COLORS.green;

export const STATUS_PILL = {
  Active:      'pill-success',
  Inactive:    'pill-warn',
  Published:   'pill-success',
  Draft:       'pill-neutral',
  Review:      'pill-warn',
  Scheduled:   'pill-info',
  Live:        'pill-success',
  Completed:   'pill-purple',
  Expired:     'pill-error',
  'Expiring Soon': 'pill-warn',
  Attached:    'pill-success',
  'Not Attached': 'pill-error',
  Passed:      'pill-success',
  Failed:      'pill-error',
  'Pending Manual Grading': 'pill-pink',
  Pending:     'pill-warn',
  Overdue:     'pill-error',
};

export const pillFor = (status) => STATUS_PILL[status] || 'pill-neutral';

// Sample student test history (frontend only)
export const TEST_HISTORY_BY_STUDENT = {
  's-amina': [
    { test: 'Wudu Check', course: 'Prayer Basics', date: 'May 5, 2024', score: '80%', result: 'Passed', grading: 'Automatic' },
    { test: 'Prayer Steps', course: 'Prayer Basics', date: 'Apr 28, 2024', score: '92%', result: 'Passed', grading: 'Automatic' },
    { test: 'Beliefs Quiz', course: 'Islamic Beliefs', date: 'Apr 20, 2024', score: '65%', result: 'Failed', grading: 'Manual' },
  ],
};

export const STUDENT_ENROLLMENTS = {
  's-amina': [
    { community: 'New Muslims', color: 'green', course: 'Prayer Basics', progress: 65 },
    { community: 'Student of Knowledge', color: 'blue', course: 'Tajweed Fundamentals', progress: 40 },
    { community: 'Women', color: 'orange', course: 'Quran Basics', progress: 25 },
  ],
};
