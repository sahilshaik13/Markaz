import React from 'react';
import { colorFor } from '@/lib/colors';
import { resolveCommunityLogo, themeBackgroundFor, themeBannerFor } from '@/lib/assets';

const LOGO_SIZES = {
  card: { box: 'top-4 left-4 h-[4.5rem] w-[4.5rem]', logo: 'h-[72%] w-[72%]', absolute: true },
  cardCompact: { box: 'top-2.5 left-2.5 h-11 w-11', logo: 'h-[68%] w-[68%]', absolute: true },
  hero: { box: 'h-32 w-32', logo: 'h-[72%] w-[72%]', absolute: false },
  heroCompact: { box: 'h-24 w-24', logo: 'h-[72%] w-[72%]', absolute: false },
  detail: { box: 'h-24 w-24', logo: 'h-[72%] w-[72%]', absolute: false },
};

export function CommunityLogoBadge({
  communityId,
  logoSrc,
  community,
  accent,
  size = 'card',
  className = '',
}) {
  const logo = logoSrc || resolveCommunityLogo(community || (communityId ? { id: communityId } : null));
  const s = LOGO_SIZES[size] || LOGO_SIZES.card;

  return (
    <div
      className={`community-card-logo flex items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] ${s.box} ${s.absolute ? 'absolute z-10' : ''} ${className}`}
      style={{ border: `2px solid ${accent}` }}
    >
      {logo && (
        <img
          src={logo}
          alt=""
          className={`object-contain pointer-events-none ${s.logo}`}
          decoding="async"
        />
      )}
    </div>
  );
}

export function CommunityDetailHero({ color, logoSrc, community, compact = false, children }) {
  const src = themeBannerFor(color);
  const background = themeBackgroundFor(color);

  return (
    <div
      className={`community-detail-hero ${compact ? 'community-detail-hero--compact' : ''}`.trim()}
      style={{ backgroundColor: background }}
    >
      {src && (
        <img
          src={src}
          alt=""
          className="community-detail-hero__illustration"
          decoding="async"
        />
      )}
      <div
        className={`community-detail-hero__content absolute inset-0 z-10 flex items-start justify-between gap-4 ${
          compact ? 'px-4 py-4' : 'px-8 py-6 gap-6'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export function CommunityArtwork({
  communityId,
  logoSrc,
  community,
  color,
  compact = false,
  variant = 'card',
  showBadge = true,
}) {
  const c = colorFor(color);
  const src = themeBannerFor(color);
  const background = themeBackgroundFor(color);

  const height = compact ? 'h-24' : 'h-40';

  const artworkModifier = compact ? 'community-artwork--compact' : '';

  const badgeSize = compact ? 'cardCompact' : 'card';

  return (
    <div
      className={`community-artwork relative overflow-hidden ${height} ${artworkModifier}`.trim()}
      style={{ backgroundColor: background }}
    >
      {src && (
        <img
          src={src}
          alt=""
          className="community-artwork__illustration"
          decoding="async"
        />
      )}
      {showBadge && badgeSize && (
        <CommunityLogoBadge
          communityId={communityId}
          logoSrc={logoSrc}
          community={community}
          accent={c.accent}
          size={badgeSize}
        />
      )}
    </div>
  );
}
