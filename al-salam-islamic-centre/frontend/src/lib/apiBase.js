/**
 * Resolve API base for CRA apps.
 * - Dev default: relative `/api` (setupProxy → 127.0.0.1:8000) — no CORS
 * - Override: set REACT_APP_BACKEND_URL=http://host:port for absolute cross-origin
 */
export function resolveApiBase() {
  const raw = (process.env.REACT_APP_BACKEND_URL || '').trim();
  if (!raw) return '/api';
  return `${raw.replace(/\/$/, '')}/api`;
}
