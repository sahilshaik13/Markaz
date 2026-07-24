# Markaz Al Salam — Performance Enhancement Plan

**Goal:** Eliminate cold-start lag, reduce database round-trips, and make the UI feel instant even when free-tier infra is slow.

**Constraints (do not touch):**
- `CORS_ORIGINS` config
- `DEMO_JWT_SECRET` handling
- Bunny video integration
- Gender-segregation / auto-join business logic

Reference existing state in `docs/15-PERFORMANCE.md` before making changes — don't override a mitigation that's already documented as fixed.

---

## Phase 1 — Keep Infra Warm

- [x] Replace/augment the Vercel Hobby cron keepalive (capped at once/day) with a GitHub Actions scheduled workflow pinging every 5–10 minutes
- [x] Ping both the Supabase health endpoint and the FastAPI `/api/health` endpoint in the same workflow
- [x] Fail the workflow loudly (non-zero exit) on ping failure so there's a visible alert
- [x] Keep the existing Vercel cron as a documented fallback, not the primary mechanism

**Files:** `.github/workflows/keepalive.yml`, `keepalive/README.md`

## Phase 2 — Fastest Path Between App and Database

- [x] Confirm Supabase client connection uses the **Supavisor pooler** (port 6543, transaction mode), not the direct connection (port 5432) — documented in `.env.example`; live `DATABASE_URL` already uses `:6543`
- [x] Confirm the Supabase client is a **singleton** (`@lru_cache` on `get_sb()` in `app/db.py`)
- [x] Audit `courses.py`, `chapters.py`, `communities.py` for sequential per-row Supabase calls — already batched via `.in_()`
- [x] Batch CMS People student progress (was N+1 per student) in `users.py`
- [x] Verify `schema_migrations` tracking skips already-applied migrations on cold start

## Phase 3 — Reduce Round-Trips with Caching

- [x] Add `Cache-Control: s-maxage=60, stale-while-revalidate=300` on public GETs (`CacheControlMiddleware`)
- [x] Explicitly exclude authed / per-user routes (`private, no-store`)
- [x] In-memory TTL cache (~45s) for course tree + community tree
- [x] Invalidate on course/chapter/lesson/community writes
- [x] Cache sits above Supabase retry helpers (no conflict)

**Files:** `backend/app/cache.py`, `backend/app/http_cache.py`, `backend/server.py`, `courses.py`, `communities.py`, `chapters.py`, `lessons.py`

## Phase 4 — Shrink Payloads by Role

- [x] Trim student-facing course trees (drop audit fields; keep CMS full payloads)
- [x] Optional `limit`/`offset` + `X-Total-Count` on `/students`, `/admins`, `/courses` (backward-compatible full list when omitted)

## Phase 5 — Perceived Speed on the Frontend (student + CMS)

### Shared / student app
- [x] SWR global config (`revalidateOnFocus: false`, 5s dedupe) — student `index.js` + CMS `index.js`
- [x] Skeleton loading on student dashboard (desktop/mobile) and course detail (desktop **and** mobile)
- [x] Lesson / communities / live classes / profile / test attempt skeletons
- [x] Dashboard Framer Motion: `layout="position"`
- [x] Dashboard loads light `/courses?community_id=` instead of full community trees first

### CMS app
- [x] Overview skeleton (desktop **and** mobile)
- [x] Communities / course list / course·community·chapter detail skeletons
- [x] People students + admins table skeletons while SWR loads

**Files:** student `LoadingSkeletons.jsx` + screens/hooks; CMS `shared/LoadingSkeletons.jsx` + overview/lists/detail/people

## Phase 6 — Verification

- [x] Change list below
- [x] Sync `docs/15-PERFORMANCE.md` with new mitigations
- [ ] Manual test: cold load after 10+ min idle, warm reload, dashboard expand/collapse, CMS list scroll
- [x] Confirmed: per-user routes use `private, no-store`; tree cache is not keyed by user

### Files changed (this pass)

| File | Why |
|------|-----|
| `.github/workflows/keepalive.yml` | Primary 8-min warm pings |
| `keepalive/README.md` | Document Actions as primary, Vercel as fallback |
| `.env.example` | Pooler URL guidance |
| `backend/app/cache.py` | TTL cache + invalidation helpers |
| `backend/app/http_cache.py` | Cache-Control rules + student payload trim |
| `backend/server.py` | Cache-Control middleware |
| `backend/app/routes/courses.py` | Tree cache, student trim, list pagination |
| `backend/app/routes/communities.py` | Tree cache + invalidate on write |
| `backend/app/routes/chapters.py` / `lessons.py` | Invalidate trees on write |
| `backend/app/routes/users.py` | Batched progress + pagination |
| Student `LoadingSkeletons.jsx` + data hooks/screens | SWR + skeletons across main flows |
| `DashboardCommunitiesGrid.jsx` | Lighter Framer layout |
| CMS `LoadingSkeletons.jsx` + overview/lists/people/detail | Perceived-speed parity |
| `docs/15-PERFORMANCE.md` / plan | Document mitigations |
