/** Shared Markaz community/course artwork paths (copied from CMS public assets). */

export const COMMUNITY_ART = {
  "c-new-muslims": {
    banner: "/assets/communities/new-muslims.svg",
    logo: "/assets/communities/logo-nm.svg",
  },
  "c-hindi-urdu": {
    banner: "/assets/communities/hindi-urdu.svg",
    logo: "/assets/communities/logo-hindi.svg",
  },
  "c-women": {
    banner: "/assets/brand/site/women.svg",
    logo: "/assets/communities/logo-women.svg",
  },
  "c-student-knowledge": {
    banner: "/assets/communities/stud-know.svg",
    logo: "/assets/communities/logo-student.svg",
  },
  "c-men": {
    banner: "/assets/brand/site/boy.svg",
    logo: "/assets/communities/logo-student.svg",
  },
};

export const COURSE_ART = {
  "co-seerah": "/assets/courses/seerah-of-the-prophet.svg",
  "co-aqeedah": "/assets/courses/aqeedah-fundamentals.svg",
  "co-duas": "/assets/courses/daily-duas.svg",
  "co-fiqh": "/assets/courses/fiqh-of-worship.svg",
};

export function communityBanner(community) {
  if (!community) return COMMUNITY_ART["c-new-muslims"].banner;
  if (community.illustration) {
    const p = community.illustration.startsWith("/")
      ? community.illustration
      : `/${community.illustration}`;
    return p;
  }
  if (community.banner && !community.banner.includes("community-green.jpg")) {
    return community.banner.startsWith("/") ? community.banner : `/${community.banner}`;
  }
  return COMMUNITY_ART[community.id]?.banner || COMMUNITY_ART["c-new-muslims"].banner;
}

export function communityLogo(community) {
  if (!community) return null;
  if (community.logo) {
    return community.logo.startsWith("/") ? community.logo : `/${community.logo}`;
  }
  return COMMUNITY_ART[community.id]?.logo || null;
}
