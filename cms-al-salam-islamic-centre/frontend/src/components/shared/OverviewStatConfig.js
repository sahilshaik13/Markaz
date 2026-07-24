import React from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, ClipboardList, Video, ArrowRight } from 'lucide-react';
import { OVERVIEW_CARD_BACKGROUNDS } from '@/lib/assets';

/** Solid tints — inline styles so they are not dropped by Tailwind purge */
const CARD_TINT_STYLES = {
  green: { backgroundColor: '#f3f9ef', borderColor: 'rgba(218, 236, 184, 0.37)' },
  cyan: { backgroundColor: '#eff8fc', borderColor: 'rgba(220, 238, 248, 0.37)' },
  crimson: { backgroundColor: '#fef3f6', borderColor: 'rgba(250, 216, 223, 0.37)' },
  orange: { backgroundColor: '#fdf4ed', borderColor: 'rgba(248, 218, 192, 0.37)' },
};

export const OVERVIEW_STAT_CONFIG = [
  {
    key: 'totalStudents',
    icon: Users,
    cardBg: OVERVIEW_CARD_BACKGROUNDS.green,
    cardTint: 'green',
    iconBg: 'bg-[var(--brand-sage-tint)]',
    iconBorder: 'border-[var(--brand-sage-soft)]/70',
    text: 'text-[var(--brand-sage)]',
    ring: 'bg-[var(--brand-sage-soft)]',
  },
  {
    key: 'activeCourses',
    icon: BookOpen,
    cardBg: OVERVIEW_CARD_BACKGROUNDS.blue,
    cardTint: 'cyan',
    iconBg: 'bg-[var(--accent-blue-tint)]',
    iconBorder: 'border-[var(--accent-blue-soft)]/70',
    text: 'text-[var(--accent-blue)]',
    ring: 'bg-[var(--accent-blue-soft)]',
  },
  {
    key: 'pendingGrading',
    icon: ClipboardList,
    cardBg: null,
    cardTint: 'crimson',
    iconBg: 'bg-[var(--brand-pink-tint)]',
    iconBorder: 'border-[var(--brand-pink-soft)]/70',
    text: 'text-[var(--brand-pink)]',
    ring: 'bg-[var(--brand-pink-soft)]',
  },
  {
    key: 'upcomingClasses',
    icon: Video,
    cardBg: OVERVIEW_CARD_BACKGROUNDS.orange,
    cardTint: 'orange',
    iconBg: 'bg-[var(--accent-orange-tint)]',
    iconBorder: 'border-[var(--accent-orange-soft)]/70',
    text: 'text-[var(--accent-orange)]',
    ring: 'bg-[var(--accent-orange-soft)]',
  },
];

function KpiCardGraphic({ src }) {
  return (
    <div className="kpi-card-graphic" aria-hidden>
      <img src={src} alt="" decoding="async" />
    </div>
  );
}

export function StatIconBadge({ cfg, size = 20, className = 'w-12 h-12' }) {
  const Icon = cfg.icon;
  return (
    <div
      className={`${className} rounded-full flex items-center justify-center shrink-0 border ${cfg.iconBg} ${cfg.iconBorder} ${cfg.text}`}
    >
      <Icon size={size} />
    </div>
  );
}

export function OverviewKpiCard({ cfg, label, value, delta, cta, compact = false }) {
  const pad = compact ? 'p-4' : 'p-6';
  const cardClass = [
    'overview-card',
    'overview-kpi-card',
    pad,
    compact ? 'overview-card--compact' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const tintStyle = cfg.cardTint ? CARD_TINT_STYLES[cfg.cardTint] : undefined;

  return (
    <div className={cardClass} style={tintStyle}>
      {cfg.cardBg ? <KpiCardGraphic src={cfg.cardBg} /> : null}
      <div className="flex flex-1 flex-col min-h-0">
        <div className="flex items-start gap-4 relative z-10 flex-1">
          <StatIconBadge cfg={cfg} size={compact ? 16 : 20} className={compact ? 'w-9 h-9' : 'w-12 h-12'} />
          <div className="flex-1 min-w-0">
            <p className="text-[var(--ink-muted)] font-medium mb-1 text-sm">{label}</p>
            <h3 className={`font-bold mb-1 text-[var(--ink)] ${compact ? 'text-xl shell-lg:text-2xl leading-none' : 'text-2xl shell-lg:text-3xl'}`}>
              {value?.toLocaleString?.() ?? value}
            </h3>
            <p className={`text-xs font-medium ${cfg.text}`}>{delta}</p>
          </div>
        </div>
        <div className="kpi-card-footer relative z-10">
          {cta ? (
            <Link
              to={cta.to}
              className="text-sm font-semibold text-[var(--ink)] hover:text-[var(--brand-sage)] inline-flex items-center gap-1 transition-colors"
            >
              {cta.label} <ArrowRight size={12} />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
