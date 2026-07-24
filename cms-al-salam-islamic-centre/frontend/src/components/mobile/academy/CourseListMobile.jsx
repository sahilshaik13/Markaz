import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Plus, ArrowRight, ChevronLeft, BookOpen } from 'lucide-react';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';
import { localizedCommunityName } from '@/lib/community';
import { courseIllustrationSrc, localizedCourseName } from '@/lib/course';

export default function CourseListMobile() {
  const { communityId } = useParams();
  const { t, i18n } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: courses = [] } = useSWR(['courses', communityId], () => api.courses(communityId));

  return (
    <div className="px-4 py-5" data-testid="course-list-mobile">
      <Link to={`/academy/communities/${communityId}`} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-3"><ChevronLeft size={14}/> {community ? localizedCommunityName(community, i18n.language) : ''}</Link>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-lg font-bold">{t('courses.title')}</h1>
          <p className="text-xs text-[var(--ink-muted)]">{t('courses.subtitleIn', { name: community ? localizedCommunityName(community, i18n.language) : '' })}</p>
        </div>
        <Link
          to={`/academy/communities/${communityId}/courses/new/builder`}
          className="btn-primary !p-2"
        >
          <Plus size={16} />
        </Link>
      </div>
      <div className="space-y-3">
        {courses.map((c, i) => {
          const cc = colorFor(c.color);
          const illustrationSrc = courseIllustrationSrc(c);
          return (
            <FadeIn key={c.id} delay={i*0.04}>
              <Link to={`/academy/communities/${communityId}/courses/${c.id}`} className="card-soft overflow-hidden block">
                <div className="course-card-artwork course-card-artwork--compact relative overflow-hidden">
                  {illustrationSrc ? (
                    <img
                      src={illustrationSrc}
                      alt=""
                      className="course-card-artwork__illustration"
                      decoding="async"
                    />
                  ) : null}
                  <div
                    className="absolute top-2.5 left-2.5 z-10 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-base font-bold shadow-md"
                    style={{ color: cc.accent }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </div>
                </div>
                <div className="p-3">
                  <h4 className="font-bold text-sm mb-1">{localizedCourseName(c, i18n.language)}</h4>
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] text-[var(--ink-muted)]">{c.chapters_count} ch · {c.lessons_count} lessons</div>
                    <StatusPill status={c.status} className="!text-[10px]"/>
                  </div>
                </div>
              </Link>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
