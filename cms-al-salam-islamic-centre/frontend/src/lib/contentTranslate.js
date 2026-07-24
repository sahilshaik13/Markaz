import translate from 'google-translate-api-x';
import { resolveApiBase } from '@/lib/apiBase';

const cache = new Map();

const ARABIC_RE = /[\u0600-\u06FF]/;

export function looksArabic(text) {
  if (!text?.trim()) return false;
  const letters = text.replace(/[\s\d\W]/g, '');
  if (!letters.length) return false;
  const arabicCount = (letters.match(ARABIC_RE) || []).length;
  return arabicCount / letters.length > 0.4;
}

async function translateViaProxy(texts) {
  const url = `${resolveApiBase()}/translate`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts }),
  });
  if (!res.ok) throw new Error(`Translate proxy ${res.status}`);
  const data = await res.json();
  return data?.translations || [];
}

async function translateDirect(texts) {
  const pending = texts.filter((t) => t?.trim() && !looksArabic(t) && !cache.has(t.trim()));
  if (!pending.length) return;

  try {
    const res = await translate(pending, { from: 'en', to: 'ar' });
    if (Array.isArray(res)) {
      pending.forEach((src, i) => {
        if (res[i]?.text) cache.set(src, res[i].text.trim());
      });
    } else if (res?.text && pending.length === 1) {
      cache.set(pending[0], res.text.trim());
    }
  } catch (batchErr) {
    for (const src of pending) {
      try {
        const single = await translate(src, { from: 'en', to: 'ar' });
        if (single?.text) cache.set(src, single.text.trim());
      } catch (err) {
        console.warn('[contentTranslate] failed:', src.slice(0, 40), err?.message);
      }
    }
  }
}

export async function translateBatch(texts) {
  const list = Array.isArray(texts) ? texts : [texts];
  const normalized = list.map((t) => (t || '').trim());

  const needsWork = normalized
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t && !looksArabic(t) && !cache.has(t));

  if (needsWork.length) {
    const toFetch = needsWork.map(({ t }) => t);
    try {
      const proxyResults = await translateViaProxy(toFetch);
      toFetch.forEach((src, idx) => {
        if (proxyResults[idx]) cache.set(src, proxyResults[idx].trim());
      });
    } catch (proxyErr) {
      console.warn('[contentTranslate] proxy unavailable, trying direct:', proxyErr?.message);
      await translateDirect(toFetch);
    }
  }

  return normalized.map((t) => {
    if (!t) return '';
    if (looksArabic(t)) return t;
    return cache.get(t) || '';
  });
}

const ENTITY_FIELD_MAPS = {
  community: [
    ['name', 'name_ar'],
    ['description', 'description_ar'],
  ],
  course: [
    ['name', 'name_ar'],
    ['description', 'description_ar'],
  ],
  chapter: [
    ['name', 'name_ar'],
    ['description', 'description_ar'],
  ],
  lesson: [
    ['name', 'name_ar'],
    ['description', 'description_ar'],
  ],
  test: [
    ['name', 'name_ar'],
    ['description', 'description_ar'],
  ],
};

export async function enrichPayloadWithArabic(payload, entityType) {
  const fieldMap = ENTITY_FIELD_MAPS[entityType];
  if (!fieldMap?.length) return payload;

  const sources = fieldMap.map(([enKey]) => payload[enKey]).filter((v) => v?.trim());
  if (!sources.length) return payload;

  const translations = await translateBatch(sources);
  const next = { ...payload };
  let idx = 0;
  fieldMap.forEach(([enKey, arKey]) => {
    if (!payload[enKey]?.trim()) return;
    const ar = translations[idx];
    idx += 1;
    if (ar) next[arKey] = ar;
  });

  if (entityType === 'test' && Array.isArray(payload.questions)) {
    const questionTexts = payload.questions
      .flatMap((q) => [
        q.prompt,
        q.text,
        q.question,
        ...(q.options || []).map((o) => (typeof o === 'string' ? o : o?.text)),
      ])
      .filter((t) => t?.trim());

    if (questionTexts.length) {
      const qTranslations = await translateBatch(questionTexts);
      const textMap = new Map();
      questionTexts.forEach((src, i) => textMap.set(src.trim(), qTranslations[i]));

      next.questions = payload.questions.map((q) => {
        const translated = { ...q };
        const promptKey = (q.prompt || q.text || q.question || '').trim();
        const arText = textMap.get(promptKey);
        if (arText) {
          if (q.prompt !== undefined) translated.prompt_ar = arText;
          if (q.text !== undefined) translated.text_ar = arText;
          if (q.question !== undefined) translated.question_ar = arText;
        }
        if (Array.isArray(q.options)) {
          translated.options_ar = q.options.map((o) => {
            const label = typeof o === 'string' ? o : o?.text;
            return textMap.get(label?.trim()) || label;
          });
        }
        return translated;
      });
    }
  }

  return next;
}
