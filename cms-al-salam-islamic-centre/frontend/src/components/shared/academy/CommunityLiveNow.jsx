import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { Radio, Video, Clock, User, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { localizedCourseName } from '@/lib/course';

export function CommunityLiveNow({ communityId, compact = false }) {
  const { t, i18n } = useTranslation();
  const { data: classes = [] } = useSWR('live-classes', api.liveClasses, { refreshInterval: 30000 });

  const liveClasses = useMemo(
    () => classes.filter((lc) => lc.community_id === communityId && lc.status === 'Live'),
    [classes, communityId]
  );

  if (!liveClasses.length) return null;

  return (
    <div
      className={`rounded-2xl border-2 border-[var(--brand-sage-soft)] bg-[var(--brand-sage-tint)]/40 ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
      data-testid="community-live-now"
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--brand-sage)] text-white text-xs font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {t('community.liveNowBadge')}
        </span>
        <span className={`font-bold ${compact ? 'text-sm' : 'text-base'} text-[var(--brand-sage)]`}>
          {t('community.liveNowTitle')}
        </span>
      </div>

      {liveClasses.map((lc) => (
        <div
          key={lc.id}
          className={`card-soft flex flex-col sm:flex-row sm:items-center gap-3 ${
            compact ? 'p-3' : 'p-4'
          }`}
        >
          <div
            className={`rounded-xl flex items-center justify-center shrink-0 bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] ${
              compact ? 'w-10 h-10' : 'w-12 h-12'
            }`}
          >
            <Radio size={compact ? 18 : 20} />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className={`font-bold mb-1 ${compact ? 'text-sm' : 'text-base'}`}>{lc.title}</h4>
            {lc.teacher && (
              <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] mb-1">
                <User size={12} />
                {lc.teacher.name}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
              {lc.course && (
                <span>{localizedCourseName(lc.course, i18n.language)}</span>
              )}
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {lc.start} – {lc.end} ({lc.tz})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {lc.meeting_link && (
              <a
                href={lc.meeting_link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary !text-xs !py-2 !px-3"
              >
                <Video size={12} /> {t('community.joinLive')}
              </a>
            )}
            <Link
              to={`/academy/live/${lc.id}`}
              className="btn-outline-soft !text-xs !py-2 !px-3 whitespace-nowrap"
            >
              {t('community.viewLive')} <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
