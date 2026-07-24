import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, GripVertical, ArrowRight, BookOpen, Eye, Globe, ClipboardList, Play, FileText, Headphones, File, Lock, Clock } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { localizedName, localizedDescription } from '@/lib/content';
import { colorFor } from '@/lib/colors';
import { DetailSkeleton } from '@/components/shared/LoadingSkeletons';

const TYPE_STYLE = {
  Video: { Icon: Play, badge: 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]', icon: 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]' },
  Text: { Icon: FileText, badge: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]', icon: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]' },
  Audio: { Icon: Headphones, badge: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]', icon: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]' },
  PDF: { Icon: File, badge: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]', icon: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]' },
  Document: { Icon: FileText, badge: 'bg-[var(--surface-container)] text-[var(--ink-muted)]', icon: 'bg-[var(--surface-container)] text-[var(--ink-muted)]' },
};

export default function ChapterDetailDesktop() {
  const { communityId, courseId, chapterId } = useParams();
  const { t, i18n } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: course } = useSWR(['course', courseId], () => api.course(courseId));
  const { data: chapter, error: chapterError } = useSWR(['chapter', chapterId], () => api.chapter(chapterId));

  if (chapterError) {
    return (
      <div className="academy-page-fluid">
        <p className="text-[var(--brand-pink)]">{chapterError.message || t('common.noResults')}</p>
      </div>
    );
  }
  if (!chapter || !course) return <DetailSkeleton />;

  const cc = colorFor(chapter.color);
  const courseName = localizedCourseName(course, i18n.language);
  const communityLabel = community ? localizedCommunityName(community, i18n.language) : '...';
  const chapterName = localizedName(chapter, i18n.language);
  const chapterDesc = localizedDescription(chapter, i18n.language);
  const teacherName = course.teacher?.name || 'Markaz Admin';
  const teacherInitials = course.teacher?.initials || 'MA';
  const teacherColor = course.teacher?.avatar_color || 'green';

  return (
    <div className="academy-page" data-testid="chapter-detail-desktop">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
        <Breadcrumb
          items={[
            { label: t('nav.communities'), to: '/academy/communities' },
            { label: communityLabel, to: `/academy/communities/${communityId}` },
            { label: courseName, to: `/academy/communities/${communityId}/courses/${courseId}` },
            { label: chapterName },
          ]}
        />
        <div className="flex gap-3 shrink-0 flex-wrap">
          <Link
            to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}/builder`}
            className="btn-primary"
          >
            <Edit size={16} /> {t('common.manage')}
          </Link>
        </div>
      </div>

      <FadeIn delay={0.05}>
        <div className="flex items-start gap-6 mb-8 min-w-0">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `${cc.soft}99`, color: cc.accent }}
          >
            <BookOpen size={36} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="academy-title mb-2 break-words">
              {t('chapter.pageTitle', { name: chapterName })}
            </h1>
            <p className="text-[var(--ink-muted)] text-base mb-4 max-w-2xl">{chapterDesc}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-[var(--ink-muted)]">
                <BookOpen size={16} className="text-[var(--brand-sage)]" />
                {(chapter.lessons || []).length} {t('chapter.lessons')}
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-[var(--ink-muted)]">
                <ClipboardList size={16} className="text-[var(--brand-sage)]" />
                {chapter.test ? t('chapter.testAttachedLabel') : t('chapter.noTestAttached')}
              </span>
              <StatusPill status={chapter.status} dot />
            </div>
          </div>
        </div>
      </FadeIn>

      <div className="academy-split">
        <FadeIn delay={0.12} className="min-w-0">
          <div className="card-soft overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--outline)]/40 bg-white">
              <h2 className="font-bold text-base">
                {t('chapter.lessons')} ({(chapter.lessons || []).length})
              </h2>
            </div>
            <div className="divide-y divide-[var(--outline)]/30">
              {(chapter.lessons || []).map((l, idx) => {
                const ts = TYPE_STYLE[l.type] || TYPE_STYLE.Document;
                const TypeIcon = ts.Icon;
                return (
                  <div
                    key={l.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-4 hover:bg-[var(--surface-container-low)]/50 transition-colors group lg:flex-nowrap lg:gap-4"
                  >
                    <button
                      type="button"
                      className="text-[var(--outline-strong)] opacity-40 shrink-0"
                      aria-hidden
                    >
                      <GripVertical size={16} />
                    </button>
                    <div className="w-11 h-11 bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] font-bold rounded-xl flex items-center justify-center text-sm shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${ts.icon}`}>
                      <TypeIcon size={16} />
                    </div>
                    <div className="flex-1 min-w-[10rem]">
                      <h3 className="font-bold text-sm leading-snug">{localizedName(l, i18n.language)}</h3>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-[11px] font-semibold rounded-md ${ts.badge}`}>
                        {l.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-[var(--ink-muted)] w-16 shrink-0">
                      <Clock size={13} className="text-[var(--ink-soft)]" />
                      {l.duration || '—'}
                    </div>
                    <StatusPill status={l.status} className="shrink-0" />
                    <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto sm:ml-auto">
                      <Link
                        to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`}
                        className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                      >
                        <Edit size={11} /> {t('common.edit')}
                      </Link>
                      <Link
                        to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`}
                        className="btn-primary !py-1.5 !px-3 !text-xs"
                      >
                        {t('common.open')} <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="px-5 py-4 border-t border-[var(--outline)]/40 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2 bg-[var(--surface-container-low)]/30">
              <Lock size={13} />
              {t('chapter.reorderHint')}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.18} className="min-w-0 space-y-5">
          <div className="card-soft p-5 overflow-hidden">
            <h3 className="font-bold text-base mb-5">{t('chapter.settings')}</h3>
            <div className="space-y-5">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0">
                  <Lock size={16} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm mb-1">{t('course.unlockRule')}</h4>
                  <p className="text-xs text-[var(--ink-muted)] mb-2 leading-relaxed">
                    {t('chapter.unlockRuleDesc')}
                  </p>
                  <span className="pill pill-success">{t('course.sequentialUnlock')}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-4 border-y border-[var(--outline)]/30 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] flex items-center justify-center shrink-0">
                    <Globe size={16} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm">{t('chapter.publishStatus')}</h4>
                    <StatusPill status={chapter.status} className="mt-1.5" />
                  </div>
                </div>
                <button type="button" className="btn-outline-soft !px-2.5 !py-1 !text-xs shrink-0">
                  {t('chapter.change')}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar initials={teacherInitials} color={teacherColor} size={40} />
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm">{t('chapter.assignedTeacher')}</h4>
                    <p className="text-xs text-[var(--ink-muted)] truncate">{teacherName}</p>
                  </div>
                </div>
                <button type="button" className="btn-outline-soft !px-2.5 !py-1 !text-xs shrink-0">
                  {t('chapter.change')}
                </button>
              </div>
            </div>
          </div>

          {chapter.test && (
            <div className="card-soft p-5 overflow-hidden">
              <h3 className="font-bold text-base mb-4">{t('chapter.attachedTest')}</h3>
              <div className="flex items-start justify-between gap-3 mb-5 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0">
                    <ClipboardList size={16} />
                  </div>
                  <h4 className="font-bold text-sm break-words">{localizedName(chapter.test, i18n.language)}</h4>
                </div>
                <StatusPill status={chapter.test.status} className="shrink-0" />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-5 text-sm">
                <div>
                  <p className="text-[var(--ink-muted)] text-xs mb-1">{t('chapter.passMark')}</p>
                  <p className="font-bold text-[var(--brand-pink)]">{chapter.test.pass_mark}%</p>
                </div>
                <div>
                  <p className="text-[var(--ink-muted)] text-xs mb-1">{t('chapter.gradingType')}</p>
                  <p className="font-bold">
                    {chapter.test.grading_type === 'Manual' ? t('chapter.manual') : t('chapter.auto')}
                  </p>
                </div>
              </div>
              <Link
                to={`/academy/tests/builder/${chapter.test.id}`}
                className="btn-outline-soft w-full !justify-center"
              >
                <Eye size={13} /> {t('chapter.viewEditTest')}
              </Link>
            </div>
          )}
        </FadeIn>
      </div>
    </div>
  );
}
