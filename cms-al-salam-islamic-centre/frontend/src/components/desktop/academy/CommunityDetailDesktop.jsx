import React, { useEffect, useMemo, useState } from 'react';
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
  Plus,
  Users,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { CategoryPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { CommunityDetailHero, CommunityLogoBadge } from '@/components/shared/CommunityArtwork';
import { colorFor } from '@/lib/colors';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { CommunityLiveNow } from '@/components/shared/academy/CommunityLiveNow';
import { DetailSkeleton } from '@/components/shared/LoadingSkeletons';

const CourseTile = ({ c, communityId }) => {
  const { t, i18n } = useTranslation();
  const cc = colorFor(c.color);
  const courseName = localizedCourseName(c, i18n.language);

  return (
    <div className="card-soft overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="p-5 flex-1">
        <div className="flex gap-4 mb-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${cc.soft}99`, color: cc.accent }}
          >
            <BookOpen size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold mb-2 leading-tight line-clamp-2">{courseName}</h4>
            <p className="text-sm text-[var(--ink-muted)] line-clamp-3">{c.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)] font-medium mb-4">
          <span>{c.lessons_count} {t('courses.lessons')}</span>
          <span>•</span>
          <span>{c.students_count} {t('courses.students')}</span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Link
            to={`/academy/communities/${communityId}/courses/${c.id}/builder`}
            className="btn-outline-soft !py-2 !px-3 !text-xs"
          >
            <Edit size={12} /> {t('common.manage')}
          </Link>
          <Link
            to={`/academy/communities/${communityId}/courses/${c.id}`}
            className="btn-primary !py-2 !px-4 !text-xs"
          >
            {t('common.open')} <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
};

const COURSES_PAGE_SIZE = 4;

export default function CommunityDetailDesktop() {
  const { communityId } = useParams();
  const { t, i18n } = useTranslation();
  const { data } = useSWR(['community', communityId], () => api.community(communityId));
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [communityId]);

  const courses = useMemo(
    () => [...(data?.courses || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [data?.courses]
  );
  const coursePages = useMemo(() => {
    const pages = [];
    for (let i = 0; i < courses.length; i += COURSES_PAGE_SIZE) {
      pages.push(courses.slice(i, i + COURSES_PAGE_SIZE));
    }
    return pages.length ? pages : [[]];
  }, [courses]);
  const totalPages = coursePages.length;
  const totalCourses = courses.length;
  const currentPage = Math.min(page, totalPages || 1);
  const pageStart = (currentPage - 1) * COURSES_PAGE_SIZE;
  const rangeStart = totalCourses === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + COURSES_PAGE_SIZE, totalCourses);

  if (!data) return <DetailSkeleton />;
  const cc = colorFor(data.color);
  const communityName = localizedCommunityName(data, i18n.language);

  return (
    <div className="academy-page-fluid" data-testid="community-detail-desktop">
      <div className="flex items-center justify-between gap-4 mb-6">
        <Breadcrumb
          items={[
            { label: t('nav.communities'), to: '/academy/communities' },
            { label: communityName },
          ]}
        />
        <Link
          to={`/academy/communities/${communityId}/courses/new/builder`}
          className="btn-primary shrink-0"
        >
          <Plus size={16} /> {t('courses.add')}
        </Link>
      </div>

      {/* Hero */}
      <FadeIn delay={0.05}>
        <div className="card-soft overflow-hidden">
          <CommunityDetailHero color={data.color}>
            <div className="flex items-start gap-5 min-w-0">
              <CommunityLogoBadge
                community={data}
                accent={cc.accent}
                size="detail"
                className="shrink-0 shadow-sm"
              />
              <div className="min-w-0 pt-1">
                <h2 className="text-left text-2xl shell-lg:text-3xl font-bold text-[var(--ink)] mb-2 shell-lg:mb-3 leading-tight">
                  {communityName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <CategoryPill label={data.language} color={data.color} />
                  <CategoryPill
                    label={data.gender}
                    color="neutral"
                    className="!bg-[var(--surface-container)] !text-[var(--ink-muted)]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--ink-muted)] font-medium">
                  <span className="flex items-center gap-1.5">
                    <Users size={15} style={{ color: cc.accent }} />
                    {data.teachers_count} {t('communities.teachers')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BookOpen size={15} style={{ color: cc.accent }} />
                    {totalCourses} {t('communities.courses')}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link to={`/academy/communities/${communityId}/builder`} className="btn-primary !px-4 !py-2">
                <Edit size={12} /> {t('common.manage')}
              </Link>
            </div>
          </CommunityDetailHero>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="mt-6">
          <CommunityLiveNow communityId={communityId} />
        </div>
      </FadeIn>

      {/* Info cards */}
      <FadeIn delay={0.15}>
        <div className="grid grid-cols-1 md:grid-cols-2 shell-lg:grid-cols-3 gap-4 shell-lg:gap-6 mt-6">
          <div className="card-soft p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center">
                <UserCheck size={14} />
              </div>
              <h3 className="font-bold">{t('community.eligibility')}</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-[var(--ink-muted)] mb-1">{t('community.eligibilityQ')}</div>
                <div className="font-medium">{data.description}</div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[var(--ink-muted)]">{t('community.genderLabel')}</span>
                <span className="pill pill-success">{data.gender}</span>
              </div>
            </div>
          </div>
          <div className="card-soft p-6 bg-[var(--accent-blue-tint)]/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center">
                <LinkIcon size={14} />
              </div>
              <h3 className="font-bold">{t('community.inviteLink')}</h3>
            </div>
            <p className="text-sm text-[var(--ink-muted)] mb-4">{t('community.inviteLinkDesc')}</p>
            <div className="flex items-center bg-white border border-[var(--outline)] rounded-lg p-1.5">
              <input
                readOnly
                value={data.invite_link}
                className="flex-1 bg-transparent border-none text-sm text-[var(--ink-muted)] px-3 focus:outline-none truncate"
              />
              <button type="button" className="btn-primary !py-2 !px-3 !text-xs">
                <Copy size={12} /> {t('common.copyLink')}
              </button>
            </div>
          </div>
          <div className="card-soft p-6 bg-[var(--accent-orange-tint)]/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-[var(--accent-orange-tint)] text-[var(--accent-orange)] flex items-center justify-center">
                <UserCircle size={14} />
              </div>
              <h3 className="font-bold">
                {t('community.teachersTitle')} ({data.teachers_count})
              </h3>
            </div>
            <p className="text-sm text-[var(--ink-muted)] mb-4">{t('community.teachersDesc')}</p>
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                {(data.teachers || []).slice(0, 4).map((tc) => (
                  <Avatar
                    key={tc.id}
                    initials={tc.initials}
                    color={tc.avatar_color}
                    size={32}
                    className="border-2 border-white"
                  />
                ))}
                {(data.teachers || []).length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-[var(--surface-container)] text-[var(--ink-muted)] border-2 border-white flex items-center justify-center text-xs font-bold">
                    +{(data.teachers || []).length - 4}
                  </div>
                )}
              </div>
              <button type="button" className="btn-outline-soft !px-3 !py-1.5 !text-xs">
                <UserPlus size={12} /> {t('community.assignTeacher')}
              </button>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Courses */}
      <FadeIn delay={0.25}>
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <h3 className="text-xl font-bold shrink-0">
              {t('community.coursesIn')}{' '}
              <span className="text-[var(--ink-muted)] font-normal text-lg">({totalCourses})</span>
            </h3>
            <div className="flex items-center gap-2 text-[var(--ink-soft)]">
              <Link
                to={`/academy/communities/${communityId}/courses`}
                className="btn-primary !py-2 !px-4 !text-xs shrink-0"
              >
                {t('community.viewAllCourses')} <ArrowRight size={12} />
              </Link>
              <button type="button" className="p-2 rounded-lg hover:bg-[var(--surface-container)]">
                <SlidersHorizontal size={16} />
              </button>
              <button type="button" className="p-2 rounded-lg bg-[var(--surface-container)] text-[var(--ink)]">
                <LayoutGrid size={16} />
              </button>
              <button type="button" className="p-2 rounded-lg hover:bg-[var(--surface-container)]">
                <List size={16} />
              </button>
            </div>
          </div>
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-1000 ease-in-out"
              style={{ transform: `translateX(-${(currentPage - 1) * 100}%)` }}
            >
              {coursePages.map((pageCourses, slideIndex) => (
                <div
                  key={slideIndex}
                  className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 shell-lg:grid-cols-4 gap-4 shell-lg:gap-6"
                  aria-hidden={slideIndex + 1 !== currentPage}
                >
                  {pageCourses.map((c) => (
                    <CourseTile key={c.id} c={c} communityId={communityId} />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center mt-8 text-sm text-[var(--ink-muted)]">
            <span className="flex-1">
              {t('common.showing')} {rangeStart}-{rangeEnd} {t('common.of')} {totalCourses}
            </span>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                className="p-2 rounded-lg border border-[var(--outline)]/60 hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-opacity"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label="Previous slide"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-2">
                {coursePages.map((_, slideIndex) => {
                  const slideNum = slideIndex + 1;
                  return (
                    <button
                      key={slideNum}
                      type="button"
                      onClick={() => setPage(slideNum)}
                      aria-label={`Go to slide ${slideNum}`}
                      aria-current={slideNum === currentPage ? 'true' : undefined}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        slideNum === currentPage
                          ? 'w-6 bg-[var(--brand-pink)]'
                          : 'w-2 bg-[var(--outline)] hover:bg-[var(--ink-soft)]'
                      }`}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                className="p-2 rounded-lg border border-[var(--outline)]/60 hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-opacity"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next slide"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <span className="flex-1" aria-hidden="true" />
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
