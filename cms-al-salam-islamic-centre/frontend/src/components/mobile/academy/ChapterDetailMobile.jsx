import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, ChevronLeft, BookOpen, ArrowRight, Play, FileText, File, Headphones } from 'lucide-react';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';
import { localizedName, localizedDescription } from '@/lib/content';

const TYPE_ICON = { Video: Play, Text: FileText, PDF: File, Audio: Headphones };

export default function ChapterDetailMobile() {
  const { communityId, courseId, chapterId } = useParams();
  const { t, i18n } = useTranslation();
  const { data: chapter, error: chapterError } = useSWR(['chapter', chapterId], () => api.chapter(chapterId));
  if (chapterError) {
    return (
      <div className="p-4">
        <p className="text-[var(--brand-pink)]">{chapterError.message || t('common.noResults')}</p>
      </div>
    );
  }
  if (!chapter) return <div className="p-4">{t('common.loading')}</div>;
  const cc = colorFor(chapter.color);
  const chapterName = localizedName(chapter, i18n.language);
  const chapterDesc = localizedDescription(chapter, i18n.language);

  return (
    <div className="pb-6" data-testid="chapter-detail-mobile">
      <div className="px-4 py-4 relative" style={{ background: cc.soft + '60' }}>
        <Link to={`/academy/communities/${communityId}/courses/${courseId}`} className="inline-flex items-center gap-1 text-sm font-medium text-[var(--ink)] mb-3"><ChevronLeft size={14}/> Back</Link>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: cc.soft, color: cc.accent }}><BookOpen size={26}/></div>
          <div>
            <h1 className="text-xl font-bold">{t('chapter.pageTitle', { name: chapterName })}</h1>
            <p className="text-xs text-[var(--ink-muted)] mt-1">{chapterDesc}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3 text-xs">
          <StatusPill status={chapter.status} dot/>
          <span className="text-[var(--ink-muted)]">{(chapter.lessons || []).length} lessons</span>
          <span className="text-[var(--ink-muted)]">{chapter.test ? '1 Test' : 'No test'}</span>
        </div>
      </div>

      <div className="px-4 mt-4">
        <Link
          to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${chapterId}/builder`}
          className="btn-primary w-full !justify-center"
        >
          <Edit size={14} /> {t('common.manage')}
        </Link>
      </div>

      <FadeIn delay={0.1} className="px-4 mt-5">
        <h3 className="font-bold mb-3 text-sm">{t('chapter.lessons')} ({(chapter.lessons || []).length})</h3>
        <div className="space-y-2">
          {(chapter.lessons || []).map((l, idx) => {
            const Icon = TYPE_ICON[l.type] || FileText;
            return (
              <Link key={l.id} to={`/academy/communities/lesson/${l.id}?chapter=${chapterId}`} className="card-soft p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center font-bold text-xs shrink-0">{String(idx+1).padStart(2,'0')}</div>
                <div className="w-9 h-9 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0"><Icon size={14}/></div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm truncate">{localizedName(l, i18n.language)}</h4>
                  <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)] mt-0.5">
                    <span>{l.type}</span>
                    {l.duration && <span>· {l.duration}</span>}
                  </div>
                </div>
                <ArrowRight size={14} className="text-[var(--brand-pink)]"/>
              </Link>
            );
          })}
        </div>
      </FadeIn>
    </div>
  );
}
