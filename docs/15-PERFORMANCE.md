# 15 — Performance (free Vercel + Supabase)

Markaz is often deployed on **Vercel Hobby** frontends/API and **Supabase free** Postgres.
That combination is the main reason clients feel “everything is slow,” especially after idle time.

See also the executable checklist: [`../PERFORMANCE-PLAN.md`](../PERFORMANCE-PLAN.md).

## What clients feel

| Symptom | Likely cause |
|---------|--------------|
| First click after idle takes 5–30s | Vercel serverless cold start **and/or** Supabase project paused |
| Login / dashboard hangs then succeeds | BFF cold start + first Supabase round-trip |
| Pages feel fine after warm-up | Same — free tiers sleep |
| CMS overview / lists refetch often | Mitigated: SWR `revalidateOnFocus: false` |
| Student app refetches on every navigation / focus | Mitigated: same SWR defaults as CMS |
| Blank “Loading…” on student/CMS lists | Mitigated: content-shaped skeletons on main screens |
| Expand/collapse jank on student dashboard | Mitigated: Framer `layout="position"` |

## Mitigations in repo (current)

### Keep infra warm
- **Primary:** GitHub Actions [`.github/workflows/keepalive.yml`](../.github/workflows/keepalive.yml) every ~8 minutes → Supabase REST + `/api/health` (fails the run on error).
- **Fallback:** `keepalive/` Vercel daily cron (Hobby limit = 1/day).

### Fast path to data
- `DATABASE_URL` should use **Supavisor pooler `:6543`** (documented in `.env.example`).
- Supabase REST client is a **singleton** (`@lru_cache` `get_sb()`).
- Course/community trees use **batched `.in_()`** queries (not per-row N+1).
- CMS People progress is **batched** across all students.
- `schema_migrations` skips already-applied SQL on cold start.

### Caching
- `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` on unauthenticated content GETs.
- Authed / per-user routes (`/me`, `/progress`, People, etc.) → `private, no-store`.
- In-memory **45s TTL** cache for course + community trees; invalidated on writes.

### Payloads & UI
- Student course trees drop audit/admin-ish fields.
- Optional `limit`/`offset` + `X-Total-Count` on list endpoints.
- Content-shaped **skeletons** on student dashboard / course / lesson / communities / live / profile / tests, and CMS overview / communities / courses / people / detail.
- Student app uses **SWR** (same defaults as CMS: no revalidate-on-focus, 5s dedupe) for dashboard, communities, course/lesson detail, and live classes.
- Student dashboard prefers light `/courses?community_id=` over full community trees.

## What to tell the client (honest)

Free hosting is fine for demos. For a smooth production UX:

1. Upgrade Supabase to a plan that **does not pause**.
2. Keep the API warm (paid host, or keep the Actions keepalive secrets configured).
3. Point frontends at the real Markaz API origin (`REACT_APP_BACKEND_URL`).
4. Prefer CDN-cached static assets; videos stay on Bunny (already).

## Local vs production

- Local: CRA → `setupProxy` → FastAPI on `:8000` → Supabase.
- Production: browser → Vercel SPA → remote API → Supabase. Cold start compounds without keepalive.
