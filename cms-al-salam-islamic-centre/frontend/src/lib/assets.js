import { normalizeThemeColor, THEME_BACKGROUNDS } from '@/lib/colors';

const publicUrl = process.env.PUBLIC_URL || '';

/** Resolve a path under /public (e.g. `assets/login/building.svg`). */
export function assetUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${publicUrl}${normalized}`;
}

export const LOGIN_ASSETS = {
  building: assetUrl('assets/login/building.svg'),
  colourPalette: assetUrl('assets/login/colour-pallete.svg'),
  logo: assetUrl('assets/brand/site/logo.svg'),
};

export const APP_SELECTOR_ASSETS = {
  background: assetUrl('assets/app-selector/background.svg'),
  academy: assetUrl('assets/app-selector/academy.svg'),
  website: assetUrl('assets/app-selector/website.svg'),
  mobile: assetUrl('assets/app-selector/mobile.svg'),
};

export const BRAND_ASSETS = {
  logoMas: assetUrl('assets/brand/site/logo.svg'),
  logoLegacy: assetUrl('assets/brand/logo-mas.svg'),
};

/** Official markazalsalam.com crawl assets */
export const SITE_BRAND = {
  logo: assetUrl('assets/brand/site/logo.svg'),
  birds: assetUrl('assets/brand/site/birds.gif'),
  homeHero: assetUrl('assets/brand/site/home-hero.webp'),
  sectionSoft: assetUrl('assets/brand/site/section-soft.webp'),
  flower: assetUrl('assets/brand/site/flower.svg'),
  flowerHeading: assetUrl('assets/brand/site/heading-flower.svg'),
  flowerHeadingLeft: assetUrl('assets/brand/site/heading-flower-left.svg'),
  flowerLeft: assetUrl('assets/brand/site/flower-left.svg'),
  flowerRight: assetUrl('assets/brand/site/flower-right.svg'),
  sectionFlowerLeft: assetUrl('assets/brand/site/section-flower-left.svg'),
  sectionFlowerRight: assetUrl('assets/brand/site/section-flower-right.svg'),
  scrollIcon: assetUrl('assets/brand/site/scroll-icon.svg'),
  btnArrow: assetUrl('assets/brand/site/btn-arrow.svg'),
  noteBullet: assetUrl('assets/brand/site/note-bullet.svg'),
  women: assetUrl('assets/brand/site/women.svg'),
  girl: assetUrl('assets/brand/site/girl.svg'),
  boy: assetUrl('assets/brand/site/boy.svg'),
};

/** Banner artwork keyed by theme color (original community theme banners). */
export const THEME_BANNERS = {
  green: assetUrl('assets/communities/new-muslims.svg'),
  pink: assetUrl('assets/communities/hindi-urdu.svg'),
  blue: assetUrl('assets/communities/women.svg'),
  orange: assetUrl('assets/communities/stud-know.svg'),
};

export function themeBannerFor(color) {
  const theme = normalizeThemeColor(color);
  return THEME_BANNERS[theme] || THEME_BANNERS.green;
}

export function themeBackgroundFor(color) {
  const theme = normalizeThemeColor(color);
  return THEME_BACKGROUNDS[theme] || THEME_BACKGROUNDS.green;
}

export const COMMUNITY_ILLUSTRATIONS = {
  'c-new-muslims': THEME_BANNERS.green,
  'c-hindi-urdu': THEME_BANNERS.pink,
  'c-women': THEME_BANNERS.blue,
  'c-student-knowledge': THEME_BANNERS.orange,
};

export const COMMUNITY_LOGOS = {
  'c-new-muslims': assetUrl('assets/communities/logo-nm.svg'),
  'c-hindi-urdu': assetUrl('assets/communities/logo-hindi.svg'),
  'c-women': assetUrl('assets/communities/logo-women.svg'),
  'c-student-knowledge': assetUrl('assets/communities/logo-student.svg'),
};

export const COURSE_ILLUSTRATIONS = {
  'co-seerah': assetUrl('assets/courses/seerah-of-the-prophet.svg'),
  'co-aqeedah': assetUrl('assets/courses/aqeedah-fundamentals.svg'),
  'co-duas': assetUrl('assets/courses/daily-duas.svg'),
  'co-fiqh': assetUrl('assets/courses/fiqh-of-worship.svg'),
};

export const OVERVIEW_CARD_BACKGROUNDS = {
  green: assetUrl('assets/overview/card-g.svg'),
  blue: assetUrl('assets/overview/card-b.svg'),
  orange: assetUrl('assets/overview/card-o.svg'),
};

export const MEDIA_ASSETS = {
  'm-1': assetUrl('assets/communities/new-muslims.svg'),
  'm-2': assetUrl('assets/overview/card-g.svg'),
  'm-3': assetUrl('assets/courses/fiqh-of-worship.svg'),
  'm-4': assetUrl('assets/courses/fiqh-of-worship.svg'),
  'm-5': assetUrl('assets/login/building.svg'),
  'm-6': assetUrl('assets/courses/daily-duas.svg'),
  'm-7': assetUrl('assets/courses/daily-duas.svg'),
  'm-8': assetUrl('assets/overview/card-o.svg'),
};

/** Map legacy illustration filenames from API/seed data to organized asset URLs. */
const LEGACY_ILLUSTRATION_PATHS = {
  'new-muslims.svg': COMMUNITY_ILLUSTRATIONS['c-new-muslims'],
  'hindi-urdu.svg': COMMUNITY_ILLUSTRATIONS['c-hindi-urdu'],
  'women.svg': COMMUNITY_ILLUSTRATIONS['c-women'],
  'stud-know.svg': COMMUNITY_ILLUSTRATIONS['c-student-knowledge'],
  'Seerah of the Prophet.svg': COURSE_ILLUSTRATIONS['co-seerah'],
  'Aqeedah Fundamentals.svg': COURSE_ILLUSTRATIONS['co-aqeedah'],
  'Daily Duas.svg': COURSE_ILLUSTRATIONS['co-duas'],
  'Fiqh of Worship.svg': COURSE_ILLUSTRATIONS['co-fiqh'],
};

export function resolveIllustrationSrc(illustration) {
  if (!illustration) return null;
  if (illustration.startsWith('http') || illustration.startsWith('/')) {
    return illustration.startsWith('http') ? illustration : assetUrl(illustration);
  }
  if (LEGACY_ILLUSTRATION_PATHS[illustration]) {
    return LEGACY_ILLUSTRATION_PATHS[illustration];
  }
  return assetUrl(illustration);
}

/** Custom logo upload, then legacy per-id defaults. */
export function resolveCommunityLogo(community) {
  if (!community) return null;
  if (community.logo) {
    return resolveIllustrationSrc(community.logo) || community.logo;
  }
  if (community.id && COMMUNITY_LOGOS[community.id]) {
    return COMMUNITY_LOGOS[community.id];
  }
  return null;
}
