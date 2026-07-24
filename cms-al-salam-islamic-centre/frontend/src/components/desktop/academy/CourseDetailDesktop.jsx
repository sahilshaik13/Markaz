import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR, { mutate } from 'swr';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Edit, Lock, BookOpen, ClipboardList, GripVertical, Trash2, ArrowRight, Plus } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCommunityName } from '@/lib/community';
import { colorFor } from '@/lib/colors';
import { localizedCourseName, courseIllustrationSrc } from '@/lib/course';
import { localizedName } from '@/lib/content';
import { DetailSkeleton } from '@/components/shared/LoadingSkeletons';

export default function CourseDetailDesktop() {
  const { communityId, courseId } = useParams();
  const { t, i18n } = useTranslation();
  const [deletingId, setDeletingId] = useState(null);
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: course, error: courseError, mutate: mutateCourse, isLoading } = useSWR(
    ['course', courseId],
    () => api.course(courseId)
  );

  const chapters = useMemo(
    () => (Array.isArray(course?.chapters) ? course.chapters.filter((ch) => ch && ch.id) : []),
    [course?.chapters]
  );
  const lessonsTotal = useMemo(
    () =>
      chapters.reduce((sum, ch) => {
        const nested = Array.isArray(ch.lessons) ? ch.lessons.length : null;
        const fallback = Number(ch.lessons_count) || 0;
        return sum + (nested !== null ? nested : fallback);
      }, 0),
    [chapters]
  );

  const deleteChapter = async (chapter) => {
    const label = localizedName(chapter, i18n.language) || chapter.name || 'this chapter';
    if (!window.confirm(`${t('common.delete')} “${label}”?`)) return;
    setDeletingId(chapter.id);
    try {
      await api.deleteChapter(chapter.id);
      await mutateCourse();
      await mutate(['courseContext', courseId]);
      toast.success(t('common.deleted'));
    } catch (err) {
      toast.error(err?.message || 'Could not delete');
    } finally {
      setDeletingId(null);
    }
  };

  if (courseError) {
    return (
      <div className="academy-page-fluid">
        <p className="text-[var(--brand-pink)]">{courseError.message || t('common.noResults')}</p>
      </div>
    );
  }
  if (!course) {
    if (isLoading) return <DetailSkeleton />;
    return <div className="academy-page-fluid">{t('common.loading')}</div>;
  }

  const cc = colorFor(community?.color || course.color);
  const courseName = localizedCourseName(course, i18n.language);
  const communityLabel = community ? localizedCommunityName(community, i18n.language) : '...';
  const illustrationSrc = courseIllustrationSrc(course);

  return (
    <div className="academy-page" data-testid="course-detail-desktop">
      <Breadcrumb
        items={[
          { label: t('nav.communities'), to: '/academy/communities' },
          { label: communityLabel, to: `/academy/communities/${communityId}` },
          { label: t('courses.title'), to: `/academy/communities/${communityId}/courses` },
          { label: courseName },
        ]}
      />

      <FadeIn delay={0.05}>
        <section className="card-soft p-5 mt-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
            <div
              className="relative w-full sm:w-28 h-24 sm:h-28 rounded-xl overflow-hidden shrink-0 flex items-end justify-center"
              style={{ backgroundColor: illustrationSrc ? undefined : cc.soft }}
            >
              {illustrationSrc ? (
                <img
                  src={illustrationSrc}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  decoding="async"
                />
              ) : (
                <BookOpen size={56} style={{ color: cc.accent }} className="opacity-50 mb-3" />
              )}
            </div>

            <div className="min-w-0 flex-1 w-full">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-2">
                <h2
                  className={`min-w-0 text-xl shell-lg:text-2xl font-bold break-words ${
                    i18n.language === 'ar' ? '' : 'tracking-[0.12em] uppercase'
                  }`}
                >
                  {courseName}
                </h2>
                <Link
                  to={`/academy/communities/${communityId}/courses/${courseId}/builder`}
                  className="btn-primary !py-2 !px-4 !text-xs shrink-0 self-start"
                >
                  <Edit size={11} /> {t('common.manage')}
                </Link>
              </div>
              {course.description ? (
                <p className="text-[var(--ink-muted)] text-sm mb-3 max-w-2xl">{course.description}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-sm">
                <StatusPill status={course.status} dot />
                <span className="flex items-center text-[var(--ink-muted)]">
                  <BookOpen size={14} className="mr-2 text-[var(--brand-sage)]" />
                  {chapters.length} {t('courses.chapters')}
                </span>
                <span className="flex items-center text-[var(--ink-muted)]">
                  <ClipboardList size={14} className="mr-2 text-[var(--brand-sage)]" />
                  {lessonsTotal} {t('courses.lessons')}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-2">{t('course.assignedTeachers')}</h3>
                <div className="flex items-center gap-2">
                  {course.teacher ? (
                    <Avatar
                      initials={course.teacher.initials}
                      color={course.teacher.avatar_color}
                    />
                  ) : null}
                  <button
                    type="button"
                    className="w-10 h-10 rounded-lg border border-dashed border-[var(--outline)] flex items-center justify-center text-[var(--ink-soft)] hover:border-[var(--brand-pink)] hover:text-[var(--brand-pink)]"
                    aria-label={t('community.assignTeacher')}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      <FadeIn delay={0.12} className="mt-8">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold">
            {t('course.chaptersIn')} ({chapters.length})
          </h3>
          <Link
            to={`/academy/communities/${communityId}/courses/${courseId}/chapters/new/builder`}
            className="btn-primary shrink-0"
          >
            <Plus size={14} /> {t('course.addChapter')}
          </Link>
        </div>

        {chapters.length === 0 ? (
          <div className="card-soft px-5 py-10 text-center space-y-3">
            <BookOpen size={28} className="mx-auto text-[var(--ink-soft)]" />
            <p className="text-sm text-[var(--ink-muted)]">{t('course.noChaptersYet')}</p>
            <Link
              to={`/academy/communities/${communityId}/courses/${courseId}/chapters/new/builder`}
              className="btn-primary inline-flex !py-2 !px-4 !text-xs"
            >
              <Plus size={14} /> {t('course.addChapter')}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {chapters.map((ch, idx) => {
              const cc2 = colorFor(ch.color);
              const lessonCount = Array.isArray(ch.lessons)
                ? ch.lessons.length
                : Number(ch.lessons_count) || 0;
              return (
                <article
                  key={ch.id}
                  className="card-soft p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4"
                  data-testid={`course-chapter-${ch.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <GripVertical
                      size={16}
                      className="text-[var(--outline-strong)] cursor-grab shrink-0 hidden sm:block"
                    />
                    <div
                      className="w-12 h-14 sm:w-14 sm:h-16 rounded-lg flex items-center justify-center text-lg sm:text-xl font-bold shrink-0"
                      style={{ background: `${cc2.soft}70`, color: cc2.accent }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span
                        className="text-xs font-semibold block mb-0.5"
                        style={{ color: cc2.accent }}
                      >
                        {t('chapter.label', { number: idx + 1 })}
                      </span>
                      <h4 className="font-bold text-base truncate">
                        {localizedName(ch, i18n.language)}
                      </h4>
                      {ch.description ? (
                        <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">
                          {ch.description}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 lg:ml-auto">
                    <span className="flex items-center text-sm text-[var(--ink-muted)]">
                      <BookOpen size={13} className="mr-1.5 text-[var(--brand-sage)]" />
                      {lessonCount} {t('chapter.lessons')}
                    </span>
                    <span className="flex items-center text-sm text-[var(--ink-muted)]">
                      <ClipboardList size={13} className="mr-1.5 text-[var(--brand-sage)]" />
                      {ch.test_attached || ch.test_id
                        ? `1 ${t('chapter.test')}`
                        : t('chapter.noTest')}
                    </span>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Link
                        to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}/builder`}
                        className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                      >
                        <Edit size={11} /> {t('common.edit')}
                      </Link>
                      <Link
                        to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}`}
                        className="btn-primary !py-1.5 !px-3 !text-xs"
                      >
                        {t('common.open')} <ArrowRight size={12} />
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === ch.id}
                        onClick={() => deleteChapter(ch)}
                        className="w-9 h-9 border border-[var(--outline)] rounded-lg text-[var(--ink-soft)] hover:text-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)] flex items-center justify-center disabled:opacity-50"
                        aria-label={t('common.delete')}
                        title={t('common.delete')}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {chapters.length > 0 ? (
          <div className="mt-5 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2">
            <Lock size={13} /> {t('course.reorderHint')}
          </div>
        ) : null}
      </FadeIn>
    </div>
  );
}
