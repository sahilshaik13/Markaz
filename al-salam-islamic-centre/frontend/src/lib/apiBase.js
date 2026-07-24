/**
 * Resolve API base for CRA apps.
 * - Dev default: relative `/api` (setupProxy → 127.0.0.1:8000) — no CORS
 * - Override: set REACT_APP_BACKEND_URL=https://your-api.vercel.app (no /api suffix)
 *
 * Never use `/_/backend` — that was the old nested Mongo stub on Vercel (405/500).
 */
export function resolveApiBase() {
  let raw = (process.env.REACT_APP_BACKEND_URL || '').trim();
  // Strip accidental path suffixes people paste from old Emergent/Vercel setups
  if (!raw || raw === '/_/backend' || raw.endsWith('/_/backend')) {
    if (raw) {
      // eslint-disable-next-line no-console
      console.warn(
        '[apiBase] Ignoring invalid REACT_APP_BACKEND_URL=%s — use the Markaz API origin (e.g. https://xxx.vercel.app), not /_/backend',
        raw
      );
    }
    return '/api';
  }
  raw = raw.replace(/\/$/, '');
  if (raw.endsWith('/api')) raw = raw.slice(0, -4);
  return `${raw}/api`;
}
