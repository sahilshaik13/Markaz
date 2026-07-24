import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import {
  Edit,
  UserCheck,
  Link as LinkIcon,
  Copy,
  UserCircle,
  UserPlus,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Users,
} from 'lucide-react';
import { CategoryPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { CommunityDetailHero, CommunityLogoBadge } from '@/components/shared/CommunityArtwork';
import { colorFor } from '@/lib/colors';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { CommunityLiveNow } from '@/components/shared/academy/CommunityLiveNow';

export default function CommunityDetailMobile() {
  const { communityId } = useParams();
  const { t, i18n } = useTranslation();
  const { data } = useSWR(['community', communityId], () => api.community(communityId));
  if (!data) return <div className="p-4">{t('common.loading')}</div>;
  const cc = colorFor(data.color);
  const communityName = localizedCommunityName(data, i18n.language);

  return (
    <div className="pb-6" data-testid="community-detail-mobile">
      <div className="relative">
        <CommunityDetailHero color={data.color} compact>
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <CommunityLogoBadge
              community={data}
              accent={cc.accent}
              size="heroCompact"
              className="shrink-0 shadow-sm"
            />
            <div className="min-w-0 pt-0.5">
              <h1 className="text-left text-xl font-bold text-[var(--ink)] leading-tight mb-2">
                {communityName}
              </h1>
              <div className="flex flex-wrap gap-2 mb-2">
                <CategoryPill label={data.language} color={data.color} />
                <CategoryPill
                  label={data.gender}
                  color="neutral"
                  className="!bg-[var(--surface-container)] !text-[var(--ink-muted)]"
                />
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[var(--ink-muted)] font-medium">
                <span className="flex items-center gap-1">
                  <Users size={12} style={{ color: cc.accent }} />
                  {data.teachers_count}
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen size={12} style={{ color: cc.accent }} />
                  {data.courses_count}
                </span>
              </div>
            </div>
          </div>
        </CommunityDetailHero>
        <Link
          to="/academy/communities"
          className="absolute top-3 left-3 z-20 w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm"
        >
          <ChevronLeft size={18} />
        </Link>
        <div className="absolute top-3 right-3 z-20">
          <Link
            to={`/academy/communities/${communityId}/builder`}
            className="px-3 py-1.5 bg-[var(--brand-pink)] text-white rounded-lg text-xs font-semibold shadow-sm"
          >
            <Edit size={11} className="inline mr-1" /> {t('common.manage')}
          </Link>
        </div>
      </div>

      <FadeIn delay={0.1} className="px-4 mt-5 space-y-4">
        <CommunityLiveNow communityId={communityId} compact />
        <div className="card-soft p-4">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck size={14} className="text-[var(--brand-sage)]" />
            <h3 className="font-bold text-sm">{t('community.eligibility')}</h3>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mb-1">{t('community.eligibilityQ')}</p>
          <p className="text-sm font-medium">{data.description}</p>
        </div>
        <div className="card-soft p-4 bg-[var(--accent-blue-tint)]/30">
          <div className="flex items-center gap-2 mb-2">
            <LinkIcon size={14} className="text-[var(--accent-blue)]" />
            <h3 className="font-bold text-sm">{t('community.inviteLink')}</h3>
          </div>
          <div className="flex items-center bg-white border border-[var(--outline)] rounded-lg p-1.5">
            <input
              readOnly
              value={data.invite_link}
              className="flex-1 bg-transparent border-none text-xs text-[var(--ink-muted)] px-2 focus:outline-none truncate"
            />
            <button type="button" className="btn-primary !p-2">
              <Copy size={12} />
            </button>
          </div>
        </div>
        <div className="card-soft p-4 bg-[var(--accent-orange-tint)]/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <UserCircle size={14} className="text-[var(--accent-orange)]" />
              <h3 className="font-bold text-sm">
                {t('community.teachersTitle')} ({data.teachers_count})
              </h3>
            </div>
            <button type="button" className="btn-outline-soft !px-2 !py-1 !text-[10px]">
              <UserPlus size={11} />
            </button>
          </div>
          <div className="flex -space-x-2">
            {(data.teachers || []).slice(0, 5).map((tc) => (
              <Avatar
                key={tc.id}
                initials={tc.initials}
                color={tc.avatar_color}
                size={28}
                className="border-2 border-white"
              />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="font-bold">
              {t('community.coursesIn')} ({(data.courses || []).length})
            </h3>
            <Link
              to={`/academy/communities/${communityId}/courses`}
              className="btn-primary !py-1.5 !px-3 !text-[11px] shrink-0"
            >
              {t('community.viewAllCourses')}
            </Link>
          </div>
          <div className="space-y-3">
            {(data.courses || []).slice(0, 6).map((c) => {
              const ccol = colorFor(c.color);
              return (
                <Link
                  key={c.id}
                  to={`/academy/communities/${communityId}/courses/${c.id}`}
                  className="card-soft p-4 flex items-center gap-3"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${ccol.soft}90`, color: ccol.accent }}
                  >
                    <BookOpen size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{localizedCourseName(c, i18n.language)}</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {c.lessons_count} lessons · {c.students_count} students
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-[var(--brand-pink)] shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
