import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import {
  Search,
  Plus,
  Edit,
  ArrowRight,
  LayoutGrid,
  List,
  BookOpen,
  User,
  Users,
  GripVertical,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { CategoryPill, StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { CommunityArtwork } from '@/components/shared/CommunityArtwork';
import { colorFor } from '@/lib/colors';
import { localizedCommunityName } from '@/lib/community';
import { courseIllustrationSrc, localizedCourseName, matchesCourseSearch } from '@/lib/course';
import { CardGridSkeleton } from '@/components/shared/LoadingSkeletons';

const COURSES_PAGE_SIZE = 4;

const CourseIllustration = ({ color }) => {
  const cc = colorFor(color);
  return (
    <svg viewBox="0 0 320 140" className="w-full h-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <defs>
        <linearGradient id={`course-bg-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={cc.soft} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="320" height="140" fill={`url(#course-bg-${color})`} />
      <ellipse cx="160" cy="138" rx="130" ry="42" fill={cc.accent} opacity="0.12" />
      <rect x="128" y="52" width="64" height="72" rx="8" fill={cc.accent} opacity="0.28" />
      <path d="M148 52 Q160 28 172 52 Z" fill={cc.accent} opacity="0.35" />
      <circle cx="92" cy="98" r="20" fill={cc.accent} opacity="0.22" />
      <circle cx="228" cy="88" r="16" fill={cc.accent} opacity="0.2" />
      <rect x="108" y="72" width="18" height="44" rx="4" fill={cc.accent} opacity="0.18" />
    </svg>
  );
};

const CourseCard = ({ c, idx, communityId }) => {
  const { t, i18n } = useTranslation();
  const cc = colorFor(c.color);
  const illustrationSrc = courseIllustrationSrc(c);
  const courseName = localizedCourseName(c, i18n.language);

  return (
    <div className="card-soft overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div
        className="course-card-artwork relative overflow-hidden"
        style={{ backgroundColor: illustrationSrc ? undefined : `${cc.soft}55` }}
      >
        {illustrationSrc ? (
          <img
            src={illustrationSrc}
            alt=""
            className="course-card-artwork__illustration"
            decoding="async"
          />
        ) : (
          <CourseIllustration color={c.color} />
        )}
        <div
          className="absolute top-3 left-3 z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-bold shadow-md"
          style={{ color: cc.accent }}
        >
          {String(idx + 1).padStart(2, '0')}
        </div>
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start gap-2 mb-3">
          <GripVertical size={16} className="text-[var(--ink-soft)] shrink-0 mt-0.5" aria-hidden />
          <h3 className="font-bold leading-tight line-clamp-2 flex-1 min-w-0">{courseName}</h3>
          <Link
            to={`/academy/communities/${communityId}/courses/${c.id}/builder`}
            className="btn-outline-soft !py-1 !px-2.5 !text-[11px] shrink-0"
          >
            <Edit size={11} /> {t('common.edit')}
          </Link>
        </div>
        {c.teacher && (
          <div className="flex items-center gap-2 text-[var(--ink-muted)] text-sm mb-3">
            <User size={14} className="shrink-0" />
            <span className="truncate">{c.teacher.name}</span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-muted)] mb-5">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={13} className="text-[var(--ink-soft)]" />
            {c.chapters_count} {t('courses.chapters')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClipboardList size={13} className="text-[var(--ink-soft)]" />
            {c.lessons_count} {t('courses.lessons')}
          </span>
        </div>
        <div className="flex items-center justify-between mt-auto gap-3">
          <StatusPill status={c.status} />
          <Link
            to={`/academy/communities/${communityId}/courses/${c.id}`}
            className="btn-primary !py-1.5 !px-3.5 !text-xs shrink-0"
          >
            {t('common.open')} <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
};

const CommunitySidebarCard = ({ community, communityId, communityName }) => {
  const { t } = useTranslation();
  const cc = colorFor(community.color);
  const totalCourses = community.courses?.length ?? community.courses_count ?? 0;

  return (
    <div className="card-soft overflow-hidden sticky top-4">
      <CommunityArtwork community={community} communityId={community.id} color={community.color} compact showBadge={false} />
      <div className="p-5">
        <h2 className="text-lg font-bold mb-3 leading-tight">{communityName}</h2>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <CategoryPill label={community.language} color={community.color} />
          <CategoryPill
            label={community.gender}
            color="neutral"
            className="!bg-[var(--surface-container)] !text-[var(--ink-muted)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--ink-muted)] font-medium mb-5">
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} style={{ color: cc.accent }} />
            {community.teachers_count} {t('communities.teachers')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={14} style={{ color: cc.accent }} />
            {totalCourses} {t('communities.courses')}
          </span>
        </div>
        <Link
          to={`/academy/communities/${communityId}`}
          className="btn-outline-soft w-full !justify-center"
        >
          {t('courses.viewCommunity')} <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};

export default function CourseListDesktop() {
  const { communityId } = useParams();
  const { t, i18n } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: coursesData, isLoading: coursesLoading } = useSWR(['courses', communityId], () =>
    api.courses(communityId)
  );
  const courses = useMemo(() => coursesData || [], [coursesData]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [communityId, search, statusFilter]);

  const communityName = community ? localizedCommunityName(community, i18n.language) : '...';

  const sortedCourses = useMemo(
    () => [...courses].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [courses]
  );

  const filtered = useMemo(
    () =>
      sortedCourses.filter((c) => {
        const matchesSearch = matchesCourseSearch(c, search);
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [sortedCourses, search, statusFilter]
  );

  const totalCourses = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCourses / COURSES_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * COURSES_PAGE_SIZE;
  const visibleCourses = filtered.slice(pageStart, pageStart + COURSES_PAGE_SIZE);
  const rangeStart = totalCourses === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + COURSES_PAGE_SIZE, totalCourses);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  const statusOptions = useMemo(() => {
    const statuses = [...new Set(sortedCourses.map((c) => c.status).filter(Boolean))];
    return statuses.sort();
  }, [sortedCourses]);

  return (
    <div className="academy-page-fluid" data-testid="course-list-desktop">
      <Breadcrumb
        items={[
          { label: t('nav.communities'), to: '/academy/communities' },
          { label: communityName, to: `/academy/communities/${communityId}` },
          { label: t('courses.title') },
        ]}
      />

      <div className="flex justify-between items-end mt-4 mb-6 gap-4">
        <div>
          <h1 className="academy-title mb-2">{t('courses.title')}</h1>
          <p className="text-[var(--ink-muted)]">
            {t('courses.subtitleIn', { name: communityName })}
          </p>
        </div>
        <Link
          to={`/academy/communities/${communityId}/courses/new/builder`}
          className="btn-primary shrink-0"
          data-testid="add-course-btn"
        >
          <Plus size={16} /> {t('courses.add')}
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[240px] max-w-xl">
          <Search
            size={18}
            className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('courses.searchPlaceholder')}
            className="input-field ltr:pl-10 rtl:pr-10 !rounded-full"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field !w-auto !rounded-full !min-w-[9.5rem]"
        >
          <option value="all">{t('courses.allStatuses')}</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <div className="flex items-center border border-[var(--outline)] rounded-xl bg-white overflow-hidden ml-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-2.5 transition-colors ${
              viewMode === 'grid'
                ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]'
                : 'text-[var(--ink-soft)] hover:bg-[var(--surface-container-low)]'
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid size={16} />
          </button>
          <div className="w-px h-5 bg-[var(--outline)]" />
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-2.5 transition-colors ${
              viewMode === 'list'
                ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]'
                : 'text-[var(--ink-soft)] hover:bg-[var(--surface-container-low)]'
            }`}
            aria-label="List view"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      <div className="flex gap-6 items-start">
        {community && (
          <aside className="w-[15rem] shrink-0 hidden shell-lg:block">
            <CommunitySidebarCard
              community={community}
              communityId={communityId}
              communityName={communityName}
            />
          </aside>
        )}

        <div className="flex-1 min-w-0">
          {community && (
            <div className="xl:hidden mb-6">
              <CommunitySidebarCard
                community={community}
                communityId={communityId}
                communityName={communityName}
              />
            </div>
          )}

          {coursesLoading && !coursesData ? (
            <CardGridSkeleton />
          ) : (
          <>
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 shell-lg:grid-cols-2 2xl:grid-cols-3 gap-4 shell-lg:gap-6'
                : 'flex flex-col gap-4'
            }
          >
            {visibleCourses.map((c, i) => (
              <FadeIn key={c.id} delay={i * 0.03}>
                <CourseCard c={c} idx={pageStart + i} communityId={communityId} />
              </FadeIn>
            ))}
          </div>

          {totalCourses === 0 && (
            <div className="card-soft p-10 text-center text-[var(--ink-muted)]">
              {t('courses.noResults')}
            </div>
          )}
          </>
          )}

          {totalCourses > 0 && !coursesLoading && (
            <div className="flex items-center mt-8 text-sm text-[var(--ink-muted)]">
              <span className="flex-1">
                {t('courses.showingRange', {
                  from: rangeStart,
                  to: rangeEnd,
                  total: totalCourses,
                })}
              </span>
              <div className="flex items-center justify-center gap-1">
                <button
                  type="button"
                  className="p-2 rounded-lg border border-[var(--outline)]/60 hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                {pageNumbers.map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`min-w-[2rem] h-8 rounded-lg text-sm font-semibold transition-colors ${
                      pageNum === currentPage
                        ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]'
                        : 'hover:bg-white border border-transparent text-[var(--ink-muted)]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  className="p-2 rounded-lg border border-[var(--outline)]/60 hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <span className="flex-1" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
