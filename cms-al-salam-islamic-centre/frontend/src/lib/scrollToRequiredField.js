/**
 * Smooth-scroll to a required field inside the app scroll root, focus it,
 * and briefly highlight it.
 * Mark fields with `data-field="<key>"` (preferred) or `id="field-<key>"`.
 */

const HEADER_OFFSET_PX = 24;

function isVisible(el) {
  if (!el || typeof el.getClientRects !== 'function') return false;
  if (el.closest('[aria-hidden="true"]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rects = el.getClientRects();
  return rects.length > 0 && rects[0].width > 0 && rects[0].height > 0;
}

function findFieldElement(fieldKey) {
  if (!fieldKey || typeof document === 'undefined') return null;

  const matches = [
    ...document.querySelectorAll(`[data-field="${fieldKey}"]`),
    ...document.querySelectorAll(`#field-${CSS.escape(fieldKey)}`),
  ];

  const visible = matches.find(isVisible);
  return visible || matches[0] || null;
}

function getScrollRoot(fromEl) {
  const explicit = fromEl?.closest?.('[data-scroll-root]');
  if (explicit) return explicit;
  return document.querySelector('[data-scroll-root]') || null;
}

function scrollElementIntoRoot(el, root, reduceMotion) {
  if (!root) {
    el.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
      inline: 'nearest',
    });
    return;
  }

  const rootRect = root.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const nextTop = root.scrollTop + (elRect.top - rootRect.top) - HEADER_OFFSET_PX;
  root.scrollTo({
    top: Math.max(0, nextTop),
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
}

export function scrollToRequiredField(fieldKey) {
  const el = findFieldElement(fieldKey);
  if (!el) return false;

  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const root = getScrollRoot(el);
  scrollElementIntoRoot(el, root, reduceMotion);

  el.classList.remove('field-attention');
  // Restart CSS animation if the class was already present
  // eslint-disable-next-line no-unused-expressions
  el.offsetWidth;
  el.classList.add('field-attention');

  const focusTarget = el.matches('input, textarea, select, button, [tabindex]')
    ? el
    : el.querySelector('input, textarea, select, button, [tabindex]');

  window.setTimeout(
    () => {
      try {
        focusTarget?.focus?.({ preventScroll: true });
      } catch {
        focusTarget?.focus?.();
      }
    },
    reduceMotion ? 0 : 280
  );

  window.setTimeout(() => {
    el.classList.remove('field-attention');
  }, 2200);

  return true;
}

/**
 * Walk required checks in order; scroll to the first failing field.
 * @param {{ key: string, ok: boolean }[]} checks
 * @returns {{ key: string } | null} the failing check, or null if all pass
 */
export function requireFields(checks) {
  for (const check of checks) {
    if (!check?.ok) {
      scrollToRequiredField(check.key);
      return check;
    }
  }
  return null;
}

/** Save buttons stay clickable when required fields are empty so we can scroll to them. */
export function isSaveActionDisabled({ saving, isLoading, isDirty, hasRequiredFilled }) {
  return Boolean(saving || isLoading || (hasRequiredFilled && !isDirty));
}
