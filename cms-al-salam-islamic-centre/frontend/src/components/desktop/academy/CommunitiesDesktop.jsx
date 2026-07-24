import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, Edit, ArrowRight, Users, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';
import { CommunityArtwork } from '@/components/shared/CommunityArtwork';
import { localizedCommunityName, matchesCommunitySearch } from '@/lib/community';
import { CardGridSkeleton } from '@/components/shared/LoadingSkeletons';

export default function CommunitiesDesktop() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useSWR('communities', api.communities);
  const communities = data || [];
  const [search, setSearch] = useState('');

  const filtered = communities.filter((c) => matchesCommunitySearch(c, search));

  return (
    <div className="academy-page-fluid" data-testid="communities-desktop">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl tracking-[0.18em] uppercase text-[var(--ink)] text-left mb-2">
            {t('communities.title')}
          </h1>
          <p className="text-left text-[var(--ink-muted)]">{t('communities.subtitle')}</p>
        </div>
        <Link to="/academy/communities/new/builder" className="btn-primary" data-testid="add-community-btn">
          <Plus size={16} /> {t('communities.add')}
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('communities.searchPlaceholder')}
            className="input-field ltr:pl-10 rtl:pr-10"
            data-testid="communities-search"
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <select className="input-field !w-auto"><option>{t('communities.allLanguages')}</option></select>
          <select className="input-field !w-auto"><option>{t('communities.allGenders')}</option></select>
          <select className="input-field !w-auto"><option>{t('communities.sortName')}</option></select>
        </div>
      </div>

      {isLoading && !data ? <CardGridSkeleton /> : null}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 shell-lg:gap-6">
        {filtered.map((c, i) => (
          <FadeIn key={c.id} delay={i*0.04}>
            <div className="card-soft overflow-hidden flex flex-col">
              <CommunityArtwork community={c} communityId={c.id} color={c.color} />
              <div className="p-6 flex-1 flex flex-col bg-white">
                <h2
                  className="text-left text-xl font-bold text-[var(--ink)] leading-snug mb-3"
                  data-testid={`community-card-${c.id}`}
                >
                  {localizedCommunityName(c, i18n.language)}
                </h2>
                <div className="flex flex-wrap gap-2 mb-5">
                  <CategoryPill label={c.language} color={c.color}/>
                  <CategoryPill label={c.gender} color="neutral" className="!bg-[var(--surface-container)] !text-[var(--ink-muted)]"/>
                </div>
                <div className="mt-auto flex items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-5 text-sm text-[var(--ink-muted)] font-medium">
                    <span className="flex items-center gap-1.5">
                      <Users size={15} style={{ color: colorFor(c.color).accent }}/>
                      {c.teachers_count} {t('communities.teachers')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BookOpen size={15} style={{ color: colorFor(c.color).accent }}/>
                      {c.courses_count} {t('communities.courses')}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link to={`/academy/communities/${c.id}/builder`} className="btn-outline-soft !py-2 !px-3 !text-xs">
                      <Edit size={12} /> {t('common.manage')}
                    </Link>
                    <Link to={`/academy/communities/${c.id}`} className="btn-primary !py-2 !px-4 !text-xs" data-testid={`open-${c.id}`}>
                      {t('common.open')} <ArrowRight size={14}/>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}
