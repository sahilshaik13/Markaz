# 01 — System Overview

Markaz Al Salam is a four-piece local stack:

| Piece | Path | Default port | Role |
|-------|------|--------------|------|
| CMS | `cms-al-salam-islamic-centre/frontend` | `3000` | Admin content & people management |
| Student app | `al-salam-islamic-centre/frontend` | `3001` | Learner experience |
| BFF API | `backend` | `8000` | FastAPI → Supabase |
| Database | Supabase Postgres (+ Storage + optional Bunny) | cloud | Persistence |

## Architecture

```mermaid
flowchart LR
  CMS["CMS CRA :3000"] -->|setupProxy /api| API["FastAPI :8000"]
  STU["Student CRA :3001"] -->|setupProxy /api| API
  API --> SB[(Supabase Postgres)]
  API --> ST[(Supabase Storage materials)]
  API --> BN[Bunny Stream videos]
```

## Local networking

- Each CRA `setupProxy.js` forwards `/api` to `http://localhost:8000`.
- `REACT_APP_BACKEND_URL` exists for non-proxy cases; prefer proxy in dev.
- CORS allows localhost 3000/3001; production should tighten `CORS_ORIGINS`.

## Auth

- Shared **demo login** (`demo_accounts` + JWT from `DEMO_JWT_SECRET`).
- Roles: **admin** (CMS) and **student** (app) only.
- Post-login student routing uses onboarding + membership (`postAuthPath`).

## Content model (short)

Communities → Courses → Chapters → Lessons / Tests.
Lessons host video via `bunny_video_id` and downloadable materials via Storage JSON.
Live classes are scheduled separately with gender audience.

## Product invariants

1. Gender segregation for join/live; gender/convert locked after onboarding.
2. Auto-join only (no approval queue).
3. Start vs Resume course behavior in student UI.
4. No user-facing “Bunny Stream” branding — say “video” / “Videos”.
5. Videos → Bunny; materials → Supabase Storage.
6. No teachers role in CMS People (Students + Admins only).
7. CMS People: list + hard-delete students/admins; cannot delete the logged-in admin.
8. Lesson save resolves `chapter_id` from the existing lesson when `?chapter=` is missing.
9. BFF retries transient Supabase disconnects; CMS does not mock-fallback academy content reads.

## Documentation map

See [00-INDEX.md](./00-INDEX.md) for all volumes.

Regenerate with `powershell -File scripts/build-documentation.ps1`
(API should be up to refresh OpenAPI). The site scraper folder
`scripts/markazalsalam_crawl/` is local-only and gitignored.
