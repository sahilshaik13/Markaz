import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, ArrowRight, Users, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { CommunityArtwork } from '@/components/shared/CommunityArtwork';
import { localizedCommunityName, matchesCommunitySearch } from '@/lib/community';
import { CardGridSkeleton } from '@/components/shared/LoadingSkeletons';

export default function CommunitiesMobile() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useSWR('communities', api.communities);
  const communities = data || [];
  const [search, setSearch] = useState('');
  const filtered = communities.filter((c) => matchesCommunitySearch(c, search));

  return (
    <div className="px-4 py-5" data-testid="communities-mobile">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="font-display font-bold text-lg tracking-[0.14em] uppercase text-[var(--ink)] text-left">
            {t('communities.title')}
          </h1>
          <p className="text-left text-xs text-[var(--ink-muted)]">{t('communities.subtitle')}</p>
        </div>
        <Link to="/academy/communities/new/builder" className="btn-primary !p-2" data-testid="m-add-community">
          <Plus size={16} />
        </Link>
      </div>

      <div className="relative mb-5">
        <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('communities.searchPlaceholder')} className="input-field ltr:pl-9 rtl:pr-9 text-sm"/>
      </div>

      {isLoading && !data ? <CardGridSkeleton count={4} cols="" /> : null}
      <div className="space-y-4">
        {filtered.map((c, i) => (
            <FadeIn key={c.id} delay={i*0.04}>
              <Link to={`/academy/communities/${c.id}`} className="block card-soft overflow-hidden">
                <CommunityArtwork community={c} communityId={c.id} color={c.color} compact/>
                <div className="p-4 bg-white">
                  <h3 className="text-left text-base font-bold text-[var(--ink)] leading-snug mb-2">
                    {localizedCommunityName(c, i18n.language)}
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <CategoryPill label={c.language} color={c.color}/>
                    <CategoryPill label={c.gender} color="neutral" className="!bg-[var(--surface-container)] !text-[var(--ink-muted)]"/>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-medium">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1"><Users size={12}/> {c.teachers_count}</span>
                      <span className="flex items-center gap-1"><BookOpen size={12}/> {c.courses_count}</span>
                    </div>
                    <ArrowRight size={14} className="text-[var(--brand-pink)]"/>
                  </div>
                </div>
              </Link>
            </FadeIn>
        ))}
      </div>
    </div>
  );
}
