export function localizedCommunityName(community, language = 'en') {
  if (language === 'ar' && community?.name_ar) return community.name_ar;
  return community?.name || '';
}

export function localizedCommunityDescription(community, language = 'en') {
  if (language === 'ar' && community?.description_ar) return community.description_ar;
  return community?.description || '';
}

export function matchesCommunitySearch(community, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    (community?.name || '').toLowerCase().includes(q) ||
    (community?.name_ar || '').toLowerCase().includes(q)
  );
}
