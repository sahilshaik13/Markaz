import { MEDIA_ASSETS, resolveIllustrationSrc } from '@/lib/assets';

export function mediaAssetSrc(item) {
  return (
    item?.url ||
    resolveIllustrationSrc(item?.asset) ||
    (item?.id && MEDIA_ASSETS[item.id]) ||
    null
  );
}

export function pdfPreviewLabel(name) {
  if (!name) return '';
  const words = name.split(/\s+/);
  return words.length > 1 ? words.slice(0, 2).join(' ') : words[0];
}

export function matchesMediaSearch(item, query, language = 'en') {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if ((item.name || '').toLowerCase().includes(q)) return true;
  if (language === 'ar' && item.name_ar && item.name_ar.includes(query.trim())) return true;
  return false;
}

export function matchesMediaTab(item, tab) {
  if (tab === 'All') return true;
  const typeMap = {
    Images: 'Image',
    Videos: 'Video',
    PDFs: 'PDF',
    Audio: 'Audio',
    Documents: 'Document',
  };
  return item.type === typeMap[tab];
}
