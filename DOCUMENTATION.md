# Markaz Stack Documentation

This file is generated from docs/*.md.

Generated: 2026-07-24 19:26:45


---

<!-- source: docs/00-INDEX.md -->

# 00 — Markaz Documentation Index

Exhaustive reference for the Markaz Al Salam stack (CMS, student app, FastAPI BFF, Supabase).

## Volumes

| # | File | Description |
|---|------|-------------|
| 00 | [00-INDEX.md](./00-INDEX.md) | This index |
| 01 | [01-SYSTEM-OVERVIEW.md](./01-SYSTEM-OVERVIEW.md) | Architecture, ports, product invariants |
| 02 | [02-REPOSITORY-LAYOUT.md](./02-REPOSITORY-LAYOUT.md) | Monorepo layout and backend/supabase trees |
| 03 | [03-DATABASE.md](./03-DATABASE.md) | Current DB structure, migrations, ERD, indexes |
| 04 | [04-BACKEND.md](./04-BACKEND.md) | FastAPI modules and endpoint index |
| 05 | [05-CMS.md](./05-CMS.md) | CMS routes, hooks, people, uploads |
| 06 | [06-STUDENT-APP.md](./06-STUDENT-APP.md) | Student routes, contexts, flows |
| 07 | [07-DATA-FLOWS.md](./07-DATA-FLOWS.md) | End-to-end sequences |
| 08 | [08-ENV-AND-OPS.md](./08-ENV-AND-OPS.md) | Env keys, ports, ops |
| 09 | [09-API-REFERENCE.md](./09-API-REFERENCE.md) | Per-endpoint OpenAPI reference |
| 10 | [10-FILE-INVENTORY-BACKEND.md](./10-FILE-INVENTORY-BACKEND.md) | Backend file inventory |
| 11 | [10-FILE-INVENTORY-CMS.md](./10-FILE-INVENTORY-CMS.md) | CMS src inventory |
| 12 | [10-FILE-INVENTORY-STUDENT.md](./10-FILE-INVENTORY-STUDENT.md) | Student src inventory |
| 13 | [10-FILE-INVENTORY-MISC.md](./10-FILE-INVENTORY-MISC.md) | Migrations & scripts inventory |
| 14 | [11-I18N-KEYS.md](./11-I18N-KEYS.md) | Flattened i18n keys |
| 15 | [12-PACKAGE-DEPS.md](./12-PACKAGE-DEPS.md) | package.json and requirements |
| 16 | [04b-ROUTE-HANDBOOK.md](./04b-ROUTE-HANDBOOK.md) | Backend route handler excerpts |
| 17 | [13-CLIENT-API-AND-HOOKS.md](./13-CLIENT-API-AND-HOOKS.md) | CMS/student API + hooks excerpts |
| 18 | [14-VERCEL-BACKEND.md](./14-VERCEL-BACKEND.md) | Deploy Markaz API on Vercel |
| 19 | [15-PERFORMANCE.md](./15-PERFORMANCE.md) | Free-tier latency causes and mitigations |

## Quick links

- Architecture: [01-SYSTEM-OVERVIEW.md](./01-SYSTEM-OVERVIEW.md)
- Schema: [03-DATABASE.md](./03-DATABASE.md)
- Performance: [15-PERFORMANCE.md](./15-PERFORMANCE.md)
- API: [09-API-REFERENCE.md](./09-API-REFERENCE.md)
- Concatenated book: [`../DOCUMENTATION.md`](../DOCUMENTATION.md)

## Regenerating

1. Ensure API is running if refreshing OpenAPI (`docs/_openapi.json`).
2. `python scripts/generate-docs.py`
3. `python scripts/generate-docs-appendices.py`
4. `powershell -File scripts/build-documentation.ps1`

Note: documentation inventories list paths and roles; they do **not** re-embed full source trees.


---

<!-- source: docs/01-SYSTEM-OVERVIEW.md -->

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


---

<!-- source: docs/02-REPOSITORY-LAYOUT.md -->

# 02 — Repository Layout

Root: `Markaz` — monorepo holding CMS, student app, backend, and Supabase migrations.

## Top-level

| Path | Role |
|------|------|
| `.agents` | Directory |
| `al-salam-islamic-centre` | Directory |
| `backend` | Directory |
| `cms-al-salam-islamic-centre` | Directory |
| `docs` | Directory |
| `keepalive` | Directory |
| `scripts` | Directory |
| `supabase` | Directory |
| `.env` | Local secrets (never commit) |
| `.env.example` | Project file (.example) |
| `birds.gif` | Project file (.gif) |
| `DOCUMENTATION.md` | Project file (.md) |
| `README.md` | Project file (.md) |
| `skills-lock.json` | JSON data / locale / config |

## Backend tree (Python, excluding `.venv`)

| Path | Role |
|------|------|
| `backend/app/__init__.py` | Python module: __init__ |
| `backend/app/auth_utils.py` | JWT demo auth helpers and role guards |
| `backend/app/bunny.py` | Bunny Stream API helpers |
| `backend/app/db.py` | Supabase client and schema ensure |
| `backend/app/query.py` | Shared query helpers |
| `backend/app/routes/__init__.py` | FastAPI route module: __init__ |
| `backend/app/routes/auth.py` | FastAPI route module: auth |
| `backend/app/routes/bunny.py` | Bunny Stream API helpers |
| `backend/app/routes/chapters.py` | FastAPI route module: chapters |
| `backend/app/routes/communities.py` | FastAPI route module: communities |
| `backend/app/routes/courses.py` | FastAPI route module: courses |
| `backend/app/routes/events.py` | FastAPI route module: events |
| `backend/app/routes/lessons.py` | FastAPI route module: lessons |
| `backend/app/routes/live.py` | FastAPI route module: live |
| `backend/app/routes/me.py` | FastAPI route module: me |
| `backend/app/routes/progress.py` | FastAPI route module: progress |
| `backend/app/routes/storage.py` | Supabase S3 materials storage helpers |
| `backend/app/routes/stubs.py` | FastAPI route module: stubs |
| `backend/app/routes/tests.py` | FastAPI route module: tests |
| `backend/app/routes/users.py` | FastAPI route module: users |
| `backend/app/seed.py` | Demo seed data when DB empty |
| `backend/app/storage.py` | Supabase S3 materials storage helpers |
| `backend/pyproject.toml` | Project file (.toml) |
| `backend/README.md` | Project file (.md) |
| `backend/requirements.txt` | Project file (.txt) |
| `backend/scripts/bootstrap_db.py` | Supabase client and schema ensure |
| `backend/scripts/import_seed_json.py` | Python module: import_seed_json |
| `backend/server.py` | FastAPI application entrypoint |

## Supabase

| Path | Role |
|------|------|
| `supabase/migrations/001_init.sql` | SQL schema migration |
| `supabase/migrations/002_auto_join_and_clicks.sql` | SQL schema migration |
| `supabase/migrations/003_lesson_media_fields.sql` | SQL schema migration |
| `supabase/migrations/004_bunny_video_id.sql` | SQL schema migration |
| `supabase/migrations/005_lesson_materials.sql` | SQL schema migration |

## Scripts & docs

| Path | Role |
|------|------|
| `scripts/generate-docs.py` | Regenerates documentation volumes from source |
| `scripts/build-documentation.ps1` | Concatenates `docs/*.md` → `DOCUMENTATION.md` |
| `docs/` | Modular documentation volumes |
| `DOCUMENTATION.md` | Full concatenated reference (≥10k lines target) |
| `.env.example` | Documented env keys (no secrets) |


---

<!-- source: docs/03-DATABASE.md -->

# 03 — Database

Supabase Postgres schema for Markaz. Migrations live in `supabase/migrations/`.
The BFF uses the **service role** key; browser clients never hold DB secrets.

## Migration catalog

| File | Purpose |
|------|---------|
| `001_init.sql` | Core tables: accounts, profiles, content tree, live, memberships, progress, settings |
| `002_auto_join_and_clicks.sql` | Force auto-join; add `click_events` |
| `003_lesson_media_fields.sql` | Lesson `type`, `youtube`, `test_id` |
| `004_bunny_video_id.sql` | Lesson `bunny_video_id` |
| `005_lesson_materials.sql` | Lesson `materials` JSONB |

## Current database structure (effective schema)

This is the **live shape** after migrations `001`–`005`. Prefer this section when integrating or debugging.

### Content hierarchy

```
communities
  └── courses
        └── chapters
              ├── lessons  (video: bunny_video_id; files: materials[])
              └── tests → test_questions
```

### Auth & people

| Table | PK | Key columns | Relationships |
|-------|-----|-------------|---------------|
| `demo_accounts` | `uuid id` | `email` (unique), `password_hash`, `role` (`student`\|`admin`), `profile_id` | FK → `profiles.id` (ON DELETE SET NULL) |
| `profiles` | `uuid id` | `email`, `display_name`, `gender`, `is_convert`, `language`, `onboarding_complete` | Referenced by memberships, progress, submissions |

### Learning content

| Table | PK | Key columns | Relationships |
|-------|-----|-------------|---------------|
| `communities` | `text id` | `name`/`name_ar`, `gender` (Mixed/Women Only/Men Only), `for_converts`, `approval_required` (always false), `status`, counts | Parent of courses, memberships, live |
| `courses` | `text id` | `community_id`, `name`/`name_ar`, `pass_mark`, `order`, `status`, counts | FK → communities CASCADE |
| `chapters` | `text id` | `course_id`, `name`/`name_ar`, `order`, `test_id`, `test_attached`, `status` | FK → courses CASCADE |
| `lessons` | `text id` | `chapter_id`, titles, `content`, `order`, `duration_minutes`, `type`, `youtube`, `test_id`, **`bunny_video_id`**, **`materials` jsonb** | FK → chapters CASCADE |
| `tests` | `text id` | `chapter_id`, `course_id`, `name`/`name_ar`, `pass_mark`, `grading_mode`, `status` | Soft links to chapter/course |
| `test_questions` | `text id` | `test_id`, `type`, `prompt`/`prompt_ar`, `options` jsonb, `correct_answer` jsonb, `order`, `points` | FK → tests CASCADE |

### Live, membership, progress

| Table | PK | Key columns | Relationships |
|-------|-----|-------------|---------------|
| `live_classes` | `text id` | `title`/`title_ar`, `community_id`, `course_id`, `chapter_id`, `teacher_name`, `audience`, `starts_at`/`ends_at`, `status`, `meeting_url` | community/course SET NULL on delete |
| `community_memberships` | `uuid id` | `profile_id`, `community_id`, `status` (`joined`\|`pending`\|`rejected`) | UNIQUE(profile_id, community_id); CASCADE both FKs |
| `lesson_progress` | `uuid id` | `profile_id`, `course_id`, `lesson_id`, `status`, `completed_at` | UNIQUE(profile, course, lesson) |
| `test_submissions` | `uuid id` | `profile_id`, `test_id`, `course_id`, `answers` jsonb, `score`, `passed` | CASCADE profile + test |

### Settings & analytics

| Table | PK | Key columns | Notes |
|-------|-----|-------------|-------|
| `academy_settings` | `text id` (default `default`) | `data` jsonb, `updated_at` | Singleton CMS settings document |
| `click_events` | `uuid id` | `profile_id`, `event`, `target_type`, `target_id`, `path`, `meta` jsonb | Engagement from student app via BFF |
| `schema_migrations` | `text filename` | `applied_at` | Tracks which SQL files the BFF has applied (startup) |

### Storage (not Postgres tables)

| Store | What | How referenced |
|-------|------|----------------|
| Supabase Storage bucket (default `materials`) | PDFs, docs, images | `lessons.materials[]` JSON refs via BFF |
| Bunny Stream library | Lesson videos | `lessons.bunny_video_id` GUID |

## Entity relationship overview

```mermaid
erDiagram
  DEMO_ACCOUNTS ||--o| PROFILES : profile_id
  PROFILES ||--o{ COMMUNITY_MEMBERSHIPS : joins
  COMMUNITIES ||--o{ COMMUNITY_MEMBERSHIPS : has
  COMMUNITIES ||--o{ COURSES : contains
  COURSES ||--o{ CHAPTERS : contains
  CHAPTERS ||--o{ LESSONS : contains
  TESTS ||--o{ TEST_QUESTIONS : has
  PROFILES ||--o{ LESSON_PROGRESS : tracks
  LESSONS ||--o{ LESSON_PROGRESS : completed
  PROFILES ||--o{ TEST_SUBMISSIONS : submits
  TESTS ||--o{ TEST_SUBMISSIONS : receives
  COMMUNITIES ||--o{ LIVE_CLASSES : schedules
  PROFILES ||--o{ CLICK_EVENTS : emits
```

## Roles

| Role | `demo_accounts.role` | App |
|------|----------------------|-----|
| Student | `student` | Student CRA (`:3001`) |
| Admin | `admin` | CMS CRA (`:3000`) |

Teachers are **not** a product role in the current Markaz scope.

## Product rules reflected in schema

- Gender on `profiles` and audience/gender on communities & live classes support segregation.
- `approval_required` is forced false (auto-join only) after migration 002.
- Videos: `lessons.bunny_video_id`; materials: `lessons.materials` JSON array of storage refs.

## Migration SQL detail

Full SQL sources and per-migration column fragments follow.

## Migration `001_init.sql`

### Source

```sql
-- Markaz Al Salam demo schema (Supabase Postgres)

create extension if not exists "pgcrypto";

-- Demo accounts (email + password resume; no separate register)
create table if not exists demo_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  profile_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  display_name text,
  gender text default 'male' check (gender in ('male', 'female')),
  is_convert boolean default false,
  language text default 'en',
  onboarding_complete boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table demo_accounts
  drop constraint if exists demo_accounts_profile_id_fkey;
alter table demo_accounts
  add constraint demo_accounts_profile_id_fkey
  foreign key (profile_id) references profiles(id) on delete set null;

create table if not exists communities (
  id text primary key,
  name text not null,
  name_ar text,
  language text default 'English',
  gender text not null default 'Mixed' check (gender in ('Mixed', 'Women Only', 'Men Only')),
  icon text default 'mosque',
  color text default 'green',
  description text default '',
  description_ar text,
  for_converts boolean default false,
  approval_required boolean default false,
  invite_link text,
  teachers_count int default 0,
  courses_count int default 0,
  status text default 'Published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists courses (
  id text primary key,
  community_id text not null references communities(id) on delete cascade,
  name text not null,
  name_ar text,
  description text default '',
  color text default 'green',
  status text default 'Published',
  icon text default 'book-open',
  teacher_id text,
  pass_mark int default 70,
  "order" int default 1,
  chapters_count int default 0,
  lessons_count int default 0,
  students_count int default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists chapters (
  id text primary key,
  course_id text not null references courses(id) on delete cascade,
  name text not null,
  name_ar text,
  description text default '',
  description_ar text,
  color text default 'green',
  "order" int default 1,
  status text default 'Published',
  lessons_count int default 0,
  test_attached boolean default false,
  test_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists lessons (
  id text primary key,
  chapter_id text not null references chapters(id) on delete cascade,
  name text not null,
  name_ar text,
  description text default '',
  content text default '',
  "order" int default 1,
  status text default 'Published',
  duration_minutes int default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tests (
  id text primary key,
  chapter_id text,
  course_id text,
  name text not null,
  name_ar text,
  description text default '',
  pass_mark int default 70,
  grading_mode text default 'auto',
  status text default 'Published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists test_questions (
  id text primary key,
  test_id text not null references tests(id) on delete cascade,
  type text not null,
  prompt text not null,
  prompt_ar text,
  options jsonb default '[]'::jsonb,
  correct_answer jsonb,
  "order" int default 1,
  points int default 1
);

create table if not exists live_classes (
  id text primary key,
  title text not null,
  title_ar text,
  community_id text references communities(id) on delete set null,
  course_id text references courses(id) on delete set null,
  chapter_id text,
  teacher_id text,
  teacher_name text,
  audience text default 'Mixed' check (audience in ('Mixed', 'Women Only', 'Men Only')),
  starts_at timestamptz,
  ends_at timestamptz,
  status text default 'scheduled',
  meeting_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists community_memberships (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  community_id text not null references communities(id) on delete cascade,
  status text not null default 'joined' check (status in ('joined', 'pending', 'rejected')),
  created_at timestamptz not null default now(),
  unique (profile_id, community_id)
);

create table if not exists lesson_progress (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  course_id text not null,
  lesson_id text not null references lessons(id) on delete cascade,
  status text not null default 'completed',
  completed_at timestamptz default now(),
  unique (profile_id, course_id, lesson_id)
);

create table if not exists test_submissions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  test_id text not null references tests(id) on delete cascade,
  course_id text,
  answers jsonb default '{}'::jsonb,
  score numeric,
  passed boolean default false,
  submitted_at timestamptz default now()
);

create table if not exists academy_settings (
  id text primary key default 'default',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_courses_community on courses(community_id);
create index if not exists idx_chapters_course on chapters(course_id);
create index if not exists idx_lessons_chapter on lessons(chapter_id);
create index if not exists idx_questions_test on test_questions(test_id);
create index if not exists idx_memberships_profile on community_memberships(profile_id);
create index if not exists idx_live_starts on live_classes(starts_at);
```

### Tables created

#### `demo_accounts`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id uuid primary key default gen_random_uuid()` | Column `id` on `demo_accounts` |
| `email text not null unique` | Column `email` on `demo_accounts` |
| `password_hash text not null` | Column `password_hash` on `demo_accounts` |
| `role text not null default 'student' check (role in ('student', 'admin'))` | Column `role` on `demo_accounts` |
| `profile_id uuid` | Column `profile_id` on `demo_accounts` |
| `created_at timestamptz not null default now()` | Column `created_at` on `demo_accounts` |

**Purpose of `demo_accounts`:**

Email+password demo login rows linked to profiles; role student|admin.

#### `profiles`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id uuid primary key default gen_random_uuid()` | Column `id` on `profiles` |
| `email text not null` | Column `email` on `profiles` |
| `display_name text` | Column `display_name` on `profiles` |
| `gender text default 'male' check (gender in ('male', 'female'))` | Column `gender` on `profiles` |
| `is_convert boolean default false` | Column `is_convert` on `profiles` |
| `language text default 'en'` | Column `language` on `profiles` |
| `onboarding_complete boolean default false` | Column `onboarding_complete` on `profiles` |
| `created_at timestamptz not null default now()` | Column `created_at` on `profiles` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `profiles` |

**Purpose of `profiles`:**

User profile: display name, gender, convert flag, language, onboarding.

#### `communities`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `communities` |
| `name text not null` | Column `name` on `communities` |
| `name_ar text` | Column `name_ar` on `communities` |
| `language text default 'English'` | Column `language` on `communities` |
| `gender text not null default 'Mixed' check (gender in ('Mixed', 'Women Only', 'Men Only'))` | Column `gender` on `communities` |
| `icon text default 'mosque'` | Column `icon` on `communities` |
| `color text default 'green'` | Column `color` on `communities` |
| `description text default ''` | Column `description` on `communities` |
| `description_ar text` | Column `description_ar` on `communities` |
| `for_converts boolean default false` | Column `for_converts` on `communities` |
| `approval_required boolean default false` | Column `approval_required` on `communities` |
| `invite_link text` | Column `invite_link` on `communities` |
| `teachers_count int default 0` | Column `teachers_count` on `communities` |
| `courses_count int default 0` | Column `courses_count` on `communities` |
| `status text default 'Published'` | Column `status` on `communities` |
| `created_at timestamptz not null default now()` | Column `created_at` on `communities` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `communities` |

**Purpose of `communities`:**

Learning communities with gender audience and bilingual names.

#### `courses`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `courses` |
| `community_id text not null references communities(id) on delete cascade` | Column `community_id` on `courses` |
| `name text not null` | Column `name` on `courses` |
| `name_ar text` | Column `name_ar` on `courses` |
| `description text default ''` | Column `description` on `courses` |
| `color text default 'green'` | Column `color` on `courses` |
| `status text default 'Published'` | Column `status` on `courses` |
| `icon text default 'book-open'` | Column `icon` on `courses` |
| `teacher_id text` | Column `teacher_id` on `courses` |
| `pass_mark int default 70` | Column `pass_mark` on `courses` |
| `"order" int default 1` | Column `order` on `courses` |
| `chapters_count int default 0` | Column `chapters_count` on `courses` |
| `lessons_count int default 0` | Column `lessons_count` on `courses` |
| `students_count int default 0` | Column `students_count` on `courses` |
| `created_at timestamptz not null default now()` | Column `created_at` on `courses` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `courses` |

**Purpose of `courses`:**

Courses belonging to a community; order and pass_mark.

#### `chapters`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `chapters` |
| `course_id text not null references courses(id) on delete cascade` | Column `course_id` on `chapters` |
| `name text not null` | Column `name` on `chapters` |
| `name_ar text` | Column `name_ar` on `chapters` |
| `description text default ''` | Column `description` on `chapters` |
| `description_ar text` | Column `description_ar` on `chapters` |
| `color text default 'green'` | Column `color` on `chapters` |
| `"order" int default 1` | Column `order` on `chapters` |
| `status text default 'Published'` | Column `status` on `chapters` |
| `lessons_count int default 0` | Column `lessons_count` on `chapters` |
| `test_attached boolean default false` | Column `test_attached` on `chapters` |
| `test_id text` | Column `test_id` on `chapters` |
| `created_at timestamptz not null default now()` | Column `created_at` on `chapters` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `chapters` |

**Purpose of `chapters`:**

Ordered chapters under a course; optional attached test_id.

#### `lessons`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `lessons` |
| `chapter_id text not null references chapters(id) on delete cascade` | Column `chapter_id` on `lessons` |
| `name text not null` | Column `name` on `lessons` |
| `name_ar text` | Column `name_ar` on `lessons` |
| `description text default ''` | Column `description` on `lessons` |
| `content text default ''` | Column `content` on `lessons` |
| `"order" int default 1` | Column `order` on `lessons` |
| `status text default 'Published'` | Column `status` on `lessons` |
| `duration_minutes int default 10` | Column `duration_minutes` on `lessons` |
| `created_at timestamptz not null default now()` | Column `created_at` on `lessons` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `lessons` |

**Purpose of `lessons`:**

Ordered lessons under a chapter; media + materials fields via later migrations.

#### `tests`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `tests` |
| `chapter_id text` | Column `chapter_id` on `tests` |
| `course_id text` | Column `course_id` on `tests` |
| `name text not null` | Column `name` on `tests` |
| `name_ar text` | Column `name_ar` on `tests` |
| `description text default ''` | Column `description` on `tests` |
| `pass_mark int default 70` | Column `pass_mark` on `tests` |
| `grading_mode text default 'auto'` | Column `grading_mode` on `tests` |
| `status text default 'Published'` | Column `status` on `tests` |
| `created_at timestamptz not null default now()` | Column `created_at` on `tests` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `tests` |

**Purpose of `tests`:**

Assessments attachable to chapters/courses.

#### `test_questions`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `test_questions` |
| `test_id text not null references tests(id) on delete cascade` | Column `test_id` on `test_questions` |
| `type text not null` | Column `type` on `test_questions` |
| `prompt text not null` | Column `prompt` on `test_questions` |
| `prompt_ar text` | Column `prompt_ar` on `test_questions` |
| `options jsonb default '[]'::jsonb` | Column `options` on `test_questions` |
| `correct_answer jsonb` | Column `correct_answer` on `test_questions` |
| `"order" int default 1` | Column `order` on `test_questions` |
| `points int default 1` | Column `points` on `test_questions` |

**Purpose of `test_questions`:**

Question bank for a test (options/correct_answer JSONB).

#### `live_classes`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key` | Column `id` on `live_classes` |
| `title text not null` | Column `title` on `live_classes` |
| `title_ar text` | Column `title_ar` on `live_classes` |
| `community_id text references communities(id) on delete set null` | Column `community_id` on `live_classes` |
| `course_id text references courses(id) on delete set null` | Column `course_id` on `live_classes` |
| `chapter_id text` | Column `chapter_id` on `live_classes` |
| `teacher_id text` | Column `teacher_id` on `live_classes` |
| `teacher_name text` | Column `teacher_name` on `live_classes` |
| `audience text default 'Mixed' check (audience in ('Mixed', 'Women Only', 'Men Only'))` | Column `audience` on `live_classes` |
| `starts_at timestamptz` | Column `starts_at` on `live_classes` |
| `ends_at timestamptz` | Column `ends_at` on `live_classes` |
| `status text default 'scheduled'` | Column `status` on `live_classes` |
| `meeting_url text` | Column `meeting_url` on `live_classes` |
| `created_at timestamptz not null default now()` | Column `created_at` on `live_classes` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `live_classes` |

**Purpose of `live_classes`:**

Scheduled live sessions with audience gender.

#### `community_memberships`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id uuid primary key default gen_random_uuid()` | Column `id` on `community_memberships` |
| `profile_id uuid not null references profiles(id) on delete cascade` | Column `profile_id` on `community_memberships` |
| `community_id text not null references communities(id) on delete cascade` | Column `community_id` on `community_memberships` |
| `status text not null default 'joined' check (status in ('joined', 'pending', 'rejected'))` | Column `status` on `community_memberships` |
| `created_at timestamptz not null default now()` | Column `created_at` on `community_memberships` |

**Purpose of `community_memberships`:**

Profile↔community join rows (joined/pending/rejected).

#### `lesson_progress`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id uuid primary key default gen_random_uuid()` | Column `id` on `lesson_progress` |
| `profile_id uuid not null references profiles(id) on delete cascade` | Column `profile_id` on `lesson_progress` |
| `course_id text not null` | Column `course_id` on `lesson_progress` |
| `lesson_id text not null references lessons(id) on delete cascade` | Column `lesson_id` on `lesson_progress` |
| `status text not null default 'completed'` | Column `status` on `lesson_progress` |
| `completed_at timestamptz default now()` | Column `completed_at` on `lesson_progress` |

**Purpose of `lesson_progress`:**

Completed lessons per profile+course.

#### `test_submissions`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id uuid primary key default gen_random_uuid()` | Column `id` on `test_submissions` |
| `profile_id uuid not null references profiles(id) on delete cascade` | Column `profile_id` on `test_submissions` |
| `test_id text not null references tests(id) on delete cascade` | Column `test_id` on `test_submissions` |
| `course_id text` | Column `course_id` on `test_submissions` |
| `answers jsonb default '{}'::jsonb` | Column `answers` on `test_submissions` |
| `score numeric` | Column `score` on `test_submissions` |
| `passed boolean default false` | Column `passed` on `test_submissions` |
| `submitted_at timestamptz default now()` | Column `submitted_at` on `test_submissions` |

**Purpose of `test_submissions`:**

Student answers, score, passed flag.

#### `academy_settings`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id text primary key default 'default'` | Column `id` on `academy_settings` |
| `data jsonb not null default '{}'::jsonb` | Column `data` on `academy_settings` |
| `updated_at timestamptz not null default now()` | Column `updated_at` on `academy_settings` |

**Purpose of `academy_settings`:**

Singleton JSON settings document for CMS.

### Alter statements

- `alter table demo_accounts`
- `alter table demo_accounts`

- Index: `create index if not exists idx_courses_community on courses(community_id);`
- Index: `create index if not exists idx_chapters_course on chapters(course_id);`
- Index: `create index if not exists idx_lessons_chapter on lessons(chapter_id);`
- Index: `create index if not exists idx_questions_test on test_questions(test_id);`
- Index: `create index if not exists idx_memberships_profile on community_memberships(profile_id);`
- Index: `create index if not exists idx_live_starts on live_classes(starts_at);`

## Migration `002_auto_join_and_clicks.sql`

### Source

```sql
-- Auto-join: no approval queue. Promote pending memberships and clear the flag.
update communities set approval_required = false where approval_required is distinct from false;

update community_memberships
set status = 'joined'
where status = 'pending';

-- Click / engagement tracking (service role via BFF)
create table if not exists click_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete set null,
  event text not null,
  target_type text,
  target_id text,
  path text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_click_events_profile_created
  on click_events(profile_id, created_at desc);

create index if not exists idx_click_events_event_target
  on click_events(event, target_type, target_id);
```

### Tables created

#### `click_events`

| Column / constraint fragment | Notes |
|------------------------------|-------|
| `id uuid primary key default gen_random_uuid()` | Column `id` on `click_events` |
| `profile_id uuid references profiles(id) on delete set null` | Column `profile_id` on `click_events` |
| `event text not null` | Column `event` on `click_events` |
| `target_type text` | Column `target_type` on `click_events` |
| `target_id text` | Column `target_id` on `click_events` |
| `path text` | Column `path` on `click_events` |
| `meta jsonb not null default '{}'::jsonb` | Column `meta` on `click_events` |
| `created_at timestamptz not null default now()` | Column `created_at` on `click_events` |

**Purpose of `click_events`:**

Engagement / analytics events from student app.

- Index: `create index if not exists idx_click_events_profile_created`
- Index: `create index if not exists idx_click_events_event_target`

## Migration `003_lesson_media_fields.sql`

### Source

```sql
-- Lesson media fields used by CMS lesson builder
alter table lessons add column if not exists type text default 'Video';
alter table lessons add column if not exists youtube text default '';
alter table lessons add column if not exists test_id text;
```

### Alter statements

- `alter table lessons add column if not exists type text default 'Video';`
- `alter table lessons add column if not exists youtube text default '';`
- `alter table lessons add column if not exists test_id text;`


## Migration `004_bunny_video_id.sql`

### Source

```sql
-- Bunny Stream video id on lessons (GUID from library 712357)
alter table lessons add column if not exists bunny_video_id text;
```

### Alter statements

- `alter table lessons add column if not exists bunny_video_id text;`


## Migration `005_lesson_materials.sql`

### Source

```sql
-- Lesson materials (non-video files) stored as JSON refs to Supabase Storage
alter table lessons add column if not exists materials jsonb default '[]'::jsonb;
```

### Alter statements

- `alter table lessons add column if not exists materials jsonb default '[]'::jsonb;`


## Effective `lessons` columns (after 001–005)

| Column | Type / default | Meaning |
|--------|----------------|---------|
| `id` | text PK | Lesson id |
| `chapter_id` | text FK → chapters | Parent chapter |
| `name` / `name_ar` | text | Bilingual title |
| `description` | text | Summary |
| `content` | text | Body / HTML-ish content |
| `order` | int | Sequence within chapter |
| `status` | text | Draft / Published |
| `duration_minutes` | int | Estimated duration |
| `type` | text default Video | Lesson type label |
| `youtube` | text | Legacy YouTube field (prefer Bunny) |
| `test_id` | text | Optional linked test |
| `bunny_video_id` | text | Hosted video GUID |
| `materials` | jsonb `[]` | Non-video file refs in Storage |
| `created_at` / `updated_at` | timestamptz | Audit |

## Indexes (001 + 002)

- `idx_courses_community` on `courses(community_id)`
- `idx_chapters_course` on `chapters(course_id)`
- `idx_lessons_chapter` on `lessons(chapter_id)`
- `idx_questions_test` on `test_questions(test_id)`
- `idx_memberships_profile` on `community_memberships(profile_id)`
- `idx_live_starts` on `live_classes(starts_at)`
- `idx_click_events_profile_created` on `click_events(profile_id, created_at desc)`
- `idx_click_events_event_target` on `click_events(event, target_type, target_id)`

## RLS notes

Demo BFF uses the **service role** and enforces authorization in FastAPI. Do not expose the service role to browsers. If enabling direct Supabase client access later, add RLS policies per table; current architecture keeps Postgres behind the BFF.

## Cascade / delete behavior

- Deleting a community cascades courses (and further chapter/lesson trees via FKs).
- Deleting a profile cascades memberships, lesson_progress, test_submissions.
- `demo_accounts.profile_id` is `ON DELETE SET NULL` toward profiles; CMS user delete removes both account and profile deliberately in `users.py`.

## How the BFF applies schema

- On startup, `ensure_schema()` connects with `DATABASE_URL` when set.
- It tracks applied files in `schema_migrations` so cold starts do **not** re-run every `.sql` file.
- New `.sql` files under `supabase/migrations/` are applied once, then recorded.
- Seed runs only when `communities` is empty (`seed_if_empty`).

See also [15-PERFORMANCE.md](./15-PERFORMANCE.md) for free-tier latency notes.


---

<!-- source: docs/04-BACKEND.md -->

# 04 — Backend

FastAPI BFF (`backend/server.py`) titled **Markaz Al Salam Demo API** version `1.0.0`.

## Application bootstrap

- Loads root `.env` then `backend/.env`.
- CORS: localhost:3000 (CMS), localhost:3001 (student), plus `CORS_ORIGINS`.
- Prefer same-origin `/api` via CRA `setupProxy.js` in local dev.
- Startup: `ensure_schema()`, optional materials bucket ensure, warm Supabase client, `seed_if_empty()`.

## Router registration (`server.py`)

| Router module | Prefix | Responsibility |
|---------------|--------|----------------|
| `auth` | `/api` | Demo login / JWT |
| `me` | `/api` | Current profile |
| `communities` | `/api` | Communities CRUD + join |
| `courses` | `/api` | Courses CRUD + context |
| `chapters` | `/api` | Chapters CRUD + context |
| `lessons` | `/api` | Lessons CRUD + context |
| `tests` | `/api` | Tests, questions, submit |
| `live` | `/api` | Live classes |
| `progress` | `/api` | Lesson completion / progress |
| `events` | `/api` | Click / engagement events |
| `bunny` | `/api` | Bunny Stream proxy |
| `storage` | `/api` | Materials upload (S3) |
| `users` | `/api` | Students/admins list + delete |
| `stubs` | `/api` | Remaining stub endpoints |

## Core modules

### `app/db.py`

- Builds Supabase client from `SUPABASE_URL` + service role key.
- `ensure_schema()` applies idempotent checks / columns needed for demo.
- `seed_if_empty()` delegates to `seed.py` when communities table empty.
- `sb_execute` / `sb_one(..., build=...)` retry transient disconnects and reset the cached client.
- Transient network failures are re-raised (not treated as empty/404).

### `app/auth_utils.py`

- Issues and verifies demo JWTs (`DEMO_JWT_SECRET`).
- Dependencies: `require_user`, `require_admin`, optional student guards.
- Token carries profile id, email, role (`student` | `admin`).

### `app/bunny.py` + `routes/bunny.py`

- Server-only Bunny Stream library API (create/upload/list/delete/play).
- Keys never exposed via `REACT_APP_*`; CMS calls BFF only.
- UI copy uses generic “video” branding — not “Bunny Stream”.

### `app/storage.py` + `routes/storage.py`

- Materials (PDFs, docs, images) in Supabase Storage via S3-compatible API.
- Env: `SUPABASE_S3_*`, `SUPABASE_STORAGE_BUCKET` (default `materials`).
- Videos stay on Bunny; materials stay on Storage.

### `app/seed.py`

- Seeds demo communities/courses/chapters/lessons/tests and demo accounts when empty.

### `app/query.py`

- Shared helpers for list/filter patterns used by route modules.

### `app/routes/users.py`

- `GET/DELETE /api/students` with community names + progress summary.
- `GET/DELETE /api/admins`; refuses deleting the currently logged-in admin.
- `GET /api/teachers` returns empty list (teachers out of product scope).

### Reliability notes

- Course/community GETs batch chapter and lesson queries to reduce round-trips.
- Lesson save falls back to stored `chapter_id` when CMS omits it.
- Lesson `materials` is always normalized to a JSON array.

## Endpoint index (from OpenAPI)

| Method | Path | Operation ID | Summary |
|--------|------|--------------|---------|
| `GET` | `/api/` | `root_api__get` | Root |
| `GET` | `/api/admins` | `list_admins_api_admins_get` | List Admins |
| `DELETE` | `/api/admins/{profile_id}` | `delete_admin_api_admins__profile_id__delete` | Delete Admin |
| `POST` | `/api/auth/demo-login` | `demo_login_api_auth_demo_login_post` | Demo Login |
| `GET` | `/api/bunny/config` | `get_config_api_bunny_config_get` | Get Config |
| `GET` | `/api/bunny/statistics` | `library_statistics_api_bunny_statistics_get` | Library Statistics |
| `POST` | `/api/bunny/upload` | `create_and_upload_api_bunny_upload_post` | Create And Upload |
| `GET` | `/api/bunny/videos` | `list_videos_api_bunny_videos_get` | List Videos |
| `POST` | `/api/bunny/videos` | `create_video_api_bunny_videos_post` | Create Video |
| `DELETE` | `/api/bunny/videos/{video_id}` | `delete_video_api_bunny_videos__video_id__delete` | Delete Video |
| `GET` | `/api/bunny/videos/{video_id}` | `get_video_api_bunny_videos__video_id__get` | Get Video |
| `GET` | `/api/bunny/videos/{video_id}/play` | `play_info_api_bunny_videos__video_id__play_get` | Play Info |
| `POST` | `/api/bunny/videos/{video_id}/upload` | `upload_video_api_bunny_videos__video_id__upload_post` | Upload Video |
| `GET` | `/api/chapters` | `list_chapters_api_chapters_get` | List Chapters |
| `DELETE` | `/api/chapters/{chapter_id}` | `delete_chapter_api_chapters__chapter_id__delete` | Delete Chapter |
| `GET` | `/api/chapters/{chapter_id}` | `get_chapter_api_chapters__chapter_id__get` | Get Chapter |
| `GET` | `/api/chapters/{chapter_id}/context` | `chapter_context_api_chapters__chapter_id__context_get` | Chapter Context |
| `POST` | `/api/chapters/{chapter_id}/save` | `save_chapter_api_chapters__chapter_id__save_post` | Save Chapter |
| `GET` | `/api/communities` | `list_communities_api_communities_get` | List Communities |
| `DELETE` | `/api/communities/{community_id}` | `delete_community_api_communities__community_id__delete` | Delete Community |
| `GET` | `/api/communities/{community_id}` | `get_community_api_communities__community_id__get` | Get Community |
| `GET` | `/api/communities/{community_id}/context` | `community_context_api_communities__community_id__context_get` | Community Context |
| `POST` | `/api/communities/{community_id}/join` | `join_community_api_communities__community_id__join_post` | Join Community |
| `POST` | `/api/communities/{community_id}/save` | `save_community_api_communities__community_id__save_post` | Save Community |
| `GET` | `/api/courses` | `list_courses_api_courses_get` | List Courses |
| `DELETE` | `/api/courses/{course_id}` | `delete_course_api_courses__course_id__delete` | Delete Course |
| `GET` | `/api/courses/{course_id}` | `get_course_api_courses__course_id__get` | Get Course |
| `GET` | `/api/courses/{course_id}/context` | `course_context_api_courses__course_id__context_get` | Course Context |
| `POST` | `/api/courses/{course_id}/save` | `save_course_api_courses__course_id__save_post` | Save Course |
| `POST` | `/api/events/click` | `track_click_api_events_click_post` | Track Click |
| `GET` | `/api/grading/pending` | `grading_pending_api_grading_pending_get` | Grading Pending |
| `GET` | `/api/grading/stats` | `grading_stats_api_grading_stats_get` | Grading Stats |
| `GET` | `/api/health` | `health_api_health_get` | Health |
| `GET` | `/api/invites` | `invites_api_invites_get` | Invites |
| `GET` | `/api/lessons` | `list_lessons_api_lessons_get` | List Lessons |
| `DELETE` | `/api/lessons/{lesson_id}` | `delete_lesson_api_lessons__lesson_id__delete` | Delete Lesson |
| `GET` | `/api/lessons/{lesson_id}` | `get_lesson_api_lessons__lesson_id__get` | Get Lesson |
| `GET` | `/api/lessons/{lesson_id}/context` | `lesson_context_api_lessons__lesson_id__context_get` | Lesson Context |
| `POST` | `/api/lessons/{lesson_id}/save` | `save_lesson_api_lessons__lesson_id__save_post` | Save Lesson |
| `GET` | `/api/live-classes` | `list_live_classes_api_live_classes_get` | List Live Classes |
| `DELETE` | `/api/live-classes/{class_id}` | `delete_live_class_api_live_classes__class_id__delete` | Delete Live Class |
| `GET` | `/api/live-classes/{class_id}` | `get_live_class_api_live_classes__class_id__get` | Get Live Class |
| `PUT` | `/api/live-classes/{class_id}` | `save_live_class_api_live_classes__class_id__put` | Save Live Class |
| `POST` | `/api/live-classes/{class_id}/status` | `update_status_api_live_classes__class_id__status_post` | Update Status |
| `GET` | `/api/me` | `get_me_api_me_get` | Get Me |
| `PATCH` | `/api/me` | `patch_me_api_me_patch` | Patch Me |
| `DELETE` | `/api/media` | `delete_media_api_media_delete` | Delete Media |
| `GET` | `/api/media` | `list_media_api_media_get` | List Media |
| `POST` | `/api/media/upload` | `upload_media_api_media_upload_post` | Upload Media |
| `GET` | `/api/overview/stats` | `overview_stats_api_overview_stats_get` | Overview Stats |
| `GET` | `/api/progress` | `get_progress_api_progress_get` | Get Progress |
| `GET` | `/api/progress/course/{course_id}` | `course_progress_api_progress_course__course_id__get` | Course Progress |
| `POST` | `/api/progress/lessons/complete` | `complete_lesson_api_progress_lessons_complete_post` | Complete Lesson |
| `GET` | `/api/settings` | `settings_api_settings_get` | Settings |
| `POST` | `/api/settings` | `save_settings_api_settings_post` | Save Settings |
| `GET` | `/api/storage/config` | `storage_config_api_storage_config_get` | Storage Config |
| `GET` | `/api/students` | `list_students_api_students_get` | List Students |
| `DELETE` | `/api/students/{profile_id}` | `delete_student_api_students__profile_id__delete` | Delete Student |
| `GET` | `/api/teachers` | `list_teachers_api_teachers_get` | List Teachers |
| `GET` | `/api/tests` | `list_tests_api_tests_get` | List Tests |
| `GET` | `/api/tests/{test_id}` | `get_test_api_tests__test_id__get` | Get Test |
| `GET` | `/api/tests/{test_id}/context` | `test_context_api_tests__test_id__context_get` | Test Context |
| `POST` | `/api/tests/{test_id}/save` | `save_test_api_tests__test_id__save_post` | Save Test |
| `POST` | `/api/tests/{test_id}/submit` | `submit_test_api_tests__test_id__submit_post` | Submit Test |
| `POST` | `/api/translate` | `translate_api_translate_post` | Translate |

## Health & root

- `GET /api/` → `{ message, store: "supabase" }`
- `GET /api/health` → `{ ok, detail }` (probes `communities` table)

## Auth model

1. Client posts email/password to `/api/auth/demo-login`.
2. BFF verifies `demo_accounts.password_hash`, loads `profiles`.
3. Returns JWT + user payload; frontends store token in localStorage.
4. Subsequent requests send `Authorization: Bearer …`.

## Content hierarchy

```
communities
  └── courses
        └── chapters
              ├── lessons (bunny_video_id, materials[])
              └── tests (via test_id / test_questions)
```

## Sequential unlock & progress

- Student progress stored in `lesson_progress` (unique profile+course+lesson).
- Completing a lesson unlocks the next published lesson in order within the course outline.
- Course progress endpoints aggregate completed vs available lessons.

## Stub vs real

- People (students/admins) are real (`users.py`).
- Invites / teacher assignment / access-code stubs may still exist in `stubs.py` for compatibility; CMS People UI no longer surfaces teachers/invites.


---

<!-- source: docs/04b-ROUTE-HANDBOOK.md -->

# 04b — Route handbook (handlers only)

Excerpts of FastAPI handlers under `backend/app` (decorator + signature + short body).
Full modules live in the repo — this volume does not re-embed entire files.

## `backend/app/routes/auth.py`

### `demo_login`

```python
@router.post("/auth/demo-login")
def demo_login(body: DemoLoginBody):

    email = body.email.strip().lower()
    password = body.password
    if not email or not password:
        raise HTTPException(400, "Email and password required")

    role = (body.role or "student").strip().lower()
    if role not in ("student", "admin"):
        role = "student"

    sb = get_sb()
    found = sb.table("demo_accounts").select("*").eq("email", email).limit(1).execute()
    rows = found.data or []

    if rows:
        account = rows[0]
        if not verify_password(password, account["password_hash"]):
            raise HTTPException(
                401,
                "Wrong password for this demo account. Use the same password you chose last time.",
            )
        profile_id = account["profile_id"]
        profile = sb.table("profiles").select("*").eq("id", profile_id).single().execute().data
        token = make_token(profile_id=profile_id, role=account["role"], email=email)
        memberships = (
            sb.table("community_memberships")
            .select("community_id,status")
            .eq("profile_id", profile_id)
            .execute()
            .data
            or []
        )
        return {
            "token": token,
            "profile": profile,
```

## `backend/app/routes/bunny.py`

### `get_config`

```python
@router.get("/config")
def get_config():

    return bunny.public_config()


```

### `list_videos`

```python
@router.get("/videos")
async def list_videos(
    page: int = Query(1, ge=1),
    itemsPerPage: int = Query(24, ge=1, le=100),
    search: str = Query(""),
    orderBy: str = Query("date"),
    _admin: dict = Depends(require_admin),
):

    lid = bunny.library_id()
    data = await bunny.stream_request(
        "GET",
        f"/library/{lid}/videos",
        params={
            "page": page,
            "itemsPerPage": itemsPerPage,
            "search": search or "",
            "orderBy": orderBy,
        },
        readonly=True,
    )
    items = [bunny.enrich_video(v) for v in (data.get("items") or [])]
    return {
        "totalItems": data.get("totalItems") or 0,
        "currentPage": data.get("currentPage") or page,
        "itemsPerPage": data.get("itemsPerPage") or itemsPerPage,
        "items": items,
    }


```

### `get_video`

```python
@router.get("/videos/{video_id}")
async def get_video(video_id: str, _admin: dict = Depends(require_admin)):

    lid = bunny.library_id()
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


```

### `create_video`

```python
@router.post("/videos")
async def create_video(body: CreateVideoBody, _admin: dict = Depends(require_admin)):

    lid = bunny.library_id()
    payload: dict = {"title": body.title.strip()}
    if body.collectionId:
        payload["collectionId"] = body.collectionId
    data = await bunny.stream_request("POST", f"/library/{lid}/videos", json_body=payload)
    return bunny.enrich_video(data)


```

### `upload_video`

```python
@router.post("/videos/{video_id}/upload")
async def upload_video(
    video_id: str,
    file: UploadFile = File(...),
    _admin: dict = Depends(require_admin),
):

    lid = bunny.library_id()
    content = await file.read()
    await bunny.stream_request(
        "PUT",
        f"/library/{lid}/videos/{video_id}",
        content=content,
        content_type=file.content_type or "application/octet-stream",
        timeout=300.0,
    )
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


```

### `create_and_upload`

```python
@router.post("/upload")
async def create_and_upload(
    title: str = Form(...),
    file: UploadFile = File(...),
    _admin: dict = Depends(require_admin),
):

    """Create a video object then upload the binary in one step."""
    lid = bunny.library_id()
    created = await bunny.stream_request(
        "POST",
        f"/library/{lid}/videos",
        json_body={"title": title.strip() or (file.filename or "Untitled")},
    )
    video_id = created.get("guid")
    if not video_id:
        return {"ok": False, "detail": "Create succeeded but no guid returned", "created": created}
    content = await file.read()
    await bunny.stream_request(
        "PUT",
        f"/library/{lid}/videos/{video_id}",
        content=content,
        content_type=file.content_type or "application/octet-stream",
        timeout=300.0,
    )
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


```

### `delete_video`

```python
@router.delete("/videos/{video_id}")
async def delete_video(video_id: str, _admin: dict = Depends(require_admin)):

    lid = bunny.library_id()
    await bunny.stream_request("DELETE", f"/library/{lid}/videos/{video_id}")
    return {"ok": True, "id": video_id}


```

### `library_statistics`

```python
@router.get("/statistics")
async def library_statistics(
    dateFrom: Optional[str] = None,
    dateTo: Optional[str] = None,
    hourly: bool = False,
    videoGuid: Optional[str] = None,
    _admin: dict = Depends(require_admin),
):

    """Bunny Stream analytics — views, watch time, countries, engagement."""
    lid = bunny.library_id()
    params: dict = {"hourly": str(hourly).lower()}
    if dateFrom:
        params["dateFrom"] = dateFrom
    if dateTo:
        params["dateTo"] = dateTo
    if videoGuid:
        params["videoGuid"] = videoGuid
    data = await bunny.stream_request(
        "GET",
        f"/library/{lid}/statistics",
        params=params,
        readonly=True,
    )
    return {
        "libraryId": lid,
        "videoGuid": videoGuid,
        "hourly": hourly,
        "viewsChart": data.get("viewsChart") or {},
        "watchTimeChart": data.get("watchTimeChart") or {},
        "countryViewCounts": data.get("countryViewCounts") or {},
        "countryWatchTime": data.get("countryWatchTime") or {},
        "engagementScore": data.get("engagementScore"),
    }


```

### `play_info`

```python
@router.get("/videos/{video_id}/play")
async def play_info(video_id: str):

    """Public play URLs for embed (no secret keys)."""
    return {
        "videoId": video_id,
        "libraryId": bunny.library_id(),
        "embedUrl": bunny.embed_url(video_id),
        "embedUrlHeatmap": bunny.embed_url(video_id, heatmap=True),
        "thumbnailUrl": bunny.thumbnail_url(video_id),
        "hlsUrl": f"https://{bunny.cdn_hostname()}/{video_id}/playlist.m3u8"
        if bunny.cdn_hostname()
        else None,
    }
```

## `backend/app/routes/chapters.py`

### `list_chapters`

```python
@router.get("/chapters")
def list_chapters(course_id: Optional[str] = Query(None)):

    sb = get_sb()
    q = sb.table("chapters").select("*").order("order")
    if course_id:
        q = q.eq("course_id", course_id)
    return q.execute().data or []


```

### `get_chapter`

```python
@router.get("/chapters/{chapter_id}")
def get_chapter(chapter_id: str):

    sb = get_sb()
    doc = sb_one(sb.table("chapters").select("*").eq("id", chapter_id))
    if not doc:
        raise HTTPException(404, "Chapter not found")
    lessons = (
        sb.table("lessons").select("*").eq("chapter_id", chapter_id).order("order").execute().data or []
    )
    test = None
    if doc.get("test_id"):
        test = sb_one(sb.table("tests").select("*").eq("id", doc["test_id"]))
    return {**doc, "lessons": lessons, "test": test}


```

### `chapter_context`

```python
@router.get("/chapters/{chapter_id}/context")
def chapter_context(chapter_id: str, course_id: Optional[str] = Query(None)):

    sb = get_sb()
    if chapter_id in ("new", "create"):
        if not course_id:
            raise HTTPException(400, "course_id is required for a new chapter")
        course = sb_one(sb.table("courses").select("*").eq("id", course_id))
        if not course:
            raise HTTPException(404, "Course not found")
        chapter = {
            "id": "new",
            "course_id": course_id,
            "name": "",
            "description": "",
            "status": "Draft",
            "color": "green",
            "order": 1,
            "lessons": [],
            "test": None,
        }
        return {"chapter": chapter, "lessons": [], "course": course, "test": None}
    doc = get_chapter(chapter_id)
    course = None
    if doc.get("course_id"):
        course = sb_one(sb.table("courses").select("*").eq("id", doc["course_id"]))
    elif course_id:
        course = sb_one(sb.table("courses").select("*").eq("id", course_id))
    return {
        "chapter": doc,
        "lessons": doc.get("lessons") or [],
        "course": course,
        "test": doc.get("test"),
        "community": None,
        "availableTests": [],
    }

```

### `save_chapter`

```python
@router.post("/chapters/{chapter_id}/save")
def save_chapter(chapter_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    course_id = body.course_id or payload.get("course_id")
    if not course_id:
        raise HTTPException(400, "course_id required")
    rid = chapter_id if chapter_id not in ("new", "create") else f"ch-{uuid.uuid4().hex[:10]}"
    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"
    row = {
        "id": rid,
        "course_id": course_id,
        "name": payload.get("name") or "Untitled chapter",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "description": payload.get("description") or "",
        "description_ar": payload.get("description_ar"),
        "color": payload.get("color") or "green",
        "order": int(payload.get("order") or 1),
        "status": status,
        "test_attached": bool(payload.get("test_attached") or payload.get("testAttached")),
        "test_id": payload.get("test_id") or payload.get("testId"),
    }
    existing = sb_one(sb.table("chapters").select("id").eq("id", rid))
    if existing:
        saved = sb.table("chapters").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("chapters").insert(row).execute().data[0]
    return saved


```

### `delete_chapter`

```python
@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("chapters").select("id").eq("id", chapter_id))
    if not existing:
        raise HTTPException(404, "Chapter not found")
    sb.table("chapters").delete().eq("id", chapter_id).execute()
    return {"ok": True, "id": chapter_id}
```

## `backend/app/routes/communities.py`

### `list_communities`

```python
@router.get("/communities")
def list_communities(user: Optional[dict] = Depends(optional_user)):

    sb = get_sb()
    rows = sb.table("communities").select("*").order("name").execute().data or []
    suggested = []
    memberships = set()
    if user:
        profile = sb.table("profiles").select("*").eq("id", user["profile_id"]).single().execute().data
        ms = (
            sb.table("community_memberships")
            .select("community_id,status")
            .eq("profile_id", user["profile_id"])
            .execute()
            .data
            or []
        )
        memberships = {m["community_id"]: m["status"] for m in ms}
        ranked = sorted(rows, key=lambda c: _suggest_score(profile, c), reverse=True)
        suggested = [c["id"] for c in ranked if _suggest_score(profile, c) >= 3][:6]
        for c in rows:
            ok, reason = _can_join(profile, c)
            c["can_join"] = ok
            c["join_blocked_reason"] = None if ok else reason
            c["membership_status"] = memberships.get(c["id"])
            c["suggested"] = c["id"] in suggested
    return {"communities": rows, "suggested_ids": suggested}


```

### `get_community`

```python
@router.get("/communities/{community_id}")
def get_community(community_id: str):

    doc = sb_one(
        build=lambda: get_sb().table("communities").select("*").eq("id", community_id)
    )
    if not doc:
        raise HTTPException(404, "Community not found")
    courses = (
        sb_execute(
            lambda: get_sb()
            .table("courses")
            .select("*")
            .eq("community_id", community_id)
            .order("order")
        ).data
        or []
    )
    course_ids = [c["id"] for c in courses]
    chapters_by_course: dict[str, list] = {cid: [] for cid in course_ids}
    if course_ids:
        all_chapters = (
            sb_execute(
                lambda: get_sb()
                .table("chapters")
                .select("id,course_id")
                .in_("course_id", course_ids)
            ).data
            or []
        )
        for ch in all_chapters:
            chapters_by_course.setdefault(ch["course_id"], []).append(ch)

    chapter_ids = [ch["id"] for chs in chapters_by_course.values() for ch in chs]
    lessons_by_chapter: dict[str, list] = {cid: [] for cid in chapter_ids}
    if chapter_ids:
        all_lessons = (
```

### `community_context`

```python
@router.get("/communities/{community_id}/context")
def community_context(community_id: str):

    return get_community(community_id)


```

### `save_community`

```python
@router.post("/communities/{community_id}/save")
def save_community(community_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    cid = community_id if community_id not in ("new", "create") else _slug(payload.get("name") or "community")
    row = {
        "id": cid,
        "name": payload.get("name") or "Untitled",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "language": payload.get("language") or "English",
        "gender": payload.get("gender") or "Mixed",
        "icon": payload.get("icon") or "mosque",
        "color": payload.get("color") or "green",
        "description": payload.get("description") or "",
        "description_ar": payload.get("description_ar") or payload.get("descriptionAr"),
        "for_converts": bool(payload.get("for_converts") or payload.get("forConverts")),
        # Join is automatic for eligible students — approval queue removed.
        "approval_required": False,
        "invite_link": payload.get("invite_link")
        or f"https://markazalsalam.academy/join/{cid}",
        "status": payload.get("status") or "Published",
    }
    existing = sb_one(sb.table("communities").select("id").eq("id", cid))
    if existing:
        saved = sb.table("communities").update(row).eq("id", cid).execute().data[0]
    else:
        saved = sb.table("communities").insert(row).execute().data[0]
    return saved


```

### `delete_community`

```python
@router.delete("/communities/{community_id}")
def delete_community(community_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("communities").select("id").eq("id", community_id))
    if not existing:
        raise HTTPException(404, "Community not found")
    sb.table("communities").delete().eq("id", community_id).execute()
    return {"ok": True, "id": community_id}


```

### `join_community`

```python
@router.post("/communities/{community_id}/join")
def join_community(community_id: str, user: dict = Depends(current_user)):

    sb = get_sb()
    community = sb_one(sb.table("communities").select("*").eq("id", community_id))
    if not community:
        raise HTTPException(404, "Community not found")
    profile = sb.table("profiles").select("*").eq("id", user["profile_id"]).single().execute().data
    ok, reason = _can_join(profile, community)
    if not ok:
        raise HTTPException(403, reason)

    # Automatic join for eligible students (gender / audience rules only).
    status = "joined"
    existing = sb_one(
        sb.table("community_memberships")
        .select("*")
        .eq("profile_id", user["profile_id"])
        .eq("community_id", community_id)
    )
    if existing:
        # Promote any legacy pending/rejected rows to joined.
        if existing.get("status") != "joined":
            updated = (
                sb.table("community_memberships")
                .update({"status": status})
                .eq("id", existing["id"])
                .execute()
            )
            data = sb_data(updated) or []
            return data[0] if data else {**existing, "status": status}
        return existing

    inserted = (
        sb.table("community_memberships")
        .insert(
            {
```

## `backend/app/routes/courses.py`

### `list_courses`

```python
@router.get("/courses")
def list_courses(community_id: Optional[str] = Query(None)):

    def build():
        q = get_sb().table("courses").select("*").order("order")
        if community_id:
            q = q.eq("community_id", community_id)
        return q

    return sb_execute(build).data or []


```

### `get_course`

```python
@router.get("/courses/{course_id}")
def get_course(course_id: str):

    doc = sb_one(build=lambda: get_sb().table("courses").select("*").eq("id", course_id))
    if not doc:
        raise HTTPException(404, "Course not found")
    chapters = (
        sb_execute(
            lambda: get_sb()
            .table("chapters")
            .select("*")
            .eq("course_id", course_id)
            .order("order")
        ).data
        or []
    )
    chapter_ids = [ch["id"] for ch in chapters]
    tests_by_chapter: dict[str, dict] = {}
    if chapter_ids:
        linked = (
            sb_execute(
                lambda: get_sb()
                .table("tests")
                .select("id,chapter_id,name,name_ar,status")
                .in_("chapter_id", chapter_ids)
            ).data
            or []
        )
        for t in linked:
            cid = t.get("chapter_id")
            if not cid:
                continue
            prev = tests_by_chapter.get(cid)
            if not prev or str(t.get("status") or "").lower() == "published":
                tests_by_chapter[cid] = t
        by_course = (
            sb_execute(
```

### `course_context`

```python
@router.get("/courses/{course_id}/context")
def course_context(course_id: str, community_id: Optional[str] = Query(None)):

    sb = get_sb()
    if course_id in ("new", "create"):
        if not community_id:
            raise HTTPException(400, "community_id is required for a new course")
        community = sb_one(sb.table("communities").select("*").eq("id", community_id))
        if not community:
            raise HTTPException(404, "Community not found")
        course = {
            "id": "new",
            "community_id": community_id,
            "name": "",
            "description": "",
            "status": "Draft",
            "teacher_id": None,
            "pass_mark": 70,
            "color": "green",
            "icon": "book-open",
            "chapters": [],
        }
        return {
            "course": course,
            "chapters": [],
            "community": community,
            "teachers": [],
        }

    doc = get_course(course_id)
    community = None
    cid = community_id or doc.get("community_id")
    if cid:
        community = sb_one(sb.table("communities").select("*").eq("id", cid))
    chapters = doc.get("chapters") or []
    return {
        "course": doc,
```

### `save_course`

```python
@router.post("/courses/{course_id}/save")
def save_course(course_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    cid = body.community_id or payload.get("community_id")
    if not cid:
        raise HTTPException(400, "community_id required")
    rid = course_id if course_id not in ("new", "create") else f"co-{uuid.uuid4().hex[:10]}"
    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"
    row = {
        "id": rid,
        "community_id": cid,
        "name": payload.get("name") or "Untitled course",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "description": payload.get("description") or "",
        "color": payload.get("color") or "green",
        "status": status,
        "icon": payload.get("icon") or "book-open",
        "pass_mark": int(payload.get("pass_mark") or payload.get("passMark") or 70),
        "order": int(payload.get("order") or 1),
    }
    existing = sb_one(sb.table("courses").select("id").eq("id", rid))
    if existing:
        saved = sb.table("courses").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("courses").insert(row).execute().data[0]
    return saved


```

### `delete_course`

```python
@router.delete("/courses/{course_id}")
def delete_course(course_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("courses").select("id").eq("id", course_id))
    if not existing:
        raise HTTPException(404, "Course not found")
    sb.table("courses").delete().eq("id", course_id).execute()
    return {"ok": True, "id": course_id}
```

## `backend/app/routes/events.py`

### `track_click`

```python
@router.post("/events/click")
def track_click(body: ClickBody, user: dict = Depends(current_user)):

    sb = get_sb()
    row = {
        "profile_id": user["profile_id"],
        "event": body.event.strip()[:80],
        "target_type": (body.target_type or None),
        "target_id": (body.target_id or None),
        "path": (body.path or None),
        "meta": body.meta or {},
    }
    inserted = sb.table("click_events").insert(row).execute()
    data = sb_data(inserted) or []
    return data[0] if data else row
```

## `backend/app/routes/lessons.py`

### `list_lessons`

```python
@router.get("/lessons")
def list_lessons(chapter_id: Optional[str] = Query(None)):

    sb = get_sb()
    q = sb.table("lessons").select("*").order("order")
    if chapter_id:
        q = q.eq("chapter_id", chapter_id)
    return q.execute().data or []


```

### `get_lesson`

```python
@router.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str):

    doc = sb_one(build=lambda: get_sb().table("lessons").select("*").eq("id", lesson_id))
    if not doc:
        raise HTTPException(404, "Lesson not found")
    return _public_lesson(doc)


```

### `lesson_context`

```python
@router.get("/lessons/{lesson_id}/context")
def lesson_context(lesson_id: str, chapter_id: Optional[str] = Query(None)):

    if lesson_id in ("new", "create"):
        if not chapter_id:
            raise HTTPException(400, "chapter_id is required for a new lesson")
        chapter = sb_one(
            build=lambda: get_sb().table("chapters").select("*").eq("id", chapter_id)
        )
        if not chapter:
            raise HTTPException(404, "Chapter not found")
        course_id = chapter["course_id"]
        course = sb_one(
            build=lambda: get_sb().table("courses").select("*").eq("id", course_id)
        )
        lesson = {
            "id": "new",
            "chapter_id": chapter_id,
            "name": "",
            "type": "Video",
            "status": "Draft",
            "bunny_video_id": "",
            "materials": [],
            "description": "",
            "content": "",
            "test_id": chapter.get("test_id"),
        }
        test = None
        tid = chapter.get("test_id")
        if tid:
            test = sb_one(build=lambda tid=tid: get_sb().table("tests").select("*").eq("id", tid))
        return {"lesson": lesson, "chapter": chapter, "course": course, "test": test}

    lesson = sb_one(build=lambda: get_sb().table("lessons").select("*").eq("id", lesson_id))
    if not lesson:
        raise HTTPException(404, "Lesson not found")
    lesson = _public_lesson(lesson)
```

### `save_lesson`

```python
@router.post("/lessons/{lesson_id}/save")
def save_lesson(lesson_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    payload = dict(body.payload or {})
    rid = lesson_id if lesson_id not in ("new", "create") else f"l-{uuid.uuid4().hex[:10]}"
    existing = sb_one(
        build=lambda: get_sb().table("lessons").select("id,chapter_id").eq("id", rid)
    )

    chapter_id = (
        body.chapter_id
        or payload.get("chapter_id")
        or (existing or {}).get("chapter_id")
    )
    if not chapter_id:
        raise HTTPException(400, "chapter_id required")
    if not sb_one(
        build=lambda: get_sb().table("chapters").select("id").eq("id", chapter_id)
    ):
        raise HTTPException(404, "Chapter not found")

    status = "Published" if body.action == "publish" else (payload.get("status") or "Draft")
    row = _lesson_row(payload, chapter_id=chapter_id, rid=rid, status=status)

    if existing:
        result = sb_execute(lambda: get_sb().table("lessons").update(row).eq("id", rid))
    else:
        result = sb_execute(lambda: get_sb().table("lessons").insert(row))
    data = sb_data(result) or []
    if not data:
        raise HTTPException(500, "Could not save lesson")
    return _public_lesson(data[0])


```

### `delete_lesson`

```python
@router.delete("/lessons/{lesson_id}")
def delete_lesson(lesson_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("lessons").select("id").eq("id", lesson_id))
    if not existing:
        raise HTTPException(404, "Lesson not found")
    sb.table("lessons").delete().eq("id", lesson_id).execute()
    return {"ok": True, "id": lesson_id}
```

## `backend/app/routes/live.py`

### `list_live_classes`

```python
@router.get("/live-classes")
def list_live_classes(user: Optional[dict] = Depends(optional_user)):

    sb = get_sb()
    rows = sb.table("live_classes").select("*").order("starts_at").execute().data or []
    if user:
        profile = (
            sb.table("profiles").select("gender").eq("id", user["profile_id"]).single().execute().data
        )
        pg = (profile.get("gender") or "male").lower()
        filtered = []
        for r in rows:
            aud = r.get("audience") or "Mixed"
            if aud == "Women Only" and pg != "female":
                continue
            if aud == "Men Only" and pg != "male":
                continue
            filtered.append(_public_live_row(r))
        return filtered
    return [_public_live_row(r) for r in rows]


```

### `get_live_class`

```python
@router.get("/live-classes/{class_id}")
def get_live_class(class_id: str):

    sb = get_sb()
    doc = sb.table("live_classes").select("*").eq("id", class_id).maybe_single().execute().data
    if not doc:
        raise HTTPException(404, "Class not found")
    return _public_live_row(doc)


```

### `save_live_class`

```python
@router.put("/live-classes/{class_id}")
def save_live_class(class_id: str, payload: dict[str, Any], _admin: dict = Depends(require_admin)):

    sb = get_sb()
    rid = class_id if class_id not in ("new", "create") else f"live-{uuid.uuid4().hex[:10]}"

    community_id = payload.get("community_id") or payload.get("communityId")
    audience = payload.get("audience") or payload.get("gender")
    if not audience and community_id:
        community = (
            sb.table("communities").select("gender").eq("id", community_id).maybe_single().execute().data
        )
        audience = (community or {}).get("gender") or "Mixed"

    teacher_id = payload.get("teacher_id")
    teacher_name = payload.get("teacher_name") or payload.get("teacherName")
    if teacher_id and not teacher_name:
        teacher = sb.table("teachers").select("name").eq("id", teacher_id).maybe_single().execute().data
        if not teacher:
            teacher = (
                sb.table("profiles")
                .select("display_name")
                .eq("id", teacher_id)
                .maybe_single()
                .execute()
                .data
            )
        teacher_name = (teacher or {}).get("name") or (teacher or {}).get("display_name")

    starts_at = _derive_starts_at(payload)
    ends_at = _derive_ends_at(payload, starts_at)
    meeting_url = (
        payload.get("meeting_url")
        or payload.get("meetingUrl")
        or payload.get("meeting_link")
        or payload.get("meetingLink")
        or ""
```

### `delete_live_class`

```python
@router.delete("/live-classes/{class_id}")
def delete_live_class(class_id: str, _admin: dict = Depends(require_admin)):

    get_sb().table("live_classes").delete().eq("id", class_id).execute()
    return {"ok": True}


class StatusBody(BaseModel):
    status: str


```

### `update_status`

```python
@router.post("/live-classes/{class_id}/status")
def update_status(class_id: str, body: StatusBody, _admin: dict = Depends(require_admin)):

    saved = (
        get_sb()
        .table("live_classes")
        .update({"status": _title_status(body.status).lower()})
        .eq("id", class_id)
        .execute()
        .data[0]
    )
    return _public_live_row(saved)
```

## `backend/app/routes/me.py`

### `get_me`

```python
@router.get("/me")
def get_me(user: dict = Depends(current_user)):

    sb = get_sb()
    profile = sb.table("profiles").select("*").eq("id", user["profile_id"]).single().execute().data
    memberships = (
        sb.table("community_memberships")
        .select("*, communities(*)")
        .eq("profile_id", user["profile_id"])
        .execute()
        .data
        or []
    )
    locked = bool(profile.get("onboarding_complete"))
    return {
        "profile": profile,
        "role": user["role"],
        "memberships": memberships,
        "segregation_locked": locked,
    }


```

### `patch_me`

```python
@router.patch("/me")
def patch_me(body: MePatch, user: dict = Depends(current_user)):

    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    if "gender" in payload and payload["gender"] not in ("male", "female"):
        payload["gender"] = "male"

    sb = get_sb()
    current = sb_one(sb.table("profiles").select("*").eq("id", user["profile_id"]))
    if not current:
        raise HTTPException(404, "Profile not found")

    # Gender / convert status drive community eligibility — lock after onboarding.
    if current.get("onboarding_complete"):
        for field in SEGREGATION_FIELDS:
            if field not in payload:
                continue
            if payload[field] != current.get(field):
                raise HTTPException(
                    403,
                    "Gender and convert status cannot be changed after profile setup.",
                )
            payload.pop(field, None)

    if not payload:
        return {"profile": current, "segregation_locked": True}

    updated = sb.table("profiles").update(payload).eq("id", user["profile_id"]).execute().data[0]
    return {
        "profile": updated,
        "segregation_locked": bool(updated.get("onboarding_complete")),
    }
```

## `backend/app/routes/progress.py`

### `get_progress`

```python
@router.get("/progress")
def get_progress(user: dict = Depends(current_user)):

    sb = get_sb()
    lessons = (
        sb.table("lesson_progress").select("*").eq("profile_id", user["profile_id"]).execute().data or []
    )
    tests = (
        sb.table("test_submissions").select("*").eq("profile_id", user["profile_id"]).execute().data or []
    )
    started = {row["course_id"] for row in lessons if row.get("course_id")}
    clicks = (
        sb.table("click_events")
        .select("target_id")
        .eq("profile_id", user["profile_id"])
        .eq("event", "start_course")
        .execute()
        .data
        or []
    )
    for row in clicks:
        if row.get("target_id"):
            started.add(row["target_id"])
    return {"lessons": lessons, "tests": tests, "started_courses": sorted(started)}


```

### `complete_lesson`

```python
@router.post("/progress/lessons/complete")
def complete_lesson(body: CompleteLessonBody, user: dict = Depends(current_user)):

    sb = get_sb()
    lesson = sb_one(sb.table("lessons").select("*").eq("id", body.lesson_id))
    if not lesson:
        raise HTTPException(404, "Lesson not found")

    # Sequential gating within chapter: previous lesson must be complete
    siblings = (
        sb.table("lessons")
        .select("id,order")
        .eq("chapter_id", lesson["chapter_id"])
        .order("order")
        .execute()
        .data
        or []
    )
    idx = next((i for i, s in enumerate(siblings) if s["id"] == body.lesson_id), 0)
    if idx > 0:
        prev_id = siblings[idx - 1]["id"]
        prev = sb_one(
            sb.table("lesson_progress")
            .select("id")
            .eq("profile_id", user["profile_id"])
            .eq("course_id", body.course_id)
            .eq("lesson_id", prev_id)
        )
        if not prev:
            raise HTTPException(403, "Complete the previous lesson first.")

    existing = sb_one(
        sb.table("lesson_progress")
        .select("*")
        .eq("profile_id", user["profile_id"])
        .eq("course_id", body.course_id)
        .eq("lesson_id", body.lesson_id)
```

### `course_progress`

```python
@router.get("/progress/course/{course_id}")
def course_progress(course_id: str, user: dict = Depends(current_user)):

    """Return unlock map: lessons sequential; next chapter unlocks when prior chapter lessons done; tests optional."""
    sb = get_sb()
    chapters = (
        sb.table("chapters").select("*").eq("course_id", course_id).order("order").execute().data or []
    )
    progress = (
        sb.table("lesson_progress")
        .select("lesson_id")
        .eq("profile_id", user["profile_id"])
        .eq("course_id", course_id)
        .execute()
        .data
        or []
    )
    done = {p["lesson_id"] for p in progress}
    result_chapters = []
    prev_chapter_complete = True
    # Resolve assessments attached via chapters.test_id or tests.chapter_id
    chapter_ids = [ch["id"] for ch in chapters]
    tests_by_chapter: dict[str, str] = {}
    if chapter_ids:
        for t in (
            sb.table("tests")
            .select("id,chapter_id,status")
            .in_("chapter_id", chapter_ids)
            .execute()
            .data
            or []
        ):
            if t.get("chapter_id"):
                tests_by_chapter[t["chapter_id"]] = t["id"]

    for ch in chapters:
        unlocked = prev_chapter_complete
```

## `backend/app/routes/storage.py`

### `storage_config`

```python
@router.get("/storage/config")
def storage_config():

    return {
        "configured": store.storage_configured(),
        "bucket": store.BUCKET,
        "region": store.REGION,
        "publicBase": store.public_base_url() if store.storage_configured() else None,
        "maxBytes": MAX_BYTES,
        "acceptsVideo": False,
    }


```

### `list_media`

```python
@router.get("/media")
def list_media(limit: int = Query(100, ge=1, le=200), _admin: dict = Depends(require_admin)):

    if not store.storage_configured():
        return []
    return store.list_objects(limit=limit)


```

### `upload_media`

```python
@router.post("/media/upload")
async def upload_media(
    file: UploadFile = File(...),
    community_id: Optional[str] = Form(None),
    course_id: Optional[str] = Form(None),
    lesson_id: Optional[str] = Form(None),
    _admin: dict = Depends(require_admin),
):

    if not store.storage_configured():
        raise HTTPException(503, "File storage is not configured")
    name = file.filename or "file"
    content_type = file.content_type
    store.assert_not_video(name, content_type)
    data = await file.read()
    if not data:
        raise HTTPException(400, "Empty file")
    if len(data) > MAX_BYTES:
        raise HTTPException(400, "File too large (max 25MB)")
    return store.upload_bytes(
        data,
        filename=name,
        content_type=content_type,
        community_id=community_id or None,
        course_id=course_id or None,
        lesson_id=lesson_id or None,
    )


```

### `delete_media`

```python
@router.delete("/media")
def delete_media(path: str = Query(..., min_length=1), _admin: dict = Depends(require_admin)):

    if not store.storage_configured():
        raise HTTPException(503, "File storage is not configured")
    key = unquote(path).lstrip("/")
    store.delete_object(key)
    return {"ok": True, "path": key}
```

## `backend/app/routes/stubs.py`

### `invites`

```python
@router.get("/invites")
def invites(type: str | None = None):

    return []


```

### `grading_pending`

```python
@router.get("/grading/pending")
def grading_pending():

    return []


```

### `grading_stats`

```python
@router.get("/grading/stats")
def grading_stats():

    return {"pending": 0, "graded": 0}


```

### `settings`

```python
@router.get("/settings")
def settings():

    defaults = {
        "academy_defaults": {
            "new_student_approval": False,
            "auto_enroll": True,
            "teacher_approval": True,
            "lesson_preview": False,
        },
        "language": {"primary": "English", "direction": "LTR", "dates_format": "English (United States)"},
        "roles": {
            "new_student_role": "Student",
            "new_teacher_role": "Teacher",
            "teacher_default_perm": "Standard Teacher",
        },
        "integrations": [
            {"name": "Sentry", "status": "Connected", "desc": "Error monitoring active"},
            {"name": "WhatsApp", "status": "Connected", "desc": "Alerts and messages enabled"},
        ],
        "recent_failures": [
            {
                "id": "rf1",
                "issue": "WhatsApp message delivery failed",
                "desc": "Failed to send message to user",
                "env": "Production",
                "when": "Today, 10:32 AM",
            },
            {
                "id": "rf2",
                "issue": "YouTube video not available",
                "desc": "Video ID not found or removed",
                "env": "Production",
                "when": "Yesterday, 6:15 PM",
            },
            {
                "id": "rf3",
```

### `save_settings`

```python
@router.post("/settings")
def save_settings(payload: dict):

    try:
        sb = get_sb()
        sb.table("academy_settings").upsert({"id": "default", "data": payload}).execute()
    except Exception:
        pass
    return payload


```

### `overview_stats`

```python
@router.get("/overview/stats")
def overview_stats():

    try:
        sb = get_sb()
        communities = sb.table("communities").select("id", count="exact").execute()
        courses = sb.table("courses").select("id", count="exact").execute()
        live = sb.table("live_classes").select("id", count="exact").execute()
        lessons = sb.table("lessons").select("id", count="exact").execute()
        c_count = communities.count or 0
        co_count = courses.count or 0
        live_count = live.count or 0
        lesson_count = lessons.count or 0
    except Exception:
        c_count = co_count = live_count = lesson_count = 0
    return {
        "total_students": 1248,
        "students_this_week": 86,
        "active_courses": co_count,
        "courses_this_week": 2,
        "pending_grading": 56,
        "upcoming_classes": live_count,
        "communities": c_count,
        "courses": co_count,
        "students": 1248,
        "live_classes": live_count,
        "lessons": lesson_count,
        "completion_pct": 68,
        "progress_chart": [
            {"day": "Mon", "value": 12},
            {"day": "Tue", "value": 19},
            {"day": "Wed", "value": 24},
            {"day": "Thu", "value": 18},
            {"day": "Fri", "value": 31},
            {"day": "Sat", "value": 27},
            {"day": "Sun", "value": 35},
        ],
```

### `translate`

```python
@router.post("/translate")
def translate(body: dict):

    texts = body.get("texts") or []
    return {"translations": [""] * len(texts)}
```

## `backend/app/routes/tests.py`

### `list_tests`

```python
@router.get("/tests")
def list_tests():

    return get_sb().table("tests").select("*").execute().data or []


```

### `get_test`

```python
@router.get("/tests/{test_id}")
def get_test(test_id: str):

    sb = get_sb()
    doc = sb_one(sb.table("tests").select("*").eq("id", test_id))
    if not doc:
        raise HTTPException(404, "Test not found")
    questions = (
        sb.table("test_questions").select("*").eq("test_id", test_id).order("order").execute().data or []
    )
    return {**doc, "questions": questions}


```

### `test_context`

```python
@router.get("/tests/{test_id}/context")
def test_context(test_id: str):

    if test_id in ("new", "create"):
        return {
            "test": {
                "id": "new",
                "name": "",
                "description": "",
                "pass_mark": 70,
                "grading_mode": "auto",
                "status": "Draft",
                "questions": [],
            },
            "attachment": {
                "community_id": "",
                "course_id": "",
                "chapter_id": "",
                "lesson_id": "",
            },
        }
    doc = get_test(test_id)
    sb = get_sb()
    chapter_id = doc.get("chapter_id")
    course_id = doc.get("course_id")
    lesson_id = None
    # Prefer chapter that points at this test
    ch = None
    if chapter_id:
        ch = sb_one(sb.table("chapters").select("*").eq("id", chapter_id))
    if not ch:
        ch = sb_one(sb.table("chapters").select("*").eq("test_id", test_id))
        if ch:
            chapter_id = ch["id"]
            course_id = course_id or ch.get("course_id")
    les = sb_one(sb.table("lessons").select("id,chapter_id").eq("test_id", test_id))
    if les:
```

### `save_test`

```python
@router.post("/tests/{test_id}/save")
def save_test(test_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    att = payload.get("attachment") if isinstance(payload.get("attachment"), dict) else {}
    chapter_id = payload.get("chapter_id") or payload.get("chapterId") or att.get("chapter_id") or None
    course_id = payload.get("course_id") or payload.get("courseId") or att.get("course_id") or None
    lesson_id = payload.get("lesson_id") or payload.get("lessonId") or att.get("lesson_id") or None

    if not course_id and chapter_id:
        ch = sb_one(sb.table("chapters").select("course_id").eq("id", chapter_id))
        course_id = (ch or {}).get("course_id")

    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"

    rid = test_id if test_id not in ("new", "create") else f"test-{uuid.uuid4().hex[:10]}"
    row = {
        "id": rid,
        "chapter_id": chapter_id,
        "course_id": course_id,
        "name": payload.get("name") or "Untitled test",
        "name_ar": payload.get("name_ar"),
        "description": payload.get("description") or "",
        "pass_mark": int(payload.get("pass_mark") or 70),
        "grading_mode": payload.get("grading_mode") or payload.get("grading_type") or "auto",
        "status": status,
    }
    existing = sb_one(sb.table("tests").select("id").eq("id", rid))
    if existing:
        sb.table("tests").update(row).eq("id", rid).execute()
    else:
```

### `submit_test`

```python
@router.post("/tests/{test_id}/submit")
def submit_test(test_id: str, body: SubmitBody, user: dict = Depends(current_user)):

    sb = get_sb()
    test = get_test(test_id)
    score, passed, _ = _auto_score(test.get("questions") or [], body.answers or {})
    pass_mark = int(test.get("pass_mark") or 70)
    passed = score >= pass_mark
    row = (
        sb.table("test_submissions")
        .insert(
            {
                "profile_id": user["profile_id"],
                "test_id": test_id,
                "course_id": body.course_id or test.get("course_id"),
                "answers": body.answers or {},
                "score": score,
                "passed": passed,
            }
        )
        .execute()
        .data[0]
    )
    return row
```

## `backend/app/routes/users.py`

### `list_students`

```python
@router.get("/students")
def list_students(_admin: dict = Depends(require_admin)):

    sb = get_sb()
    accounts = _accounts_by_role("student")
    profile_ids = [a["profile_id"] for a in accounts if a.get("profile_id")]
    profiles = _profile_map(profile_ids)

    memberships = []
    if profile_ids:
        memberships = (
            sb.table("community_memberships")
            .select("profile_id,community_id,status")
            .in_("profile_id", profile_ids)
            .execute()
            .data
            or []
        )
    community_ids = list({m["community_id"] for m in memberships if m.get("community_id")})
    communities: dict[str, dict] = {}
    if community_ids:
        for c in (
            sb.table("communities").select("id,name,name_ar").in_("id", community_ids).execute().data or []
        ):
            communities[c["id"]] = c

    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        if not pid:
            continue
        out.append(_student_row(acc, profiles.get(pid), memberships, communities))
    out.sort(key=lambda r: (r.get("name") or "").lower())
    return out


```

### `delete_student`

```python
@router.delete("/students/{profile_id}")
def delete_student(profile_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "student")
    )
    if not account:
        # Also allow delete by matching profile even if role row missing
        profile = sb_one(sb.table("profiles").select("id").eq("id", profile_id))
        if not profile:
            raise HTTPException(404, "Student not found")
    else:
        sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "student").execute()

    # Cascades should clear memberships/progress; delete profile explicitly
    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


```

### `list_admins`

```python
@router.get("/admins")
def list_admins(_admin: dict = Depends(require_admin)):

    accounts = _accounts_by_role("admin")
    profile_ids = [a["profile_id"] for a in accounts if a.get("profile_id")]
    profiles = _profile_map(profile_ids)
    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        profile = profiles.get(pid) if pid else None
        name = (profile or {}).get("display_name") or (acc.get("email") or "").split("@")[0]
        out.append(
            {
                "id": pid,
                "email": (profile or {}).get("email") or acc.get("email"),
                "name": name,
                "role": "admin",
                "created_at": (profile or {}).get("created_at") or acc.get("created_at"),
            }
        )
    out.sort(key=lambda r: (r.get("name") or "").lower())
    return out


```

### `delete_admin`

```python
@router.delete("/admins/{profile_id}")
def delete_admin(profile_id: str, admin: dict = Depends(require_admin)):

    if str(admin.get("profile_id")) == str(profile_id):
        raise HTTPException(400, "You cannot delete your own admin account")
    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "admin")
    )
    if not account:
        raise HTTPException(404, "Admin not found")
    sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "admin").execute()
    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


# Keep empty teachers list so old CMS calls don't 500
```

### `list_teachers`

```python
@router.get("/teachers")
def list_teachers(_admin: dict = Depends(require_admin)):

    return []
```


---

<!-- source: docs/05-CMS.md -->

# 05 — CMS

Admin frontend: `cms-al-salam-islamic-centre/frontend` (CRA, port **3000**).

## Entry & shells

- `src/index.js` → `App.js` with auth + router.
- `AdaptiveShell` chooses `DesktopShell` vs `MobileShell`.
- Nav includes Overview, Communities, People, Live, Tests, Settings (and stream in drawer/nav as applicable).
- **People**: Students + Admins only (`PeopleTabs`).

## Route map (academy)

| Path | Page |
|------|------|
| `/login` | Admin login |
| `/academy` | Overview |
| `/academy/communities` | Communities list |
| `/academy/communities/:id` | Community detail |
| `/academy/communities/:id/builder` | Community builder |
| `/academy/communities/:id/courses` | Course list |
| `/academy/communities/:id/courses/:courseId` | Course detail |
| `/academy/communities/:id/courses/:courseId/builder` | Course builder |
| `/academy/communities/:id/courses/:courseId/chapters/:chapterId` | Chapter detail |
| `/academy/communities/:id/courses/:courseId/chapters/:chapterId/builder` | Chapter builder |
| `/academy/communities/lesson/new` | Lesson builder |
| `/academy/communities/lesson/:lessonId` | Lesson editor |
| `/academy/communities/media` | Media picker |
| `/academy/people` | Students list |
| `/academy/people/admins` | Admins list |
| `/academy/live` | Live classes |
| `/academy/live/:classId` | Live class detail |
| `/academy/tests` | Tests list |
| `/academy/tests/builder/:testId` | Test builder |
| `/academy/tests/pending` | Pending grading |
| `/academy/settings` | Settings |
| `/academy/stream` | Videos / stream library UI |

Legacy teacher/invite/detail people routes **redirect** to `/academy/people`.

## Key libraries

| Module | Role |
|--------|------|
| `lib/api.js` | Axios client; real HTTP; writes & people deletes never mock-fallback |
| `lib/editorSave.js` | Save/publish orchestration |
| `lib/testAttach.js` | Attach tests to chapters |
| `hooks/use*Builder.js` | Form state for community/course/chapter/lesson/test |
| `UploadProgressPanel` | Progress for materials + video uploads |

## Materials vs video

- **Video**: `LessonBunnyUpload` → `/api/bunny/*` → `bunny_video_id` on lesson.
- **Materials**: `LessonMaterialsUpload` → `/api/media/upload` → `materials[]` JSON on lesson.

## People management

- Students: name, email, communities, progress %, delete (confirm).
- Admins: name, email, delete; cannot delete self.
- API: `GET/DELETE /api/students`, `GET/DELETE /api/admins` (no mock fallback).
- Teacher/invite CMS routes redirect to `/academy/people`.

## Lesson editor notes

- Open links include `?chapter=` when navigating from chapter screens.
- `useLessonEditor` also resolves `chapter_id` from loaded lesson context.
- Backend save falls back to the stored lesson `chapter_id` if omitted.
- Academy content reads do **not** fall back to mockApi on HTTP errors.

## i18n

- `i18n/en.json` and `i18n/ar.json`; `LanguageToggle` + `LangContext`.

## Desktop vs mobile academy components

Each major surface has `*Desktop.jsx` and `*Mobile.jsx` under `components/desktop/academy` and `components/mobile/academy`, selected via `Adaptive`.

## Hooks detail

| Path | Role |
|------|------|
| `src/hooks/use-toast.js` | React hook: use-toast |
| ↳ notes | Used by CMS academy UI; see source `hooks/use-toast.js` for implementation details. |
| `src/hooks/useAppNavigate.js` | React hook: useappnavigate |
| ↳ notes | Used by CMS academy UI; see source `hooks/useAppNavigate.js` for implementation details. |
| `src/hooks/useChapterBuilder.js` | React hook: usechapterbuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useChapterBuilder.js` for implementation details. |
| `src/hooks/useChapterEditor.js` | React hook: usechaptereditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useChapterEditor.js` for implementation details. |
| `src/hooks/useCommunityBuilder.js` | React hook: usecommunitybuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCommunityBuilder.js` for implementation details. |
| `src/hooks/useCommunityEditor.js` | React hook: usecommunityeditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCommunityEditor.js` for implementation details. |
| `src/hooks/useCourseBuilder.js` | React hook: usecoursebuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCourseBuilder.js` for implementation details. |
| `src/hooks/useCourseEditor.js` | React hook: usecourseeditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCourseEditor.js` for implementation details. |
| `src/hooks/useLessonBuilder.js` | React hook: uselessonbuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useLessonBuilder.js` for implementation details. |
| `src/hooks/useLessonEditor.js` | React hook: uselessoneditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useLessonEditor.js` for implementation details. |
| `src/hooks/usePagination.js` | React hook: usepagination |
| ↳ notes | Used by CMS academy UI; see source `hooks/usePagination.js` for implementation details. |
| `src/hooks/useTestBuilder.js` | React hook: usetestbuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useTestBuilder.js` for implementation details. |
| `src/hooks/useUnsavedChangesGuard.js` | React hook: useunsavedchangesguard |
| ↳ notes | Used by CMS academy UI; see source `hooks/useUnsavedChangesGuard.js` for implementation details. |

## Pages detail

| Path | Role |
|------|------|
| `src/pages/academy/AcademyScreens.jsx` | CMS page: academyscreens |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/AcademyScreens.jsx` for implementation details. |
| `src/pages/academy/GradeSubmission.jsx` | CMS page: gradesubmission |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/GradeSubmission.jsx` for implementation details. |
| `src/pages/academy/Invites.jsx` | CMS page: invites |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/Invites.jsx` for implementation details. |
| `src/pages/academy/LiveClassDetail.jsx` | CMS page: liveclassdetail |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/LiveClassDetail.jsx` for implementation details. |
| `src/pages/academy/LiveClasses.jsx` | CMS page: liveclasses |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/LiveClasses.jsx` for implementation details. |
| `src/pages/academy/PendingGrading.jsx` | CMS page: pendinggrading |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PendingGrading.jsx` for implementation details. |
| `src/pages/academy/PeopleAdmins.jsx` | CMS admins list with delete |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PeopleAdmins.jsx` for implementation details. |
| `src/pages/academy/PeopleStudents.jsx` | CMS students list with community/progress/delete |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PeopleStudents.jsx` for implementation details. |
| `src/pages/academy/PeopleTeachers.jsx` | CMS page: peopleteachers |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PeopleTeachers.jsx` for implementation details. |
| `src/pages/academy/Settings.jsx` | CMS page: settings |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/Settings.jsx` for implementation details. |
| `src/pages/academy/Stream.jsx` | CMS page: stream |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/Stream.jsx` for implementation details. |
| `src/pages/academy/StudentDetail.jsx` | CMS page: studentdetail |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/StudentDetail.jsx` for implementation details. |
| `src/pages/academy/TeacherDetail.jsx` | CMS page: teacherdetail |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/TeacherDetail.jsx` for implementation details. |
| `src/pages/academy/TestBuilder.jsx` | CMS page: testbuilder |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/TestBuilder.jsx` for implementation details. |
| `src/pages/academy/TestsList.jsx` | CMS page: testslist |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/TestsList.jsx` for implementation details. |
| `src/pages/AppSelector.jsx` | CMS page: appselector |
| ↳ notes | Used by CMS academy UI; see source `pages/AppSelector.jsx` for implementation details. |
| `src/pages/Login.jsx` | CMS page: login |
| ↳ notes | Used by CMS academy UI; see source `pages/Login.jsx` for implementation details. |

## Lib modules detail

| Path | Role |
|------|------|
| `src/lib/academyLayout.js` | Source module (lib/academylayout) |
| ↳ notes | Used by CMS academy UI; see source `lib/academyLayout.js` for implementation details. |
| `src/lib/academySettings.js` | Source module (lib/academysettings) |
| ↳ notes | Used by CMS academy UI; see source `lib/academySettings.js` for implementation details. |
| `src/lib/api.js` | Source module (lib/api) |
| ↳ notes | Used by CMS academy UI; see source `lib/api.js` for implementation details. |
| `src/lib/apiBase.js` | Source module (lib/apibase) |
| ↳ notes | Used by CMS academy UI; see source `lib/apiBase.js` for implementation details. |
| `src/lib/assets.js` | Source module (lib/assets) |
| ↳ notes | Used by CMS academy UI; see source `lib/assets.js` for implementation details. |
| `src/lib/colors.js` | Source module (lib/colors) |
| ↳ notes | Used by CMS academy UI; see source `lib/colors.js` for implementation details. |
| `src/lib/community.js` | Source module (lib/community) |
| ↳ notes | Used by CMS academy UI; see source `lib/community.js` for implementation details. |
| `src/lib/content.js` | Source module (lib/content) |
| ↳ notes | Used by CMS academy UI; see source `lib/content.js` for implementation details. |
| `src/lib/contentTranslate.js` | Source module (lib/contenttranslate) |
| ↳ notes | Used by CMS academy UI; see source `lib/contentTranslate.js` for implementation details. |
| `src/lib/course.js` | Source module (lib/course) |
| ↳ notes | Used by CMS academy UI; see source `lib/course.js` for implementation details. |
| `src/lib/editorSave.js` | Source module (lib/editorsave) |
| ↳ notes | Used by CMS academy UI; see source `lib/editorSave.js` for implementation details. |
| `src/lib/editorSession.js` | Source module (lib/editorsession) |
| ↳ notes | Used by CMS academy UI; see source `lib/editorSession.js` for implementation details. |
| `src/lib/inviteUtils.js` | Source module (lib/inviteutils) |
| ↳ notes | Used by CMS academy UI; see source `lib/inviteUtils.js` for implementation details. |
| `src/lib/isFormDirty.js` | Source module (lib/isformdirty) |
| ↳ notes | Used by CMS academy UI; see source `lib/isFormDirty.js` for implementation details. |
| `src/lib/layoutTransitionKey.js` | Source module (lib/layouttransitionkey) |
| ↳ notes | Used by CMS academy UI; see source `lib/layoutTransitionKey.js` for implementation details. |
| `src/lib/liveClassSchedule.js` | Source module (lib/liveclassschedule) |
| ↳ notes | Used by CMS academy UI; see source `lib/liveClassSchedule.js` for implementation details. |
| `src/lib/media.js` | Source module (lib/media) |
| ↳ notes | Used by CMS academy UI; see source `lib/media.js` for implementation details. |
| `src/lib/mockApi.js` | In-browser mock API fallback |
| ↳ notes | Used by CMS academy UI; see source `lib/mockApi.js` for implementation details. |
| `src/lib/mockStoreSession.js` | Source module (lib/mockstoresession) |
| ↳ notes | Used by CMS academy UI; see source `lib/mockStoreSession.js` for implementation details. |
| `src/lib/navigationDirection.js` | Source module (lib/navigationdirection) |
| ↳ notes | Used by CMS academy UI; see source `lib/navigationDirection.js` for implementation details. |
| `src/lib/peopleMetrics.js` | Source module (lib/peoplemetrics) |
| ↳ notes | Used by CMS academy UI; see source `lib/peopleMetrics.js` for implementation details. |
| `src/lib/scrollToRequiredField.js` | Source module (lib/scrolltorequiredfield) |
| ↳ notes | Used by CMS academy UI; see source `lib/scrollToRequiredField.js` for implementation details. |
| `src/lib/session.js` | Source module (lib/session) |
| ↳ notes | Used by CMS academy UI; see source `lib/session.js` for implementation details. |
| `src/lib/testAttach.js` | Source module (lib/testattach) |
| ↳ notes | Used by CMS academy UI; see source `lib/testAttach.js` for implementation details. |
| `src/lib/testGrading.js` | Source module (lib/testgrading) |
| ↳ notes | Used by CMS academy UI; see source `lib/testGrading.js` for implementation details. |
| `src/lib/tests.js` | Source module (lib/tests) |
| ↳ notes | Used by CMS academy UI; see source `lib/tests.js` for implementation details. |
| `src/lib/utils.js` | Source module (lib/utils) |
| ↳ notes | Used by CMS academy UI; see source `lib/utils.js` for implementation details. |
| `src/lib/viewTransition.js` | Source module (lib/viewtransition) |
| ↳ notes | Used by CMS academy UI; see source `lib/viewTransition.js` for implementation details. |

## Contexts detail

| Path | Role |
|------|------|
| `src/contexts/AuthContext.jsx` | Authentication context (token, user, login/logout) |
| ↳ notes | Used by CMS academy UI; see source `contexts/AuthContext.jsx` for implementation details. |
| `src/contexts/LangContext.jsx` | Source module (contexts/langcontext) |
| ↳ notes | Used by CMS academy UI; see source `contexts/LangContext.jsx` for implementation details. |
| `src/contexts/ViewportContext.jsx` | Desktop/mobile breakpoint context |
| ↳ notes | Used by CMS academy UI; see source `contexts/ViewportContext.jsx` for implementation details. |


---

<!-- source: docs/06-STUDENT-APP.md -->

# 06 — Student App

Learner frontend: `al-salam-islamic-centre/frontend` (CRA, port **3001**).

## Auth gate & post-login routing

1. `/login` → `studentApi.demoLogin`.
2. `postAuthPath(user)`:
   - If onboarding incomplete → `/onboarding`.
   - Else if has community membership → `/dashboard`.
   - Else → `/communities` (browse/join).
3. `HomeRedirect` on `/` applies the same rules.

## Route map

| Path | Screen |
|------|--------|
| `/login` | Login |
| `/onboarding` | Onboarding (gender/convert/language) |
| `/communities` | Browse & join communities |
| `/dashboard` | Enrolled communities & courses |
| `/course/:id` | Course outline |
| `/course/:id/lesson/:lessonId` | Lesson player |
| `/course/:id/test/:testId` | Test attempt |
| `/live-classes` | Live schedule |
| `/profile` | Profile |
| `/otp`, `/access-code`, `/invite-result` | Legacy/compat flows |

## Contexts

| Context | Role |
|---------|------|
| `AppContext` | Auth user, token, enrollments |
| `ProgressContext` | Lesson/test progress |
| `ViewportContext` | Breakpoints |

## Gender guardrails

`lib/genderGuardrails.js` filters communities and live classes by profile gender and community/live audience (Men Only / Women Only / Mixed).

## Content mapping

`lib/mapApiContent.js` normalizes API course/chapter/lesson/test fields (including `bunny_video_id`, materials, question shapes) for screens.

## Lesson experience

- Video via `BunnyPlayer` when `bunny_video_id` present.
- Materials listed as downloads from Storage URLs/paths in `materials`.
- Complete lesson → `POST /progress/lessons/complete` → unlock next.

## API client

`lib/studentApi.js` — see method table in file inventory volume; token key `mas_student_token`.

## Screens detail

| Path | Role |
|------|------|
| `src/screens/AccessCode/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/AccessCode/Desktop.jsx`. |
| `src/screens/AccessCode/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/AccessCode/index.jsx`. |
| `src/screens/AccessCode/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/AccessCode/Mobile.jsx`. |
| `src/screens/Communities/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Communities/Desktop.jsx`. |
| `src/screens/Communities/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Communities/index.jsx`. |
| `src/screens/Communities/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Communities/Mobile.jsx`. |
| `src/screens/CourseDetail/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/CourseDetail/Desktop.jsx`. |
| `src/screens/CourseDetail/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/CourseDetail/index.jsx`. |
| `src/screens/CourseDetail/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/CourseDetail/Mobile.jsx`. |
| `src/screens/Dashboard/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Dashboard/Desktop.jsx`. |
| `src/screens/Dashboard/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Dashboard/index.jsx`. |
| `src/screens/Dashboard/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Dashboard/Mobile.jsx`. |
| `src/screens/InviteResult/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/InviteResult/Desktop.jsx`. |
| `src/screens/InviteResult/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/InviteResult/index.jsx`. |
| `src/screens/InviteResult/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/InviteResult/Mobile.jsx`. |
| `src/screens/LessonPlayer/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer/Desktop.jsx`. |
| `src/screens/LessonPlayer/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer/index.jsx`. |
| `src/screens/LessonPlayer/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer/Mobile.jsx`. |
| `src/screens/LessonPlayer.jsx` | Student screen: lessonplayer |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer.jsx`. |
| `src/screens/LiveClasses/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/Desktop.jsx`. |
| `src/screens/LiveClasses/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/index.jsx`. |
| `src/screens/LiveClasses/LiveClassesMonthCalendar.jsx` | Student screen: liveclassesmonthcalendar |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/LiveClassesMonthCalendar.jsx`. |
| `src/screens/LiveClasses/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/Mobile.jsx`. |
| `src/screens/LiveClasses/useLiveClassFilter.js` | Student screen: useliveclassfilter |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/useLiveClassFilter.js`. |
| `src/screens/LiveClasses.jsx` | Student screen: liveclasses |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses.jsx`. |
| `src/screens/Login/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Login/Desktop.jsx`. |
| `src/screens/Login/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Login/index.jsx`. |
| `src/screens/Login/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Login/Mobile.jsx`. |
| `src/screens/Onboarding/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Onboarding/Desktop.jsx`. |
| `src/screens/Onboarding/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Onboarding/index.jsx`. |
| `src/screens/Onboarding/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Onboarding/Mobile.jsx`. |
| `src/screens/OtpVerification/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/OtpVerification/Desktop.jsx`. |
| `src/screens/OtpVerification/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/OtpVerification/index.jsx`. |
| `src/screens/OtpVerification/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/OtpVerification/Mobile.jsx`. |
| `src/screens/Profile/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Profile/Desktop.jsx`. |
| `src/screens/Profile/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Profile/index.jsx`. |
| `src/screens/Profile/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Profile/Mobile.jsx`. |
| `src/screens/Profile.jsx` | Student screen: profile |
| ↳ notes | Student UI module; implementation in `src/screens/Profile.jsx`. |
| `src/screens/TestAttempt/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/TestAttempt/Desktop.jsx`. |
| `src/screens/TestAttempt/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/TestAttempt/index.jsx`. |
| `src/screens/TestAttempt/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/TestAttempt/Mobile.jsx`. |

## Hooks detail

| Path | Role |
|------|------|
| `src/hooks/use-toast.js` | React hook: use-toast |
| ↳ notes | Student UI module; implementation in `src/hooks/use-toast.js`. |
| `src/hooks/useCourseDetailScreen.js` | React hook: usecoursedetailscreen |
| ↳ notes | Student UI module; implementation in `src/hooks/useCourseDetailScreen.js`. |
| `src/hooks/useDashboardCommunityExpand.js` | React hook: usedashboardcommunityexpand |
| ↳ notes | Student UI module; implementation in `src/hooks/useDashboardCommunityExpand.js`. |
| `src/hooks/useDashboardData.js` | React hook: usedashboarddata |
| ↳ notes | Student UI module; implementation in `src/hooks/useDashboardData.js`. |
| `src/hooks/useIsMobile.js` | React hook: useismobile |
| ↳ notes | Student UI module; implementation in `src/hooks/useIsMobile.js`. |
| `src/hooks/useLessonScreen.js` | React hook: uselessonscreen |
| ↳ notes | Student UI module; implementation in `src/hooks/useLessonScreen.js`. |
| `src/hooks/useRedirectIfAuthed.js` | React hook: useredirectifauthed |
| ↳ notes | Student UI module; implementation in `src/hooks/useRedirectIfAuthed.js`. |
| `src/hooks/useTestAttemptSession.js` | React hook: usetestattemptsession |
| ↳ notes | Student UI module; implementation in `src/hooks/useTestAttemptSession.js`. |

## Lib modules detail

| Path | Role |
|------|------|
| `src/lib/apiBase.js` | Source module (lib/apibase) |
| ↳ notes | Student UI module; implementation in `src/lib/apiBase.js`. |
| `src/lib/artwork.js` | Source module (lib/artwork) |
| ↳ notes | Student UI module; implementation in `src/lib/artwork.js`. |
| `src/lib/assessments.js` | Source module (lib/assessments) |
| ↳ notes | Student UI module; implementation in `src/lib/assessments.js`. |
| `src/lib/courseProgress.js` | Source module (lib/courseprogress) |
| ↳ notes | Student UI module; implementation in `src/lib/courseProgress.js`. |
| `src/lib/genderGuardrails.js` | Gender segregation rules for communities/live |
| ↳ notes | Student UI module; implementation in `src/lib/genderGuardrails.js`. |
| `src/lib/i18n.js` | Internationalization strings or setup |
| ↳ notes | Student UI module; implementation in `src/lib/i18n.js`. |
| `src/lib/liveClassI18n.js` | Internationalization strings or setup |
| ↳ notes | Student UI module; implementation in `src/lib/liveClassI18n.js`. |
| `src/lib/mapApiContent.js` | Maps API payloads to UI content shapes |
| ↳ notes | Student UI module; implementation in `src/lib/mapApiContent.js`. |
| `src/lib/postAuthPath.js` | Chooses post-login route from onboarding/membership |
| ↳ notes | Student UI module; implementation in `src/lib/postAuthPath.js`. |
| `src/lib/session.js` | Source module (lib/session) |
| ↳ notes | Student UI module; implementation in `src/lib/session.js`. |
| `src/lib/sessionProgress.js` | Source module (lib/sessionprogress) |
| ↳ notes | Student UI module; implementation in `src/lib/sessionProgress.js`. |
| `src/lib/studentApi.js` | Student app HTTP API client |
| ↳ notes | Student UI module; implementation in `src/lib/studentApi.js`. |
| `src/lib/translations.js` | Source module (lib/translations) |
| ↳ notes | Student UI module; implementation in `src/lib/translations.js`. |
| `src/lib/utils.js` | Source module (lib/utils) |
| ↳ notes | Student UI module; implementation in `src/lib/utils.js`. |

## Contexts detail

| Path | Role |
|------|------|
| `src/context/AppContext.jsx` | Student app global auth and enrollment state |
| ↳ notes | Student UI module; implementation in `src/context/AppContext.jsx`. |
| `src/context/ProgressContext.jsx` | Lesson/test progress state |
| ↳ notes | Student UI module; implementation in `src/context/ProgressContext.jsx`. |
| `src/context/ViewportContext.jsx` | Desktop/mobile breakpoint context |
| ↳ notes | Student UI module; implementation in `src/context/ViewportContext.jsx`. |

## Components detail

| Path | Role |
|------|------|
| `src/components/AuthHeader/Desktop.jsx` | Source module (authheader/desktop) |
| ↳ notes | Student UI module; implementation in `src/components/AuthHeader/Desktop.jsx`. |
| `src/components/AuthHeader/index.jsx` | Source module (authheader/index) |
| ↳ notes | Student UI module; implementation in `src/components/AuthHeader/index.jsx`. |
| `src/components/AuthHeader/Mobile.jsx` | Source module (authheader/mobile) |
| ↳ notes | Student UI module; implementation in `src/components/AuthHeader/Mobile.jsx`. |
| `src/components/BunnyPlayer.jsx` | Hosted video player embed (Bunny under the hood) |
| ↳ notes | Student UI module; implementation in `src/components/BunnyPlayer.jsx`. |
| `src/components/CoursePathTracker.jsx` | Source module (components/coursepathtracker) |
| ↳ notes | Student UI module; implementation in `src/components/CoursePathTracker.jsx`. |
| `src/components/DashboardCommunitiesGrid.jsx` | Source module (components/dashboardcommunitiesgrid) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardCommunitiesGrid.jsx`. |
| `src/components/DashboardCommunityCard.jsx` | Source module (components/dashboardcommunitycard) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardCommunityCard.jsx`. |
| `src/components/DashboardHeader/Desktop.jsx` | Source module (dashboardheader/desktop) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardHeader/Desktop.jsx`. |
| `src/components/DashboardHeader/index.jsx` | Source module (dashboardheader/index) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardHeader/index.jsx`. |
| `src/components/DashboardHeader/Mobile.jsx` | Source module (dashboardheader/mobile) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardHeader/Mobile.jsx`. |
| `src/components/Decor.jsx` | Source module (components/decor) |
| ↳ notes | Student UI module; implementation in `src/components/Decor.jsx`. |
| `src/components/LanguageSwitcher.jsx` | Source module (components/languageswitcher) |
| ↳ notes | Student UI module; implementation in `src/components/LanguageSwitcher.jsx`. |
| `src/components/layout/Responsive.jsx` | Source module (layout/responsive) |
| ↳ notes | Student UI module; implementation in `src/components/layout/Responsive.jsx`. |
| `src/components/Logo.jsx` | Source module (components/logo) |
| ↳ notes | Student UI module; implementation in `src/components/Logo.jsx`. |
| `src/components/MobileBottomNav.jsx` | Source module (components/mobilebottomnav) |
| ↳ notes | Student UI module; implementation in `src/components/MobileBottomNav.jsx`. |
| `src/components/PageTransition.jsx` | Source module (components/pagetransition) |
| ↳ notes | Student UI module; implementation in `src/components/PageTransition.jsx`. |
| `src/components/RequireAuth.jsx` | Source module (components/requireauth) |
| ↳ notes | Student UI module; implementation in `src/components/RequireAuth.jsx`. |
| `src/components/TestAssessmentQuestion.jsx` | Source module (components/testassessmentquestion) |
| ↳ notes | Student UI module; implementation in `src/components/TestAssessmentQuestion.jsx`. |
| `src/components/TestProgressTracker.jsx` | Source module (components/testprogresstracker) |
| ↳ notes | Student UI module; implementation in `src/components/TestProgressTracker.jsx`. |
| `src/components/ui/accordion.jsx` | UI primitive (accordion) |
| ↳ notes | Student UI module; implementation in `src/components/ui/accordion.jsx`. |
| `src/components/ui/alert-dialog.jsx` | UI primitive (alert-dialog) |
| ↳ notes | Student UI module; implementation in `src/components/ui/alert-dialog.jsx`. |
| `src/components/ui/alert.jsx` | UI primitive (alert) |
| ↳ notes | Student UI module; implementation in `src/components/ui/alert.jsx`. |
| `src/components/ui/aspect-ratio.jsx` | UI primitive (aspect-ratio) |
| ↳ notes | Student UI module; implementation in `src/components/ui/aspect-ratio.jsx`. |
| `src/components/ui/avatar.jsx` | UI primitive (avatar) |
| ↳ notes | Student UI module; implementation in `src/components/ui/avatar.jsx`. |
| `src/components/ui/badge.jsx` | UI primitive (badge) |
| ↳ notes | Student UI module; implementation in `src/components/ui/badge.jsx`. |
| `src/components/ui/breadcrumb.jsx` | UI primitive (breadcrumb) |
| ↳ notes | Student UI module; implementation in `src/components/ui/breadcrumb.jsx`. |
| `src/components/ui/button.jsx` | UI primitive (button) |
| ↳ notes | Student UI module; implementation in `src/components/ui/button.jsx`. |
| `src/components/ui/calendar.jsx` | UI primitive (calendar) |
| ↳ notes | Student UI module; implementation in `src/components/ui/calendar.jsx`. |
| `src/components/ui/card.jsx` | UI primitive (card) |
| ↳ notes | Student UI module; implementation in `src/components/ui/card.jsx`. |
| `src/components/ui/carousel.jsx` | UI primitive (carousel) |
| ↳ notes | Student UI module; implementation in `src/components/ui/carousel.jsx`. |
| `src/components/ui/checkbox.jsx` | UI primitive (checkbox) |
| ↳ notes | Student UI module; implementation in `src/components/ui/checkbox.jsx`. |
| `src/components/ui/collapsible.jsx` | UI primitive (collapsible) |
| ↳ notes | Student UI module; implementation in `src/components/ui/collapsible.jsx`. |
| `src/components/ui/command.jsx` | UI primitive (command) |
| ↳ notes | Student UI module; implementation in `src/components/ui/command.jsx`. |
| `src/components/ui/context-menu.jsx` | UI primitive (context-menu) |
| ↳ notes | Student UI module; implementation in `src/components/ui/context-menu.jsx`. |
| `src/components/ui/dialog.jsx` | UI primitive (dialog) |
| ↳ notes | Student UI module; implementation in `src/components/ui/dialog.jsx`. |
| `src/components/ui/drawer.jsx` | UI primitive (drawer) |
| ↳ notes | Student UI module; implementation in `src/components/ui/drawer.jsx`. |
| `src/components/ui/dropdown-menu.jsx` | UI primitive (dropdown-menu) |
| ↳ notes | Student UI module; implementation in `src/components/ui/dropdown-menu.jsx`. |
| `src/components/ui/form.jsx` | UI primitive (form) |
| ↳ notes | Student UI module; implementation in `src/components/ui/form.jsx`. |
| `src/components/ui/hover-card.jsx` | UI primitive (hover-card) |
| ↳ notes | Student UI module; implementation in `src/components/ui/hover-card.jsx`. |
| `src/components/ui/input-otp.jsx` | UI primitive (input-otp) |
| ↳ notes | Student UI module; implementation in `src/components/ui/input-otp.jsx`. |
| `src/components/ui/input.jsx` | UI primitive (input) |
| ↳ notes | Student UI module; implementation in `src/components/ui/input.jsx`. |
| `src/components/ui/label.jsx` | UI primitive (label) |
| ↳ notes | Student UI module; implementation in `src/components/ui/label.jsx`. |
| `src/components/ui/menubar.jsx` | UI primitive (menubar) |
| ↳ notes | Student UI module; implementation in `src/components/ui/menubar.jsx`. |
| `src/components/ui/navigation-menu.jsx` | UI primitive (navigation-menu) |
| ↳ notes | Student UI module; implementation in `src/components/ui/navigation-menu.jsx`. |
| `src/components/ui/pagination.jsx` | UI primitive (pagination) |
| ↳ notes | Student UI module; implementation in `src/components/ui/pagination.jsx`. |
| `src/components/ui/popover.jsx` | UI primitive (popover) |
| ↳ notes | Student UI module; implementation in `src/components/ui/popover.jsx`. |
| `src/components/ui/progress.jsx` | UI primitive (progress) |
| ↳ notes | Student UI module; implementation in `src/components/ui/progress.jsx`. |
| `src/components/ui/radio-group.jsx` | UI primitive (radio-group) |
| ↳ notes | Student UI module; implementation in `src/components/ui/radio-group.jsx`. |
| `src/components/ui/resizable.jsx` | UI primitive (resizable) |
| ↳ notes | Student UI module; implementation in `src/components/ui/resizable.jsx`. |
| `src/components/ui/scroll-area.jsx` | UI primitive (scroll-area) |
| ↳ notes | Student UI module; implementation in `src/components/ui/scroll-area.jsx`. |
| `src/components/ui/select.jsx` | UI primitive (select) |
| ↳ notes | Student UI module; implementation in `src/components/ui/select.jsx`. |
| `src/components/ui/separator.jsx` | UI primitive (separator) |
| ↳ notes | Student UI module; implementation in `src/components/ui/separator.jsx`. |
| `src/components/ui/sheet.jsx` | UI primitive (sheet) |
| ↳ notes | Student UI module; implementation in `src/components/ui/sheet.jsx`. |
| `src/components/ui/skeleton.jsx` | UI primitive (skeleton) |
| ↳ notes | Student UI module; implementation in `src/components/ui/skeleton.jsx`. |
| `src/components/ui/slider.jsx` | UI primitive (slider) |
| ↳ notes | Student UI module; implementation in `src/components/ui/slider.jsx`. |
| `src/components/ui/sonner.jsx` | UI primitive (sonner) |
| ↳ notes | Student UI module; implementation in `src/components/ui/sonner.jsx`. |
| `src/components/ui/switch.jsx` | UI primitive (switch) |
| ↳ notes | Student UI module; implementation in `src/components/ui/switch.jsx`. |
| `src/components/ui/table.jsx` | UI primitive (table) |
| ↳ notes | Student UI module; implementation in `src/components/ui/table.jsx`. |
| `src/components/ui/tabs.jsx` | UI primitive (tabs) |
| ↳ notes | Student UI module; implementation in `src/components/ui/tabs.jsx`. |
| `src/components/ui/textarea.jsx` | UI primitive (textarea) |
| ↳ notes | Student UI module; implementation in `src/components/ui/textarea.jsx`. |
| `src/components/ui/toast.jsx` | UI primitive (toast) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toast.jsx`. |
| `src/components/ui/toaster.jsx` | UI primitive (toaster) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toaster.jsx`. |
| `src/components/ui/toggle-group.jsx` | UI primitive (toggle-group) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toggle-group.jsx`. |
| `src/components/ui/toggle.jsx` | UI primitive (toggle) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toggle.jsx`. |
| `src/components/ui/tooltip.jsx` | UI primitive (tooltip) |
| ↳ notes | Student UI module; implementation in `src/components/ui/tooltip.jsx`. |
| `src/components/UserAvatar.jsx` | Source module (components/useravatar) |
| ↳ notes | Student UI module; implementation in `src/components/UserAvatar.jsx`. |


---

<!-- source: docs/07-DATA-FLOWS.md -->

# 07 — Data Flows

End-to-end sequences across CMS, student app, BFF, and Supabase.

## Flow A — Publish a lesson (CMS → student)

1. Admin opens chapter → Lesson builder/editor.
2. Optionally uploads **video** (`LessonBunnyUpload` → `POST /api/bunny/upload`) → receives video id.
3. Optionally uploads **materials** (`POST /api/media/upload`) → storage path(s).
4. Saves lesson: `POST /api/lessons/{id}/save` with payload including `bunny_video_id`, `materials`, content, status/action.
5. On publish, lesson `status` becomes Published (and parent counts may update).
6. Student fetches `GET /api/courses/{id}` / lesson endpoints; outline shows lesson.
7. Lesson player loads Bunny embed + materials downloads.

```mermaid
sequenceDiagram
  participant CMS
  participant API
  participant Bunny
  participant Storage
  participant DB
  participant Student
  CMS->>API: upload video
  API->>Bunny: create+upload
  Bunny-->>API: video id
  API-->>CMS: bunny_video_id
  CMS->>API: upload material
  API->>Storage: put object
  Storage-->>API: path
  API-->>CMS: material ref
  CMS->>API: save lesson publish
  API->>DB: upsert lessons
  Student->>API: get course/lesson
  API->>DB: select
  API-->>Student: lesson with video+materials
```

## Flow B — Join community → dashboard courses

1. Student completes onboarding (`PATCH /api/me` with gender, convert, language, onboarding_complete).
2. Browses `GET /api/communities` (filtered client-side by gender guardrails).
3. Joins: `POST /api/communities/{id}/join` → `community_memberships` status `joined` (auto-join).
4. Dashboard loads memberships + `GET /api/courses?community_id=…`.
5. Start vs Resume: progress endpoints decide CTA label.

## Flow C — Complete lesson → unlock next

1. Student opens lesson (must be unlocked per sequential rules).
2. Watches/reads content; taps complete.
3. `POST /api/progress/lessons/complete` with course_id + lesson_id.
4. Insert/upsert `lesson_progress`.
5. Course outline re-fetch marks lesson complete; next published lesson unlocks.

## Flow D — Save test + attach to chapter

1. CMS Test builder saves questions: `POST /api/tests/{id}/save`.
2. Chapter save sets `chapters.test_id` (and `test_attached`).
3. Student course outline shows assessment entry.
4. Attempt: `GET /api/tests/{id}` then `POST /api/tests/{id}/submit`.
5. Auto-grade when possible; manual grading queue for CMS pending list.

## Flow E — Live class visibility

1. Admin creates/updates live class via `/api/live-classes`.
2. Student lists `/api/live-classes`; UI filters by audience vs profile gender.
3. Meeting URL opens externally when live/scheduled window allows.

## Flow F — Delete student (CMS People)

1. Admin confirms delete on Students table.
2. `DELETE /api/students/{profile_id}`.
3. BFF deletes `demo_accounts` + `profiles` (cascades memberships/progress).
4. Student can no longer demo-login.

## Flow G — Delete admin (self-guard)

1. `DELETE /api/admins/{profile_id}`.
2. If target == current JWT profile → **403/400 refuse**.
3. Otherwise account+profile removed.

## Flow H — Click tracking

1. Student UI calls `trackClick` → `POST /api/events/click`.
2. Row inserted into `click_events` (errors swallowed client-side).

## State ownership

| Concern | Source of truth |
|---------|-----------------|
| Content tree | Postgres via BFF |
| Auth session | Demo JWT in localStorage |
| Progress | `lesson_progress` / `test_submissions` |
| Video bytes | Bunny Stream |
| Material bytes | Supabase Storage bucket |
| UI language | i18n local preference |


---

<!-- source: docs/08-ENV-AND-OPS.md -->

# 08 — Environment & Operations

## Ports

| Service | Port | Command (typical) |
|---------|------|-------------------|
| CMS | 3000 | `npm start` in cms frontend |
| Student | 3001 | `PORT=3001 npm start` (or set in env) |
| API | 8000 | `uvicorn server:app --reload --port 8000` from `backend` |

## `.env.example` keys

Never commit real `.env`. Keys (documentation only):

```
# Example env — copy to .env and fill from Supabase dashboard
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DEMO_JWT_SECRET=change-me
DATABASE_URL=postgresql://postgres:PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres
CORS_ORIGINS=*
REACT_APP_BACKEND_URL=http://localhost:8000

# Bunny Stream (server-only — never put API keys in CRA REACT_APP_*)
BUNNY_STREAM_LIBRARY_ID=
BUNNY_STREAM_CDN_HOSTNAME=
BUNNY_STREAM_PULL_ZONE=
BUNNY_STREAM_API_KEY=
BUNNY_STREAM_API_KEY_READONLY=

# Supabase Storage S3 (server-only — materials; videos use Bunny)
SUPABASE_S3_ENDPOINT=https://YOUR_PROJECT.storage.supabase.co/storage/v1/s3
SUPABASE_S3_REGION=ap-southeast-2
SUPABASE_S3_ACCESS_KEY_ID=
SUPABASE_S3_SECRET_ACCESS_KEY=
SUPABASE_STORAGE_BUCKET=materials

# Optional: Vercel keepalive project (keepalive/) — set these in Vercel, not required locally
# CRON_SECRET=generate-a-long-random-string
# KEEP_ALIVE_API_URL=https://YOUR_API_HOST/api/health
```

## Key groups

| Group | Keys | Used by |
|-------|------|---------|
| Supabase | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL` | BFF |
| Auth | `DEMO_JWT_SECRET` | BFF JWT |
| CORS | `CORS_ORIGINS` | BFF |
| Frontends | `REACT_APP_BACKEND_URL` | CRA (optional with proxy) |
| Bunny | `BUNNY_STREAM_*` | BFF only |
| Storage S3 | `SUPABASE_S3_*`, `SUPABASE_STORAGE_BUCKET` | BFF materials |

## Proxy

Both frontends include `src/setupProxy.js` forwarding `/api` → `http://localhost:8000`.

## Storage ops

- Bucket default `materials`.
- Startup attempts `ensure_bucket()` when S3 configured.
- Upload via multipart to BFF; BFF writes to S3-compatible endpoint.

## Video ops

- Library id + API key required for uploads.
- CDN hostname used for playback URLs / player.
- Readonly key optional for list/stats.

## Migrations

Apply `supabase/migrations/001`–`005` in order to a fresh project (or rely on BFF `ensure_schema` for subset of columns in demo).

## Health check

```bash
curl http://localhost:8000/api/health
```

## Documentation build

```powershell
python scripts/generate-docs.py
powershell -File scripts/build-documentation.ps1
```

Acceptance: `DOCUMENTATION.md` ≥ 10,000 lines.

## Security reminders

- Service role and Bunny/S3 secrets are **server-only**.
- Do not prefix secrets with `REACT_APP_`.
- Demo auth is for demos — replace before production.

## Environment variable deep notes

- Comment: # Example env — copy to .env and fill from Supabase dashboard
### `SUPABASE_URL`

- Declared in `.env.example` as `SUPABASE_URL=https://YOUR_PROJECT.supabase.co`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `SUPABASE_ANON_KEY`

- Declared in `.env.example` as `SUPABASE_ANON_KEY=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `SUPABASE_SERVICE_ROLE_KEY`

- Declared in `.env.example` as `SUPABASE_SERVICE_ROLE_KEY=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `DEMO_JWT_SECRET`

- Declared in `.env.example` as `DEMO_JWT_SECRET=change-me`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `DATABASE_URL`

- Declared in `.env.example` as `DATABASE_URL=postgresql://postgres:PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `CORS_ORIGINS`

- Declared in `.env.example` as `CORS_ORIGINS=*`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `REACT_APP_BACKEND_URL`

- Declared in `.env.example` as `REACT_APP_BACKEND_URL=http://localhost:8000`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

- Comment: (blank)
- Comment: # Bunny Stream (server-only — never put API keys in CRA REACT_APP_*)
### `BUNNY_STREAM_LIBRARY_ID`

- Declared in `.env.example` as `BUNNY_STREAM_LIBRARY_ID=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `BUNNY_STREAM_CDN_HOSTNAME`

- Declared in `.env.example` as `BUNNY_STREAM_CDN_HOSTNAME=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `BUNNY_STREAM_PULL_ZONE`

- Declared in `.env.example` as `BUNNY_STREAM_PULL_ZONE=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `BUNNY_STREAM_API_KEY`

- Declared in `.env.example` as `BUNNY_STREAM_API_KEY=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `BUNNY_STREAM_API_KEY_READONLY`

- Declared in `.env.example` as `BUNNY_STREAM_API_KEY_READONLY=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

- Comment: (blank)
- Comment: # Supabase Storage S3 (server-only — materials; videos use Bunny)
### `SUPABASE_S3_ENDPOINT`

- Declared in `.env.example` as `SUPABASE_S3_ENDPOINT=https://YOUR_PROJECT.storage.supabase.co/storage/v1/s3`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `SUPABASE_S3_REGION`

- Declared in `.env.example` as `SUPABASE_S3_REGION=ap-southeast-2`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `SUPABASE_S3_ACCESS_KEY_ID`

- Declared in `.env.example` as `SUPABASE_S3_ACCESS_KEY_ID=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `SUPABASE_S3_SECRET_ACCESS_KEY`

- Declared in `.env.example` as `SUPABASE_S3_SECRET_ACCESS_KEY=`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

### `SUPABASE_STORAGE_BUCKET`

- Declared in `.env.example` as `SUPABASE_STORAGE_BUCKET=materials`.
- Must be present in local `.env` for full feature parity when the feature is used.
- Never commit real values; rotate if leaked.

- Comment: (blank)
- Comment: # Optional: Vercel keepalive project (keepalive/) — set these in Vercel, not required locally
- Comment: # CRON_SECRET=generate-a-long-random-string
- Comment: # KEEP_ALIVE_API_URL=https://YOUR_API_HOST/api/health


---

<!-- source: docs/09-API-REFERENCE.md -->

# 09 — API Reference

Exhaustive endpoint reference generated from the live OpenAPI document captured at `_openapi.json`. All paths are relative to the BFF origin (default `http://localhost:8000`). Frontends call `/api/...` via proxy.

## Conventions

- **Auth**: most mutating CMS routes require `Authorization: Bearer <demo-jwt>` with `role=admin`.
- **Student routes**: Bearer token with `role=student` (or dual-role where allowed).
- **Errors**: FastAPI `HTTPException` → `{ "detail": "..." }`.
- **IDs**: content entities often use string/text ids; profiles/memberships use UUIDs.
- **Publish**: save endpoints accept `action` of `save` | `publish` (and related).

## Component schemas

### Schema `Body_create_and_upload_api_bunny_upload_post`

```json
{
  "properties": {
    "title": {
      "type": "string",
      "title": "Title"
    },
    "file": {
      "type": "string",
      "format": "binary",
      "title": "File"
    }
  },
  "type": "object",
  "required": [
    "title",
    "file"
  ],
  "title": "Body_create_and_upload_api_bunny_upload_post"
}
```

### Schema `Body_upload_media_api_media_upload_post`

```json
{
  "properties": {
    "file": {
      "type": "string",
      "format": "binary",
      "title": "File"
    },
    "community_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Community Id"
    },
    "course_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Course Id"
    },
    "lesson_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Lesson Id"
    }
  },
  "type": "object",
  "required": [
    "file"
  ],
  "title": "Body_upload_media_api_media_upload_post"
}
```

### Schema `Body_upload_video_api_bunny_videos__video_id__upload_post`

```json
{
  "properties": {
    "file": {
      "type": "string",
      "format": "binary",
      "title": "File"
    }
  },
  "type": "object",
  "required": [
    "file"
  ],
  "title": "Body_upload_video_api_bunny_videos__video_id__upload_post"
}
```

### Schema `ClickBody`

```json
{
  "properties": {
    "event": {
      "type": "string",
      "maxLength": 80,
      "minLength": 1,
      "title": "Event"
    },
    "target_type": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 40
        },
        {
          "type": "null"
        }
      ],
      "title": "Target Type"
    },
    "target_id": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 120
        },
        {
          "type": "null"
        }
      ],
      "title": "Target Id"
    },
    "path": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 400
        },
        {
          "type": "null"
        }
      ],
      "title": "Path"
    },
    "meta": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "title": "Meta"
    }
  },
  "type": "object",
  "required": [
    "event"
  ],
  "title": "ClickBody"
}
```

### Schema `CompleteLessonBody`

```json
{
  "properties": {
    "course_id": {
      "type": "string",
      "title": "Course Id"
    },
    "lesson_id": {
      "type": "string",
      "title": "Lesson Id"
    }
  },
  "type": "object",
  "required": [
    "course_id",
    "lesson_id"
  ],
  "title": "CompleteLessonBody"
}
```

### Schema `CreateVideoBody`

```json
{
  "properties": {
    "title": {
      "type": "string",
      "minLength": 1,
      "title": "Title"
    },
    "collectionId": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Collectionid"
    }
  },
  "type": "object",
  "required": [
    "title"
  ],
  "title": "CreateVideoBody"
}
```

### Schema `DemoLoginBody`

```json
{
  "properties": {
    "email": {
      "type": "string",
      "minLength": 1,
      "title": "Email"
    },
    "password": {
      "type": "string",
      "minLength": 1,
      "title": "Password"
    },
    "role": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Role"
    }
  },
  "type": "object",
  "required": [
    "email",
    "password"
  ],
  "title": "DemoLoginBody"
}
```

### Schema `HTTPValidationError`

```json
{
  "properties": {
    "detail": {
      "items": {
        "$ref": "#/components/schemas/ValidationError"
      },
      "type": "array",
      "title": "Detail"
    }
  },
  "type": "object",
  "title": "HTTPValidationError"
}
```

### Schema `MePatch`

```json
{
  "properties": {
    "display_name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Display Name"
    },
    "gender": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Gender"
    },
    "is_convert": {
      "anyOf": [
        {
          "type": "boolean"
        },
        {
          "type": "null"
        }
      ],
      "title": "Is Convert"
    },
    "language": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Language"
    },
    "onboarding_complete": {
      "anyOf": [
        {
          "type": "boolean"
        },
        {
          "type": "null"
        }
      ],
      "title": "Onboarding Complete"
    }
  },
  "type": "object",
  "title": "MePatch"
}
```

### Schema `StatusBody`

```json
{
  "properties": {
    "status": {
      "type": "string",
      "title": "Status"
    }
  },
  "type": "object",
  "required": [
    "status"
  ],
  "title": "StatusBody"
}
```

### Schema `SubmitBody`

```json
{
  "properties": {
    "course_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Course Id"
    },
    "answers": {
      "additionalProperties": true,
      "type": "object",
      "title": "Answers",
      "default": {}
    }
  },
  "type": "object",
  "title": "SubmitBody"
}
```

### Schema `ValidationError`

```json
{
  "properties": {
    "loc": {
      "items": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "integer"
          }
        ]
      },
      "type": "array",
      "title": "Location"
    },
    "msg": {
      "type": "string",
      "title": "Message"
    },
    "type": {
      "type": "string",
      "title": "Error Type"
    }
  },
  "type": "object",
  "required": [
    "loc",
    "msg",
    "type"
  ],
  "title": "ValidationError"
}
```

### Schema `app__routes__chapters__SaveBody`

```json
{
  "properties": {
    "course_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Course Id"
    },
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

### Schema `app__routes__communities__SaveBody`

```json
{
  "properties": {
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload"
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "required": [
    "payload"
  ],
  "title": "SaveBody"
}
```

### Schema `app__routes__courses__SaveBody`

```json
{
  "properties": {
    "community_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Community Id"
    },
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

### Schema `app__routes__lessons__SaveBody`

```json
{
  "properties": {
    "chapter_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Chapter Id"
    },
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

### Schema `app__routes__tests__SaveBody`

```json
{
  "properties": {
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "questions": {
      "anyOf": [
        {
          "items": {
            "additionalProperties": true,
            "type": "object"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "title": "Questions"
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

## Endpoints

### `GET /api/`

- **operationId**: `root_api__get`
- **tags**: —
- **summary**: Root
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/admins`

- **operationId**: `list_admins_api_admins_get`
- **tags**: users
- **summary**: List Admins
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/admins" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/admins/{profile_id}`

- **operationId**: `delete_admin_api_admins__profile_id__delete`
- **tags**: users
- **summary**: Delete Admin
- **parameters**:
  - `profile_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/admins/{profile_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/auth/demo-login`

- **operationId**: `demo_login_api_auth_demo_login_post`
- **tags**: auth
- **summary**: Demo Login
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/DemoLoginBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/auth/demo-login" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/bunny/config`

- **operationId**: `get_config_api_bunny_config_get`
- **tags**: bunny-stream
- **summary**: Get Config
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/config" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/bunny/statistics`

- **operationId**: `library_statistics_api_bunny_statistics_get`
- **tags**: bunny-stream
- **summary**: Library Statistics
- Bunny Stream analytics — views, watch time, countries, engagement.
- **parameters**:
  - `dateFrom` (query, optional) type=`any` — 
  - `dateTo` (query, optional) type=`any` — 
  - `hourly` (query, optional) type=`boolean` — 
  - `videoGuid` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/statistics" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/bunny/upload`

- **operationId**: `create_and_upload_api_bunny_upload_post`
- **tags**: bunny-stream
- **summary**: Create And Upload
- Create a video object then upload the binary in one step.
- **requestBody**:
  - content-type: `multipart/form-data`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/Body_create_and_upload_api_bunny_upload_post"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/bunny/upload" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/bunny/videos`

- **operationId**: `list_videos_api_bunny_videos_get`
- **tags**: bunny-stream
- **summary**: List Videos
- **parameters**:
  - `page` (query, optional) type=`integer` — 
  - `itemsPerPage` (query, optional) type=`integer` — 
  - `search` (query, optional) type=`string` — 
  - `orderBy` (query, optional) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/videos" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/bunny/videos`

- **operationId**: `create_video_api_bunny_videos_post`
- **tags**: bunny-stream
- **summary**: Create Video
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/CreateVideoBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/bunny/videos" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `DELETE /api/bunny/videos/{video_id}`

- **operationId**: `delete_video_api_bunny_videos__video_id__delete`
- **tags**: bunny-stream
- **summary**: Delete Video
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/bunny/videos/{video_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/bunny/videos/{video_id}`

- **operationId**: `get_video_api_bunny_videos__video_id__get`
- **tags**: bunny-stream
- **summary**: Get Video
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/videos/{video_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/bunny/videos/{video_id}/play`

- **operationId**: `play_info_api_bunny_videos__video_id__play_get`
- **tags**: bunny-stream
- **summary**: Play Info
- Public play URLs for embed (no secret keys).
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/videos/{video_id}/play" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/bunny/videos/{video_id}/upload`

- **operationId**: `upload_video_api_bunny_videos__video_id__upload_post`
- **tags**: bunny-stream
- **summary**: Upload Video
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `multipart/form-data`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/Body_upload_video_api_bunny_videos__video_id__upload_post"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/bunny/videos/{video_id}/upload" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/chapters`

- **operationId**: `list_chapters_api_chapters_get`
- **tags**: chapters
- **summary**: List Chapters
- **parameters**:
  - `course_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/chapters" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/chapters/{chapter_id}`

- **operationId**: `delete_chapter_api_chapters__chapter_id__delete`
- **tags**: chapters
- **summary**: Delete Chapter
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/chapters/{chapter_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/chapters/{chapter_id}`

- **operationId**: `get_chapter_api_chapters__chapter_id__get`
- **tags**: chapters
- **summary**: Get Chapter
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/chapters/{chapter_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/chapters/{chapter_id}/context`

- **operationId**: `chapter_context_api_chapters__chapter_id__context_get`
- **tags**: chapters
- **summary**: Chapter Context
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
  - `course_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/chapters/{chapter_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/chapters/{chapter_id}/save`

- **operationId**: `save_chapter_api_chapters__chapter_id__save_post`
- **tags**: chapters
- **summary**: Save Chapter
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__chapters__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/chapters/{chapter_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/communities`

- **operationId**: `list_communities_api_communities_get`
- **tags**: communities
- **summary**: List Communities
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/communities" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/communities/{community_id}`

- **operationId**: `delete_community_api_communities__community_id__delete`
- **tags**: communities
- **summary**: Delete Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/communities/{community_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/communities/{community_id}`

- **operationId**: `get_community_api_communities__community_id__get`
- **tags**: communities
- **summary**: Get Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/communities/{community_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/communities/{community_id}/context`

- **operationId**: `community_context_api_communities__community_id__context_get`
- **tags**: communities
- **summary**: Community Context
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/communities/{community_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/communities/{community_id}/join`

- **operationId**: `join_community_api_communities__community_id__join_post`
- **tags**: communities
- **summary**: Join Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/communities/{community_id}/join" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/communities/{community_id}/save`

- **operationId**: `save_community_api_communities__community_id__save_post`
- **tags**: communities
- **summary**: Save Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__communities__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/communities/{community_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/courses`

- **operationId**: `list_courses_api_courses_get`
- **tags**: courses
- **summary**: List Courses
- **parameters**:
  - `community_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/courses" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/courses/{course_id}`

- **operationId**: `delete_course_api_courses__course_id__delete`
- **tags**: courses
- **summary**: Delete Course
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/courses/{course_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/courses/{course_id}`

- **operationId**: `get_course_api_courses__course_id__get`
- **tags**: courses
- **summary**: Get Course
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/courses/{course_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/courses/{course_id}/context`

- **operationId**: `course_context_api_courses__course_id__context_get`
- **tags**: courses
- **summary**: Course Context
- **parameters**:
  - `course_id` (path, required) type=`string` — 
  - `community_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/courses/{course_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/courses/{course_id}/save`

- **operationId**: `save_course_api_courses__course_id__save_post`
- **tags**: courses
- **summary**: Save Course
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__courses__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/courses/{course_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/events/click`

- **operationId**: `track_click_api_events_click_post`
- **tags**: events
- **summary**: Track Click
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/ClickBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/events/click" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/grading/pending`

- **operationId**: `grading_pending_api_grading_pending_get`
- **tags**: stubs
- **summary**: Grading Pending
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/grading/pending" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/grading/stats`

- **operationId**: `grading_stats_api_grading_stats_get`
- **tags**: stubs
- **summary**: Grading Stats
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/grading/stats" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/health`

- **operationId**: `health_api_health_get`
- **tags**: —
- **summary**: Health
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/health" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/invites`

- **operationId**: `invites_api_invites_get`
- **tags**: stubs
- **summary**: Invites
- **parameters**:
  - `type` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/invites" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/lessons`

- **operationId**: `list_lessons_api_lessons_get`
- **tags**: lessons
- **summary**: List Lessons
- **parameters**:
  - `chapter_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/lessons" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/lessons/{lesson_id}`

- **operationId**: `delete_lesson_api_lessons__lesson_id__delete`
- **tags**: lessons
- **summary**: Delete Lesson
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/lessons/{lesson_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/lessons/{lesson_id}`

- **operationId**: `get_lesson_api_lessons__lesson_id__get`
- **tags**: lessons
- **summary**: Get Lesson
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/lessons/{lesson_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/lessons/{lesson_id}/context`

- **operationId**: `lesson_context_api_lessons__lesson_id__context_get`
- **tags**: lessons
- **summary**: Lesson Context
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
  - `chapter_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/lessons/{lesson_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/lessons/{lesson_id}/save`

- **operationId**: `save_lesson_api_lessons__lesson_id__save_post`
- **tags**: lessons
- **summary**: Save Lesson
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__lessons__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/lessons/{lesson_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/live-classes`

- **operationId**: `list_live_classes_api_live_classes_get`
- **tags**: live
- **summary**: List Live Classes
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/live-classes" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/live-classes/{class_id}`

- **operationId**: `delete_live_class_api_live_classes__class_id__delete`
- **tags**: live
- **summary**: Delete Live Class
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/live-classes/{class_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/live-classes/{class_id}`

- **operationId**: `get_live_class_api_live_classes__class_id__get`
- **tags**: live
- **summary**: Get Live Class
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/live-classes/{class_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `PUT /api/live-classes/{class_id}`

- **operationId**: `save_live_class_api_live_classes__class_id__put`
- **tags**: live
- **summary**: Save Live Class
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "type": "object",
      "additionalProperties": true,
      "title": "Payload"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X PUT "http://localhost:8000/api/live-classes/{class_id}" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/live-classes/{class_id}/status`

- **operationId**: `update_status_api_live_classes__class_id__status_post`
- **tags**: live
- **summary**: Update Status
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/StatusBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/live-classes/{class_id}/status" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/me`

- **operationId**: `get_me_api_me_get`
- **tags**: me
- **summary**: Get Me
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/me" -H "Authorization: Bearer $TOKEN"
  ```

---

### `PATCH /api/me`

- **operationId**: `patch_me_api_me_patch`
- **tags**: me
- **summary**: Patch Me
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/MePatch"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X PATCH "http://localhost:8000/api/me" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `DELETE /api/media`

- **operationId**: `delete_media_api_media_delete`
- **tags**: storage
- **summary**: Delete Media
- **parameters**:
  - `path` (query, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/media" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/media`

- **operationId**: `list_media_api_media_get`
- **tags**: storage
- **summary**: List Media
- **parameters**:
  - `limit` (query, optional) type=`integer` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/media" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/media/upload`

- **operationId**: `upload_media_api_media_upload_post`
- **tags**: storage
- **summary**: Upload Media
- **requestBody**:
  - content-type: `multipart/form-data`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/Body_upload_media_api_media_upload_post"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/media/upload" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/overview/stats`

- **operationId**: `overview_stats_api_overview_stats_get`
- **tags**: stubs
- **summary**: Overview Stats
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/overview/stats" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/progress`

- **operationId**: `get_progress_api_progress_get`
- **tags**: progress
- **summary**: Get Progress
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/progress" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/progress/course/{course_id}`

- **operationId**: `course_progress_api_progress_course__course_id__get`
- **tags**: progress
- **summary**: Course Progress
- Return unlock map: lessons sequential; next chapter unlocks when prior chapter lessons done; tests optional.
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/progress/course/{course_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/progress/lessons/complete`

- **operationId**: `complete_lesson_api_progress_lessons_complete_post`
- **tags**: progress
- **summary**: Complete Lesson
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/CompleteLessonBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/progress/lessons/complete" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/settings`

- **operationId**: `settings_api_settings_get`
- **tags**: stubs
- **summary**: Settings
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/settings" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/settings`

- **operationId**: `save_settings_api_settings_post`
- **tags**: stubs
- **summary**: Save Settings
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/settings" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/storage/config`

- **operationId**: `storage_config_api_storage_config_get`
- **tags**: storage
- **summary**: Storage Config
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/storage/config" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/students`

- **operationId**: `list_students_api_students_get`
- **tags**: users
- **summary**: List Students
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/students" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/students/{profile_id}`

- **operationId**: `delete_student_api_students__profile_id__delete`
- **tags**: users
- **summary**: Delete Student
- **parameters**:
  - `profile_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/students/{profile_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/teachers`

- **operationId**: `list_teachers_api_teachers_get`
- **tags**: users
- **summary**: List Teachers
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/teachers" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/tests`

- **operationId**: `list_tests_api_tests_get`
- **tags**: tests
- **summary**: List Tests
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/tests" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/tests/{test_id}`

- **operationId**: `get_test_api_tests__test_id__get`
- **tags**: tests
- **summary**: Get Test
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/tests/{test_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/tests/{test_id}/context`

- **operationId**: `test_context_api_tests__test_id__context_get`
- **tags**: tests
- **summary**: Test Context
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/tests/{test_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/tests/{test_id}/save`

- **operationId**: `save_test_api_tests__test_id__save_post`
- **tags**: tests
- **summary**: Save Test
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__tests__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/tests/{test_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/tests/{test_id}/submit`

- **operationId**: `submit_test_api_tests__test_id__submit_post`
- **tags**: tests
- **summary**: Submit Test
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/SubmitBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/tests/{test_id}/submit" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/translate`

- **operationId**: `translate_api_translate_post`
- **tags**: stubs
- **summary**: Translate
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "additionalProperties": true,
      "type": "object",
      "title": "Body"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/translate" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---


---

<!-- source: docs/10-FILE-INVENTORY-BACKEND.md -->

# 10 — File Inventory: Backend

Generated inventory of `backend/app` (22 files).

| Path | Role |
|------|------|
| `backend/app/__init__.py` | Python module: __init__ |
| ↳ size | 0 bytes; suffix `.py` |
| `backend/app/auth_utils.py` | JWT demo auth helpers and role guards |
| ↳ size | 2418 bytes; suffix `.py` |
| ↳ symbols | `def hash_password`, `def verify_password`, `def make_token`, `def decode_token`, `def current_user`, `def optional_user`, `def require_admin`, `def as_uuid` |
| `backend/app/bunny.py` | Bunny Stream API helpers |
| ↳ size | 4087 bytes; suffix `.py` |
| ↳ symbols | `def bunny_configured`, `def library_id`, `def cdn_hostname`, `def pull_zone`, `def _access_key`, `def public_config`, `def thumbnail_url`, `def embed_url`, `def enrich_video`, `async def stream_request` |
| ↳ note | """Bunny Stream API client (server-side only).""" |
| `backend/app/db.py` | Supabase client and schema ensure |
| ↳ size | 5454 bytes; suffix `.py` |
| ↳ symbols | `def get_sb`, `def reset_sb`, `def sb_data`, `def _is_transient`, `def sb_execute`, `def sb_one`, `def _database_url`, `def ensure_schema`, `def seed_if_empty` |
| `backend/app/query.py` | Shared query helpers |
| ↳ size | 595 bytes; suffix `.py` |
| ↳ symbols | `def one_or_none` |
| ↳ note | """Safe single-row fetch. supabase maybe_single() can return None on empty.""" |
| `backend/app/routes/__init__.py` | FastAPI route module: __init__ |
| ↳ size | 0 bytes; suffix `.py` |
| `backend/app/routes/auth.py` | FastAPI route module: auth |
| ↳ size | 2864 bytes; suffix `.py` |
| ↳ symbols | `class DemoLoginBody`, `def demo_login`, `route POST /auth/demo-login` |
| `backend/app/routes/bunny.py` | Bunny Stream API helpers |
| ↳ size | 5681 bytes; suffix `.py` |
| ↳ symbols | `class CreateVideoBody`, `def get_config`, `async def list_videos`, `async def get_video`, `async def create_video`, `async def upload_video`, `async def create_and_upload`, `async def delete_video`, `async def library_statistics`, `async def play_info`, `route GET /config`, `route GET /videos`, `route GET /videos/{video_id}`, `route POST /videos`, `route POST /videos/{video_id}/upload`, `route POST /upload`, `route DELETE /videos/{video_id}`, `route GET /statistics`, `route GET /videos/{video_id}/play` |
| ↳ note | """Bunny Stream BFF — library, upload, analytics (keys stay server-side).""" |
| `backend/app/routes/chapters.py` | FastAPI route module: chapters |
| ↳ size | 4473 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `def list_chapters`, `def get_chapter`, `def chapter_context`, `def save_chapter`, `def delete_chapter`, `route GET /chapters`, `route GET /chapters/{chapter_id}`, `route GET /chapters/{chapter_id}/context`, `route POST /chapters/{chapter_id}/save`, `route DELETE /chapters/{chapter_id}` |
| `backend/app/routes/communities.py` | FastAPI route module: communities |
| ↳ size | 9433 bytes; suffix `.py` |
| ↳ symbols | `class CommunityPayload`, `class SaveBody`, `def _slug`, `def _can_join`, `def _suggest_score`, `def list_communities`, `def get_community`, `def community_context`, `def save_community`, `def delete_community`, `def join_community`, `route GET /communities`, `route GET /communities/{community_id}`, `route GET /communities/{community_id}/context`, `route POST /communities/{community_id}/save`, `route DELETE /communities/{community_id}`, `route POST /communities/{community_id}/join` |
| `backend/app/routes/courses.py` | FastAPI route module: courses |
| ↳ size | 7035 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `def list_courses`, `def get_course`, `def course_context`, `def save_course`, `def delete_course`, `route GET /courses`, `route GET /courses/{course_id}`, `route GET /courses/{course_id}/context`, `route POST /courses/{course_id}/save`, `route DELETE /courses/{course_id}` |
| `backend/app/routes/events.py` | FastAPI route module: events |
| ↳ size | 1139 bytes; suffix `.py` |
| ↳ symbols | `class ClickBody`, `def track_click`, `route POST /events/click` |
| `backend/app/routes/lessons.py` | FastAPI route module: lessons |
| ↳ size | 7011 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `def _normalize_materials`, `def _public_lesson`, `def _lesson_row`, `def list_lessons`, `def get_lesson`, `def lesson_context`, `def save_lesson`, `def delete_lesson`, `route GET /lessons`, `route GET /lessons/{lesson_id}`, `route GET /lessons/{lesson_id}/context`, `route POST /lessons/{lesson_id}/save`, `route DELETE /lessons/{lesson_id}` |
| `backend/app/routes/live.py` | FastAPI route module: live |
| ↳ size | 7787 bytes; suffix `.py` |
| ↳ symbols | `def _title_status`, `def _parse_time_12h`, `def _derive_starts_at`, `def _derive_ends_at`, `def _public_live_row`, `def list_live_classes`, `def get_live_class`, `def save_live_class`, `def delete_live_class`, `class StatusBody`, `def update_status`, `route GET /live-classes`, `route GET /live-classes/{class_id}`, `route PUT /live-classes/{class_id}`, `route DELETE /live-classes/{class_id}`, `route POST /live-classes/{class_id}/status` |
| `backend/app/routes/me.py` | FastAPI route module: me |
| ↳ size | 2437 bytes; suffix `.py` |
| ↳ symbols | `class MePatch`, `def get_me`, `def patch_me`, `route GET /me`, `route PATCH /me` |
| `backend/app/routes/progress.py` | FastAPI route module: progress |
| ↳ size | 5684 bytes; suffix `.py` |
| ↳ symbols | `class CompleteLessonBody`, `def get_progress`, `def complete_lesson`, `def course_progress`, `route GET /progress`, `route POST /progress/lessons/complete`, `route GET /progress/course/{course_id}` |
| `backend/app/routes/storage.py` | Supabase S3 materials storage helpers |
| ↳ size | 2274 bytes; suffix `.py` |
| ↳ symbols | `def storage_config`, `def list_media`, `async def upload_media`, `def delete_media`, `route GET /storage/config`, `route GET /media`, `route POST /media/upload`, `route DELETE /media` |
| ↳ note | """Materials media library — Supabase Storage (S3). Videos are not accepted here.""" |
| `backend/app/routes/stubs.py` | FastAPI route module: stubs |
| ↳ size | 7058 bytes; suffix `.py` |
| ↳ symbols | `def invites`, `def grading_pending`, `def grading_stats`, `def settings`, `def save_settings`, `def overview_stats`, `def translate`, `route GET /invites`, `route GET /grading/pending`, `route GET /grading/stats`, `route GET /settings`, `route POST /settings`, `route GET /overview/stats`, `route POST /translate` |
| ↳ note | """Lightweight stubs so CMS screens that we hide still don't 500.""" |
| `backend/app/routes/tests.py` | FastAPI route module: tests |
| ↳ size | 8764 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `class SubmitBody`, `def _auto_score`, `def _normalize_question`, `def _apply_attachment`, `def list_tests`, `def get_test`, `def test_context`, `def save_test`, `def submit_test`, `route GET /tests`, `route GET /tests/{test_id}`, `route GET /tests/{test_id}/context`, `route POST /tests/{test_id}/save`, `route POST /tests/{test_id}/submit` |
| `backend/app/routes/users.py` | FastAPI route module: users |
| ↳ size | 7986 bytes; suffix `.py` |
| ↳ symbols | `def _accounts_by_role`, `def _profile_map`, `def _student_progress`, `def _student_row`, `def list_students`, `def delete_student`, `def list_admins`, `def delete_admin`, `def list_teachers`, `route GET /students`, `route DELETE /students/{profile_id}`, `route GET /admins`, `route DELETE /admins/{profile_id}`, `route GET /teachers` |
| ↳ note | """CMS People: list/delete students and admins (no teachers).""" |
| `backend/app/seed.py` | Demo seed data when DB empty |
| ↳ size | 10328 bytes; suffix `.py` |
| ↳ symbols | `def _upsert`, `def run_seed` |
| ↳ note | """Idempotent demo seed — lean tree for CMS → student linearity.""" |
| `backend/app/storage.py` | Supabase S3 materials storage helpers |
| ↳ size | 8835 bytes; suffix `.py` |
| ↳ symbols | `def storage_configured`, `def _s3`, `def public_base_url`, `def public_url`, `def _safe_name`, `def assert_not_video`, `def ensure_bucket`, `def build_object_key`, `def guess_type`, `def upload_bytes`, `def list_objects`, `def delete_object`, `def _size_label` |
| ↳ note | """Supabase Storage (S3) for lesson/community materials — not videos.""" |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `routes` | 15 |
| `(root)` | 7 |

# Backend root Python files

Generated inventory of `backend` (25 files).

| Path | Role |
|------|------|
| `backend/app/__init__.py` | Python module: __init__ |
| ↳ size | 0 bytes; suffix `.py` |
| `backend/app/auth_utils.py` | JWT demo auth helpers and role guards |
| ↳ size | 2418 bytes; suffix `.py` |
| ↳ symbols | `def hash_password`, `def verify_password`, `def make_token`, `def decode_token`, `def current_user`, `def optional_user`, `def require_admin`, `def as_uuid` |
| `backend/app/bunny.py` | Bunny Stream API helpers |
| ↳ size | 4087 bytes; suffix `.py` |
| ↳ symbols | `def bunny_configured`, `def library_id`, `def cdn_hostname`, `def pull_zone`, `def _access_key`, `def public_config`, `def thumbnail_url`, `def embed_url`, `def enrich_video`, `async def stream_request` |
| ↳ note | """Bunny Stream API client (server-side only).""" |
| `backend/app/db.py` | Supabase client and schema ensure |
| ↳ size | 5454 bytes; suffix `.py` |
| ↳ symbols | `def get_sb`, `def reset_sb`, `def sb_data`, `def _is_transient`, `def sb_execute`, `def sb_one`, `def _database_url`, `def ensure_schema`, `def seed_if_empty` |
| `backend/app/query.py` | Shared query helpers |
| ↳ size | 595 bytes; suffix `.py` |
| ↳ symbols | `def one_or_none` |
| ↳ note | """Safe single-row fetch. supabase maybe_single() can return None on empty.""" |
| `backend/app/routes/__init__.py` | FastAPI route module: __init__ |
| ↳ size | 0 bytes; suffix `.py` |
| `backend/app/routes/auth.py` | FastAPI route module: auth |
| ↳ size | 2864 bytes; suffix `.py` |
| ↳ symbols | `class DemoLoginBody`, `def demo_login`, `route POST /auth/demo-login` |
| `backend/app/routes/bunny.py` | Bunny Stream API helpers |
| ↳ size | 5681 bytes; suffix `.py` |
| ↳ symbols | `class CreateVideoBody`, `def get_config`, `async def list_videos`, `async def get_video`, `async def create_video`, `async def upload_video`, `async def create_and_upload`, `async def delete_video`, `async def library_statistics`, `async def play_info`, `route GET /config`, `route GET /videos`, `route GET /videos/{video_id}`, `route POST /videos`, `route POST /videos/{video_id}/upload`, `route POST /upload`, `route DELETE /videos/{video_id}`, `route GET /statistics`, `route GET /videos/{video_id}/play` |
| ↳ note | """Bunny Stream BFF — library, upload, analytics (keys stay server-side).""" |
| `backend/app/routes/chapters.py` | FastAPI route module: chapters |
| ↳ size | 4473 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `def list_chapters`, `def get_chapter`, `def chapter_context`, `def save_chapter`, `def delete_chapter`, `route GET /chapters`, `route GET /chapters/{chapter_id}`, `route GET /chapters/{chapter_id}/context`, `route POST /chapters/{chapter_id}/save`, `route DELETE /chapters/{chapter_id}` |
| `backend/app/routes/communities.py` | FastAPI route module: communities |
| ↳ size | 9433 bytes; suffix `.py` |
| ↳ symbols | `class CommunityPayload`, `class SaveBody`, `def _slug`, `def _can_join`, `def _suggest_score`, `def list_communities`, `def get_community`, `def community_context`, `def save_community`, `def delete_community`, `def join_community`, `route GET /communities`, `route GET /communities/{community_id}`, `route GET /communities/{community_id}/context`, `route POST /communities/{community_id}/save`, `route DELETE /communities/{community_id}`, `route POST /communities/{community_id}/join` |
| `backend/app/routes/courses.py` | FastAPI route module: courses |
| ↳ size | 7035 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `def list_courses`, `def get_course`, `def course_context`, `def save_course`, `def delete_course`, `route GET /courses`, `route GET /courses/{course_id}`, `route GET /courses/{course_id}/context`, `route POST /courses/{course_id}/save`, `route DELETE /courses/{course_id}` |
| `backend/app/routes/events.py` | FastAPI route module: events |
| ↳ size | 1139 bytes; suffix `.py` |
| ↳ symbols | `class ClickBody`, `def track_click`, `route POST /events/click` |
| `backend/app/routes/lessons.py` | FastAPI route module: lessons |
| ↳ size | 7011 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `def _normalize_materials`, `def _public_lesson`, `def _lesson_row`, `def list_lessons`, `def get_lesson`, `def lesson_context`, `def save_lesson`, `def delete_lesson`, `route GET /lessons`, `route GET /lessons/{lesson_id}`, `route GET /lessons/{lesson_id}/context`, `route POST /lessons/{lesson_id}/save`, `route DELETE /lessons/{lesson_id}` |
| `backend/app/routes/live.py` | FastAPI route module: live |
| ↳ size | 7787 bytes; suffix `.py` |
| ↳ symbols | `def _title_status`, `def _parse_time_12h`, `def _derive_starts_at`, `def _derive_ends_at`, `def _public_live_row`, `def list_live_classes`, `def get_live_class`, `def save_live_class`, `def delete_live_class`, `class StatusBody`, `def update_status`, `route GET /live-classes`, `route GET /live-classes/{class_id}`, `route PUT /live-classes/{class_id}`, `route DELETE /live-classes/{class_id}`, `route POST /live-classes/{class_id}/status` |
| `backend/app/routes/me.py` | FastAPI route module: me |
| ↳ size | 2437 bytes; suffix `.py` |
| ↳ symbols | `class MePatch`, `def get_me`, `def patch_me`, `route GET /me`, `route PATCH /me` |
| `backend/app/routes/progress.py` | FastAPI route module: progress |
| ↳ size | 5684 bytes; suffix `.py` |
| ↳ symbols | `class CompleteLessonBody`, `def get_progress`, `def complete_lesson`, `def course_progress`, `route GET /progress`, `route POST /progress/lessons/complete`, `route GET /progress/course/{course_id}` |
| `backend/app/routes/storage.py` | Supabase S3 materials storage helpers |
| ↳ size | 2274 bytes; suffix `.py` |
| ↳ symbols | `def storage_config`, `def list_media`, `async def upload_media`, `def delete_media`, `route GET /storage/config`, `route GET /media`, `route POST /media/upload`, `route DELETE /media` |
| ↳ note | """Materials media library — Supabase Storage (S3). Videos are not accepted here.""" |
| `backend/app/routes/stubs.py` | FastAPI route module: stubs |
| ↳ size | 7058 bytes; suffix `.py` |
| ↳ symbols | `def invites`, `def grading_pending`, `def grading_stats`, `def settings`, `def save_settings`, `def overview_stats`, `def translate`, `route GET /invites`, `route GET /grading/pending`, `route GET /grading/stats`, `route GET /settings`, `route POST /settings`, `route GET /overview/stats`, `route POST /translate` |
| ↳ note | """Lightweight stubs so CMS screens that we hide still don't 500.""" |
| `backend/app/routes/tests.py` | FastAPI route module: tests |
| ↳ size | 8764 bytes; suffix `.py` |
| ↳ symbols | `class SaveBody`, `class SubmitBody`, `def _auto_score`, `def _normalize_question`, `def _apply_attachment`, `def list_tests`, `def get_test`, `def test_context`, `def save_test`, `def submit_test`, `route GET /tests`, `route GET /tests/{test_id}`, `route GET /tests/{test_id}/context`, `route POST /tests/{test_id}/save`, `route POST /tests/{test_id}/submit` |
| `backend/app/routes/users.py` | FastAPI route module: users |
| ↳ size | 7986 bytes; suffix `.py` |
| ↳ symbols | `def _accounts_by_role`, `def _profile_map`, `def _student_progress`, `def _student_row`, `def list_students`, `def delete_student`, `def list_admins`, `def delete_admin`, `def list_teachers`, `route GET /students`, `route DELETE /students/{profile_id}`, `route GET /admins`, `route DELETE /admins/{profile_id}`, `route GET /teachers` |
| ↳ note | """CMS People: list/delete students and admins (no teachers).""" |
| `backend/app/seed.py` | Demo seed data when DB empty |
| ↳ size | 10328 bytes; suffix `.py` |
| ↳ symbols | `def _upsert`, `def run_seed` |
| ↳ note | """Idempotent demo seed — lean tree for CMS → student linearity.""" |
| `backend/app/storage.py` | Supabase S3 materials storage helpers |
| ↳ size | 8835 bytes; suffix `.py` |
| ↳ symbols | `def storage_configured`, `def _s3`, `def public_base_url`, `def public_url`, `def _safe_name`, `def assert_not_video`, `def ensure_bucket`, `def build_object_key`, `def guess_type`, `def upload_bytes`, `def list_objects`, `def delete_object`, `def _size_label` |
| ↳ note | """Supabase Storage (S3) for lesson/community materials — not videos.""" |
| `backend/scripts/bootstrap_db.py` | Supabase client and schema ensure |
| ↳ size | 734 bytes; suffix `.py` |
| `backend/scripts/import_seed_json.py` | Python module: import_seed_json |
| ↳ size | 13792 bytes; suffix `.py` |
| ↳ symbols | `def _chunk`, `def _upsert`, `def _ensure_columns`, `def _normalize_illustration`, `def _live_starts`, `def _audience_for`, `def _map_question`, `def import_seed` |
| `backend/server.py` | FastAPI application entrypoint |
| ↳ size | 3644 bytes; suffix `.py` |
| ↳ symbols | `def on_startup`, `def root`, `def health` |
| ↳ note | """Markaz shared demo API — Supabase-backed FastAPI BFF.""" |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `app` | 22 |
| `scripts` | 2 |
| `(root)` | 1 |


---

<!-- source: docs/10-FILE-INVENTORY-CMS.md -->

# 10 — File Inventory: CMS frontend/src

Generated inventory of `cms-al-salam-islamic-centre/frontend/src` (187 files).

| Path | Role |
|------|------|
| `cms-al-salam-islamic-centre/frontend/src/App.css` | Stylesheet |
| ↳ size | 612 bytes; suffix `.css` |
| `cms-al-salam-islamic-centre/frontend/src/App.js` | Source module (src/app) |
| ↳ size | 5447 bytes; suffix `.js` |
| ↳ symbols | `export function App`, `function LegacyContentRedirect`, `function AppRoutes` |
| `cms-al-salam-islamic-centre/frontend/src/components/auth/ProtectedRoute.jsx` | Source module (auth/protectedroute) |
| ↳ size | 400 bytes; suffix `.jsx` |
| ↳ symbols | `export function ProtectedRoute` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/ChapterBuilderDesktop.jsx` | Source module (academy/chapterbuilderdesktop) |
| ↳ size | 21357 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterBuilderDesktop`, `function statusDesc` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/ChapterDetailDesktop.jsx` | Source module (academy/chapterdetaildesktop) |
| ↳ size | 13075 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterDetailDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/ChapterEditorDesktop.jsx` | Source module (academy/chaptereditordesktop) |
| ↳ size | 4702 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterEditorDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CommunitiesDesktop.jsx` | Source module (academy/communitiesdesktop) |
| ↳ size | 4811 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunitiesDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CommunityBuilderDesktop.jsx` | Source module (academy/communitybuilderdesktop) |
| ↳ size | 13274 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityBuilderDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CommunityDetailDesktop.jsx` | Source module (academy/communitydetaildesktop) |
| ↳ size | 15049 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityDetailDesktop`, `const CourseTile`, `const pageStart` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CommunityEditorDesktop.jsx` | Source module (academy/communityeditordesktop) |
| ↳ size | 3345 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityEditorDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CourseBuilderDesktop.jsx` | Source module (academy/coursebuilderdesktop) |
| ↳ size | 16425 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseBuilderDesktop`, `function statusDesc` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CourseDetailDesktop.jsx` | Source module (academy/coursedetaildesktop) |
| ↳ size | 12245 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseDetailDesktop`, `const deleteChapter` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CourseEditorDesktop.jsx` | Source module (academy/courseeditordesktop) |
| ↳ size | 4180 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseEditorDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/CourseListDesktop.jsx` | Source module (academy/courselistdesktop) |
| ↳ size | 15100 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseListDesktop`, `const CourseIllustration`, `const CourseCard`, `const CommunitySidebarCard`, `const pageStart` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/LessonBuilderDesktop.jsx` | Source module (academy/lessonbuilderdesktop) |
| ↳ size | 3815 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonBuilderDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/LessonEditorDesktop.jsx` | Source module (academy/lessoneditordesktop) |
| ↳ size | 3943 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonEditorDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/MediaPickerPage.jsx` | Source module (academy/mediapickerpage) |
| ↳ size | 16798 bytes; suffix `.jsx` |
| ↳ symbols | `export function MediaPickerPage`, `function sizeText`, `function MediaThumb`, `function MediaCard`, `function SelectedAssetPanel`, `const uploadFiles`, `const removeSelected` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/academy/OverviewDesktop.jsx` | Source module (academy/overviewdesktop) |
| ↳ size | 12423 bytes; suffix `.jsx` |
| ↳ symbols | `export function OverviewDesktop`, `function ActivityIcon` |
| `cms-al-salam-islamic-centre/frontend/src/components/desktop/layout/DesktopShell.jsx` | CMS desktop navigation shell |
| ↳ size | 6695 bytes; suffix `.jsx` |
| ↳ symbols | `export const DesktopShell`, `function UserMenu`, `const handleLogout`, `const isActive` |
| `cms-al-salam-islamic-centre/frontend/src/components/login/LoginColorPalette.jsx` | Source module (login/logincolorpalette) |
| ↳ size | 552 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoginColorPalette` |
| ↳ note | /** Original vertical colour-palette strip on the login left edge. */ |
| `cms-al-salam-islamic-centre/frontend/src/components/login/LoginHero.jsx` | Source module (login/loginhero) |
| ↳ size | 1393 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoginHero` |
| ↳ note | /** Garden hero: tree scaled up slightly and bled off the right edge; birds above. */ |
| `cms-al-salam-islamic-centre/frontend/src/components/login/LoginLogo.jsx` | Source module (login/loginlogo) |
| ↳ size | 345 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoginLogo` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/ChapterBuilderMobile.jsx` | Source module (academy/chapterbuildermobile) |
| ↳ size | 11082 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterBuilderMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/ChapterDetailMobile.jsx` | Source module (academy/chapterdetailmobile) |
| ↳ size | 4236 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterDetailMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/ChapterEditorMobile.jsx` | Source module (academy/chaptereditormobile) |
| ↳ size | 8242 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterEditorMobile`, `function statusDesc` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CommunitiesMobile.jsx` | Source module (academy/communitiesmobile) |
| ↳ size | 3316 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunitiesMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CommunityBuilderMobile.jsx` | Source module (academy/communitybuildermobile) |
| ↳ size | 9401 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityBuilderMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CommunityDetailMobile.jsx` | Source module (academy/communitydetailmobile) |
| ↳ size | 7556 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityDetailMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CommunityEditorMobile.jsx` | Source module (academy/communityeditormobile) |
| ↳ size | 5415 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityEditorMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CourseBuilderMobile.jsx` | Source module (academy/coursebuildermobile) |
| ↳ size | 10369 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseBuilderMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CourseDetailMobile.jsx` | Source module (academy/coursedetailmobile) |
| ↳ size | 6833 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseDetailMobile`, `const chapters` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CourseEditorMobile.jsx` | Source module (academy/courseeditormobile) |
| ↳ size | 7276 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseEditorMobile`, `function statusDesc` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/CourseListMobile.jsx` | Source module (academy/courselistmobile) |
| ↳ size | 3470 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseListMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/LessonBuilderMobile.jsx` | Source module (academy/lessonbuildermobile) |
| ↳ size | 5131 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonBuilderMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/LessonEditorMobile.jsx` | Source module (academy/lessoneditormobile) |
| ↳ size | 5217 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonEditorMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/academy/OverviewMobile.jsx` | Source module (academy/overviewmobile) |
| ↳ size | 6464 bytes; suffix `.jsx` |
| ↳ symbols | `export function OverviewMobile` |
| `cms-al-salam-islamic-centre/frontend/src/components/mobile/layout/MobileShell.jsx` | CMS mobile navigation shell |
| ↳ size | 5778 bytes; suffix `.jsx` |
| ↳ symbols | `export const MobileShell`, `const isActive` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/ChapterFormDesktop.jsx` | Source module (academy/chapterformdesktop) |
| ↳ size | 8996 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChapterFormDesktop`, `function statusDesc` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/CommunityFormDesktop.jsx` | Source module (academy/communityformdesktop) |
| ↳ size | 6039 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityFormDesktop` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/CommunityLiveNow.jsx` | Source module (academy/communitylivenow) |
| ↳ size | 3534 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityLiveNow` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/CommunityThemeSidebar.jsx` | Source module (academy/communitythemesidebar) |
| ↳ size | 5778 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityThemeSidebar`, `const onLogoChange`, `const clearLogo`, `const active` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/CourseFormDesktop.jsx` | Source module (academy/courseformdesktop) |
| ↳ size | 6766 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseFormDesktop`, `function statusDesc` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/LessonBunnyUpload.jsx` | Lesson video upload to Bunny Stream |
| ↳ size | 5976 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonBunnyUpload`, `const uploadFile`, `const title`, `const onPick`, `const onDrop` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/LessonFormDesktop.jsx` | Source module (academy/lessonformdesktop) |
| ↳ size | 13286 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonFormDesktop`, `function statusDesc`, `function lessonTypeLabel` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/academy/LessonMaterialsUpload.jsx` | Lesson non-video materials upload |
| ↳ size | 6685 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonMaterialsUpload`, `function typeIcon`, `const setMaterials`, `const uploadFiles`, `const onPick`, `const onDrop`, `const removeAt` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/Adaptive.jsx` | Source module (shared/adaptive) |
| ↳ size | 541 bytes; suffix `.jsx` |
| ↳ symbols | `export const useAdaptive`, `export const Adaptive` |
| ↳ note | /** Helper hook: returns "desktop" or "mobile" and a chooser fn for switching JSX */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/AdaptiveShell.jsx` | Source module (shared/adaptiveshell) |
| ↳ size | 521 bytes; suffix `.jsx` |
| ↳ symbols | `export const AdaptiveShell` |
| ↳ note | /** Single shell branch — dual Outlet mount would duplicate every route. |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/AppLink.jsx` | Source module (shared/applink) |
| ↳ size | 446 bytes; suffix `.jsx` |
| ↳ symbols | `export const AppLink`, `export const AppNavLink` |
| ↳ note | /** Internal app link — use instead of Link for consistency (same API). */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/BrandAtmosphere.jsx` | Source module (shared/brandatmosphere) |
| ↳ size | 1236 bytes; suffix `.jsx` |
| ↳ symbols | `export function BrandAtmosphere` |
| ↳ note | /** Soft garden atmosphere for shells / academy pages. */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/Breadcrumb.jsx` | Source module (shared/breadcrumb) |
| ↳ size | 1178 bytes; suffix `.jsx` |
| ↳ symbols | `export const Breadcrumb` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/BunnyPlayer.jsx` | Hosted video player embed (Bunny under the hood) |
| ↳ size | 1341 bytes; suffix `.jsx` |
| ↳ symbols | `export function BunnyPlayer` |
| ↳ note | /** Hosted video embed player (views / watch time collected by the video host). */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/ChartContainer.jsx` | Source module (shared/chartcontainer) |
| ↳ size | 588 bytes; suffix `.jsx` |
| ↳ symbols | `export function ChartContainer` |
| ↳ note | /** Recharts needs a container with explicit dimensions; flex-only parents often report -1. */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/CommunityArtwork.jsx` | Source module (shared/communityartwork) |
| ↳ size | 3257 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunityLogoBadge`, `export function CommunityDetailHero`, `export function CommunityArtwork` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/EditorTranslationHint.jsx` | Source module (shared/editortranslationhint) |
| ↳ size | 487 bytes; suffix `.jsx` |
| ↳ symbols | `export function EditorTranslationHint` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/LanguageToggle.jsx` | Source module (shared/languagetoggle) |
| ↳ size | 944 bytes; suffix `.jsx` |
| ↳ symbols | `export const LanguageToggle` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/LoadingScreen.jsx` | Source module (shared/loadingscreen) |
| ↳ size | 1680 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoadingScreen`, `export function PageLoader` |
| ↳ note | * Branded loading UI. |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/Logo.jsx` | Source module (shared/logo) |
| ↳ size | 1432 bytes; suffix `.jsx` |
| ↳ symbols | `export const MasFullLogo`, `export const MasMark`, `export const MasWordmark` |
| ↳ note | /** Markaz Al Salam logo mark — colorful diamond bouquet from logo-6.svg. |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/MetricCard.jsx` | Source module (shared/metriccard) |
| ↳ size | 962 bytes; suffix `.jsx` |
| ↳ symbols | `export function MetricCard`, `function isPinkAccent` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/MotionProvider.jsx` | Source module (shared/motionprovider) |
| ↳ size | 334 bytes; suffix `.jsx` |
| ↳ symbols | `export function MotionProvider` |
| ↳ note | /** Loads only the DOM animation feature pack (~60% smaller than full framer-motion). */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/OverviewStatConfig.js` | Source module (shared/overviewstatconfig) |
| ↳ size | 4073 bytes; suffix `.js` |
| ↳ symbols | `export const OVERVIEW_STAT_CONFIG`, `export function StatIconBadge`, `export function OverviewKpiCard`, `function KpiCardGraphic` |
| ↳ note | /** Solid tints — inline styles so they are not dropped by Tailwind purge */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/PageLoader.jsx` | Source module (shared/pageloader) |
| ↳ size | 80 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/PageTransition.jsx` | Source module (shared/pagetransition) |
| ↳ size | 2609 bytes; suffix `.jsx` |
| ↳ symbols | `export const PageTransition`, `export function AppLayoutTransition`, `export function AuthTransitionLayout`, `export const FadeIn`, `function useReducedMotion`, `function useRouteKey`, `function useScrollToTop`, `const onChange` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/PeoplePagination.jsx` | Source module (shared/peoplepagination) |
| ↳ size | 2460 bytes; suffix `.jsx` |
| ↳ symbols | `export function PeoplePagination` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/PeopleTabs.jsx` | CMS People Students/Admins tabs |
| ↳ size | 1870 bytes; suffix `.jsx` |
| ↳ symbols | `export const PeopleTabs`, `const isActive` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/Pills.jsx` | Source module (shared/pills) |
| ↳ size | 1422 bytes; suffix `.jsx` |
| ↳ symbols | `export const StatusPill`, `export const CategoryPill`, `export const Avatar`, `export const ProgressBar` |
| ↳ note | /** Status pill — color-coded by status string */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/PublishScopeDialog.jsx` | Source module (shared/publishscopedialog) |
| ↳ size | 8920 bytes; suffix `.jsx` |
| ↳ symbols | `export function PublishScopeDialog`, `const handleConfirm` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/SettingsBootstrap.jsx` | Source module (shared/settingsbootstrap) |
| ↳ size | 697 bytes; suffix `.jsx` |
| ↳ symbols | `export function SettingsBootstrap` |
| ↳ note | /** Loads saved academy settings on startup and applies language/direction. */ |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/UnsavedChangesDialog.jsx` | Source module (shared/unsavedchangesdialog) |
| ↳ size | 4976 bytes; suffix `.jsx` |
| ↳ symbols | `export function UnsavedChangesDialog` |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/UnsavedChangesGuard.jsx` | Source module (shared/unsavedchangesguard) |
| ↳ size | 790 bytes; suffix `.jsx` |
| ↳ symbols | `export function UnsavedChangesGuard` |
| ↳ note | * Drop-in guard for academy builders/editors. |
| `cms-al-salam-islamic-centre/frontend/src/components/shared/UploadProgressPanel.jsx` | Upload progress UI panel |
| ↳ size | 3098 bytes; suffix `.jsx` |
| ↳ symbols | `export function UploadProgressPanel`, `function formatBytes` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/accordion.jsx` | UI primitive (accordion) |
| ↳ size | 1656 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/alert-dialog.jsx` | UI primitive (alert-dialog) |
| ↳ size | 3558 bytes; suffix `.jsx` |
| ↳ symbols | `const AlertDialogHeader`, `const AlertDialogFooter` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/alert.jsx` | UI primitive (alert) |
| ↳ size | 1382 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/aspect-ratio.jsx` | UI primitive (aspect-ratio) |
| ↳ size | 145 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/avatar.jsx` | UI primitive (avatar) |
| ↳ size | 1062 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/badge.jsx` | UI primitive (badge) |
| ↳ size | 1024 bytes; suffix `.jsx` |
| ↳ symbols | `function Badge` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/breadcrumb.jsx` | UI primitive (breadcrumb) |
| ↳ size | 2361 bytes; suffix `.jsx` |
| ↳ symbols | `const BreadcrumbSeparator`, `const BreadcrumbEllipsis` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/button.jsx` | UI primitive (button) |
| ↳ size | 1710 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/calendar.jsx` | UI primitive (calendar) |
| ↳ size | 2920 bytes; suffix `.jsx` |
| ↳ symbols | `function Calendar` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/card.jsx` | UI primitive (card) |
| ↳ size | 1490 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/carousel.jsx` | UI primitive (carousel) |
| ↳ size | 5004 bytes; suffix `.jsx` |
| ↳ symbols | `function useCarousel` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/checkbox.jsx` | UI primitive (checkbox) |
| ↳ size | 902 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/collapsible.jsx` | UI primitive (collapsible) |
| ↳ size | 324 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/command.jsx` | UI primitive (command) |
| ↳ size | 4009 bytes; suffix `.jsx` |
| ↳ symbols | `const CommandDialog`, `const CommandShortcut` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/context-menu.jsx` | UI primitive (context-menu) |
| ↳ size | 6331 bytes; suffix `.jsx` |
| ↳ symbols | `const ContextMenuShortcut` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/dialog.jsx` | UI primitive (dialog) |
| ↳ size | 3308 bytes; suffix `.jsx` |
| ↳ symbols | `const DialogHeader`, `const DialogFooter` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/drawer.jsx` | UI primitive (drawer) |
| ↳ size | 2435 bytes; suffix `.jsx` |
| ↳ symbols | `const Drawer`, `const DrawerHeader`, `const DrawerFooter` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/dropdown-menu.jsx` | UI primitive (dropdown-menu) |
| ↳ size | 6501 bytes; suffix `.jsx` |
| ↳ symbols | `const DropdownMenuShortcut` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/form.jsx` | UI primitive (form) |
| ↳ size | 3254 bytes; suffix `.jsx` |
| ↳ symbols | `const FormField`, `const useFormField` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/hover-card.jsx` | UI primitive (hover-card) |
| ↳ size | 1132 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/input-otp.jsx` | UI primitive (input-otp) |
| ↳ size | 1862 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/input.jsx` | UI primitive (input) |
| ↳ size | 707 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/label.jsx` | UI primitive (label) |
| ↳ size | 541 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/menubar.jsx` | UI primitive (menubar) |
| ↳ size | 7072 bytes; suffix `.jsx` |
| ↳ symbols | `function MenubarMenu`, `function MenubarGroup`, `function MenubarPortal`, `function MenubarRadioGroup`, `function MenubarSub`, `const MenubarShortcut` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/navigation-menu.jsx` | UI primitive (navigation-menu) |
| ↳ size | 4403 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/pagination.jsx` | UI primitive (pagination) |
| ↳ size | 2422 bytes; suffix `.jsx` |
| ↳ symbols | `const Pagination`, `const PaginationLink`, `const PaginationPrevious`, `const PaginationNext`, `const PaginationEllipsis` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/popover.jsx` | UI primitive (popover) |
| ↳ size | 1243 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/progress.jsx` | UI primitive (progress) |
| ↳ size | 674 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/radio-group.jsx` | UI primitive (radio-group) |
| ↳ size | 1162 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/resizable.jsx` | UI primitive (resizable) |
| ↳ size | 1596 bytes; suffix `.jsx` |
| ↳ symbols | `const ResizablePanelGroup`, `const ResizableHandle` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/scroll-area.jsx` | UI primitive (scroll-area) |
| ↳ size | 1400 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/select.jsx` | UI primitive (select) |
| ↳ size | 4888 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/separator.jsx` | UI primitive (separator) |
| ↳ size | 623 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/sheet.jsx` | UI primitive (sheet) |
| ↳ size | 3643 bytes; suffix `.jsx` |
| ↳ symbols | `const SheetHeader`, `const SheetFooter` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/skeleton.jsx` | UI primitive (skeleton) |
| ↳ size | 239 bytes; suffix `.jsx` |
| ↳ symbols | `function Skeleton` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/slider.jsx` | UI primitive (slider) |
| ↳ size | 935 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/sonner.jsx` | UI primitive (sonner) |
| ↳ size | 825 bytes; suffix `.jsx` |
| ↳ symbols | `const Toaster` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/switch.jsx` | UI primitive (switch) |
| ↳ size | 1047 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/table.jsx` | UI primitive (table) |
| ↳ size | 2317 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/tabs.jsx` | UI primitive (tabs) |
| ↳ size | 1570 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/textarea.jsx` | UI primitive (textarea) |
| ↳ size | 603 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/toast.jsx` | UI primitive (toast) |
| ↳ size | 3914 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/toaster.jsx` | UI primitive (toaster) |
| ↳ size | 807 bytes; suffix `.jsx` |
| ↳ symbols | `export function Toaster` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/toggle-group.jsx` | UI primitive (toggle-group) |
| ↳ size | 1311 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/toggle.jsx` | UI primitive (toggle) |
| ↳ size | 1364 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/components/ui/tooltip.jsx` | UI primitive (tooltip) |
| ↳ size | 1153 bytes; suffix `.jsx` |
| `cms-al-salam-islamic-centre/frontend/src/constants/testIds/auth.js` | Source module (testids/auth) |
| ↳ size | 1188 bytes; suffix `.js` |
| ↳ symbols | `export const LOGIN`, `export const REGISTER`, `export const LOGOUT` |
| ↳ note | // Test IDs for the auth feature (login, register, password reset, logout). |
| `cms-al-salam-islamic-centre/frontend/src/constants/testIds/index.js` | Source module (testids/index) |
| ↳ size | 690 bytes; suffix `.js` |
| ↳ symbols | `export const PROFILE` |
| ↳ note | // constants/testIds/ — central registry of data-testid values used by the |
| `cms-al-salam-islamic-centre/frontend/src/contexts/AuthContext.jsx` | Authentication context (token, user, login/logout) |
| ↳ size | 3441 bytes; suffix `.jsx` |
| ↳ symbols | `export const AuthProvider`, `export const useAuth`, `const onExpired`, `const login` |
| `cms-al-salam-islamic-centre/frontend/src/contexts/LangContext.jsx` | Source module (contexts/langcontext) |
| ↳ size | 1517 bytes; suffix `.jsx` |
| ↳ symbols | `export const LangProvider`, `export const useLang`, `const toggle`, `const set` |
| `cms-al-salam-islamic-centre/frontend/src/contexts/ViewportContext.jsx` | Desktop/mobile breakpoint context |
| ↳ size | 1733 bytes; suffix `.jsx` |
| ↳ symbols | `export const ViewportProvider`, `export const useViewport`, `function getTier`, `const onResize` |
| `cms-al-salam-islamic-centre/frontend/src/data/seed.json` | Local seed / mock content |
| ↳ size | 1740075 bytes; suffix `.json` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/use-toast.js` | React hook: use-toast |
| ↳ size | 3240 bytes; suffix `.js` |
| ↳ symbols | `export const reducer`, `function genId`, `function dispatch`, `function toast`, `function useToast`, `const addToRemoveQueue`, `const update`, `const dismiss` |
| ↳ note | // Inspired by react-hot-toast library |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useAppNavigate.js` | React hook: useappnavigate |
| ↳ size | 297 bytes; suffix `.js` |
| ↳ symbols | `export function useAppNavigate` |
| ↳ note | /** Programmatic navigation (same API as useNavigate). */ |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useChapterBuilder.js` | React hook: usechapterbuilder |
| ↳ size | 8004 bytes; suffix `.js` |
| ↳ symbols | `export function useChapterBuilder`, `function chapterToForm` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useChapterEditor.js` | React hook: usechaptereditor |
| ↳ size | 4881 bytes; suffix `.js` |
| ↳ symbols | `export function useChapterEditor`, `function chapterToForm` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useCommunityBuilder.js` | React hook: usecommunitybuilder |
| ↳ size | 7065 bytes; suffix `.js` |
| ↳ symbols | `export function useCommunityBuilder`, `function communityToForm` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useCommunityEditor.js` | React hook: usecommunityeditor |
| ↳ size | 396 bytes; suffix `.js` |
| ↳ symbols | `export function useCommunityEditor`, `export function CommunityEditorRedirect` |
| ↳ note | /** Legacy /edit URLs redirect to the unified manage (builder) page. */ |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useCourseBuilder.js` | React hook: usecoursebuilder |
| ↳ size | 14058 bytes; suffix `.js` |
| ↳ symbols | `export function useCourseBuilder`, `function courseToForm`, `function isPublishedStatus`, `function chapterPublishPayload`, `function lessonPublishPayload`, `const lesson` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useCourseEditor.js` | React hook: usecourseeditor |
| ↳ size | 4684 bytes; suffix `.js` |
| ↳ symbols | `export function useCourseEditor`, `function courseToForm` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useLessonBuilder.js` | React hook: uselessonbuilder |
| ↳ size | 4373 bytes; suffix `.js` |
| ↳ symbols | `export function useLessonBuilder`, `function lessonToForm` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useLessonEditor.js` | React hook: uselessoneditor |
| ↳ size | 4843 bytes; suffix `.js` |
| ↳ symbols | `export function useLessonEditor`, `function lessonToForm` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/usePagination.js` | React hook: usepagination |
| ↳ size | 861 bytes; suffix `.js` |
| ↳ symbols | `export function usePagination`, `const start` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useTestBuilder.js` | React hook: usetestbuilder |
| ↳ size | 10607 bytes; suffix `.js` |
| ↳ symbols | `export function useTestBuilder`, `function emptySnapshot`, `function testToSnapshot` |
| `cms-al-salam-islamic-centre/frontend/src/hooks/useUnsavedChangesGuard.js` | React hook: useunsavedchangesguard |
| ↳ size | 4117 bytes; suffix `.js` |
| ↳ symbols | `export function useNavigationBlocker`, `export function useBeforeUnloadGuard`, `export function useUnsavedChangesGuard`, `const retryNav`, `const maybeBlock`, `const onBeforeUnload` |
| ↳ note | * Blocks in-app navigations while `when` is true (works with BrowserRouter). |
| `cms-al-salam-islamic-centre/frontend/src/i18n/ar.json` | Internationalization strings or setup |
| ↳ size | 43775 bytes; suffix `.json` |
| `cms-al-salam-islamic-centre/frontend/src/i18n/en.json` | Internationalization strings or setup |
| ↳ size | 34326 bytes; suffix `.json` |
| `cms-al-salam-islamic-centre/frontend/src/i18n/index.js` | Internationalization strings or setup |
| ↳ size | 1004 bytes; suffix `.js` |
| ↳ symbols | `export const setLanguage` |
| `cms-al-salam-islamic-centre/frontend/src/index.css` | Stylesheet |
| ↳ size | 23598 bytes; suffix `.css` |
| ↳ note | /* ====== Fonts ====== */ |
| `cms-al-salam-islamic-centre/frontend/src/index.js` | Source module (src/index) |
| ↳ size | 1048 bytes; suffix `.js` |
| `cms-al-salam-islamic-centre/frontend/src/lib/academyLayout.js` | Source module (lib/academylayout) |
| ↳ size | 498 bytes; suffix `.js` |
| ↳ symbols | `export const academyPage`, `export const academyPageFluid`, `export const academyPageWide`, `export const academySplit`, `export const academyTitle`, `export const academySubtitle` |
| ↳ note | * Layout tokens for Academy CMS pages. |
| `cms-al-salam-islamic-centre/frontend/src/lib/academySettings.js` | Source module (lib/academysettings) |
| ↳ size | 839 bytes; suffix `.js` |
| ↳ symbols | `export function languageSettingsToApp`, `export function readPersistedLanguage`, `export function readPersistedAcademyDefaults` |
| `cms-al-salam-islamic-centre/frontend/src/lib/api.js` | Source module (lib/api) |
| ↳ size | 16976 bytes; suffix `.js` |
| ↳ symbols | `export const API`, `export const http`, `export function normalizeLiveClass`, `export const api`, `export const isMockApi`, `function withFallback`, `function titleStatus`, `function formatLivePart`, `function normalizeCommunity`, `function normalizeTest` |
| `cms-al-salam-islamic-centre/frontend/src/lib/apiBase.js` | Source module (lib/apibase) |
| ↳ size | 831 bytes; suffix `.js` |
| ↳ symbols | `export function resolveApiBase` |
| ↳ note | * Resolve API base for CRA apps. |
| `cms-al-salam-islamic-centre/frontend/src/lib/assets.js` | Source module (lib/assets) |
| ↳ size | 5593 bytes; suffix `.js` |
| ↳ symbols | `export function assetUrl`, `export const LOGIN_ASSETS`, `export const APP_SELECTOR_ASSETS`, `export const BRAND_ASSETS`, `export const SITE_BRAND`, `export const THEME_BANNERS`, `export function themeBannerFor`, `export function themeBackgroundFor`, `export const COMMUNITY_ILLUSTRATIONS`, `export const COMMUNITY_LOGOS`, `export const COURSE_ILLUSTRATIONS`, `export const OVERVIEW_CARD_BACKGROUNDS`, `export const MEDIA_ASSETS`, `export function resolveIllustrationSrc`, `export function resolveCommunityLogo` |
| ↳ note | /** Resolve a path under /public (e.g. `assets/login/building.svg`). */ |
| `cms-al-salam-islamic-centre/frontend/src/lib/colors.js` | Source module (lib/colors) |
| ↳ size | 3265 bytes; suffix `.js` |
| ↳ symbols | `export const THEME_OPTIONS`, `export const THEME_BACKGROUNDS`, `export function normalizeThemeColor`, `export const COMMUNITY_COLORS`, `export const colorFor`, `export const STATUS_PILL`, `export const pillFor`, `export const TEST_HISTORY_BY_STUDENT`, `export const STUDENT_ENROLLMENTS` |
| ↳ note | /** Staff-selectable community themes (color drives banner + accents). */ |
| `cms-al-salam-islamic-centre/frontend/src/lib/community.js` | Source module (lib/community) |
| ↳ size | 654 bytes; suffix `.js` |
| ↳ symbols | `export function localizedCommunityName`, `export function localizedCommunityDescription`, `export function matchesCommunitySearch` |
| `cms-al-salam-islamic-centre/frontend/src/lib/content.js` | Source module (lib/content) |
| ↳ size | 1217 bytes; suffix `.js` |
| ↳ symbols | `export function localizedName`, `export function localizedDescription`, `export function localizedAttachTarget`, `export function matchesLocalizedSearch`, `export const LESSON_TYPE_KEYS`, `export const MEDIA_TYPE_KEYS` |
| `cms-al-salam-islamic-centre/frontend/src/lib/contentTranslate.js` | Source module (lib/contenttranslate) |
| ↳ size | 4898 bytes; suffix `.js` |
| ↳ symbols | `export function looksArabic`, `export function translateBatch`, `export function enrichPayloadWithArabic`, `function translateViaProxy`, `function translateDirect`, `const arabicCount`, `const promptKey` |
| `cms-al-salam-islamic-centre/frontend/src/lib/course.js` | Source module (lib/course) |
| ↳ size | 683 bytes; suffix `.js` |
| ↳ symbols | `export function localizedCourseName`, `export function matchesCourseSearch`, `export function courseIllustrationSrc` |
| `cms-al-salam-islamic-centre/frontend/src/lib/editorSave.js` | Source module (lib/editorsave) |
| ↳ size | 157 bytes; suffix `.js` |
| ↳ symbols | `export const SAVE_FEEDBACK_MS`, `export function scheduleReturnAfterSave` |
| `cms-al-salam-islamic-centre/frontend/src/lib/editorSession.js` | Source module (lib/editorsession) |
| ↳ size | 3369 bytes; suffix `.js` |
| ↳ symbols | `export function lessonStorageKey`, `export function getLessonDraft`, `export function setLessonDraft`, `export function getTestDraft`, `export function setTestDraft`, `export function getChapterDraft`, `export function chapterStorageKey`, `export function setChapterDraft`, `export function getCommunityDraft`, `export function setCommunityDraft`, `export function getCourseDraft`, `export function setCourseDraft`, `export function mergeDraft`, `function emptyStore`, `function normalizeStore`, `function readStore`, `function writeStore` |
| ↳ note | // sessionStorage: survives page refresh, cleared when the browser tab/window closes. |
| `cms-al-salam-islamic-centre/frontend/src/lib/inviteUtils.js` | Source module (lib/inviteutils) |
| ↳ size | 1601 bytes; suffix `.js` |
| ↳ symbols | `export function generateInviteToken`, `export function generateAccessCode`, `export function inviteLink`, `export function formatExpiryDate`, `export function daysUntil`, `export function inviteStatus`, `export function copyToClipboard`, `const part`, `const seg` |
| `cms-al-salam-islamic-centre/frontend/src/lib/isFormDirty.js` | Source module (lib/isformdirty) |
| ↳ size | 156 bytes; suffix `.js` |
| ↳ symbols | `export function isFormDirty` |
| `cms-al-salam-islamic-centre/frontend/src/lib/layoutTransitionKey.js` | Source module (lib/layouttransitionkey) |
| ↳ size | 355 bytes; suffix `.js` |
| ↳ symbols | `export function getLayoutTransitionKey` |
| ↳ note | /** Layout zone keys for top-level route transitions (login / selector / academy). */ |
| `cms-al-salam-islamic-centre/frontend/src/lib/liveClassSchedule.js` | Source module (lib/liveclassschedule) |
| ↳ size | 5011 bytes; suffix `.js` |
| ↳ symbols | `export const TIMEZONE_OPTIONS`, `export const TIME_OPTIONS`, `export function parseDisplayDateToIso`, `export function formatIsoToDisplayDate`, `export function normalizeTimeLabel`, `export function resolveTimeOption`, `export function getTimezoneOffsetMinutes`, `export function getTodayIsoInTimezone`, `export function classTimeToUtcMs`, `export function resolveClassDateIso`, `export function getEffectiveLiveStatus`, `export function applyEffectiveLiveStatus`, `function toIsoDate`, `function parseTime12h` |
| `cms-al-salam-islamic-centre/frontend/src/lib/media.js` | Source module (lib/media) |
| ↳ size | 1000 bytes; suffix `.js` |
| ↳ symbols | `export function mediaAssetSrc`, `export function pdfPreviewLabel`, `export function matchesMediaSearch`, `export function matchesMediaTab` |
| `cms-al-salam-islamic-centre/frontend/src/lib/mockApi.js` | In-browser mock API fallback |
| ↳ size | 55348 bytes; suffix `.js` |
| ↳ symbols | `export const mockApi`, `function mergeShowcaseTests`, `function mergeShowcaseSubmissions`, `function touchStore`, `function syncLiveClassStatusesInStore`, `function enrichLiveClass`, `function enrichInvite`, `function enrichInvites`, `function mergeLessonRecord`, `function mergeTestRecord`, `function mergeCourseRecord`, `function mergeChapterRecord`, `function chapterForTest`, `function mergeCommunityRecord`, `function enrichCourses`, `const delay`, `const rest`, `const byId`, `const communities`, `const courses` |
| `cms-al-salam-islamic-centre/frontend/src/lib/mockStoreSession.js` | Source module (lib/mockstoresession) |
| ↳ size | 1026 bytes; suffix `.js` |
| ↳ symbols | `export function hydrateMockStore`, `export function persistMockStore` |
| `cms-al-salam-islamic-centre/frontend/src/lib/navigationDirection.js` | Source module (lib/navigationdirection) |
| ↳ size | 1044 bytes; suffix `.js` |
| ↳ symbols | `export function useNavigationDirection`, `function getPathRank` |
| `cms-al-salam-islamic-centre/frontend/src/lib/peopleMetrics.js` | Source module (lib/peoplemetrics) |
| ↳ size | 8948 bytes; suffix `.js` |
| ↳ symbols | `export const TEACHER_PERMISSION_KEYS`, `export function defaultTeacherPermissionFlags`, `export function resolveTeacherPermissionFlags`, `export function buildTeacherPermissions`, `export function buildStudentMetrics`, `export function enrichStudent`, `export function enrichTeacher`, `export function enrichTeachersList`, `function hashId`, `function formatGradeDate`, `function buildTestHistoryFromSubmissions`, `function buildSyntheticTestHistory`, `function buildTestHistory`, `function buildEnrollments`, `const byId`, `const assigned_communities`, `const assigned_courses`, `const communities`, `const courses` |
| `cms-al-salam-islamic-centre/frontend/src/lib/scrollToRequiredField.js` | Source module (lib/scrolltorequiredfield) |
| ↳ size | 3438 bytes; suffix `.js` |
| ↳ symbols | `export function scrollToRequiredField`, `export function requireFields`, `export function isSaveActionDisabled`, `function isVisible`, `function findFieldElement`, `function getScrollRoot`, `function scrollElementIntoRoot` |
| ↳ note | * Smooth-scroll to a required field inside the app scroll root, focus it, |
| `cms-al-salam-islamic-centre/frontend/src/lib/session.js` | Source module (lib/session) |
| ↳ size | 523 bytes; suffix `.js` |
| ↳ symbols | `export const CMS_SESSION_EXPIRED`, `export function clearCmsSessionStorage`, `export function emitCmsSessionExpired`, `export function isCmsAuthPublicPath` |
| `cms-al-salam-islamic-centre/frontend/src/lib/testAttach.js` | Source module (lib/testattach) |
| ↳ size | 7394 bytes; suffix `.js` |
| ↳ symbols | `export const emptyAttachment`, `export function buildAttachTargetLabel`, `export function resolveAttachmentForTest`, `export function resolveTestScope`, `export function testMatchesChapterAttachContext`, `export function filterTestsForChapterAttach`, `export function applyTestAttachmentFromFields`, `function resolveCommunityIdFromName`, `function resolveCourseIdFromName`, `function findChapterByName`, `function resolveChapterIdFromAttachTarget`, `function isChapterLevelTest`, `const lessons`, `const matches`, `const chapters`, `const lesson` |
| `cms-al-salam-islamic-centre/frontend/src/lib/testGrading.js` | Source module (lib/testgrading) |
| ↳ size | 7717 bytes; suffix `.js` |
| ↳ symbols | `export function isObjectiveType`, `export function isSubjectiveType`, `export function correctMcText`, `export function autoGradeObjective`, `export function synthesizeDemoAnswer`, `export function enrichSubmissionAnswers`, `export function needsTeacherScore`, `export function hasScoreForAnswer`, `export function applyGradeToSubmission`, `function hashId`, `const student`, `const answers` |
| `cms-al-salam-islamic-centre/frontend/src/lib/tests.js` | Source module (lib/tests) |
| ↳ size | 839 bytes; suffix `.js` |
| ↳ symbols | `export function formatTestCreatedDate`, `export function getTestCreatedTime`, `export function sortTestsByCreatedDesc` |
| `cms-al-salam-islamic-centre/frontend/src/lib/utils.js` | Source module (lib/utils) |
| ↳ size | 143 bytes; suffix `.js` |
| ↳ symbols | `export function cn` |
| `cms-al-salam-islamic-centre/frontend/src/lib/viewTransition.js` | Source module (lib/viewtransition) |
| ↳ size | 207 bytes; suffix `.js` |
| ↳ symbols | `export function supportsViewTransition` |
| ↳ note | /** Whether the browser supports the View Transitions API. */ |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/AcademyScreens.jsx` | CMS page: academyscreens |
| ↳ size | 4246 bytes; suffix `.jsx` |
| ↳ symbols | `export const OverviewPage`, `export const CommunitiesPage`, `export const CommunityDetailPage`, `export const CommunityBuilderPage`, `export const CommunityEditorPage`, `export const CourseEditorPage`, `export const ChapterEditorPage`, `export const CourseListPage`, `export const CourseDetailPage`, `export const CourseBuilderPage`, `export const ChapterDetailPage`, `export const ChapterBuilderPage`, `export const LessonEditorPage`, `export const LessonBuilderPage`, `export const MediaPickerRoutePage` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/GradeSubmission.jsx` | CMS page: gradesubmission |
| ↳ size | 30931 bytes; suffix `.jsx` |
| ↳ symbols | `export function GradeSubmissionPage`, `function statusPillClass`, `function displayStatus`, `function parseAttachment`, `function questionIndexColor`, `function scoreBadgeClass`, `function resultTextClass`, `function answerBoxClass`, `function displayAwarded`, `function McAnswerOptions`, `function QuestionCard`, `function MetaColumn`, `const toggleExpandAll`, `const adjustAwardTotal`, `const buildManualMarksPayload`, `const handleSaveGrade`, `const handleRequestRetake` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/Invites.jsx` | CMS page: invites |
| ↳ size | 26281 bytes; suffix `.jsx` |
| ↳ symbols | `export const StudentInvitesPage`, `export const TeacherInvitesPage`, `function defaultExpiryDate`, `const InviteForm`, `const handleSubmit`, `const InvitesPage`, `const handleCopy`, `const handleExpire` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/LiveClassDetail.jsx` | CMS page: liveclassdetail |
| ↳ size | 25066 bytes; suffix `.jsx` |
| ↳ symbols | `export function LiveClassDetailPage`, `function normalizeTimezone`, `function SelectField`, `function SectionHeader`, `const patch`, `const refresh`, `const handleSave`, `const handleStartClass`, `const handleCancelClass` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/LiveClasses.jsx` | CMS page: liveclasses |
| ↳ size | 23477 bytes; suffix `.jsx` |
| ↳ symbols | `export function LiveClassesPage`, `function toIsoDate`, `function classDateIso`, `function LiveClassRow`, `function DayClassCard`, `function LiveClassesMonthCalendar`, `const handleStartClass`, `const handleExport` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/PendingGrading.jsx` | CMS page: pendinggrading |
| ↳ size | 16275 bytes; suffix `.jsx` |
| ↳ symbols | `export function PendingGradingPage`, `function GradingMetric`, `function statusPillClass`, `function displayStatus`, `function SubmissionRow`, `const auto`, `const handleExport` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/PeopleAdmins.jsx` | CMS admins list with delete |
| ↳ size | 7736 bytes; suffix `.jsx` |
| ↳ symbols | `export function PeopleAdminsPage`, `const handleDelete` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/PeopleStudents.jsx` | CMS students list with community/progress/delete |
| ↳ size | 8290 bytes; suffix `.jsx` |
| ↳ symbols | `export function PeopleStudentsPage`, `const handleDelete` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/PeopleTeachers.jsx` | CMS page: peopleteachers |
| ↳ size | 12900 bytes; suffix `.jsx` |
| ↳ symbols | `export function PeopleTeachersPage`, `const clearFilters`, `const handleDeactivate` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/Settings.jsx` | CMS page: settings |
| ↳ size | 19431 bytes; suffix `.jsx` |
| ↳ symbols | `export function SettingsPage`, `function SettingsCard`, `function ToggleSwitch`, `function SegmentControl`, `function SelectField`, `function IntegrationRow`, `function formatLastSaved`, `const markDirty`, `const handleSave` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/Stream.jsx` | CMS page: stream |
| ↳ size | 15009 bytes; suffix `.jsx` |
| ↳ symbols | `export function StreamPage`, `function chartFromMap`, `function formatSeconds`, `function Kpi`, `function Meta`, `const refreshAll`, `const onUpload`, `const onDelete` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/StudentDetail.jsx` | CMS page: studentdetail |
| ↳ size | 15003 bytes; suffix `.jsx` |
| ↳ symbols | `export function StudentDetailPage`, `const handleIssueCode`, `const handleRemoveAccess` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/TeacherDetail.jsx` | CMS page: teacherdetail |
| ↳ size | 26711 bytes; suffix `.jsx` |
| ↳ symbols | `export function TeacherDetailPage`, `const refreshTeacher`, `const handleDeactivate`, `const openCommunityDialog`, `const openCourseDialog`, `const handleAssignCommunity`, `const handleRemoveCommunity`, `const handleAssignCourse`, `const handleRemoveCourse`, `const startEditingPermissions`, `const cancelEditingPermissions`, `const handleSavePermissions` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/TestBuilder.jsx` | CMS page: testbuilder |
| ↳ size | 19288 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestBuilderPage`, `function SectionHeader` |
| `cms-al-salam-islamic-centre/frontend/src/pages/academy/TestsList.jsx` | CMS page: testslist |
| ↳ size | 15640 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestsListPage`, `function parseAttachTarget`, `function TestRow`, `const handleDuplicate`, `const clearFilters` |
| `cms-al-salam-islamic-centre/frontend/src/pages/AppSelector.jsx` | CMS page: appselector |
| ↳ size | 7022 bytes; suffix `.jsx` |
| ↳ symbols | `export function AppSelectorPage`, `const Card` |
| `cms-al-salam-islamic-centre/frontend/src/pages/Login.jsx` | CMS page: login |
| ↳ size | 5239 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoginPage`, `const onSubmit` |
| `cms-al-salam-islamic-centre/frontend/src/routes/academyLazy.js` | Source module (routes/academylazy) |
| ↳ size | 2688 bytes; suffix `.js` |
| ↳ symbols | `export const OverviewPage`, `export const CommunitiesPage`, `export const CommunityDetailPage`, `export const CommunityBuilderPage`, `export const CommunityEditorPage`, `export const CourseListPage`, `export const CourseDetailPage`, `export const CourseBuilderPage`, `export const CourseEditorPage`, `export const ChapterDetailPage`, `export const ChapterBuilderPage`, `export const ChapterEditorPage`, `export const LessonEditorPage`, `export const LessonBuilderPage`, `export const MediaPickerRoutePage`, `export const PeopleStudentsPage`, `export const PeopleAdminsPage`, `export const LiveClassesPage`, `export const LiveClassDetailPage`, `export const TestsListPage`, `export const TestBuilderPage`, `export const PendingGradingPage`, `export const GradeSubmissionPage`, `export const SettingsPage`, `export const StreamPage`, `const academyScreens` |
| ↳ note | /** Shared async chunk for academy adaptive page wrappers. */ |
| `cms-al-salam-islamic-centre/frontend/src/setupProxy.js` | CRA dev proxy for /api → backend |
| ↳ size | 805 bytes; suffix `.js` |
| ↳ note | * Dev-only: proxy /api → FastAPI so the browser stays same-origin (no CORS). |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `components` | 114 |
| `lib` | 28 |
| `pages` | 17 |
| `hooks` | 13 |
| `(root)` | 5 |
| `contexts` | 3 |
| `i18n` | 3 |
| `constants` | 2 |
| `data` | 1 |
| `routes` | 1 |


---

<!-- source: docs/10-FILE-INVENTORY-MISC.md -->

# 10 — File Inventory: Migrations & scripts

Generated inventory of `supabase` (5 files).

| Path | Role |
|------|------|
| `supabase/migrations/001_init.sql` | SQL schema migration |
| ↳ size | 6512 bytes; suffix `.sql` |
| `supabase/migrations/002_auto_join_and_clicks.sql` | SQL schema migration |
| ↳ size | 873 bytes; suffix `.sql` |
| `supabase/migrations/003_lesson_media_fields.sql` | SQL schema migration |
| ↳ size | 255 bytes; suffix `.sql` |
| `supabase/migrations/004_bunny_video_id.sql` | SQL schema migration |
| ↳ size | 131 bytes; suffix `.sql` |
| `supabase/migrations/005_lesson_materials.sql` | SQL schema migration |
| ↳ size | 162 bytes; suffix `.sql` |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `migrations` | 5 |

# Scripts

Generated inventory of `scripts` (7 files).

| Path | Role |
|------|------|
| `scripts/build-documentation.ps1` | Project file (.ps1) |
| ↳ size | 2428 bytes; suffix `.ps1` |
| ↳ note | # Concatenate docs/*.md into DOCUMENTATION.md and print line count. |
| `scripts/generate-docs-appendices.py` | Python module: generate-docs-appendices |
| ↳ size | 6195 bytes; suffix `.py` |
| ↳ symbols | `def read`, `def write`, `def flatten`, `def i18n`, `def packages`, `def write_index`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/generate-docs-handbooks.py` | Python module: generate-docs-handbooks |
| ↳ size | 4069 bytes; suffix `.py` |
| ↳ symbols | `def write`, `def route_handbook`, `def client_handbook`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/generate-docs.py` | Python module: generate-docs |
| ↳ size | 68999 bytes; suffix `.py` |
| ↳ symbols | `def read`, `def write`, `def role_for`, `def walk_files`, `def inventory_md`, `def parse_create_tables`, `def parse_alters`, `def openapi_docs`, `def database_md`, `def performance_md`, `def overview_md`, `def repo_layout_md`, `def cms_md`, `def student_md`, `def data_flows_md`, `def env_ops_md`, `def extract_symbols`, `def source_listing_md`, `def flatten_json_keys`, `def i18n_md`, `def package_deps_md`, `def index_md`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/markazalsalam_crawl/crawl_site.py` | Python module: crawl_site |
| ↳ size | 33038 bytes; suffix `.py` |
| ↳ symbols | `class CrawlState`, `def log`, `def abs_url`, `def iri_to_uri`, `def same_site`, `def safe_name`, `def fetch`, `def polite_get`, `class OutlineParser`, `def parse_html`, `def parse_html_bs4`, `def build_section_tree`, `def split_srcset`, `def collect_asset_urls`, `def extract_css_urls`, `def analyze_css`, `def guess_kind`, `def download_asset`, `def should_follow_page`, `def normalize_page_url`, `def crawl_page`, `def write_reports`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/markazalsalam_crawl/output/REPORT.md` | Project file (.md) |
| ↳ size | 7216 bytes; suffix `.md` |
| ↳ note | # Design crawl — markazalsalam.com |
| `scripts/start-api.ps1` | Project file (.ps1) |
| ↳ size | 1032 bytes; suffix `.ps1` |
| ↳ note | # Start Markaz FastAPI BFF on :8000 (reloads on code change). |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `(root)` | 5 |
| `markazalsalam_crawl` | 2 |


---

<!-- source: docs/10-FILE-INVENTORY-STUDENT.md -->

# 10 — File Inventory: Student frontend/src

Generated inventory of `al-salam-islamic-centre/frontend/src` (142 files).

| Path | Role |
|------|------|
| `al-salam-islamic-centre/frontend/src/App.css` | Stylesheet |
| ↳ size | 101 bytes; suffix `.css` |
| ↳ note | /* Reserved for App-level styles; primary design lives in index.css */ |
| `al-salam-islamic-centre/frontend/src/App.js` | Source module (src/app) |
| ↳ size | 3985 bytes; suffix `.js` |
| ↳ symbols | `function HomeRedirect`, `function ScrollToTopOnRouteChange`, `function ConditionalBottomNav`, `function App`, `const T`, `const A` |
| `al-salam-islamic-centre/frontend/src/components/AuthHeader/Desktop.jsx` | Source module (authheader/desktop) |
| ↳ size | 559 bytes; suffix `.jsx` |
| ↳ symbols | `export function AuthHeaderDesktop` |
| `al-salam-islamic-centre/frontend/src/components/AuthHeader/index.jsx` | Source module (authheader/index) |
| ↳ size | 335 bytes; suffix `.jsx` |
| ↳ symbols | `export function AuthHeader` |
| `al-salam-islamic-centre/frontend/src/components/AuthHeader/Mobile.jsx` | Source module (authheader/mobile) |
| ↳ size | 566 bytes; suffix `.jsx` |
| ↳ symbols | `export function AuthHeaderMobile` |
| `al-salam-islamic-centre/frontend/src/components/BunnyPlayer.jsx` | Hosted video player embed (Bunny under the hood) |
| ↳ size | 1109 bytes; suffix `.jsx` |
| ↳ symbols | `export function BunnyPlayer`, `const iframe` |
| ↳ note | /** Hosted lesson video embed. */ |
| `al-salam-islamic-centre/frontend/src/components/CoursePathTracker.jsx` | Source module (components/coursepathtracker) |
| ↳ size | 4197 bytes; suffix `.jsx` |
| ↳ symbols | `export function CoursePathTracker`, `export function CourseModuleProgressBadge` |
| `al-salam-islamic-centre/frontend/src/components/DashboardCommunitiesGrid.jsx` | Source module (components/dashboardcommunitiesgrid) |
| ↳ size | 2523 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardCommunitiesGrid` |
| `al-salam-islamic-centre/frontend/src/components/DashboardCommunityCard.jsx` | Source module (components/dashboardcommunitycard) |
| ↳ size | 10000 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardCommunityCard`, `const openCourse` |
| `al-salam-islamic-centre/frontend/src/components/DashboardHeader/Desktop.jsx` | Source module (dashboardheader/desktop) |
| ↳ size | 3493 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardHeaderDesktop` |
| `al-salam-islamic-centre/frontend/src/components/DashboardHeader/index.jsx` | Source module (dashboardheader/index) |
| ↳ size | 302 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardHeader` |
| `al-salam-islamic-centre/frontend/src/components/DashboardHeader/Mobile.jsx` | Source module (dashboardheader/mobile) |
| ↳ size | 5392 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardHeaderMobile` |
| `al-salam-islamic-centre/frontend/src/components/Decor.jsx` | Source module (components/decor) |
| ↳ size | 2668 bytes; suffix `.jsx` |
| ↳ symbols | `export function FloralDecor`, `export function AmbientGlows`, `export function CornerLeaf`, `export function BrandBirds` |
| `al-salam-islamic-centre/frontend/src/components/LanguageSwitcher.jsx` | Source module (components/languageswitcher) |
| ↳ size | 1268 bytes; suffix `.jsx` |
| ↳ symbols | `export function LanguageSwitcher` |
| `al-salam-islamic-centre/frontend/src/components/layout/Responsive.jsx` | Source module (layout/responsive) |
| ↳ size | 381 bytes; suffix `.jsx` |
| ↳ symbols | `export function Responsive` |
| ↳ note | * Renders exactly one branch — mobile OR desktop — never both. |
| `al-salam-islamic-centre/frontend/src/components/Logo.jsx` | Source module (components/logo) |
| ↳ size | 745 bytes; suffix `.jsx` |
| ↳ symbols | `export function Logo` |
| `al-salam-islamic-centre/frontend/src/components/MobileBottomNav.jsx` | Source module (components/mobilebottomnav) |
| ↳ size | 2377 bytes; suffix `.jsx` |
| ↳ symbols | `export function MobileBottomNav`, `const isActive` |
| ↳ note | /* Fixed bottom tab bar — visible on mobile only. */ |
| `al-salam-islamic-centre/frontend/src/components/PageTransition.jsx` | Source module (components/pagetransition) |
| ↳ size | 1263 bytes; suffix `.jsx` |
| ↳ symbols | `export function PageTransition` |
| ↳ note | * PageTransition — animates every routed screen on mount. |
| `al-salam-islamic-centre/frontend/src/components/RequireAuth.jsx` | Source module (components/requireauth) |
| ↳ size | 478 bytes; suffix `.jsx` |
| ↳ symbols | `export function RequireAuth` |
| ↳ note | /** Redirect to login when there is no valid student session. */ |
| `al-salam-islamic-centre/frontend/src/components/TestAssessmentQuestion.jsx` | Source module (components/testassessmentquestion) |
| ↳ size | 7146 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestAssessmentQuestion`, `const value` |
| ↳ note | * Renders Google-Forms-style question types: |
| `al-salam-islamic-centre/frontend/src/components/TestProgressTracker.jsx` | Source module (components/testprogresstracker) |
| ↳ size | 5831 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestProgressTracker`, `function QuestionStepIcon` |
| `al-salam-islamic-centre/frontend/src/components/ui/accordion.jsx` | UI primitive (accordion) |
| ↳ size | 1656 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/alert-dialog.jsx` | UI primitive (alert-dialog) |
| ↳ size | 3558 bytes; suffix `.jsx` |
| ↳ symbols | `const AlertDialogHeader`, `const AlertDialogFooter` |
| `al-salam-islamic-centre/frontend/src/components/ui/alert.jsx` | UI primitive (alert) |
| ↳ size | 1382 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/aspect-ratio.jsx` | UI primitive (aspect-ratio) |
| ↳ size | 145 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/avatar.jsx` | UI primitive (avatar) |
| ↳ size | 1062 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/badge.jsx` | UI primitive (badge) |
| ↳ size | 1024 bytes; suffix `.jsx` |
| ↳ symbols | `function Badge` |
| `al-salam-islamic-centre/frontend/src/components/ui/breadcrumb.jsx` | UI primitive (breadcrumb) |
| ↳ size | 2361 bytes; suffix `.jsx` |
| ↳ symbols | `const BreadcrumbSeparator`, `const BreadcrumbEllipsis` |
| `al-salam-islamic-centre/frontend/src/components/ui/button.jsx` | UI primitive (button) |
| ↳ size | 1710 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/calendar.jsx` | UI primitive (calendar) |
| ↳ size | 2920 bytes; suffix `.jsx` |
| ↳ symbols | `function Calendar` |
| `al-salam-islamic-centre/frontend/src/components/ui/card.jsx` | UI primitive (card) |
| ↳ size | 1490 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/carousel.jsx` | UI primitive (carousel) |
| ↳ size | 5004 bytes; suffix `.jsx` |
| ↳ symbols | `function useCarousel` |
| `al-salam-islamic-centre/frontend/src/components/ui/checkbox.jsx` | UI primitive (checkbox) |
| ↳ size | 902 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/collapsible.jsx` | UI primitive (collapsible) |
| ↳ size | 324 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/command.jsx` | UI primitive (command) |
| ↳ size | 4009 bytes; suffix `.jsx` |
| ↳ symbols | `const CommandDialog`, `const CommandShortcut` |
| `al-salam-islamic-centre/frontend/src/components/ui/context-menu.jsx` | UI primitive (context-menu) |
| ↳ size | 6331 bytes; suffix `.jsx` |
| ↳ symbols | `const ContextMenuShortcut` |
| `al-salam-islamic-centre/frontend/src/components/ui/dialog.jsx` | UI primitive (dialog) |
| ↳ size | 3308 bytes; suffix `.jsx` |
| ↳ symbols | `const DialogHeader`, `const DialogFooter` |
| `al-salam-islamic-centre/frontend/src/components/ui/drawer.jsx` | UI primitive (drawer) |
| ↳ size | 2435 bytes; suffix `.jsx` |
| ↳ symbols | `const Drawer`, `const DrawerHeader`, `const DrawerFooter` |
| `al-salam-islamic-centre/frontend/src/components/ui/dropdown-menu.jsx` | UI primitive (dropdown-menu) |
| ↳ size | 6501 bytes; suffix `.jsx` |
| ↳ symbols | `const DropdownMenuShortcut` |
| `al-salam-islamic-centre/frontend/src/components/ui/form.jsx` | UI primitive (form) |
| ↳ size | 3254 bytes; suffix `.jsx` |
| ↳ symbols | `const FormField`, `const useFormField` |
| `al-salam-islamic-centre/frontend/src/components/ui/hover-card.jsx` | UI primitive (hover-card) |
| ↳ size | 1132 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/input-otp.jsx` | UI primitive (input-otp) |
| ↳ size | 1862 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/input.jsx` | UI primitive (input) |
| ↳ size | 707 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/label.jsx` | UI primitive (label) |
| ↳ size | 541 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/menubar.jsx` | UI primitive (menubar) |
| ↳ size | 7072 bytes; suffix `.jsx` |
| ↳ symbols | `function MenubarMenu`, `function MenubarGroup`, `function MenubarPortal`, `function MenubarRadioGroup`, `function MenubarSub`, `const MenubarShortcut` |
| `al-salam-islamic-centre/frontend/src/components/ui/navigation-menu.jsx` | UI primitive (navigation-menu) |
| ↳ size | 4403 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/pagination.jsx` | UI primitive (pagination) |
| ↳ size | 2422 bytes; suffix `.jsx` |
| ↳ symbols | `const Pagination`, `const PaginationLink`, `const PaginationPrevious`, `const PaginationNext`, `const PaginationEllipsis` |
| `al-salam-islamic-centre/frontend/src/components/ui/popover.jsx` | UI primitive (popover) |
| ↳ size | 1243 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/progress.jsx` | UI primitive (progress) |
| ↳ size | 674 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/radio-group.jsx` | UI primitive (radio-group) |
| ↳ size | 1162 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/resizable.jsx` | UI primitive (resizable) |
| ↳ size | 1596 bytes; suffix `.jsx` |
| ↳ symbols | `const ResizablePanelGroup`, `const ResizableHandle` |
| `al-salam-islamic-centre/frontend/src/components/ui/scroll-area.jsx` | UI primitive (scroll-area) |
| ↳ size | 1400 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/select.jsx` | UI primitive (select) |
| ↳ size | 4888 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/separator.jsx` | UI primitive (separator) |
| ↳ size | 623 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/sheet.jsx` | UI primitive (sheet) |
| ↳ size | 3643 bytes; suffix `.jsx` |
| ↳ symbols | `const SheetHeader`, `const SheetFooter` |
| `al-salam-islamic-centre/frontend/src/components/ui/skeleton.jsx` | UI primitive (skeleton) |
| ↳ size | 239 bytes; suffix `.jsx` |
| ↳ symbols | `function Skeleton` |
| `al-salam-islamic-centre/frontend/src/components/ui/slider.jsx` | UI primitive (slider) |
| ↳ size | 935 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/sonner.jsx` | UI primitive (sonner) |
| ↳ size | 825 bytes; suffix `.jsx` |
| ↳ symbols | `const Toaster` |
| `al-salam-islamic-centre/frontend/src/components/ui/switch.jsx` | UI primitive (switch) |
| ↳ size | 1047 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/table.jsx` | UI primitive (table) |
| ↳ size | 2317 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/tabs.jsx` | UI primitive (tabs) |
| ↳ size | 1570 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/textarea.jsx` | UI primitive (textarea) |
| ↳ size | 603 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/toast.jsx` | UI primitive (toast) |
| ↳ size | 3914 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/toaster.jsx` | UI primitive (toaster) |
| ↳ size | 807 bytes; suffix `.jsx` |
| ↳ symbols | `export function Toaster` |
| `al-salam-islamic-centre/frontend/src/components/ui/toggle-group.jsx` | UI primitive (toggle-group) |
| ↳ size | 1311 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/toggle.jsx` | UI primitive (toggle) |
| ↳ size | 1364 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/ui/tooltip.jsx` | UI primitive (tooltip) |
| ↳ size | 1153 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/components/UserAvatar.jsx` | Source module (components/useravatar) |
| ↳ size | 1154 bytes; suffix `.jsx` |
| ↳ symbols | `export function UserAvatar`, `const initials` |
| ↳ note | /** Avatar with image fallback to initials when src is missing/broken. */ |
| `al-salam-islamic-centre/frontend/src/constants/breakpoints.js` | Source module (constants/breakpoints) |
| ↳ size | 856 bytes; suffix `.js` |
| ↳ symbols | `export const MOBILE_MAX_WIDTH`, `export const DESKTOP_MIN_WIDTH`, `export const LAPTOP_MAX_WIDTH`, `export const DESKTOP_MAX_WIDTH`, `export const WIDE_MIN_WIDTH`, `export const MOBILE_MEDIA_QUERY`, `export const DESKTOP_MEDIA_QUERY`, `export const IPHONE_SE_WIDTH`, `export function getViewportTier` |
| ↳ note | /** iPhone SE (2nd/3rd gen) = 375×667; legacy SE = 320×568 */ |
| `al-salam-islamic-centre/frontend/src/context/AppContext.jsx` | Student app global auth and enrollment state |
| ↳ size | 6057 bytes; suffix `.jsx` |
| ↳ symbols | `export function AppProvider`, `export function useApp`, `function profileToUser`, `const joined`, `const onExpired` |
| `al-salam-islamic-centre/frontend/src/context/ProgressContext.jsx` | Lesson/test progress state |
| ↳ size | 24283 bytes; suffix `.jsx` |
| ↳ symbols | `export function ProgressProvider`, `export function useProgress`, `function lessonKey`, `function testKey`, `function buildInitialLessonStatuses`, `function buildInitialTestSessions`, `function getQuestionTrackerStatus`, `function countCourseSteps`, `function getPathItemTrackerStatus`, `function getInitialSessionProgress` |
| `al-salam-islamic-centre/frontend/src/context/ViewportContext.jsx` | Desktop/mobile breakpoint context |
| ↳ size | 1745 bytes; suffix `.jsx` |
| ↳ symbols | `export function ViewportProvider`, `export function useViewport`, `const onResize` |
| `al-salam-islamic-centre/frontend/src/data/assessmentArabic.js` | Source module (data/assessmentarabic) |
| ↳ size | 5274 bytes; suffix `.js` |
| ↳ symbols | `export const QUESTION_AR`, `export const OPTIONS_AR`, `export const TAJWEED_OPTIONS_AR` |
| ↳ note | /** Arabic copy for scoped assessment question ids (m1-q1, m2-q3, …) */ |
| `al-salam-islamic-centre/frontend/src/data/mockData.js` | Source module (data/mockdata) |
| ↳ size | 29738 bytes; suffix `.js` |
| ↳ symbols | `export const communities`, `export const interestPills`, `export const LIVE_CLASSES_REFERENCE_DATE`, `export const liveClassSessions`, `export const LIVE_CLASS_FILTERS`, `export function filterLiveClassSessions`, `export function getHeroLiveClass`, `export function getListedLiveClasses`, `export const liveClass`, `export const dashboardCommunities`, `export function getDashboardCommunityCourses`, `export const courseModules`, `export const verseOptions`, `export const assessmentTests`, `export const testQuestions`, `export const testCorrectAnswers`, `export const upcomingClasses`, `export const profileStats`, `function parseSessionDate`, `function getReferenceDate`, `function isSameCalendarDay`, `function isInThisWeek`, `function isInNext7Days`, `function compareSessions` |
| ↳ note | // Mock data for Al Salam Islamic Center / Markaz Al Salam Academy |
| `al-salam-islamic-centre/frontend/src/hooks/use-toast.js` | React hook: use-toast |
| ↳ size | 3240 bytes; suffix `.js` |
| ↳ symbols | `export const reducer`, `function genId`, `function dispatch`, `function toast`, `function useToast`, `const addToRemoveQueue`, `const update`, `const dismiss` |
| ↳ note | // Inspired by react-hot-toast library |
| `al-salam-islamic-centre/frontend/src/hooks/useCourseDetailScreen.js` | React hook: usecoursedetailscreen |
| ↳ size | 7480 bytes; suffix `.js` |
| ↳ symbols | `export function useCourseDetailScreen`, `const lessons`, `const chapterLessons`, `const firstLesson` |
| `al-salam-islamic-centre/frontend/src/hooks/useDashboardCommunityExpand.js` | React hook: usedashboardcommunityexpand |
| ↳ size | 1178 bytes; suffix `.js` |
| ↳ symbols | `export function useDashboardCommunityExpand` |
| `al-salam-islamic-centre/frontend/src/hooks/useDashboardData.js` | React hook: usedashboarddata |
| ↳ size | 3321 bytes; suffix `.js` |
| ↳ symbols | `export function useDashboardData` |
| `al-salam-islamic-centre/frontend/src/hooks/useIsMobile.js` | React hook: useismobile |
| ↳ size | 874 bytes; suffix `.js` |
| ↳ symbols | `export function useIsMobile`, `const apply`, `const onChange` |
| `al-salam-islamic-centre/frontend/src/hooks/useLessonScreen.js` | React hook: uselessonscreen |
| ↳ size | 2145 bytes; suffix `.js` |
| ↳ symbols | `export function useLessonScreen` |
| `al-salam-islamic-centre/frontend/src/hooks/useRedirectIfAuthed.js` | React hook: useredirectifauthed |
| ↳ size | 764 bytes; suffix `.js` |
| ↳ symbols | `export function useRedirectIfAuthed` |
| ↳ note | * If a session already exists, skip login and send members to the dashboard. |
| `al-salam-islamic-centre/frontend/src/hooks/useTestAttemptSession.js` | React hook: usetestattemptsession |
| ↳ size | 11588 bytes; suffix `.js` |
| ↳ symbols | `export function useTestAttemptSession`, `function trackerFor`, `const load` |
| `al-salam-islamic-centre/frontend/src/index.css` | Stylesheet |
| ↳ size | 19690 bytes; suffix `.css` |
| ↳ note | /* ========================================================= |
| `al-salam-islamic-centre/frontend/src/index.js` | Source module (src/index) |
| ↳ size | 329 bytes; suffix `.js` |
| `al-salam-islamic-centre/frontend/src/lib/apiBase.js` | Source module (lib/apibase) |
| ↳ size | 943 bytes; suffix `.js` |
| ↳ symbols | `export function resolveApiBase` |
| ↳ note | * Resolve API base for CRA apps. |
| `al-salam-islamic-centre/frontend/src/lib/artwork.js` | Source module (lib/artwork) |
| ↳ size | 1805 bytes; suffix `.js` |
| ↳ symbols | `export const COMMUNITY_ART`, `export const COURSE_ART`, `export function communityBanner`, `export function communityLogo` |
| ↳ note | /** Shared Markaz community/course artwork paths (copied from CMS public assets). */ |
| `al-salam-islamic-centre/frontend/src/lib/assessments.js` | Source module (lib/assessments) |
| ↳ size | 5204 bytes; suffix `.js` |
| ↳ symbols | `export function getAssessmentIdForModule`, `export function getAssessmentForModule`, `export function resolveAssessmentId`, `export function getAssessment`, `export function getAssessmentQuestions`, `export function getAssessmentQuestionCount`, `export function getQuestionCorrectAnswer`, `export function computeAssessmentScore`, `export function buildEmptyTestSession`, `export function getModuleAssessmentFromLesson`, `export function listModuleAssessments`, `function normalizeAssessmentQuestions`, `function applyAssessmentArabic` |
| `al-salam-islamic-centre/frontend/src/lib/courseProgress.js` | Source module (lib/courseprogress) |
| ↳ size | 3109 bytes; suffix `.js` |
| ↳ symbols | `export function getCoursePath`, `export function getFlatCourseLessons`, `export function getLessonTitle`, `export function findLessonById`, `export function getModuleById`, `export function getModuleLessonIds`, `export function getModuleTestId`, `export function isModuleLessonsComplete`, `export function isTestPassed`, `export function getModuleIndex`, `export function isModuleUnlocked`, `export function getTestCorrectAnswer` |
| ↳ note | /** Ordered path items: lessons then module test, per module */ |
| `al-salam-islamic-centre/frontend/src/lib/genderGuardrails.js` | Gender segregation rules for communities/live |
| ↳ size | 2915 bytes; suffix `.js` |
| ↳ symbols | `export function normalizeGender`, `export function communityAudience`, `export function liveAudience`, `export function canJoinCommunity`, `export function canSeeLiveClass`, `export function isCommunityJoinableForStudent`, `export function isPublishedCommunity`, `export function filterDashboardCommunities`, `export function filterLiveClassesForGender`, `const isMember` |
| ↳ note | /** Student-app gender / convert segregation helpers (mirrors backend rules). */ |
| `al-salam-islamic-centre/frontend/src/lib/i18n.js` | Internationalization strings or setup |
| ↳ size | 1439 bytes; suffix `.js` |
| ↳ symbols | `export function pickLocalized`, `export function formatMessage`, `export function courseTrackerSublabel`, `export function testTrackerStatusLabel`, `export function interestLabelKey` |
| ↳ note | /** Pick English or Arabic field from mock objects (title / titleAr, etc.) */ |
| `al-salam-islamic-centre/frontend/src/lib/liveClassI18n.js` | Internationalization strings or setup |
| ↳ size | 1798 bytes; suffix `.js` |
| ↳ symbols | `export function getLiveClassDisplay` |
| `al-salam-islamic-centre/frontend/src/lib/mapApiContent.js` | Maps API payloads to UI content shapes |
| ↳ size | 8617 bytes; suffix `.js` |
| ↳ symbols | `export function mapAccent`, `export function titleCaseStatus`, `export function isPublishedStatus`, `export function mapApiCourse`, `export function mapApiCommunity`, `export function normalizeStudentLiveClass`, `export function pickUpcomingLiveClass`, `export function mapApiCourseDetail`, `export function mapApiTest`, `function parseJsonField`, `const mappedCourses`, `const list`, `const lessons` |
| `al-salam-islamic-centre/frontend/src/lib/postAuthPath.js` | Chooses post-login route from onboarding/membership |
| ↳ size | 409 bytes; suffix `.js` |
| ↳ symbols | `export function postAuthPath` |
| ↳ note | * Where to send a student after auth / session restore. |
| `al-salam-islamic-centre/frontend/src/lib/session.js` | Source module (lib/session) |
| ↳ size | 749 bytes; suffix `.js` |
| ↳ symbols | `export const STUDENT_SESSION_EXPIRED`, `export function clearStudentSessionStorage`, `export function emitStudentSessionExpired`, `export function isAuthPublicPath` |
| ↳ note | /** Fired when the API rejects the auth token (401). */ |
| `al-salam-islamic-centre/frontend/src/lib/sessionProgress.js` | Source module (lib/sessionprogress) |
| ↳ size | 2394 bytes; suffix `.js` |
| ↳ symbols | `export function createDefaultProgressState`, `export function loadSessionProgress`, `export function saveSessionProgress`, `export function clearSessionProgress`, `function buildInitialLessonStatuses`, `function buildInitialTestSessions` |
| `al-salam-islamic-centre/frontend/src/lib/studentApi.js` | Student app HTTP API client |
| ↳ size | 3018 bytes; suffix `.js` |
| ↳ symbols | `export const studentApi`, `function authHeaders`, `function handleUnauthorized`, `function request` |
| `al-salam-islamic-centre/frontend/src/lib/translations.js` | Source module (lib/translations) |
| ↳ size | 27297 bytes; suffix `.js` |
| ↳ symbols | `export const translations` |
| ↳ note | // Brand |
| `al-salam-islamic-centre/frontend/src/lib/utils.js` | Source module (lib/utils) |
| ↳ size | 143 bytes; suffix `.js` |
| ↳ symbols | `export function cn` |
| `al-salam-islamic-centre/frontend/src/screens/AccessCode/Desktop.jsx` | Student screen: desktop |
| ↳ size | 3836 bytes; suffix `.jsx` |
| ↳ symbols | `export function AccessCodeDesktop` |
| `al-salam-islamic-centre/frontend/src/screens/AccessCode/index.jsx` | Student screen: index |
| ↳ size | 277 bytes; suffix `.jsx` |
| ↳ symbols | `export function AccessCode` |
| `al-salam-islamic-centre/frontend/src/screens/AccessCode/Mobile.jsx` | Student screen: mobile |
| ↳ size | 3695 bytes; suffix `.jsx` |
| ↳ symbols | `export function AccessCodeMobile` |
| `al-salam-islamic-centre/frontend/src/screens/Communities/Desktop.jsx` | Student screen: desktop |
| ↳ size | 8165 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunitiesDesktop`, `function mapAccent`, `function joinedOrOpen`, `const onJoin` |
| `al-salam-islamic-centre/frontend/src/screens/Communities/index.jsx` | Student screen: index |
| ↳ size | 282 bytes; suffix `.jsx` |
| ↳ symbols | `export function Communities` |
| `al-salam-islamic-centre/frontend/src/screens/Communities/Mobile.jsx` | Student screen: mobile |
| ↳ size | 6259 bytes; suffix `.jsx` |
| ↳ symbols | `export function CommunitiesMobile`, `const joinedOrOpen`, `const onJoin` |
| `al-salam-islamic-centre/frontend/src/screens/CourseDetail/Desktop.jsx` | Student screen: desktop |
| ↳ size | 14336 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseDetailDesktop` |
| `al-salam-islamic-centre/frontend/src/screens/CourseDetail/index.jsx` | Student screen: index |
| ↳ size | 287 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseDetail` |
| `al-salam-islamic-centre/frontend/src/screens/CourseDetail/Mobile.jsx` | Student screen: mobile |
| ↳ size | 13327 bytes; suffix `.jsx` |
| ↳ symbols | `export function CourseDetailMobile` |
| `al-salam-islamic-centre/frontend/src/screens/Dashboard/Desktop.jsx` | Student screen: desktop |
| ↳ size | 9070 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardDesktop`, `function useCountdown`, `function TimerBox`, `const calc` |
| `al-salam-islamic-centre/frontend/src/screens/Dashboard/index.jsx` | Student screen: index |
| ↳ size | 272 bytes; suffix `.jsx` |
| ↳ symbols | `export function Dashboard` |
| `al-salam-islamic-centre/frontend/src/screens/Dashboard/Mobile.jsx` | Student screen: mobile |
| ↳ size | 7170 bytes; suffix `.jsx` |
| ↳ symbols | `export function DashboardMobile`, `function useCountdown`, `function TimerBox`, `const calc` |
| `al-salam-islamic-centre/frontend/src/screens/InviteResult/Desktop.jsx` | Student screen: desktop |
| ↳ size | 7556 bytes; suffix `.jsx` |
| ↳ symbols | `export function InviteResultDesktop`, `function Feature`, `const goDashboard` |
| `al-salam-islamic-centre/frontend/src/screens/InviteResult/index.jsx` | Student screen: index |
| ↳ size | 287 bytes; suffix `.jsx` |
| ↳ symbols | `export function InviteResult` |
| `al-salam-islamic-centre/frontend/src/screens/InviteResult/Mobile.jsx` | Student screen: mobile |
| ↳ size | 7195 bytes; suffix `.jsx` |
| ↳ symbols | `export function InviteResultMobile`, `function Feature`, `const goDashboard` |
| `al-salam-islamic-centre/frontend/src/screens/LessonPlayer/Desktop.jsx` | Student screen: desktop |
| ↳ size | 7622 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonPlayerDesktop`, `function MaterialItem`, `const goBack`, `const handleMarkComplete` |
| `al-salam-islamic-centre/frontend/src/screens/LessonPlayer/index.jsx` | Student screen: index |
| ↳ size | 287 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonPlayer` |
| `al-salam-islamic-centre/frontend/src/screens/LessonPlayer/Mobile.jsx` | Student screen: mobile |
| ↳ size | 7465 bytes; suffix `.jsx` |
| ↳ symbols | `export function LessonPlayerMobile`, `function MaterialItem`, `const goBack`, `const handleMarkComplete` |
| `al-salam-islamic-centre/frontend/src/screens/LessonPlayer.jsx` | Student screen: lessonplayer |
| ↳ size | 49 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/screens/LiveClasses/Desktop.jsx` | Student screen: desktop |
| ↳ size | 18630 bytes; suffix `.jsx` |
| ↳ symbols | `export function LiveClassesDesktop`, `function ViewToggle`, `function HeroCard`, `function InfoRow`, `function DayDetailCard`, `function UpcomingItem` |
| `al-salam-islamic-centre/frontend/src/screens/LiveClasses/index.jsx` | Student screen: index |
| ↳ size | 282 bytes; suffix `.jsx` |
| ↳ symbols | `export function LiveClasses` |
| `al-salam-islamic-centre/frontend/src/screens/LiveClasses/LiveClassesMonthCalendar.jsx` | Student screen: liveclassesmonthcalendar |
| ↳ size | 6837 bytes; suffix `.jsx` |
| ↳ symbols | `export function LiveClassesMonthCalendar`, `function toIso`, `function todayIso` |
| `al-salam-islamic-centre/frontend/src/screens/LiveClasses/Mobile.jsx` | Student screen: mobile |
| ↳ size | 14331 bytes; suffix `.jsx` |
| ↳ symbols | `export function LiveClassesMobile`, `function ViewToggle`, `function HeroCard`, `function InfoRow`, `function UpcomingItem` |
| `al-salam-islamic-centre/frontend/src/screens/LiveClasses/useLiveClassFilter.js` | Student screen: useliveclassfilter |
| ↳ size | 3775 bytes; suffix `.js` |
| ↳ symbols | `export const LIVE_CLASS_FILTERS`, `export function useLiveClassFilter`, `function isSameCalendarDay`, `function isInThisWeek`, `function isInNext7Days`, `function matchesFilter`, `const dc` |
| `al-salam-islamic-centre/frontend/src/screens/LiveClasses.jsx` | Student screen: liveclasses |
| ↳ size | 48 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/screens/Login/Desktop.jsx` | Student screen: desktop |
| ↳ size | 5430 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoginDesktop`, `const onSubmit` |
| `al-salam-islamic-centre/frontend/src/screens/Login/index.jsx` | Student screen: index |
| ↳ size | 252 bytes; suffix `.jsx` |
| ↳ symbols | `export function Login` |
| `al-salam-islamic-centre/frontend/src/screens/Login/Mobile.jsx` | Student screen: mobile |
| ↳ size | 4740 bytes; suffix `.jsx` |
| ↳ symbols | `export function LoginMobile`, `const onSubmit` |
| `al-salam-islamic-centre/frontend/src/screens/Onboarding/Desktop.jsx` | Student screen: desktop |
| ↳ size | 9292 bytes; suffix `.jsx` |
| ↳ symbols | `export function OnboardingDesktop`, `function Step`, `function Field`, `function ChevronCaret`, `const toggle`, `const onContinue` |
| `al-salam-islamic-centre/frontend/src/screens/Onboarding/index.jsx` | Student screen: index |
| ↳ size | 277 bytes; suffix `.jsx` |
| ↳ symbols | `export function Onboarding` |
| `al-salam-islamic-centre/frontend/src/screens/Onboarding/Mobile.jsx` | Student screen: mobile |
| ↳ size | 9478 bytes; suffix `.jsx` |
| ↳ symbols | `export function OnboardingMobile`, `function Step`, `function Field`, `function ChevronCaret`, `const toggle`, `const onContinue` |
| `al-salam-islamic-centre/frontend/src/screens/OtpVerification/Desktop.jsx` | Student screen: desktop |
| ↳ size | 4062 bytes; suffix `.jsx` |
| ↳ symbols | `export function OtpVerificationDesktop`, `const onChange` |
| `al-salam-islamic-centre/frontend/src/screens/OtpVerification/index.jsx` | Student screen: index |
| ↳ size | 302 bytes; suffix `.jsx` |
| ↳ symbols | `export function OtpVerification` |
| `al-salam-islamic-centre/frontend/src/screens/OtpVerification/Mobile.jsx` | Student screen: mobile |
| ↳ size | 4045 bytes; suffix `.jsx` |
| ↳ symbols | `export function OtpVerificationMobile`, `const onChange` |
| `al-salam-islamic-centre/frontend/src/screens/Profile/Desktop.jsx` | Student screen: desktop |
| ↳ size | 13046 bytes; suffix `.jsx` |
| ↳ symbols | `export function ProfileDesktop`, `function StatLine`, `function StatCard`, `function QuickAccess` |
| `al-salam-islamic-centre/frontend/src/screens/Profile/index.jsx` | Student screen: index |
| ↳ size | 262 bytes; suffix `.jsx` |
| ↳ symbols | `export function Profile` |
| `al-salam-islamic-centre/frontend/src/screens/Profile/Mobile.jsx` | Student screen: mobile |
| ↳ size | 12413 bytes; suffix `.jsx` |
| ↳ symbols | `export function ProfileMobile`, `function StatLine`, `function StatCard`, `function QuickAccess` |
| `al-salam-islamic-centre/frontend/src/screens/Profile.jsx` | Student screen: profile |
| ↳ size | 44 bytes; suffix `.jsx` |
| `al-salam-islamic-centre/frontend/src/screens/TestAttempt/Desktop.jsx` | Student screen: desktop |
| ↳ size | 4500 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestAttemptDesktop` |
| `al-salam-islamic-centre/frontend/src/screens/TestAttempt/index.jsx` | Student screen: index |
| ↳ size | 282 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestAttempt` |
| `al-salam-islamic-centre/frontend/src/screens/TestAttempt/Mobile.jsx` | Student screen: mobile |
| ↳ size | 4076 bytes; suffix `.jsx` |
| ↳ symbols | `export function TestAttemptMobile` |
| `al-salam-islamic-centre/frontend/src/setupProxy.js` | CRA dev proxy for /api → backend |
| ↳ size | 883 bytes; suffix `.js` |
| ↳ note | * Dev-only: proxy /api → FastAPI so the browser stays same-origin (no CORS). |
| `al-salam-islamic-centre/frontend/src/styles/desktop.css` | Stylesheet |
| ↳ size | 3280 bytes; suffix `.css` |
| ↳ note | /* ========================================================= |
| `al-salam-islamic-centre/frontend/src/styles/mobile.css` | Stylesheet |
| ↳ size | 13322 bytes; suffix `.css` |
| ↳ note | /* ========================================================= |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `components` | 66 |
| `screens` | 41 |
| `lib` | 14 |
| `hooks` | 8 |
| `(root)` | 5 |
| `context` | 3 |
| `data` | 2 |
| `styles` | 2 |
| `constants` | 1 |


---

<!-- source: docs/11-I18N-KEYS.md -->

# 11 — i18n Key Inventory

## CMS English

Total keys: **783**

| Key | Value |
|-----|-------|
| `brand.name` | Markaz Al Salam |
| `brand.academy` | Academy |
| `nav.overview` | Overview |
| `nav.communities` | Communities |
| `nav.people` | People |
| `nav.liveClasses` | Live Classes |
| `nav.stream` | Videos |
| `nav.testsGrading` | Tests & Grading |
| `nav.settings` | Settings |
| `nav.logout` | Log out |
| `nav.more` | More |
| `common.search` | Search |
| `common.filter` | Filter |
| `common.export` | Export |
| `common.edit` | Edit |
| `common.manage` | Manage |
| `common.open` | Open |
| `common.delete` | Delete |
| `common.deleted` | Deleted |
| `common.save` | Save |
| `common.cancel` | Cancel |
| `common.publish` | Publish |
| `common.saveDraft` | Save Draft |
| `common.next` | Next |
| `common.back` | Back |
| `common.viewAll` | View all |
| `common.showing` | Showing |
| `common.of` | of |
| `common.to` | to |
| `common.rowsPerPage` | Rows per page |
| `common.loading` | Loading… |
| `common.noResults` | No results found |
| `common.optional` | Optional |
| `common.required` | Required |
| `common.all` | All |
| `common.yes` | Yes |
| `common.no` | No |
| `common.active` | Active |
| `common.inactive` | Inactive |
| `common.published` | Published |
| `common.draft` | Draft |
| `common.scheduled` | Scheduled |
| `common.review` | Review |
| `common.expired` | Expired |
| `common.completed` | Completed |
| `common.addNew` | Add new |
| `common.createInvite` | Create Invite |
| `common.copyLink` | Copy Link |
| `common.needHelp` | Need help? |
| `upload.file` | Upload |
| `upload.preparing` | Preparing upload… |
| `upload.uploading` | Uploading… |
| `upload.finalizing` | Finishing on server… |
| `upload.finalizingVideo` | Sending video to host… |
| `upload.complete` | Upload complete |
| `upload.bytesOf` | {{loaded}} of {{total}} |
| `upload.fileOf` | File {{current}} of {{total}} |
| `editor.draftSaved` | Draft saved to this session. |
| `editor.publishedSuccess` | Published and saved to this session. |
| `editor.saveError` | Could not save. Please try again. |
| `editor.fillRequired` | Please fill the required field highlighted below. |
| `editor.translating` | Translating content to Arabic… |
| `editor.translationNote` | English titles and descriptions are auto-translated to Arabic when you save. |
| `unsavedChanges.title` | Unsaved changes |
| `unsavedChanges.subtitle` | You have edits that aren’t saved yet. What would you like to do? |
| `unsavedChanges.saveDraft` | Save as draft |
| `unsavedChanges.saveDraftHint` | Keep your work and leave this page. |
| `unsavedChanges.publish` | Publish changes |
| `unsavedChanges.publishHint` | Save and publish, then leave this page. |
| `unsavedChanges.discard` | Discard changes |
| `unsavedChanges.discardHint` | Leave without saving. This can’t be undone. |
| `unsavedChanges.keepEditing` | Keep editing |
| `publishDialog.title` | Publish content |
| `publishDialog.subtitle` | Publish everything in this course, or choose one item from the list. |
| `publishDialog.publishAll` | Publish all |
| `publishDialog.publishAllHint` | Publish the course and all {{count}} listed items. |
| `publishDialog.publishSelective` | Publish selective |
| `publishDialog.publishSelectiveHint` | Pick one course, chapter, or lesson from the scrollable list. |
| `publishDialog.selectItem` | Select what to publish |
| `publishDialog.allAlreadyPublished` | Everything looks published — pick any item to republish. |
| `publishDialog.noItems` | Nothing available to publish yet. |
| `publishDialog.typeCourse` | Course |
| `publishDialog.typeChapter` | Chapter |
| `publishDialog.typeLesson` | Lesson |
| `login.title` | CMS Login |
| `login.subtitle` | Admin and Teacher access |
| `login.phoneOrEmail` | Phone number or email address |
| `login.password` | Password or OTP |
| `login.login` | Login |
| `login.tagline` | One platform. Three experiences. |
| `selector.title` | Choose Workspace |
| `selector.subtitle` | Select the workspace you want to manage |
| `selector.academy.title` | Academy |
| `selector.academy.desc` | Manage academy content, students, courses and assessments. |
| `selector.academy.cta` | Open |
| `selector.website.title` | Website |
| `selector.website.desc` | Manage the public website content and pages. |
| `selector.website.cta` | Coming later |
| `selector.mobile.title` | Mobile Apps |
| `selector.mobile.desc` | Manage mobile applications and related content. |
| `selector.mobile.cta` | Coming later |
| `selector.footer` | One platform. Three experiences. |
| `overview.title` | Academy Overview |
| `overview.totalStudents` | Total Students |
| `overview.activeCourses` | Active Courses |
| `overview.pendingGrading` | Pending Grading |
| `overview.upcomingClasses` | Upcoming Live Classes |
| `overview.thisWeek` | + {{count}} this week |
| `overview.needsReview` | Needs review |
| `overview.reviewNow` | Review now |
| `overview.next7Days` | Next 7 days |
| `overview.studentProgress` | Student Progress (Course Completions) |
| `overview.courseCompletion` | Course Completion |
| `overview.quickLinks` | Quick Links |
| `overview.addCourse` | Add Course |
| `overview.inviteStudent` | Invite Student |
| `overview.createLiveClass` | Create Live Class |
| `overview.reviewTests` | Review Tests |
| `overview.recentFailures` | Recent Failures |
| `overview.recentActivity` | Recent Activity |
| `communities.title` | Communities |
| `communities.subtitle` | Manage your academy communities and their contents. |
| `communities.add` | Add Community |
| `communities.searchPlaceholder` | Search communities… |
| `communities.allLanguages` | All Languages |
| `communities.allGenders` | All Genders |
| `communities.sortName` | Sort by: Name (A-Z) |
| `communities.teachers` | Teachers |
| `communities.courses` | Courses |
| `community.editDetails` | Edit Details |
| `community.editTitle` | Edit Community |
| `community.editSubtitle` | Update community details and settings. |
| `community.editBreadcrumb` | Edit |
| `community.builderTitle` | Community Builder |
| `community.builderSubtitle` | Manage community details and courses. |
| `community.builderBreadcrumb` | Builder |
| `community.addCommunityTitle` | Add Community |
| `community.addCommunitySubtitle` | Set up the community now. Courses are optional — add them here or come back anytime. |
| `community.addCommunityBreadcrumb` | Add Community |
| `community.createCommunity` | Create Community |
| `community.openBuilder` | Open Builder |
| `community.manageTitle` | Manage Community |
| `community.manageSubtitle` | Edit details, theme, logo, and courses in one place. |
| `community.manageBreadcrumb` | Manage |
| `community.themeLabel` | Theme |
| `community.themeHint` | The banner image is set automatically from the theme color. |
| `community.logoLabel` | Community Logo |
| `community.logoHint` | Upload a logo badge shown on cards and the community page. |
| `community.uploadLogo` | Upload Logo |
| `community.removeLogo` | Remove logo |
| `community.logoOptional` | Optional — uses theme colors if no logo is uploaded. |
| `community.details` | Community Details |
| `community.nameLabel` | Community Name |
| `community.descriptionLabel` | Description |
| `community.languageLabel` | Language |
| `community.genderLabel` | Gender |
| `community.colorLabel` | Community Color |
| `community.contentOptionalHint` | Courses are optional. Add them now or use Save Draft / Publish when you're ready. |
| `community.noCoursesYet` | No courses yet. Add your first course to get started. |
| `community.nameRequiredForCourse` | Enter a community name before adding courses. |
| `community.moveUp` | Move course up |
| `community.moveDown` | Move course down |
| `community.reorderHint` | Courses are shown in the order students will see them. |
| `community.changeImage` | Change Image |
| `community.eligibility` | Eligibility |
| `community.eligibilityQ` | Who can join this community? |
| `community.approval` | Approval required |
| `community.approvalNo` | No, anyone can join |
| `community.inviteLink` | Invite Link |
| `community.inviteLinkDesc` | Share this link to invite people to this community. |
| `community.teachersTitle` | Teachers |
| `community.teachersDesc` | Teachers assigned to this community. |
| `community.assignTeacher` | Assign Teacher |
| `community.coursesIn` | Courses in this Community |
| `community.viewAllCourses` | View all courses |
| `community.liveNowBadge` | LIVE |
| `community.liveNowTitle` | Live class running |
| `community.joinLive` | Join Live Class |
| `community.viewLive` | View Class |
| `courses.title` | Courses |
| `courses.subtitleIn` | Manage courses in the "{{name}}" community. |
| `courses.add` | Add Course |
| `courses.searchPlaceholder` | Search courses… |
| `courses.allStatuses` | All Statuses |
| `courses.lessons` | Lessons |
| `courses.chapters` | Chapters |
| `courses.students` | Students |
| `courses.viewCommunity` | View Community |
| `courses.showingRange` | Showing {{from}}–{{to}} of {{total}} courses |
| `courses.noResults` | No courses match your search. |
| `course.editCourse` | Edit Course |
| `course.editTitle` | Edit Course |
| `course.editSubtitle` | Update course details and settings. |
| `course.editBreadcrumb` | Edit |
| `course.builderTitle` | Course Builder |
| `course.builderSubtitle` | Manage course details and chapters. |
| `course.builderBreadcrumb` | Builder |
| `course.addCourseTitle` | Add Course |
| `course.addCourseSubtitle` | Set up the course now. Chapters are optional — add them here or come back anytime. |
| `course.addCourseBreadcrumb` | Add Course |
| `course.createCourse` | Create Course |
| `course.openBuilder` | Open Builder |
| `course.details` | Course Details |
| `course.nameLabel` | Course Name |
| `course.descriptionLabel` | Description |
| `course.publishStatus` | Publish Status |
| `course.settings` | Course Settings |
| `course.teacherLabel` | Assigned Teacher |
| `course.selectTeacher` | Select a teacher |
| `course.passMarkLabel` | Pass Mark (%) |
| `course.colorLabel` | Course Color |
| `course.contentOptionalHint` | Chapters are optional. Add them now or use Save Draft / Publish when you're ready. |
| `course.noChaptersYet` | No chapters yet. Add your first chapter to get started. |
| `course.nameRequiredForChapter` | Enter a course name before adding chapters. |
| `course.moveUp` | Move chapter up |
| `course.moveDown` | Move chapter down |
| `course.editImage` | Edit Image |
| `course.assignedTeachers` | Assigned Teachers |
| `course.unlockRule` | Unlock Rule |
| `course.unlockRuleDesc` | Students must complete the previous chapter to unlock the next chapter. |
| `course.sequentialUnlock` | Sequential Unlock |
| `course.courseAccess` | Course Access |
| `course.courseAccessDesc` | Available to all students in this community. |
| `course.openEnrollment` | Open Enrollment |
| `course.chaptersIn` | Chapters |
| `course.addChapter` | Add Chapter |
| `course.reorderHint` | Chapters will unlock one by one based on the selected rule. |
| `chapters.title` | Chapters |
| `chapters.subtitleIn` | Manage chapters in the course "{{name}}". |
| `chapters.add` | Add Chapter |
| `chapters.progress` | Progress |
| `chapters.test` | Test |
| `chapters.attached` | Attached |
| `chapters.notAttached` | Not Attached |
| `chapters.reorderHint` | Drag and drop to reorder chapters. |
| `chapter.label` | Chapter {{number}} |
| `chapter.test` | Test |
| `chapter.noTest` | No Test |
| `chapter.addLesson` | Add Lesson |
| `chapter.attachTest` | Attach Test |
| `chapter.lessons` | Lessons |
| `chapter.settings` | Chapter Settings |
| `chapter.publishStatus` | Publish Status |
| `chapter.assignedTeacher` | Assigned Teacher |
| `chapter.change` | Change |
| `chapter.attachedTest` | Attached Test |
| `chapter.passMark` | Pass Mark |
| `chapter.gradingType` | Grading Type |
| `chapter.auto` | Auto |
| `chapter.manual` | Manual |
| `chapter.viewEditTest` | View / Edit Test |
| `chapter.reorderHint` | Drag and drop to reorder lessons. |
| `chapter.pageTitle` | Chapter: {{name}} |
| `chapter.testAttachedLabel` | 1 Test Attached |
| `chapter.noTestAttached` | No Test Attached |
| `chapter.unlockRuleDesc` | Students must complete the previous chapter to unlock this one. |
| `chapter.editTitle` | Edit Chapter |
| `chapter.editSubtitle` | Update chapter details and settings. |
| `chapter.editBreadcrumb` | Edit |
| `chapter.builderTitle` | Chapter Builder |
| `chapter.builderSubtitle` | Manage chapter details, lessons, and tests. |
| `chapter.builderBreadcrumb` | Builder |
| `chapter.details` | Chapter Details |
| `chapter.nameLabel` | Chapter Name |
| `chapter.descriptionLabel` | Description |
| `chapter.noLessonsYet` | No lessons yet. Add your first lesson to get started. |
| `chapter.moveUp` | Move lesson up |
| `chapter.moveDown` | Move lesson down |
| `chapter.selectTest` | Select a test to attach |
| `chapter.createTest` | Create New Test |
| `chapter.detachTest` | Detach Test |
| `chapter.openBuilder` | Open Builder |
| `chapter.addChapterTitle` | Add Chapter |
| `chapter.addChapterSubtitle` | Set up the chapter now. Lessons and tests are optional — add them here or come back anytime. |
| `chapter.addChapterBreadcrumb` | Add Chapter |
| `chapter.createChapter` | Create Chapter |
| `chapter.contentOptionalHint` | Lessons and tests are optional. Add them now or use Save Draft / Publish when you're ready. |
| `chapter.nameRequiredForLesson` | Enter a chapter name before adding lessons. |
| `lesson.editTitle` | Edit Lesson |
| `lesson.editSubtitle` | Update lesson content and settings. |
| `lesson.builderTitle` | Lesson Builder |
| `lesson.builderSubtitle` | Create a new lesson for this chapter. |
| `lesson.createLesson` | Create Lesson |
| `lesson.breadcrumbAdd` | Add Lesson |
| `lesson.subtitle` | Create or edit lesson content and settings. |
| `lesson.title` | Title |
| `lesson.type` | Lesson Type |
| `lesson.bunnyVideoId` | Video ID |
| `lesson.bunnyVideoHelp` | Upload a video on this lesson — it is saved automatically. |
| `lesson.bunnyVideo` | Lesson video |
| `lesson.bunnyDrop` | Upload this lesson’s video |
| `lesson.bunnyDropHint` | MP4, MOV, or WebM. Linked to this lesson after upload. |
| `lesson.bunnyUpload` | Choose video |
| `lesson.bunnyUploading` | Uploading video… |
| `lesson.bunnyUploaded` | Video attached to this lesson. |
| `lesson.bunnyUploadFailed` | Video upload failed. Try again. |
| `lesson.bunnyAttached` | Attached |
| `lesson.bunnyReplace` | Replace video |
| `lesson.bunnyRemove` | Remove |
| `lesson.shortDesc` | Short Description |
| `lesson.materials` | Materials |
| `lesson.materialsDesc` | Upload any files students can download. |
| `lesson.materialsNoVideo` | Videos cannot be uploaded as materials. Use the lesson video uploader. |
| `lesson.dragDrop` | Drag & drop files here |
| `lesson.dragDropFormats` | PDF, PPT, DOCX, images, audio up to 25MB (no video) |
| `lesson.chooseMedia` | Choose Media |
| `lesson.attachTest` | Attach Test |
| `lesson.attachTestDesc` | Select a test to attach with this lesson. |
| `lesson.publishStatus` | Publish Status |
| `lesson.preview` | Lesson Preview |
| `lesson.videoLesson` | Video Lesson |
| `lesson.course` | Course |
| `lesson.chapter` | Chapter |
| `lesson.duration` | Duration |
| `lesson.status` | Status |
| `lesson.readyToPublish` | This lesson is ready to publish. |
| `lesson.readyToPublishDesc` | Students will see it in the course after publishing. |
| `lesson.breadcrumbLesson` | Lesson |
| `lesson.statusPublished` | Visible to students. |
| `lesson.statusDraft` | Only visible to staff. |
| `lesson.statusScheduled` | Publish at a later date. |
| `lesson.audioLesson` | Audio Lesson |
| `lesson.pdfLesson` | PDF Lesson |
| `lesson.documentLesson` | Document Lesson |
| `lesson.textLesson` | Text Lesson |
| `media.title` | Choose Media |
| `media.subtitle` | Select or upload media to use in your community, course, or lesson. |
| `media.upload` | Upload File |
| `media.dragDrop` | Drag & drop files here |
| `media.dragDropAlt` | or click to browse from your device |
| `media.supportedFormats` | Supported: JPG, PNG, PDF, DOCX, PPT, MP3 (Max 25MB). Videos use the Videos library. |
| `media.all` | All |
| `media.images` | Images |
| `media.videos` | Videos |
| `media.pdfs` | PDFs |
| `media.audio` | Audio |
| `media.documents` | Documents |
| `media.selected` | Selected Asset |
| `media.dimensions` | Dimensions |
| `media.uploaded` | Uploaded |
| `media.replace` | Replace |
| `media.remove` | Remove |
| `media.select` | Select |
| `media.searchPlaceholder` | Search media… |
| `media.types.image` | Image |
| `media.types.video` | Video |
| `media.types.pdf` | PDF |
| `media.types.audio` | Audio |
| `media.types.document` | Document |
| `media.uploadSuccess` | File uploaded successfully. |
| `media.uploadError` | Upload failed. Please try again. |
| `media.deleteSuccess` | File removed. |
| `media.deleteError` | Could not remove file. |
| `people.students` | Students |
| `people.admins` | Admins |
| `people.teachers` | Teachers |
| `people.studentInvites` | Student Invites |
| `people.teacherInvites` | Teacher Invites |
| `people.studentsSubtitle` | Manage student access, courses, and activity. |
| `people.studentsListSubtitle` | Students who use the learning app — community, progress, and delete. |
| `people.adminsSubtitle` | CMS administrators who manage academy content. |
| `people.inviteStudent` | Invite Student |
| `people.inviteTeacher` | Invite Teacher |
| `people.addTeacher` | Add Teacher |
| `people.since` | Since |
| `people.codeResent` | Access code resent: {{code}} |
| `people.exported` | Student list exported. |
| `people.teacherDeactivated` | Teacher deactivated. |
| `people.searchStudents` | Search students… |
| `people.searchAdmins` | Search admins… |
| `people.searchTeachers` | Search teachers by name or email |
| `people.community` | Community |
| `people.progress` | Progress |
| `people.colName` | Name |
| `people.colEmail` | Email |
| `people.you` | You |
| `people.deleteStudentConfirm` | Delete student {{name}}? They will no longer be able to sign in. |
| `people.deleteAdminConfirm` | Delete admin {{name}}? This cannot be undone. |
| `people.studentDeleted` | Student deleted. |
| `people.adminDeleted` | Admin deleted. |
| `people.deleteFailed` | Could not delete user. |
| `people.cannotDeleteSelf` | You cannot delete your own admin account. |
| `people.loadFailed` | Could not load people list. |
| `people.allCommunities` | All Communities |
| `people.allCourses` | All Courses |
| `people.allStatuses` | All Statuses |
| `people.allPermissions` | All Permissions |
| `people.moreFilters` | More Filters |
| `people.clearFilters` | Clear Filters |
| `people.table.student` | Student |
| `people.table.teacher` | Teacher |
| `people.table.community` | Community |
| `people.table.assigned` | Assigned Communities / Courses |
| `people.table.courseProgress` | Course Progress |
| `people.table.status` | Status |
| `people.table.permissionLevel` | Permission Level |
| `people.table.lastActive` | Last Active |
| `people.table.accessCode` | Access Code |
| `people.table.actions` | Actions |
| `people.table.view` | View |
| `people.table.resend` | Resend Code |
| `studentDetail.issueCode` | Issue Code |
| `studentDetail.removeAccess` | Remove Access |
| `studentDetail.joinedOn` | Joined On |
| `studentDetail.lastActive` | Last Active |
| `studentDetail.accessCode` | Access Code |
| `studentDetail.codeExpires` | Code Expires |
| `studentDetail.permanent` | Permanent |
| `studentDetail.enrolled` | Enrolled Communities & Courses |
| `studentDetail.testHistory` | Recent Test History |
| `studentDetail.testName` | Test Name |
| `studentDetail.course` | Course |
| `studentDetail.attemptedOn` | Attempted On |
| `studentDetail.score` | Score |
| `studentDetail.result` | Result |
| `studentDetail.grading` | Grading |
| `studentDetail.passed` | Passed |
| `studentDetail.failed` | Failed |
| `studentDetail.automatic` | Automatic |
| `studentDetail.manual` | Manual |
| `studentDetail.viewAllHistory` | View all test history |
| `studentDetail.accessStatus` | Access Status |
| `studentDetail.accessType` | Access Type |
| `studentDetail.canLogin` | Can Login |
| `studentDetail.canJoinLive` | Can Join Live Classes |
| `studentDetail.canTakeTests` | Can Take Tests |
| `studentDetail.studentDetails` | Student Details |
| `studentDetail.fullName` | Full Name |
| `studentDetail.dob` | Date of Birth |
| `studentDetail.country` | Country |
| `studentDetail.parent` | Parent / Guardian |
| `studentDetail.notes` | Notes |
| `studentDetail.backToStudents` | Back to Students |
| `studentDetail.language` | Language |
| `studentDetail.gender` | Gender |
| `studentDetail.codeIssued` | Access code issued. |
| `studentDetail.accessRemoved` | Student access removed. |
| `studentDetail.metrics.coursesEnrolled` | Courses Enrolled |
| `studentDetail.metrics.avgProgress` | Average Progress |
| `studentDetail.metrics.testsPassed` | Tests Passed |
| `studentDetail.metrics.attendance` | Live Class Attendance |
| `invites.createNew` | Create New Invite |
| `invites.studentSubtitle` | Create an invite link for students to join. |
| `invites.teacherSubtitle` | Create an invite link for teachers to join. |
| `invites.target` | Invite Target |
| `invites.targetHelp` | Choose whether the invite is for a community or a specific course. |
| `invites.community` | Community |
| `invites.course` | Course |
| `invites.courseHelp` | Leave empty to allow access to all courses in the community. |
| `invites.expiry` | Expiry |
| `invites.expiryHelp` | When the invite link will expire. |
| `invites.maxUses` | Max Uses |
| `invites.maxUsesHelp` | Maximum number of users. |
| `invites.studentInfo` | Students will create their account using this link. |
| `invites.studentInfoDesc` | They will be added to the selected community (and course, if chosen). |
| `invites.teacherInfo` | Teachers will create their account using this link. |
| `invites.teacherInfoDesc` | They will be assigned to the selected community and courses. |
| `invites.activeLinks` | Active Invite Links |
| `invites.activeLinksDesc` | Share these links with students. |
| `invites.activeLinksDescTeacher` | Share these links with teachers. |
| `invites.details` | Details |
| `invites.expires` | Expires |
| `invites.uses` | Uses |
| `invites.allCourses` | All courses in this community |
| `invites.onlyCourse` | Access to this course only |
| `invites.allCoursesInCommunity` | All courses in community |
| `invites.communityRequired` | Select a community first. |
| `invites.created` | Invite link created. |
| `invites.linkCopied` | Invite link copied to clipboard. |
| `invites.copyFailed` | Could not copy link. |
| `invites.expiredSuccess` | Invite expired. |
| `invites.expire` | Expire |
| `invites.allStatus` | All Status |
| `invites.expiringSoon` | Expiring Soon |
| `invites.daysLeft` | in {{count}} days |
| `invites.invitesLabel` | invites |
| `invites.createTeacherInvite` | Create New Teacher Invite |
| `invites.teacherName` | Teacher Name |
| `invites.teacherNamePlaceholder` | e.g., Ustadh Ahmad |
| `invites.teacherContact` | Phone or Email |
| `invites.teacherContactPlaceholder` | e.g., +971 50 123 4567 or ahmad@example.com |
| `invites.liveClassPermission` | Live Class Permission |
| `invites.liveClassPermissionDesc` | Allow this teacher to start and manage live classes. |
| `invites.teacher` | Teacher |
| `invites.openInvite` | Open Invite |
| `invites.liveClassesEnabled` | Live Classes: Enabled |
| `invites.liveClassesDisabled` | Live Classes: Disabled |
| `teacherDetail.deactivate` | Deactivate |
| `teacherDetail.permissions` | Permissions |
| `teacherDetail.permissionsDesc` | What this teacher can do across the academy. |
| `teacherDetail.assignedTitle` | Assigned Communities & Courses |
| `teacherDetail.assignedCommunities` | Assigned Communities |
| `teacherDetail.assignedCourses` | Assigned Courses |
| `teacherDetail.liveClasses` | Live Classes |
| `teacherDetail.noLiveClasses` | No upcoming live classes. |
| `teacherDetail.addAssignment` | Add Assignment |
| `teacherDetail.assignCourse` | Assign Course |
| `teacherDetail.createClass` | Create Class |
| `teacherDetail.editPermissions` | Edit Permissions |
| `teacherDetail.activitySummary` | Activity Summary |
| `teacherDetail.last30Days` | Last 30 Days |
| `teacherDetail.backToTeachers` | Back to Teachers |
| `teacherDetail.role` | Role |
| `teacherDetail.teacherId` | Teacher ID |
| `teacherDetail.timezone` | Time Zone |
| `teacherDetail.students` | Students |
| `teacherDetail.recentActivity` | Recent Activity |
| `teacherDetail.joinDate` | Joined |
| `teacherDetail.totalLessons` | Total Lessons Created |
| `teacherDetail.totalStudents` | Students Taught |
| `teacherDetail.totalLiveClasses` | Live Classes Conducted |
| `teacherDetail.metrics.lessonsCreated` | Lessons Created |
| `teacherDetail.metrics.testsCreated` | Tests Created |
| `teacherDetail.metrics.liveClasses` | Live Classes |
| `teacherDetail.metrics.studentsTaught` | Students Taught |
| `teacherDetail.noCommunities` | No communities assigned yet. |
| `teacherDetail.noCourses` | No courses assigned yet. |
| `teacherDetail.addCommunityTitle` | Add Community |
| `teacherDetail.addCommunityDesc` | Assign this teacher to a community. |
| `teacherDetail.allCommunitiesAssigned` | This teacher is already assigned to all communities. |
| `teacherDetail.communityAssigned` | Community assigned. |
| `teacherDetail.communityRemoved` | Community removed. |
| `teacherDetail.removeCommunity` | Remove community |
| `teacherDetail.assignCourseTitle` | Assign Course |
| `teacherDetail.assignCourseDesc` | Assign a course from one of this teacher's communities. |
| `teacherDetail.assignCommunityFirst` | Assign a community first before adding courses. |
| `teacherDetail.selectCourse` | Select a course |
| `teacherDetail.noCoursesAvailable` | No courses available in this community |
| `teacherDetail.courseAssigned` | Course assigned. |
| `teacherDetail.courseRemoved` | Course removed. |
| `teacherDetail.removeCourse` | Remove course |
| `teacherDetail.permissionsSaved` | Permissions updated. |
| `teacherDetail.perm.create_lessons.label` | Create Lessons |
| `teacherDetail.perm.create_lessons.desc` | Create and edit lessons in assigned courses. |
| `teacherDetail.perm.grade_tests.label` | Grade Tests |
| `teacherDetail.perm.grade_tests.desc` | Review and grade student test submissions. |
| `teacherDetail.perm.create_tests.label` | Create Tests |
| `teacherDetail.perm.create_tests.desc` | Build tests and quizzes for chapters. |
| `teacherDetail.perm.start_live_classes.label` | Start Live Classes |
| `teacherDetail.perm.start_live_classes.desc` | Schedule and host live class sessions. |
| `live.title` | Live Classes |
| `live.subtitle` | Manage and run live classes for your communities and courses. |
| `live.schedule` | Schedule Class |
| `live.startClass` | Start Class |
| `live.upcoming` | Upcoming |
| `live.liveNow` | Live Now |
| `live.past` | Past |
| `live.scheduled` | Scheduled |
| `live.completed` | Completed |
| `live.recordingAvailable` | Recording Available |
| `live.openDetail` | Open Detail |
| `live.started` | Started |
| `live.ends` | Ends |
| `live.detailTitle` | Live Class Detail |
| `live.classInfo` | Class Info |
| `live.classTitle` | Class Title |
| `live.date` | Date |
| `live.startTime` | Start Time |
| `live.endTime` | End Time |
| `live.timeZone` | Time Zone |
| `live.description` | Description |
| `live.attachment` | Attachment |
| `live.teacher` | Teacher |
| `live.coTeacher` | Co-Teacher |
| `live.meetingLink` | Meeting Link |
| `live.meetingPlatform` | Meeting Platform |
| `live.testLink` | Test Link |
| `live.joinHelp` | Students will join using this link at the scheduled time. |
| `live.recording` | Recording |
| `live.attachRecording` | Attach Recording |
| `live.chooseFile` | Choose file or drag and drop |
| `live.cancelClass` | Cancel Class |
| `live.saveClass` | Save |
| `live.enrolledHint` | Students enrolled in this chapter will see this class in their schedule. |
| `live.all` | All |
| `live.allCommunities` | All Communities |
| `live.noClasses` | No live classes match your filters. |
| `live.exported` | Live classes exported. |
| `live.classSaved` | Live class saved. |
| `live.classCancelled` | Live class cancelled. |
| `live.classStarted` | Live class started. |
| `live.cancelConfirm` | Cancel and remove this live class? |
| `live.saveFirst` | Save the class before starting. |
| `live.community` | Community |
| `live.course` | Course |
| `live.chapter` | Chapter |
| `live.selectCommunity` | Select community |
| `live.selectCourse` | Select course |
| `live.chapterOptional` | Select chapter (optional) |
| `live.selectTeacher` | Select teacher |
| `live.selectCoTeacher` | Select co-teacher (optional) |
| `live.attachmentHint` | This live class will appear under the selected chapter for enrolled students. |
| `live.listView` | List view |
| `live.calendarView` | Calendar view |
| `live.prevMonth` | Previous month |
| `live.nextMonth` | Next month |
| `live.audience` | Audience |
| `live.selectDay` | Select a day |
| `live.pickDay` | Pick a day on the calendar to see classes. |
| `live.classesOnDay` | {{count}} class(es) on this day |
| `live.noClassesOnDay` | No classes scheduled on this day. |
| `live.scheduleForDay` | Schedule class for this day |
| `tests.title` | Tests |
| `tests.createTest` | Create Test |
| `tests.tab` | Tests |
| `tests.pendingTab` | Pending Grading |
| `tests.searchTitle` | Search tests by title… |
| `tests.attachTarget` | Attach Target |
| `tests.gradingType` | Grading Type |
| `tests.status` | Status |
| `tests.clearFilters` | Clear Filters |
| `tests.questions` | Questions |
| `tests.attachedTo` | Attached To |
| `tests.passMark` | Pass Mark |
| `tests.created` | Created |
| `tests.duplicate` | Duplicate |
| `tests.duplicated` | "{{name}}" duplicated |
| `tests.autoGraded` | Auto-graded |
| `tests.manualGraded` | Manual |
| `tests.questionsCount` | {{count}} Questions |
| `tests.showingRange` | Showing {{from}} to {{to}} of {{total}} tests |
| `tests.noResults` | No tests match your filters. |
| `builder.title` | Test Builder |
| `builder.testTitle` | Test Title |
| `builder.descriptionOptional` | Description (Optional) |
| `builder.descPlaceholder` | Add a short description for this test… |
| `builder.settings` | Test Settings |
| `builder.gradingType` | Grading Type |
| `builder.attachTo` | Attach To |
| `builder.attachment` | Attachment |
| `builder.lesson` | Lesson |
| `builder.lessonOptional` | Select lesson (optional) |
| `builder.attachmentHint` | Attach this test to a chapter or a specific lesson within it. |
| `builder.preview` | Preview |
| `builder.questionsCount` | {{count}} questions |
| `builder.passingMark` | Passing Mark (%) |
| `builder.retakes` | Retakes Allowed |
| `builder.teacherComments` | Teacher Comments |
| `builder.teacherCommentsDesc` | Allow teacher to add comments when grading manually. |
| `builder.publishStatus` | Publish Status |
| `builder.points` | Points |
| `builder.required` | Required |
| `builder.multipleChoice` | Multiple Choice |
| `builder.shortAnswer` | Short Answer |
| `builder.longAnswer` | Long Answer |
| `builder.matching` | Matching |
| `builder.trueFalse` | True / False |
| `builder.addOption` | Add Option |
| `builder.addQuestion` | Add Question |
| `builder.correct` | Correct |
| `builder.shortAnswerText` | Short answer text |
| `builder.longAnswerText` | Long answer text |
| `grading.title` | Pending Grading |
| `grading.tabAll` | All |
| `grading.tabMine` | Mine |
| `grading.tabOverdue` | Overdue |
| `grading.search` | Search by student name or test… |
| `grading.pending` | Pending |
| `grading.needsAttention` | Needs your attention |
| `grading.gradedToday` | Graded Today |
| `grading.submissionsGraded` | Submissions graded |
| `grading.averageTime` | Average Time |
| `grading.averageTimeToGrade` | Average Time to Grade |
| `grading.forManualTests` | For manual tests |
| `grading.forManual` | For manual grading |
| `grading.openSubmission` | Open Submission |
| `grading.autoGradedLabel` | Auto-graded |
| `grading.autoGradedHint` | Objective questions are scored automatically. Grade any open-ended answers below, then save. |
| `grading.needsGrading` | Needs grading |
| `grading.question` | Question |
| `grading.incorrect` | Incorrect |
| `grading.partial` | Partial |
| `grading.studentCol` | Student |
| `grading.testCol` | Test |
| `grading.attachedCol` | Attached To |
| `grading.submittedCol` | Submitted |
| `grading.statusCol` | Status |
| `grading.showingOf` | Showing {{from}} to {{to}} of {{total}} submissions |
| `grading.submission` | Submission |
| `grading.gradeSubmission` | Grade Submission |
| `grading.requestRetake` | Request Retake |
| `grading.saveGrade` | Save Grade |
| `grading.gradeSaved` | Grade saved successfully. |
| `grading.scoreAllManual` | Please score all open-ended questions before saving. |
| `grading.viewStudent` | View student profile |
| `grading.backToQueue` | Back to Queue |
| `grading.studentAnswers` | Student Answers |
| `grading.expandAll` | Expand All |
| `grading.studentAnswer` | STUDENT ANSWER |
| `grading.correctAnswer` | Correct Answer |
| `grading.expectedPoints` | EXPECTED POINTS |
| `grading.summary` | Grading Summary |
| `grading.totalMarks` | Total Marks |
| `grading.percentage` | Percentage |
| `grading.passFail` | Pass / Fail |
| `grading.pass` | Pass |
| `grading.fail` | Fail |
| `grading.awardMarks` | Award Marks (out of {{n}}) |
| `grading.teacherComment` | Teacher Comment |
| `grading.visibleToStudent` | (visible to student) |
| `grading.retakesRemaining` | This student has {{n}} retakes remaining. |
| `grading.history` | Grading History |
| `grading.pendingManual` | Pending Manual Grading |
| `grading.submitted` | Submitted |
| `grading.today` | Today |
| `grading.hourAgo` | {{n}} hour ago |
| `grading.typeMarks` | Type: {{type}} • {{n}} marks |
| `grading.collapseAll` | Collapse All |
| `grading.charCount` | {{n}} / {{max}} |
| `grading.retakeRequested` | Retake request sent to student. |
| `grading.attachedTo` | Attached To |
| `grading.testLabel` | Test |
| `grading.studentLabel` | Student |
| `grading.correct` | Correct |
| `grading.marks` | marks |
| `grading.noAnswers` | No student answers recorded for this submission. |
| `settings.title` | Settings |
| `settings.subtitle` | Manage safe defaults, integrations, and operational status for your academy. |
| `settings.saveChanges` | Save Changes |
| `settings.academyDefaults` | Academy Defaults |
| `settings.languageDefaults` | Language Defaults |
| `settings.roleDefaults` | Role Defaults |
| `settings.integrationStatus` | Integration Status |
| `settings.recentFailures` | Recent Failures |
| `settings.newStudentApproval` | New students require admin approval |
| `settings.newStudentApprovalDesc` | Review and approve all new student sign-ups. |
| `settings.autoEnroll` | Auto-enroll via invite links |
| `settings.autoEnrollDesc` | Allow students to auto-enroll using valid invites. |
| `settings.teacherApproval` | Teachers need approval |
| `settings.teacherApprovalDesc` | Teacher accounts require admin approval. |
| `settings.lessonPreview` | Show lesson preview to guests |
| `settings.lessonPreviewDesc` | Allow guests to view lesson previews. |
| `settings.primaryLanguage` | Primary Language |
| `settings.english` | English |
| `settings.arabic` | Arabic |
| `settings.defaultDirection` | Default Direction |
| `settings.ltr` | LTR |
| `settings.rtl` | RTL |
| `settings.datesNumbers` | Dates & Numbers |
| `settings.newStudentRole` | New Student Role |
| `settings.newTeacherRole` | New Teacher Role |
| `settings.teacherDefaultPerm` | Teacher Default Permissions |
| `settings.rolesDesc` | You can manage detailed permissions in the People section. |
| `settings.allWorking` | All integrations are working properly. |
| `settings.viewAllSentry` | View all in Sentry |
| `settings.issue` | Issue |
| `settings.environment` | Environment |
| `settings.lastSeen` | Last Seen |
| `settings.action` | Action |
| `settings.viewInSentry` | View in Sentry |
| `settings.safe` | We only show safe operational issues. No sensitive information is displayed. |
| `settings.footerSafe` | Your settings are safe and secure. We protect your data and your students. |
| `settings.lastSaved` | Last saved |
| `settings.allSaved` | All changes saved |
| `settings.unsaved` | Unsaved changes |
| `settings.saved` | Settings saved successfully. |
| `settings.saveFailed` | Could not save settings. Please try again. |
| `stream.title` | Video library |
| `stream.subtitle` | Library analytics and overview. Upload videos on each lesson. |
| `stream.notConfigured` | Video hosting is not configured on the server. |
| `stream.upload` | Upload video |
| `stream.uploading` | Uploading… |
| `stream.uploaded` | Video uploaded. |
| `stream.uploadFailed` | Upload failed. |
| `stream.deleteConfirm` | Delete this video? |
| `stream.deleted` | Video deleted. |
| `stream.titlePlaceholder` | Title for next upload (optional) |
| `stream.titleHint` | Set a title, then choose a video file. |
| `stream.views` | Views |
| `stream.watchTime` | Watch time |
| `stream.videos` | Videos |
| `stream.engagement` | Engagement |
| `stream.viewsOverTime` | Views over time |
| `stream.topCountries` | Top countries |
| `stream.noCountryData` | No country analytics yet. |
| `stream.search` | Search videos… |
| `stream.loadFailed` | Could not load the video library. |
| `stream.empty` | No videos yet. Upload from a lesson, or use Upload video here. |
| `stream.pickVideo` | Select a video to preview analytics. |
| `stream.avgWatch` | Avg watch |
| `stream.totalWatch` | Total watch |
| `stream.heatmapHint` | Engagement heatmap and watch analytics appear after students play the video. |
| `stream.copyId` | Copy video ID |

## CMS Arabic

Total keys: **783**

| Key | Value |
|-----|-------|
| `brand.name` | مركز السلام |
| `brand.academy` | الأكاديمية |
| `nav.overview` | نظرة عامة |
| `nav.communities` | المجتمعات |
| `nav.people` | الأشخاص |
| `nav.liveClasses` | حصص مباشرة |
| `nav.stream` | الفيديوهات |
| `nav.testsGrading` | الاختبارات والتقييم |
| `nav.settings` | الإعدادات |
| `nav.logout` | تسجيل الخروج |
| `nav.more` | المزيد |
| `common.search` | بحث |
| `common.filter` | تصفية |
| `common.export` | تصدير |
| `common.edit` | تعديل |
| `common.manage` | إدارة |
| `common.open` | فتح |
| `common.delete` | حذف |
| `common.deleted` | تم الحذف |
| `common.save` | حفظ |
| `common.cancel` | إلغاء |
| `common.publish` | نشر |
| `common.saveDraft` | حفظ كمسودة |
| `common.next` | التالي |
| `common.back` | رجوع |
| `common.viewAll` | عرض الكل |
| `common.showing` | عرض |
| `common.of` | من |
| `common.to` | إلى |
| `common.rowsPerPage` | صفوف في الصفحة |
| `common.loading` | جارٍ التحميل… |
| `common.noResults` | لا توجد نتائج |
| `common.optional` | اختياري |
| `common.required` | مطلوب |
| `common.all` | الكل |
| `common.yes` | نعم |
| `common.no` | لا |
| `common.active` | نشط |
| `common.inactive` | غير نشط |
| `common.published` | منشور |
| `common.draft` | مسودة |
| `common.scheduled` | مجدول |
| `common.review` | قيد المراجعة |
| `common.expired` | منتهي |
| `common.completed` | مكتمل |
| `common.addNew` | إضافة جديد |
| `common.createInvite` | إنشاء دعوة |
| `common.copyLink` | نسخ الرابط |
| `common.needHelp` | بحاجة إلى مساعدة؟ |
| `upload.file` | رفع |
| `upload.preparing` | جارٍ تجهيز الرفع… |
| `upload.uploading` | جارٍ الرفع… |
| `upload.finalizing` | جارٍ الإنهاء على الخادم… |
| `upload.finalizingVideo` | جارٍ إرسال الفيديو إلى المضيف… |
| `upload.complete` | اكتمل الرفع |
| `upload.bytesOf` | {{loaded}} من {{total}} |
| `upload.fileOf` | ملف {{current}} من {{total}} |
| `editor.draftSaved` | تم حفظ المسودة في هذه الجلسة. |
| `editor.publishedSuccess` | تم النشر والحفظ في هذه الجلسة. |
| `editor.saveError` | تعذّر الحفظ. يرجى المحاولة مرة أخرى. |
| `editor.fillRequired` | يرجى تعبئة الحقل المطلوب المظلل أدناه. |
| `editor.translating` | جارٍ ترجمة المحتوى إلى العربية… |
| `editor.translationNote` | تُترجم العناوين والأوصاف الإنجليزية تلقائياً إلى العربية عند الحفظ. |
| `unsavedChanges.title` | تغييرات غير محفوظة |
| `unsavedChanges.subtitle` | لديك تعديلات لم تُحفظ بعد. ماذا تريد أن تفعل؟ |
| `unsavedChanges.saveDraft` | حفظ كمسودة |
| `unsavedChanges.saveDraftHint` | احفظ عملك ثم غادر هذه الصفحة. |
| `unsavedChanges.publish` | نشر التغييرات |
| `unsavedChanges.publishHint` | احفظ وانشر ثم غادر هذه الصفحة. |
| `unsavedChanges.discard` | تجاهل التغييرات |
| `unsavedChanges.discardHint` | غادر دون حفظ. لا يمكن التراجع عن ذلك. |
| `unsavedChanges.keepEditing` | متابعة التعديل |
| `publishDialog.title` | نشر المحتوى |
| `publishDialog.subtitle` | انشر كل محتوى هذه الدورة، أو اختر عنصراً واحداً من القائمة. |
| `publishDialog.publishAll` | نشر الكل |
| `publishDialog.publishAllHint` | انشر الدورة وجميع العناصر المدرجة ({{count}}). |
| `publishDialog.publishSelective` | نشر انتقائي |
| `publishDialog.publishSelectiveHint` | اختر دورة أو فصلاً أو درساً واحداً من القائمة القابلة للتمرير. |
| `publishDialog.selectItem` | اختر ما تريد نشره |
| `publishDialog.allAlreadyPublished` | يبدو أن كل شيء منشور — اختر أي عنصر لإعادة النشر. |
| `publishDialog.noItems` | لا يوجد محتوى متاح للنشر بعد. |
| `publishDialog.typeCourse` | دورة |
| `publishDialog.typeChapter` | فصل |
| `publishDialog.typeLesson` | درس |
| `login.title` | تسجيل الدخول |
| `login.subtitle` | للمدير والمدرّس |
| `login.phoneOrEmail` | رقم الهاتف أو البريد الإلكتروني |
| `login.password` | كلمة المرور أو الرمز |
| `login.login` | دخول |
| `login.tagline` | منصة واحدة. ثلاث تجارب. |
| `selector.title` | اختر مساحة العمل |
| `selector.subtitle` | اختر المساحة التي تريد إدارتها |
| `selector.academy.title` | الأكاديمية |
| `selector.academy.desc` | إدارة المحتوى التعليمي والطلاب والدورات والتقييمات. |
| `selector.academy.cta` | فتح |
| `selector.website.title` | الموقع |
| `selector.website.desc` | إدارة محتوى الموقع العام وصفحاته. |
| `selector.website.cta` | قريباً |
| `selector.mobile.title` | تطبيقات الجوال |
| `selector.mobile.desc` | إدارة تطبيقات الجوال والمحتوى ذات الصلة. |
| `selector.mobile.cta` | قريباً |
| `selector.footer` | منصة واحدة. ثلاث تجارب. |
| `overview.title` | نظرة عامة على الأكاديمية |
| `overview.totalStudents` | إجمالي الطلاب |
| `overview.activeCourses` | الدورات النشطة |
| `overview.pendingGrading` | في انتظار التقييم |
| `overview.upcomingClasses` | الحصص القادمة |
| `overview.thisWeek` | + {{count}} هذا الأسبوع |
| `overview.needsReview` | بحاجة للمراجعة |
| `overview.reviewNow` | راجع الآن |
| `overview.next7Days` | خلال 7 أيام |
| `overview.studentProgress` | تقدّم الطلاب (إنجاز الدورات) |
| `overview.courseCompletion` | إنجاز الدورات |
| `overview.quickLinks` | روابط سريعة |
| `overview.addCourse` | إضافة دورة |
| `overview.inviteStudent` | دعوة طالب |
| `overview.createLiveClass` | إنشاء حصة مباشرة |
| `overview.reviewTests` | مراجعة الاختبارات |
| `overview.recentFailures` | حالات الفشل الأخيرة |
| `overview.recentActivity` | النشاط الأخير |
| `communities.title` | المجتمعات |
| `communities.subtitle` | إدارة مجتمعات الأكاديمية ومحتواها. |
| `communities.add` | إضافة مجتمع |
| `communities.searchPlaceholder` | ابحث في المجتمعات… |
| `communities.allLanguages` | كل اللغات |
| `communities.allGenders` | كل الأنواع |
| `communities.sortName` | ترتيب حسب: الاسم (أ-ي) |
| `communities.teachers` | مدرّسون |
| `communities.courses` | دورات |
| `community.editDetails` | تعديل التفاصيل |
| `community.editTitle` | تعديل المجتمع |
| `community.editSubtitle` | تحديث تفاصيل وإعدادات المجتمع. |
| `community.editBreadcrumb` | تعديل |
| `community.builderTitle` | منشئ المجتمع |
| `community.builderSubtitle` | إدارة تفاصيل المجتمع والدورات. |
| `community.builderBreadcrumb` | المنشئ |
| `community.addCommunityTitle` | إضافة مجتمع |
| `community.addCommunitySubtitle` | أعد إعداد المجتمع الآن. الدورات اختيارية — أضفها هنا أو عد في أي وقت. |
| `community.addCommunityBreadcrumb` | إضافة مجتمع |
| `community.createCommunity` | إنشاء المجتمع |
| `community.openBuilder` | فتح المنشئ |
| `community.manageTitle` | إدارة المجتمع |
| `community.manageSubtitle` | عدّل التفاصيل والسمة والشعار والدورات في مكان واحد. |
| `community.manageBreadcrumb` | إدارة |
| `community.themeLabel` | السمة |
| `community.themeHint` | تُعيَّن صورة اللافتة تلقائياً من لون السمة. |
| `community.logoLabel` | شعار المجتمع |
| `community.logoHint` | ارفع شعاراً يظهر على البطاقات وصفحة المجتمع. |
| `community.uploadLogo` | رفع الشعار |
| `community.removeLogo` | إزالة الشعار |
| `community.logoOptional` | اختياري — تُستخدم ألوان السمة إذا لم يُرفع شعار. |
| `community.details` | تفاصيل المجتمع |
| `community.nameLabel` | اسم المجتمع |
| `community.descriptionLabel` | الوصف |
| `community.languageLabel` | اللغة |
| `community.genderLabel` | الجنس |
| `community.colorLabel` | لون المجتمع |
| `community.contentOptionalHint` | الدورات اختيارية. أضفها الآن أو استخدم حفظ المسودة / النشر عندما تكون جاهزاً. |
| `community.noCoursesYet` | لا توجد دورات بعد. أضف أول دورة للبدء. |
| `community.nameRequiredForCourse` | أدخل اسم المجتمع قبل إضافة الدورات. |
| `community.moveUp` | نقل الدورة لأعلى |
| `community.moveDown` | نقل الدورة لأسفل |
| `community.reorderHint` | تُعرض الدورات بالترتيب الذي سيراه الطلاب. |
| `community.changeImage` | تغيير الصورة |
| `community.eligibility` | الأهلية |
| `community.eligibilityQ` | من يمكنه الانضمام لهذا المجتمع؟ |
| `community.approval` | تتطلّب موافقة |
| `community.approvalNo` | لا، يمكن لأي شخص الانضمام |
| `community.inviteLink` | رابط الدعوة |
| `community.inviteLinkDesc` | شارك هذا الرابط لدعوة الأشخاص. |
| `community.teachersTitle` | المدرّسون |
| `community.teachersDesc` | المدرّسون المعيّنون لهذا المجتمع. |
| `community.assignTeacher` | تعيين مدرّس |
| `community.coursesIn` | الدورات في هذا المجتمع |
| `community.viewAllCourses` | عرض جميع الدورات |
| `community.liveNowBadge` | مباشر |
| `community.liveNowTitle` | حصة مباشرة جارية |
| `community.joinLive` | انضم للحصة |
| `community.viewLive` | عرض الحصة |
| `courses.title` | الدورات |
| `courses.subtitleIn` | إدارة الدورات في مجتمع "{{name}}". |
| `courses.add` | إضافة دورة |
| `courses.searchPlaceholder` | ابحث في الدورات… |
| `courses.allStatuses` | كل الحالات |
| `courses.lessons` | دروس |
| `courses.chapters` | فصول |
| `courses.students` | طلاب |
| `courses.viewCommunity` | عرض المجتمع |
| `courses.showingRange` | عرض {{from}}–{{to}} من {{total}} دورة |
| `courses.noResults` | لا توجد دورات مطابقة للبحث. |
| `course.editCourse` | تعديل الدورة |
| `course.editTitle` | تعديل الدورة |
| `course.editSubtitle` | تحديث تفاصيل وإعدادات الدورة. |
| `course.editBreadcrumb` | تعديل |
| `course.builderTitle` | منشئ الدورة |
| `course.builderSubtitle` | إدارة تفاصيل الدورة والفصول. |
| `course.builderBreadcrumb` | المنشئ |
| `course.addCourseTitle` | إضافة دورة |
| `course.addCourseSubtitle` | أعد إعداد الدورة الآن. الفصول اختيارية — أضفها هنا أو عد في أي وقت. |
| `course.addCourseBreadcrumb` | إضافة دورة |
| `course.createCourse` | إنشاء الدورة |
| `course.openBuilder` | فتح المنشئ |
| `course.details` | تفاصيل الدورة |
| `course.nameLabel` | اسم الدورة |
| `course.descriptionLabel` | الوصف |
| `course.publishStatus` | حالة النشر |
| `course.settings` | إعدادات الدورة |
| `course.teacherLabel` | المدرّس المعيّن |
| `course.selectTeacher` | اختر مدرّساً |
| `course.passMarkLabel` | علامة النجاح (%) |
| `course.colorLabel` | لون الدورة |
| `course.contentOptionalHint` | الفصول اختيارية. أضفها الآن أو استخدم حفظ المسودة / النشر عندما تكون جاهزاً. |
| `course.noChaptersYet` | لا توجد فصول بعد. أضف أول فصل للبدء. |
| `course.nameRequiredForChapter` | أدخل اسم الدورة قبل إضافة الفصول. |
| `course.moveUp` | نقل الفصل لأعلى |
| `course.moveDown` | نقل الفصل لأسفل |
| `course.editImage` | تعديل الصورة |
| `course.assignedTeachers` | المدرّسون المعيّنون |
| `course.unlockRule` | قاعدة الفتح |
| `course.unlockRuleDesc` | يجب على الطلاب إنهاء الفصل السابق لفتح الفصل التالي. |
| `course.sequentialUnlock` | فتح متسلسل |
| `course.courseAccess` | الوصول للدورة |
| `course.courseAccessDesc` | متاحة لجميع طلاب هذا المجتمع. |
| `course.openEnrollment` | تسجيل مفتوح |
| `course.chaptersIn` | الفصول |
| `course.addChapter` | إضافة فصل |
| `course.reorderHint` | ستُفتح الفصول واحداً تلو الآخر حسب القاعدة المختارة. |
| `chapters.title` | الفصول |
| `chapters.subtitleIn` | إدارة فصول دورة "{{name}}". |
| `chapters.add` | إضافة فصل |
| `chapters.progress` | التقدم |
| `chapters.test` | اختبار |
| `chapters.attached` | مرفق |
| `chapters.notAttached` | غير مرفق |
| `chapters.reorderHint` | اسحب وأفلت لإعادة ترتيب الفصول. |
| `chapter.label` | الفصل {{number}} |
| `chapter.test` | اختبار |
| `chapter.noTest` | لا يوجد اختبار |
| `chapter.addLesson` | إضافة درس |
| `chapter.attachTest` | إرفاق اختبار |
| `chapter.lessons` | الدروس |
| `chapter.settings` | إعدادات الفصل |
| `chapter.publishStatus` | حالة النشر |
| `chapter.assignedTeacher` | المدرّس المعيّن |
| `chapter.change` | تغيير |
| `chapter.attachedTest` | الاختبار المرفق |
| `chapter.passMark` | علامة النجاح |
| `chapter.gradingType` | نوع التقييم |
| `chapter.auto` | تلقائي |
| `chapter.manual` | يدوي |
| `chapter.viewEditTest` | عرض / تعديل الاختبار |
| `chapter.reorderHint` | اسحب وأفلت لإعادة ترتيب الدروس. |
| `chapter.pageTitle` | الفصل: {{name}} |
| `chapter.testAttachedLabel` | اختبار واحد مرفق |
| `chapter.noTestAttached` | لا يوجد اختبار مرفق |
| `chapter.unlockRuleDesc` | يجب على الطلاب إكمال الفصل السابق لفتح هذا الفصل. |
| `chapter.editTitle` | تعديل الفصل |
| `chapter.editSubtitle` | تحديث تفاصيل وإعدادات الفصل. |
| `chapter.editBreadcrumb` | تعديل |
| `chapter.builderTitle` | منشئ الفصل |
| `chapter.builderSubtitle` | إدارة تفاصيل الفصل والدروس والاختبارات. |
| `chapter.builderBreadcrumb` | المنشئ |
| `chapter.details` | تفاصيل الفصل |
| `chapter.nameLabel` | اسم الفصل |
| `chapter.descriptionLabel` | الوصف |
| `chapter.noLessonsYet` | لا توجد دروس بعد. أضف أول درس للبدء. |
| `chapter.moveUp` | نقل الدرس لأعلى |
| `chapter.moveDown` | نقل الدرس لأسفل |
| `chapter.selectTest` | اختر اختباراً لإرفاقه |
| `chapter.createTest` | إنشاء اختبار جديد |
| `chapter.detachTest` | إلغاء إرفاق الاختبار |
| `chapter.openBuilder` | فتح المنشئ |
| `chapter.addChapterTitle` | إضافة فصل |
| `chapter.addChapterSubtitle` | أعد إعداد الفصل الآن. الدروس والاختبارات اختيارية — أضفها هنا أو عد في أي وقت. |
| `chapter.addChapterBreadcrumb` | إضافة فصل |
| `chapter.createChapter` | إنشاء الفصل |
| `chapter.contentOptionalHint` | الدروس والاختبارات اختيارية. أضفها الآن أو استخدم حفظ المسودة / النشر عندما تكون جاهزاً. |
| `chapter.nameRequiredForLesson` | أدخل اسم الفصل قبل إضافة الدروس. |
| `lesson.editTitle` | تعديل الدرس |
| `lesson.editSubtitle` | تحديث محتوى وإعدادات الدرس. |
| `lesson.builderTitle` | منشئ الدرس |
| `lesson.builderSubtitle` | إنشاء درس جديد لهذا الفصل. |
| `lesson.createLesson` | إنشاء الدرس |
| `lesson.breadcrumbAdd` | إضافة درس |
| `lesson.subtitle` | إنشاء أو تعديل محتوى وإعدادات الدرس. |
| `lesson.title` | العنوان |
| `lesson.type` | نوع الدرس |
| `lesson.bunnyVideoId` | معرّف الفيديو |
| `lesson.bunnyVideoHelp` | ارفع فيديو في هذا الدرس — يُحفظ تلقائياً. |
| `lesson.bunnyVideo` | فيديو الدرس |
| `lesson.bunnyDrop` | ارفع فيديو هذا الدرس |
| `lesson.bunnyDropHint` | MP4 أو MOV أو WebM. يُربط بهذا الدرس بعد الرفع. |
| `lesson.bunnyUpload` | اختيار فيديو |
| `lesson.bunnyUploading` | جارٍ رفع الفيديو… |
| `lesson.bunnyUploaded` | تم إرفاق الفيديو بهذا الدرس. |
| `lesson.bunnyUploadFailed` | فشل رفع الفيديو. حاول مرة أخرى. |
| `lesson.bunnyAttached` | مرفق |
| `lesson.bunnyReplace` | استبدال الفيديو |
| `lesson.bunnyRemove` | إزالة |
| `lesson.shortDesc` | وصف مختصر |
| `lesson.materials` | المواد |
| `lesson.materialsDesc` | ارفع ملفات يمكن للطلاب تحميلها. |
| `lesson.materialsNoVideo` | لا يمكن رفع الفيديو كمواد. استخدم رافع فيديو الدرس. |
| `lesson.dragDrop` | اسحب وأفلت الملفات هنا |
| `lesson.dragDropFormats` | PDF، PPT، DOCX، صور، صوت حتى 25 ميغابايت (بدون فيديو) |
| `lesson.chooseMedia` | اختيار وسائط |
| `lesson.attachTest` | إرفاق اختبار |
| `lesson.attachTestDesc` | اختر اختباراً لإرفاقه بهذا الدرس. |
| `lesson.publishStatus` | حالة النشر |
| `lesson.preview` | معاينة الدرس |
| `lesson.videoLesson` | درس فيديو |
| `lesson.course` | الدورة |
| `lesson.chapter` | الفصل |
| `lesson.duration` | المدة |
| `lesson.status` | الحالة |
| `lesson.readyToPublish` | هذا الدرس جاهز للنشر. |
| `lesson.readyToPublishDesc` | سيشاهده الطلاب في الدورة بعد النشر. |
| `lesson.breadcrumbLesson` | الدرس |
| `lesson.statusPublished` | مرئي للطلاب. |
| `lesson.statusDraft` | مرئي للموظفين فقط. |
| `lesson.statusScheduled` | النشر في تاريخ لاحق. |
| `lesson.audioLesson` | درس صوتي |
| `lesson.pdfLesson` | درس PDF |
| `lesson.documentLesson` | درس مستند |
| `lesson.textLesson` | درس نصي |
| `media.title` | اختيار الوسائط |
| `media.subtitle` | اختر أو ارفع وسائط لاستخدامها في المجتمع أو الدورة أو الدرس. |
| `media.upload` | رفع ملف |
| `media.dragDrop` | اسحب وأفلت الملفات هنا |
| `media.dragDropAlt` | أو انقر للتصفح |
| `media.supportedFormats` | المدعوم: JPG، PNG، PDF، DOCX، PPT، MP3 (25 ميغابايت كحد أقصى). الفيديو عبر مكتبة الفيديوهات. |
| `media.all` | الكل |
| `media.images` | صور |
| `media.videos` | فيديوهات |
| `media.pdfs` | PDF |
| `media.audio` | صوت |
| `media.documents` | مستندات |
| `media.selected` | الأصل المحدد |
| `media.dimensions` | الأبعاد |
| `media.uploaded` | تاريخ الرفع |
| `media.replace` | استبدال |
| `media.remove` | إزالة |
| `media.select` | اختيار |
| `media.searchPlaceholder` | ابحث في الوسائط… |
| `media.types.image` | صورة |
| `media.types.video` | فيديو |
| `media.types.pdf` | PDF |
| `media.types.audio` | صوت |
| `media.types.document` | مستند |
| `media.uploadSuccess` | تم رفع الملف بنجاح. |
| `media.uploadError` | فشل الرفع. يرجى المحاولة مرة أخرى. |
| `media.deleteSuccess` | تم حذف الملف. |
| `media.deleteError` | تعذر حذف الملف. |
| `people.students` | الطلاب |
| `people.admins` | المشرفون |
| `people.teachers` | المدرّسون |
| `people.studentInvites` | دعوات الطلاب |
| `people.teacherInvites` | دعوات المدرّسين |
| `people.studentsSubtitle` | إدارة الوصول والدورات والنشاط للطلاب. |
| `people.studentsListSubtitle` | طلاب تطبيق التعلّم — المجتمع والتقدّم والحذف. |
| `people.adminsSubtitle` | مشرفو نظام الإدارة الذين يديرون محتوى الأكاديمية. |
| `people.inviteStudent` | دعوة طالب |
| `people.inviteTeacher` | دعوة مدرّس |
| `people.addTeacher` | إضافة مدرّس |
| `people.since` | منذ |
| `people.codeResent` | تم إعادة إرسال كود الوصول: {{code}} |
| `people.exported` | تم تصدير قائمة الطلاب. |
| `people.teacherDeactivated` | تم إيقاف تفعيل المدرّس. |
| `people.searchStudents` | ابحث في الطلاب… |
| `people.searchAdmins` | ابحث في المشرفين… |
| `people.searchTeachers` | ابحث في المدرّسين بالاسم أو البريد |
| `people.community` | المجتمع |
| `people.progress` | التقدّم |
| `people.colName` | الاسم |
| `people.colEmail` | البريد |
| `people.you` | أنت |
| `people.deleteStudentConfirm` | حذف الطالب {{name}}؟ لن يتمكن من تسجيل الدخول بعد ذلك. |
| `people.deleteAdminConfirm` | حذف المشرف {{name}}؟ لا يمكن التراجع عن ذلك. |
| `people.studentDeleted` | تم حذف الطالب. |
| `people.adminDeleted` | تم حذف المشرف. |
| `people.deleteFailed` | تعذّر حذف المستخدم. |
| `people.cannotDeleteSelf` | لا يمكنك حذف حساب المشرف الخاص بك. |
| `people.loadFailed` | تعذّر تحميل قائمة الأشخاص. |
| `people.allCommunities` | كل المجتمعات |
| `people.allCourses` | كل الدورات |
| `people.allStatuses` | كل الحالات |
| `people.allPermissions` | كل الصلاحيات |
| `people.moreFilters` | المزيد من الفلاتر |
| `people.clearFilters` | مسح الفلاتر |
| `people.table.student` | الطالب |
| `people.table.teacher` | المدرّس |
| `people.table.community` | المجتمع |
| `people.table.assigned` | المجتمعات / الدورات المعيّنة |
| `people.table.courseProgress` | تقدّم الدورة |
| `people.table.status` | الحالة |
| `people.table.permissionLevel` | مستوى الصلاحية |
| `people.table.lastActive` | آخر نشاط |
| `people.table.accessCode` | كود الوصول |
| `people.table.actions` | إجراءات |
| `people.table.view` | عرض |
| `people.table.resend` | إعادة إرسال الكود |
| `studentDetail.issueCode` | إصدار كود |
| `studentDetail.removeAccess` | إلغاء الوصول |
| `studentDetail.joinedOn` | تاريخ الانضمام |
| `studentDetail.lastActive` | آخر نشاط |
| `studentDetail.accessCode` | كود الوصول |
| `studentDetail.codeExpires` | ينتهي الكود |
| `studentDetail.permanent` | دائم |
| `studentDetail.enrolled` | المجتمعات والدورات المسجّل بها |
| `studentDetail.testHistory` | سجل الاختبارات الأخير |
| `studentDetail.testName` | اسم الاختبار |
| `studentDetail.course` | الدورة |
| `studentDetail.attemptedOn` | تاريخ المحاولة |
| `studentDetail.score` | العلامة |
| `studentDetail.result` | النتيجة |
| `studentDetail.grading` | التقييم |
| `studentDetail.passed` | ناجح |
| `studentDetail.failed` | راسب |
| `studentDetail.automatic` | تلقائي |
| `studentDetail.manual` | يدوي |
| `studentDetail.viewAllHistory` | عرض كل سجل الاختبارات |
| `studentDetail.accessStatus` | حالة الوصول |
| `studentDetail.accessType` | نوع الوصول |
| `studentDetail.canLogin` | يمكنه الدخول |
| `studentDetail.canJoinLive` | يمكنه حضور الحصص المباشرة |
| `studentDetail.canTakeTests` | يمكنه أداء الاختبارات |
| `studentDetail.studentDetails` | تفاصيل الطالب |
| `studentDetail.fullName` | الاسم الكامل |
| `studentDetail.dob` | تاريخ الميلاد |
| `studentDetail.country` | البلد |
| `studentDetail.parent` | ولي الأمر |
| `studentDetail.notes` | ملاحظات |
| `studentDetail.backToStudents` | العودة إلى الطلاب |
| `studentDetail.language` | اللغة |
| `studentDetail.gender` | الجنس |
| `studentDetail.codeIssued` | تم إصدار كود الوصول. |
| `studentDetail.accessRemoved` | تم إلغاء وصول الطالب. |
| `studentDetail.metrics.coursesEnrolled` | الدورات المسجّل بها |
| `studentDetail.metrics.avgProgress` | متوسط التقدّم |
| `studentDetail.metrics.testsPassed` | الاختبارات الناجحة |
| `studentDetail.metrics.attendance` | حضور الحصص المباشرة |
| `invites.createNew` | إنشاء دعوة جديدة |
| `invites.studentSubtitle` | أنشئ رابط دعوة لانضمام الطلاب. |
| `invites.teacherSubtitle` | أنشئ رابط دعوة لانضمام المدرّسين. |
| `invites.target` | هدف الدعوة |
| `invites.targetHelp` | اختر إن كانت الدعوة لمجتمع أو لدورة معيّنة. |
| `invites.community` | المجتمع |
| `invites.course` | الدورة |
| `invites.courseHelp` | اتركه فارغاً للسماح بالوصول لكل دورات المجتمع. |
| `invites.expiry` | تاريخ الانتهاء |
| `invites.expiryHelp` | متى ينتهي رابط الدعوة. |
| `invites.maxUses` | أقصى عدد استخدامات |
| `invites.maxUsesHelp` | أقصى عدد للمستخدمين. |
| `invites.studentInfo` | سيُنشئ الطلاب حساباتهم من خلال هذا الرابط. |
| `invites.studentInfoDesc` | سيُضافون إلى المجتمع المحدد (والدورة إن اختيرت). |
| `invites.teacherInfo` | سيُنشئ المدرّسون حساباتهم من خلال هذا الرابط. |
| `invites.teacherInfoDesc` | سيُعيّنون للمجتمع والدورات المحددة. |
| `invites.activeLinks` | روابط الدعوات النشطة |
| `invites.activeLinksDesc` | شارك هذه الروابط مع الطلاب. |
| `invites.activeLinksDescTeacher` | شارك هذه الروابط مع المدرّسين. |
| `invites.details` | التفاصيل |
| `invites.expires` | ينتهي |
| `invites.uses` | الاستخدامات |
| `invites.allCourses` | كل دورات هذا المجتمع |
| `invites.onlyCourse` | وصول لهذه الدورة فقط |
| `invites.allCoursesInCommunity` | كل دورات المجتمع |
| `invites.communityRequired` | اختر مجتمعاً أولاً. |
| `invites.created` | تم إنشاء رابط الدعوة. |
| `invites.linkCopied` | تم نسخ رابط الدعوة. |
| `invites.copyFailed` | تعذّر نسخ الرابط. |
| `invites.expiredSuccess` | انتهت صلاحية الدعوة. |
| `invites.expire` | إنهاء |
| `invites.allStatus` | كل الحالات |
| `invites.expiringSoon` | تنتهي قريباً |
| `invites.daysLeft` | خلال {{count}} يوماً |
| `invites.invitesLabel` | دعوات |
| `invites.createTeacherInvite` | إنشاء دعوة مدرّس جديدة |
| `invites.teacherName` | اسم المدرّس |
| `invites.teacherNamePlaceholder` | مثال: الأستاذ أحمد |
| `invites.teacherContact` | الهاتف أو البريد |
| `invites.teacherContactPlaceholder` | مثال: +971 50 123 4567 |
| `invites.liveClassPermission` | صلاحية الحصص المباشرة |
| `invites.liveClassPermissionDesc` | السماح لهذا المدرّس ببدء وإدارة الحصص المباشرة. |
| `invites.teacher` | المدرّس |
| `invites.openInvite` | دعوة مفتوحة |
| `invites.liveClassesEnabled` | الحصص المباشرة: مفعّلة |
| `invites.liveClassesDisabled` | الحصص المباشرة: معطّلة |
| `teacherDetail.deactivate` | إيقاف التفعيل |
| `teacherDetail.permissions` | الصلاحيات |
| `teacherDetail.permissionsDesc` | ما يمكن لهذا المدرّس فعله في الأكاديمية. |
| `teacherDetail.assignedTitle` | المجتمعات والدورات المعيّنة |
| `teacherDetail.assignedCommunities` | المجتمعات المعيّنة |
| `teacherDetail.assignedCourses` | الدورات المعيّنة |
| `teacherDetail.liveClasses` | الحصص المباشرة |
| `teacherDetail.noLiveClasses` | لا توجد حصص مباشرة قادمة. |
| `teacherDetail.addAssignment` | إضافة مهمة |
| `teacherDetail.assignCourse` | تعيين دورة |
| `teacherDetail.createClass` | إنشاء حصة |
| `teacherDetail.editPermissions` | تعديل الصلاحيات |
| `teacherDetail.activitySummary` | ملخص النشاط |
| `teacherDetail.last30Days` | آخر 30 يوماً |
| `teacherDetail.backToTeachers` | العودة إلى المدرّسين |
| `teacherDetail.role` | الدور |
| `teacherDetail.teacherId` | معرّف المدرّس |
| `teacherDetail.timezone` | المنطقة الزمنية |
| `teacherDetail.students` | طلاب |
| `teacherDetail.recentActivity` | النشاط الأخير |
| `teacherDetail.joinDate` | تاريخ الانضمام |
| `teacherDetail.totalLessons` | إجمالي الدروس المُنشأة |
| `teacherDetail.totalStudents` | الطلاب الذين دُرّسوا |
| `teacherDetail.totalLiveClasses` | الحصص المباشرة |
| `teacherDetail.metrics.lessonsCreated` | دروس مُنشأة |
| `teacherDetail.metrics.testsCreated` | اختبارات مُنشأة |
| `teacherDetail.metrics.liveClasses` | حصص مباشرة |
| `teacherDetail.metrics.studentsTaught` | طلاب تم تدريسهم |
| `teacherDetail.noCommunities` | لا توجد مجتمعات معيّنة بعد. |
| `teacherDetail.noCourses` | لا توجد دورات معيّنة بعد. |
| `teacherDetail.addCommunityTitle` | إضافة مجتمع |
| `teacherDetail.addCommunityDesc` | تعيين هذا المدرّس لمجتمع. |
| `teacherDetail.allCommunitiesAssigned` | هذا المدرّس معيّن لجميع المجتمعات بالفعل. |
| `teacherDetail.communityAssigned` | تم تعيين المجتمع. |
| `teacherDetail.communityRemoved` | تم إزالة المجتمع. |
| `teacherDetail.removeCommunity` | إزالة المجتمع |
| `teacherDetail.assignCourseTitle` | تعيين دورة |
| `teacherDetail.assignCourseDesc` | تعيين دورة من أحد مجتمعات هذا المدرّس. |
| `teacherDetail.assignCommunityFirst` | عيّن مجتمعاً أولاً قبل إضافة الدورات. |
| `teacherDetail.selectCourse` | اختر دورة |
| `teacherDetail.noCoursesAvailable` | لا توجد دورات متاحة في هذا المجتمع |
| `teacherDetail.courseAssigned` | تم تعيين الدورة. |
| `teacherDetail.courseRemoved` | تم إزالة الدورة. |
| `teacherDetail.removeCourse` | إزالة الدورة |
| `teacherDetail.permissionsSaved` | تم تحديث الصلاحيات. |
| `teacherDetail.perm.create_lessons.label` | إنشاء الدروس |
| `teacherDetail.perm.create_lessons.desc` | إنشاء وتعديل الدروس في الدورات المعيّنة. |
| `teacherDetail.perm.grade_tests.label` | تصحيح الاختبارات |
| `teacherDetail.perm.grade_tests.desc` | مراجعة وتصحيح إجابات الطلاب. |
| `teacherDetail.perm.create_tests.label` | إنشاء الاختبارات |
| `teacherDetail.perm.create_tests.desc` | بناء الاختبارات والأسئلة للفصول. |
| `teacherDetail.perm.start_live_classes.label` | بدء الحصص المباشرة |
| `teacherDetail.perm.start_live_classes.desc` | جدولة وإدارة الحصص المباشرة. |
| `live.title` | الحصص المباشرة |
| `live.subtitle` | إدارة وتشغيل الحصص المباشرة لمجتمعاتك ودوراتك. |
| `live.schedule` | جدولة حصة |
| `live.startClass` | بدء الحصة |
| `live.upcoming` | قادمة |
| `live.liveNow` | مباشر الآن |
| `live.past` | سابقة |
| `live.scheduled` | مجدولة |
| `live.completed` | مكتملة |
| `live.recordingAvailable` | تسجيل متاح |
| `live.openDetail` | فتح التفاصيل |
| `live.started` | بدأت |
| `live.ends` | تنتهي |
| `live.detailTitle` | تفاصيل الحصة المباشرة |
| `live.classInfo` | معلومات الحصة |
| `live.classTitle` | عنوان الحصة |
| `live.date` | التاريخ |
| `live.startTime` | وقت البدء |
| `live.endTime` | وقت الانتهاء |
| `live.timeZone` | المنطقة الزمنية |
| `live.description` | الوصف |
| `live.attachment` | الإرفاق |
| `live.teacher` | المدرّس |
| `live.coTeacher` | المدرّس المساعد |
| `live.meetingLink` | رابط الاجتماع |
| `live.meetingPlatform` | منصة الاجتماع |
| `live.testLink` | اختبار الرابط |
| `live.joinHelp` | سيستخدم الطلاب هذا الرابط في وقت الحصة. |
| `live.recording` | التسجيل |
| `live.attachRecording` | إرفاق تسجيل |
| `live.chooseFile` | اختر ملفاً أو اسحب وأفلت |
| `live.cancelClass` | إلغاء الحصة |
| `live.saveClass` | حفظ |
| `live.enrolledHint` | سيشاهد الطلاب المسجّلون في هذا الفصل هذه الحصة في جدولهم. |
| `live.all` | الكل |
| `live.allCommunities` | جميع المجتمعات |
| `live.noClasses` | لا توجد حصص مباشرة تطابق الفلاتر. |
| `live.exported` | تم تصدير الحصص المباشرة. |
| `live.classSaved` | تم حفظ الحصة المباشرة. |
| `live.classCancelled` | تم إلغاء الحصة المباشرة. |
| `live.classStarted` | بدأت الحصة المباشرة. |
| `live.cancelConfirm` | إلغاء وإزالة هذه الحصة المباشرة؟ |
| `live.saveFirst` | احفظ الحصة قبل البدء. |
| `live.community` | المجتمع |
| `live.course` | الدورة |
| `live.chapter` | الفصل |
| `live.selectCommunity` | اختر المجتمع |
| `live.selectCourse` | اختر الدورة |
| `live.chapterOptional` | اختر الفصل (اختياري) |
| `live.selectTeacher` | اختر المدرّس |
| `live.selectCoTeacher` | اختر مدرّساً مساعداً (اختياري) |
| `live.attachmentHint` | ستظهر هذه الحصة المباشرة ضمن الفصل المحدد للطلاب المسجّلين. |
| `live.listView` | عرض القائمة |
| `live.calendarView` | عرض التقويم |
| `live.prevMonth` | الشهر السابق |
| `live.nextMonth` | الشهر التالي |
| `live.audience` | الجمهور |
| `live.selectDay` | اختر يوماً |
| `live.pickDay` | اختر يوماً من التقويم لعرض الحصص. |
| `live.classesOnDay` | {{count}} حصة في هذا اليوم |
| `live.noClassesOnDay` | لا توجد حصص مجدولة في هذا اليوم. |
| `live.scheduleForDay` | جدولة حصة لهذا اليوم |
| `tests.title` | الاختبارات |
| `tests.createTest` | إنشاء اختبار |
| `tests.tab` | الاختبارات |
| `tests.pendingTab` | في انتظار التقييم |
| `tests.searchTitle` | ابحث في الاختبارات بالعنوان… |
| `tests.attachTarget` | هدف الإرفاق |
| `tests.gradingType` | نوع التقييم |
| `tests.status` | الحالة |
| `tests.clearFilters` | مسح الفلاتر |
| `tests.questions` | أسئلة |
| `tests.attachedTo` | مرفق إلى |
| `tests.passMark` | علامة النجاح |
| `tests.created` | أُنشئ |
| `tests.duplicate` | نسخ |
| `tests.duplicated` | تم نسخ "{{name}}" |
| `tests.autoGraded` | تقييم تلقائي |
| `tests.manualGraded` | يدوي |
| `tests.questionsCount` | {{count}} أسئلة |
| `tests.showingRange` | عرض {{from}} إلى {{to}} من {{total}} اختبار |
| `tests.noResults` | لا توجد اختبارات تطابق الفلاتر. |
| `builder.title` | منشئ الاختبار |
| `builder.testTitle` | عنوان الاختبار |
| `builder.descriptionOptional` | الوصف (اختياري) |
| `builder.descPlaceholder` | أضف وصفاً قصيراً لهذا الاختبار… |
| `builder.settings` | إعدادات الاختبار |
| `builder.gradingType` | نوع التقييم |
| `builder.attachTo` | إرفاق إلى |
| `builder.attachment` | الإرفاق |
| `builder.lesson` | الدرس |
| `builder.lessonOptional` | اختر درساً (اختياري) |
| `builder.attachmentHint` | أرفق هذا الاختبار بفصل أو بدرس محدد داخله. |
| `builder.preview` | معاينة |
| `builder.questionsCount` | {{count}} أسئلة |
| `builder.passingMark` | علامة النجاح (%) |
| `builder.retakes` | محاولات الإعادة |
| `builder.teacherComments` | تعليقات المدرّس |
| `builder.teacherCommentsDesc` | السماح للمدرّس بإضافة تعليقات عند التقييم اليدوي. |
| `builder.publishStatus` | حالة النشر |
| `builder.points` | النقاط |
| `builder.required` | مطلوب |
| `builder.multipleChoice` | اختيار من متعدد |
| `builder.shortAnswer` | إجابة قصيرة |
| `builder.longAnswer` | إجابة طويلة |
| `builder.matching` | مطابقة |
| `builder.trueFalse` | صح / خطأ |
| `builder.addOption` | إضافة خيار |
| `builder.addQuestion` | إضافة سؤال |
| `builder.correct` | صحيح |
| `builder.shortAnswerText` | نص الإجابة القصيرة |
| `builder.longAnswerText` | نص الإجابة الطويلة |
| `grading.title` | في انتظار التقييم |
| `grading.tabAll` | الكل |
| `grading.tabMine` | خاصتي |
| `grading.tabOverdue` | متأخر |
| `grading.search` | ابحث بالطالب أو الاختبار… |
| `grading.pending` | في الانتظار |
| `grading.needsAttention` | بحاجة لانتباهك |
| `grading.gradedToday` | مُقيَّم اليوم |
| `grading.submissionsGraded` | تسليمات مُقيَّمة |
| `grading.averageTime` | متوسط الوقت |
| `grading.averageTimeToGrade` | متوسط وقت التقييم |
| `grading.forManualTests` | للاختبارات اليدوية |
| `grading.forManual` | للتقييم اليدوي |
| `grading.openSubmission` | فتح التسليم |
| `grading.autoGradedLabel` | تقييم تلقائي |
| `grading.autoGradedHint` | يتم تقييم الأسئلة الموضوعية تلقائياً. قيّم الإجابات المفتوحة أدناه ثم احفظ. |
| `grading.needsGrading` | بحاجة للتقييم |
| `grading.question` | السؤال |
| `grading.incorrect` | خطأ |
| `grading.partial` | جزئي |
| `grading.studentCol` | الطالب |
| `grading.testCol` | الاختبار |
| `grading.attachedCol` | مرفق إلى |
| `grading.submittedCol` | أُرسل في |
| `grading.statusCol` | الحالة |
| `grading.showingOf` | عرض {{from}} إلى {{to}} من أصل {{total}} تسليم |
| `grading.submission` | تسليم |
| `grading.gradeSubmission` | تقييم التسليم |
| `grading.requestRetake` | طلب إعادة |
| `grading.saveGrade` | حفظ التقييم |
| `grading.gradeSaved` | تم حفظ التقييم بنجاح. |
| `grading.scoreAllManual` | يرجى تقييم جميع الأسئلة المفتوحة قبل الحفظ. |
| `grading.viewStudent` | عرض ملف الطالب |
| `grading.backToQueue` | العودة للقائمة |
| `grading.studentAnswers` | إجابات الطالب |
| `grading.expandAll` | توسيع الكل |
| `grading.studentAnswer` | إجابة الطالب |
| `grading.correctAnswer` | الإجابة الصحيحة |
| `grading.expectedPoints` | النقاط المتوقعة |
| `grading.summary` | ملخص التقييم |
| `grading.totalMarks` | إجمالي العلامات |
| `grading.percentage` | النسبة |
| `grading.passFail` | نجاح / رسوب |
| `grading.pass` | نجح |
| `grading.fail` | رسب |
| `grading.awardMarks` | منح علامات (من {{n}}) |
| `grading.teacherComment` | تعليق المدرّس |
| `grading.visibleToStudent` | (يراه الطالب) |
| `grading.retakesRemaining` | هذا الطالب لديه {{n}} محاولات متبقية. |
| `grading.history` | سجل التقييم |
| `grading.pendingManual` | في انتظار التقييم اليدوي |
| `grading.submitted` | أُرسل |
| `grading.today` | اليوم |
| `grading.hourAgo` | قبل {{n}} ساعة |
| `grading.typeMarks` | النوع: {{type}} • {{n}} علامات |
| `grading.collapseAll` | طي الكل |
| `grading.charCount` | {{n}} / {{max}} |
| `grading.retakeRequested` | تم إرسال طلب إعادة للطالب. |
| `grading.attachedTo` | مرفق إلى |
| `grading.testLabel` | الاختبار |
| `grading.studentLabel` | الطالب |
| `grading.correct` | صحيح |
| `grading.marks` | علامات |
| `grading.noAnswers` | لا توجد إجابات مسجلة لهذا التسليم. |
| `settings.title` | الإعدادات |
| `settings.subtitle` | إدارة الإعدادات الافتراضية الآمنة والتكاملات وحالة التشغيل لأكاديميتك. |
| `settings.saveChanges` | حفظ التغييرات |
| `settings.academyDefaults` | افتراضيات الأكاديمية |
| `settings.languageDefaults` | افتراضيات اللغة |
| `settings.roleDefaults` | افتراضيات الأدوار |
| `settings.integrationStatus` | حالة التكاملات |
| `settings.recentFailures` | حالات الفشل الأخيرة |
| `settings.newStudentApproval` | يحتاج الطلاب الجدد لموافقة المدير |
| `settings.newStudentApprovalDesc` | راجع واعتمد كل تسجيلات الطلاب الجدد. |
| `settings.autoEnroll` | تسجيل تلقائي عبر روابط الدعوة |
| `settings.autoEnrollDesc` | السماح للطلاب بالتسجيل تلقائياً عبر دعوات صالحة. |
| `settings.teacherApproval` | يحتاج المدرّسون لموافقة |
| `settings.teacherApprovalDesc` | حسابات المدرّسين تحتاج موافقة المدير. |
| `settings.lessonPreview` | عرض معاينة الدروس للزوار |
| `settings.lessonPreviewDesc` | السماح للزوار بمشاهدة معاينات الدروس. |
| `settings.primaryLanguage` | اللغة الأساسية |
| `settings.english` | الإنجليزية |
| `settings.arabic` | العربية |
| `settings.defaultDirection` | الاتجاه الافتراضي |
| `settings.ltr` | من اليسار |
| `settings.rtl` | من اليمين |
| `settings.datesNumbers` | التواريخ والأرقام |
| `settings.newStudentRole` | دور الطالب الجديد |
| `settings.newTeacherRole` | دور المدرّس الجديد |
| `settings.teacherDefaultPerm` | صلاحيات المدرّس الافتراضية |
| `settings.rolesDesc` | يمكنك إدارة الصلاحيات التفصيلية من قسم الأشخاص. |
| `settings.allWorking` | جميع التكاملات تعمل بشكل صحيح. |
| `settings.viewAllSentry` | عرض الكل في Sentry |
| `settings.issue` | المشكلة |
| `settings.environment` | البيئة |
| `settings.lastSeen` | آخر ظهور |
| `settings.action` | الإجراء |
| `settings.viewInSentry` | عرض في Sentry |
| `settings.safe` | نعرض فقط مشكلات تشغيلية آمنة. لا تُعرض أي معلومات حساسة. |
| `settings.footerSafe` | إعداداتك آمنة. نحمي بياناتك وبيانات طلابك. |
| `settings.lastSaved` | آخر حفظ |
| `settings.allSaved` | تم حفظ كل التغييرات |
| `settings.unsaved` | تغييرات غير محفوظة |
| `settings.saved` | تم حفظ الإعدادات بنجاح. |
| `settings.saveFailed` | تعذر حفظ الإعدادات. يرجى المحاولة مرة أخرى. |
| `stream.title` | مكتبة الفيديو |
| `stream.subtitle` | تحليلات ونظرة عامة. ارفع الفيديوهات من داخل كل درس. |
| `stream.notConfigured` | استضافة الفيديو غير مُعدّة على الخادم. |
| `stream.upload` | رفع فيديو |
| `stream.uploading` | جارٍ الرفع… |
| `stream.uploaded` | تم رفع الفيديو. |
| `stream.uploadFailed` | فشل الرفع. |
| `stream.deleteConfirm` | حذف هذا الفيديو؟ |
| `stream.deleted` | تم حذف الفيديو. |
| `stream.titlePlaceholder` | عنوان الرفع التالي (اختياري) |
| `stream.titleHint` | ضع عنواناً ثم اختر ملفاً. |
| `stream.views` | المشاهدات |
| `stream.watchTime` | وقت المشاهدة |
| `stream.videos` | الفيديوهات |
| `stream.engagement` | التفاعل |
| `stream.viewsOverTime` | المشاهدات عبر الزمن |
| `stream.topCountries` | أبرز الدول |
| `stream.noCountryData` | لا توجد بيانات دول بعد. |
| `stream.search` | ابحث في الفيديوهات… |
| `stream.loadFailed` | تعذر تحميل مكتبة الفيديو. |
| `stream.empty` | لا توجد فيديوهات بعد. ارفع من داخل الدرس أو استخدم رفع فيديو هنا. |
| `stream.pickVideo` | اختر فيديو لمعاينة التحليلات. |
| `stream.avgWatch` | متوسط المشاهدة |
| `stream.totalWatch` | إجمالي المشاهدة |
| `stream.heatmapHint` | تظهر خريطة التفاعل وتحليلات المشاهدة بعد أن يشاهد الطلاب الفيديو. |
| `stream.copyId` | نسخ معرّف الفيديو |


---

<!-- source: docs/12-PACKAGE-DEPS.md -->

# 12 — Package Dependencies

## `cms-al-salam-islamic-centre/frontend/package.json`

### dependencies

| Key | Value |
|-----|-------|
| `@hookform/resolvers` | `5.0.1` |
| `@radix-ui/react-accordion` | `1.2.8` |
| `@radix-ui/react-alert-dialog` | `1.1.11` |
| `@radix-ui/react-aspect-ratio` | `1.1.4` |
| `@radix-ui/react-avatar` | `1.1.7` |
| `@radix-ui/react-checkbox` | `1.2.3` |
| `@radix-ui/react-collapsible` | `1.1.8` |
| `@radix-ui/react-context-menu` | `2.2.12` |
| `@radix-ui/react-dialog` | `1.1.11` |
| `@radix-ui/react-dropdown-menu` | `2.1.12` |
| `@radix-ui/react-hover-card` | `1.1.11` |
| `@radix-ui/react-label` | `2.1.4` |
| `@radix-ui/react-menubar` | `1.1.12` |
| `@radix-ui/react-navigation-menu` | `1.2.10` |
| `@radix-ui/react-popover` | `1.1.11` |
| `@radix-ui/react-progress` | `1.1.4` |
| `@radix-ui/react-radio-group` | `1.3.4` |
| `@radix-ui/react-scroll-area` | `1.2.6` |
| `@radix-ui/react-select` | `2.2.2` |
| `@radix-ui/react-separator` | `1.1.4` |
| `@radix-ui/react-slider` | `1.3.2` |
| `@radix-ui/react-slot` | `1.2.0` |
| `@radix-ui/react-switch` | `1.2.2` |
| `@radix-ui/react-tabs` | `1.1.9` |
| `@radix-ui/react-toast` | `1.2.11` |
| `@radix-ui/react-toggle` | `1.1.6` |
| `@radix-ui/react-toggle-group` | `1.1.7` |
| `@radix-ui/react-tooltip` | `1.2.4` |
| `@tanstack/react-query` | `5.56.2` |
| `axios` | `1.8.4` |
| `class-variance-authority` | `0.7.1` |
| `clsx` | `2.1.1` |
| `cmdk` | `1.1.1` |
| `cra-template` | `1.2.0` |
| `date-fns` | `4.1.0` |
| `dayjs` | `1.11.13` |
| `embla-carousel-react` | `8.6.0` |
| `framer-motion` | `11.18.0` |
| `google-translate-api-x` | `^10.7.3` |
| `i18next` | `^26.3.1` |
| `i18next-browser-languagedetector` | `^8.2.1` |
| `input-otp` | `1.4.2` |
| `lodash` | `4.18.1` |
| `lucide-react` | `0.516.0` |
| `next-themes` | `0.4.6` |
| `react` | `19.0.0` |
| `react-day-picker` | `8.10.1` |
| `react-dom` | `19.0.0` |
| `react-hook-form` | `7.56.2` |
| `react-i18next` | `^17.0.8` |
| `react-resizable-panels` | `3.0.1` |
| `react-router-dom` | `7.5.1` |
| `react-scripts` | `5.0.1` |
| `react-transition-group` | `^4.4.5` |
| `recharts` | `3.6.0` |
| `sonner` | `2.0.3` |
| `swr` | `2.3.8` |
| `tailwind-merge` | `3.2.0` |
| `tailwindcss-animate` | `1.0.7` |
| `vaul` | `1.1.2` |
| `zod` | `3.24.4` |

### devDependencies

| Key | Value |
|-----|-------|
| `@babel/plugin-proposal-private-property-in-object` | `7.21.11` |
| `@craco/craco` | `7.1.0` |
| `@eslint/js` | `9.23.0` |
| `@types/lodash` | `4.17.24` |
| `ajv` | `^8.17.1` |
| `autoprefixer` | `10.4.20` |
| `dotenv` | `16.4.5` |
| `eslint` | `9.23.0` |
| `eslint-plugin-import` | `2.31.0` |
| `eslint-plugin-jsx-a11y` | `6.10.2` |
| `eslint-plugin-react` | `7.37.4` |
| `eslint-plugin-react-hooks` | `5.2.0` |
| `globals` | `15.15.0` |
| `postcss` | `8.4.49` |
| `tailwindcss` | `3.4.17` |
| `typescript` | `^5.4.5` |

### scripts

| Key | Value |
|-----|-------|
| `build` | `craco build` |
| `start` | `craco start` |
| `test` | `craco test` |

### Full package.json

```json
{
  "name": "frontend",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@hookform/resolvers": "5.0.1",
    "@radix-ui/react-accordion": "1.2.8",
    "@radix-ui/react-alert-dialog": "1.1.11",
    "@radix-ui/react-aspect-ratio": "1.1.4",
    "@radix-ui/react-avatar": "1.1.7",
    "@radix-ui/react-checkbox": "1.2.3",
    "@radix-ui/react-collapsible": "1.1.8",
    "@radix-ui/react-context-menu": "2.2.12",
    "@radix-ui/react-dialog": "1.1.11",
    "@radix-ui/react-dropdown-menu": "2.1.12",
    "@radix-ui/react-hover-card": "1.1.11",
    "@radix-ui/react-label": "2.1.4",
    "@radix-ui/react-menubar": "1.1.12",
    "@radix-ui/react-navigation-menu": "1.2.10",
    "@radix-ui/react-popover": "1.1.11",
    "@radix-ui/react-progress": "1.1.4",
    "@radix-ui/react-radio-group": "1.3.4",
    "@radix-ui/react-scroll-area": "1.2.6",
    "@radix-ui/react-select": "2.2.2",
    "@radix-ui/react-separator": "1.1.4",
    "@radix-ui/react-slider": "1.3.2",
    "@radix-ui/react-slot": "1.2.0",
    "@radix-ui/react-switch": "1.2.2",
    "@radix-ui/react-tabs": "1.1.9",
    "@radix-ui/react-toast": "1.2.11",
    "@radix-ui/react-toggle": "1.1.6",
    "@radix-ui/react-toggle-group": "1.1.7",
    "@radix-ui/react-tooltip": "1.2.4",
    "@tanstack/react-query": "5.56.2",
    "axios": "1.8.4",
    "class-variance-authority": "0.7.1",
    "clsx": "2.1.1",
    "cmdk": "1.1.1",
    "cra-template": "1.2.0",
    "date-fns": "4.1.0",
    "dayjs": "1.11.13",
    "embla-carousel-react": "8.6.0",
    "framer-motion": "11.18.0",
    "google-translate-api-x": "^10.7.3",
    "i18next": "^26.3.1",
    "i18next-browser-languagedetector": "^8.2.1",
    "input-otp": "1.4.2",
    "lodash": "4.18.1",
    "lucide-react": "0.516.0",
    "next-themes": "0.4.6",
    "react": "19.0.0",
    "react-day-picker": "8.10.1",
    "react-dom": "19.0.0",
    "react-hook-form": "7.56.2",
    "react-i18next": "^17.0.8",
    "react-resizable-panels": "3.0.1",
    "react-router-dom": "7.5.1",
    "react-scripts": "5.0.1",
    "react-transition-group": "^4.4.5",
    "recharts": "3.6.0",
    "sonner": "2.0.3",
    "swr": "2.3.8",
    "tailwind-merge": "3.2.0",
    "tailwindcss-animate": "1.0.7",
    "vaul": "1.1.2",
    "zod": "3.24.4"
  },
  "scripts": {
    "start": "craco start",
    "build": "craco build",
    "test": "craco test"
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  },
  "devDependencies": {
    "@babel/plugin-proposal-private-property-in-object": "7.21.11",
    "@craco/craco": "7.1.0",
    "@eslint/js": "9.23.0",
    "@types/lodash": "4.17.24",
    "ajv": "^8.17.1",
    "autoprefixer": "10.4.20",
    "dotenv": "16.4.5",
    "eslint": "9.23.0",
    "eslint-plugin-import": "2.31.0",
    "eslint-plugin-jsx-a11y": "6.10.2",
    "eslint-plugin-react": "7.37.4",
    "eslint-plugin-react-hooks": "5.2.0",
    "globals": "15.15.0",
    "postcss": "8.4.49",
    "tailwindcss": "3.4.17",
    "typescript": "^5.4.5"
  },
  "packageManager": "yarn@1.22.22+sha512.a6b2f7906b721bba3d67d4aff083df04dad64c399707841b7acf00f6b133b7ac24255f2652fa22ae3534329dc6180534e98d17432037ff6fd140556e2bb3137e"
}
```

## `al-salam-islamic-centre/frontend/package.json`

### dependencies

| Key | Value |
|-----|-------|
| `@hookform/resolvers` | `^5.0.1` |
| `@radix-ui/react-accordion` | `^1.2.8` |
| `@radix-ui/react-alert-dialog` | `^1.1.11` |
| `@radix-ui/react-aspect-ratio` | `^1.1.4` |
| `@radix-ui/react-avatar` | `^1.1.7` |
| `@radix-ui/react-checkbox` | `^1.2.3` |
| `@radix-ui/react-collapsible` | `^1.1.8` |
| `@radix-ui/react-context-menu` | `^2.2.12` |
| `@radix-ui/react-dialog` | `^1.1.11` |
| `@radix-ui/react-dropdown-menu` | `^2.1.12` |
| `@radix-ui/react-hover-card` | `^1.1.11` |
| `@radix-ui/react-label` | `^2.1.4` |
| `@radix-ui/react-menubar` | `^1.1.12` |
| `@radix-ui/react-navigation-menu` | `^1.2.10` |
| `@radix-ui/react-popover` | `^1.1.11` |
| `@radix-ui/react-progress` | `^1.1.4` |
| `@radix-ui/react-radio-group` | `^1.3.4` |
| `@radix-ui/react-scroll-area` | `^1.2.6` |
| `@radix-ui/react-select` | `^2.2.2` |
| `@radix-ui/react-separator` | `^1.1.4` |
| `@radix-ui/react-slider` | `^1.3.2` |
| `@radix-ui/react-slot` | `^1.2.0` |
| `@radix-ui/react-switch` | `^1.2.2` |
| `@radix-ui/react-tabs` | `^1.1.9` |
| `@radix-ui/react-toast` | `^1.2.11` |
| `@radix-ui/react-toggle` | `^1.1.6` |
| `@radix-ui/react-toggle-group` | `^1.1.7` |
| `@radix-ui/react-tooltip` | `^1.2.4` |
| `axios` | `^1.8.4` |
| `class-variance-authority` | `^0.7.1` |
| `clsx` | `^2.1.1` |
| `cmdk` | `^1.1.1` |
| `cra-template` | `1.2.0` |
| `date-fns` | `^3.6.0` |
| `embla-carousel-react` | `^8.6.0` |
| `framer-motion` | `^12.42.2` |
| `input-otp` | `^1.4.2` |
| `lucide-react` | `^0.507.0` |
| `next-themes` | `^0.4.6` |
| `react` | `^19.0.0` |
| `react-day-picker` | `8.10.1` |
| `react-dom` | `^19.0.0` |
| `react-hook-form` | `^7.56.2` |
| `react-resizable-panels` | `^3.0.1` |
| `react-router-dom` | `^7.5.1` |
| `react-scripts` | `5.0.1` |
| `recharts` | `^3.6.0` |
| `sonner` | `^2.0.3` |
| `tailwind-merge` | `^3.2.0` |
| `tailwindcss-animate` | `^1.0.7` |
| `vaul` | `^1.1.2` |
| `zod` | `^3.24.4` |

### devDependencies

| Key | Value |
|-----|-------|
| `@babel/plugin-proposal-private-property-in-object` | `^7.21.11` |
| `@craco/craco` | `^7.1.0` |
| `@eslint/js` | `9.23.0` |
| `ajv` | `^8.17.1` |
| `autoprefixer` | `^10.4.20` |
| `eslint` | `9.23.0` |
| `eslint-plugin-import` | `2.31.0` |
| `eslint-plugin-jsx-a11y` | `6.10.2` |
| `eslint-plugin-react` | `7.37.4` |
| `eslint-plugin-react-hooks` | `5.2.0` |
| `globals` | `15.15.0` |
| `postcss` | `^8.4.49` |
| `tailwindcss` | `^3.4.17` |

### scripts

| Key | Value |
|-----|-------|
| `build` | `craco build` |
| `start` | `craco start` |
| `test` | `craco test` |

### Full package.json

```json
{
  "name": "frontend",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@hookform/resolvers": "^5.0.1",
    "@radix-ui/react-accordion": "^1.2.8",
    "@radix-ui/react-alert-dialog": "^1.1.11",
    "@radix-ui/react-aspect-ratio": "^1.1.4",
    "@radix-ui/react-avatar": "^1.1.7",
    "@radix-ui/react-checkbox": "^1.2.3",
    "@radix-ui/react-collapsible": "^1.1.8",
    "@radix-ui/react-context-menu": "^2.2.12",
    "@radix-ui/react-dialog": "^1.1.11",
    "@radix-ui/react-dropdown-menu": "^2.1.12",
    "@radix-ui/react-hover-card": "^1.1.11",
    "@radix-ui/react-label": "^2.1.4",
    "@radix-ui/react-menubar": "^1.1.12",
    "@radix-ui/react-navigation-menu": "^1.2.10",
    "@radix-ui/react-popover": "^1.1.11",
    "@radix-ui/react-progress": "^1.1.4",
    "@radix-ui/react-radio-group": "^1.3.4",
    "@radix-ui/react-scroll-area": "^1.2.6",
    "@radix-ui/react-select": "^2.2.2",
    "@radix-ui/react-separator": "^1.1.4",
    "@radix-ui/react-slider": "^1.3.2",
    "@radix-ui/react-slot": "^1.2.0",
    "@radix-ui/react-switch": "^1.2.2",
    "@radix-ui/react-tabs": "^1.1.9",
    "@radix-ui/react-toast": "^1.2.11",
    "@radix-ui/react-toggle": "^1.1.6",
    "@radix-ui/react-toggle-group": "^1.1.7",
    "@radix-ui/react-tooltip": "^1.2.4",
    "axios": "^1.8.4",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.1.1",
    "cra-template": "1.2.0",
    "date-fns": "^3.6.0",
    "embla-carousel-react": "^8.6.0",
    "framer-motion": "^12.42.2",
    "input-otp": "^1.4.2",
    "lucide-react": "^0.507.0",
    "next-themes": "^0.4.6",
    "react": "^19.0.0",
    "react-day-picker": "8.10.1",
    "react-dom": "^19.0.0",
    "react-hook-form": "^7.56.2",
    "react-resizable-panels": "^3.0.1",
    "react-router-dom": "^7.5.1",
    "react-scripts": "5.0.1",
    "recharts": "^3.6.0",
    "sonner": "^2.0.3",
    "tailwind-merge": "^3.2.0",
    "tailwindcss-animate": "^1.0.7",
    "vaul": "^1.1.2",
    "zod": "^3.24.4"
  },
  "scripts": {
    "start": "craco start",
    "build": "craco build",
    "test": "craco test"
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  },
  "devDependencies": {
    "@babel/plugin-proposal-private-property-in-object": "^7.21.11",
    "@craco/craco": "^7.1.0",
    "@eslint/js": "9.23.0",
    "ajv": "^8.17.1",
    "autoprefixer": "^10.4.20",
    "eslint": "9.23.0",
    "eslint-plugin-import": "2.31.0",
    "eslint-plugin-jsx-a11y": "6.10.2",
    "eslint-plugin-react": "7.37.4",
    "eslint-plugin-react-hooks": "5.2.0",
    "globals": "15.15.0",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.17"
  },
  "packageManager": "yarn@1.22.22+sha512.a6b2f7906b721bba3d67d4aff083df04dad64c399707841b7acf00f6b133b7ac24255f2652fa22ae3534329dc6180534e98d17432037ff6fd140556e2bb3137e"
}
```

## Backend requirements.txt

```
fastapi==0.110.1
uvicorn==0.25.0
python-dotenv>=1.0.1
pydantic>=2.6.4
pyjwt>=2.10.1
bcrypt==4.1.3
passlib[bcrypt]>=1.7.4
supabase>=2.4.0
psycopg[binary]>=3.1.18
python-multipart>=0.0.9
httpx>=0.27.0
boto3>=1.34.0
```

- Line 1: `fastapi==0.110.1`
- Line 2: `uvicorn==0.25.0`
- Line 3: `python-dotenv>=1.0.1`
- Line 4: `pydantic>=2.6.4`
- Line 5: `pyjwt>=2.10.1`
- Line 6: `bcrypt==4.1.3`
- Line 7: `passlib[bcrypt]>=1.7.4`
- Line 8: `supabase>=2.4.0`
- Line 9: `psycopg[binary]>=3.1.18`
- Line 10: `python-multipart>=0.0.9`
- Line 11: `httpx>=0.27.0`
- Line 12: `boto3>=1.34.0`


---

<!-- source: docs/13-CLIENT-API-AND-HOOKS.md -->

# 13 — Client API and hooks excerpts

Short excerpts from CMS `api.js`, student `studentApi.js`, and hooks.
Does not duplicate full source trees.

## CMS `api.js` methods

### `communities`

```javascript
  communities: () =>
    http.get('/communities').then((r) => {
      const d = r.data;
      return Array.isArray(d) ? d : d.communities || [];
    }),
  community: (id) => http.get(`/communities/${id}`).then((r) => normalizeCommunity(r.data)),
  communityContext: (id) =>
    http.get(`/communities/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.community) {
        return { ...d, community: normalizeCommunity(d.community), courses: d.courses || [] };
      }
```

### `community`

```javascript
  community: (id) => http.get(`/communities/${id}`).then((r) => normalizeCommunity(r.data)),
  communityContext: (id) =>
    http.get(`/communities/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.community) {
        return { ...d, community: normalizeCommunity(d.community), courses: d.courses || [] };
      }
      // Flat API shape → builder shape
      const { courses = [], teachers = [], ...community } = d;
      return { community: normalizeCommunity({ ...community, 
```

### `communityContext`

```javascript
  communityContext: (id) =>
    http.get(`/communities/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.community) {
        return { ...d, community: normalizeCommunity(d.community), courses: d.courses || [] };
      }
      // Flat API shape → builder shape
      const { courses = [], teachers = [], ...community } = d;
      return { community: normalizeCommunity({ ...community, courses, teachers }), courses, teachers };
    }),
  saveCommunity: (id, payload, action) =>
```

### `saveCommunity`

```javascript
  saveCommunity: (id, payload, action) =>
    http.post(`/communities/${id}/save`, { payload, action }).then((r) => r.data),
  courses: (communityId) =>
    http.get('/courses', { params: { community_id: communityId } }).then((r) => r.data || []),
  course: (id) =>
    http.get(`/courses/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, chapters: d.chapters || [] };
    }),
  courseContext: (id, communityId) =>
    http.get(`/courses/${id}/context`, { params: { community_i
```

### `courses`

```javascript
  courses: (communityId) =>
    http.get('/courses', { params: { community_id: communityId } }).then((r) => r.data || []),
  course: (id) =>
    http.get(`/courses/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, chapters: d.chapters || [] };
    }),
  courseContext: (id, communityId) =>
    http.get(`/courses/${id}/context`, { params: { community_id: communityId } }).then((r) => {
      const d = r.data || {};
      if (d.course) {
        return { ...d, course: { ...d.c
```

### `course`

```javascript
  course: (id) =>
    http.get(`/courses/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, chapters: d.chapters || [] };
    }),
  courseContext: (id, communityId) =>
    http.get(`/courses/${id}/context`, { params: { community_id: communityId } }).then((r) => {
      const d = r.data || {};
      if (d.course) {
        return { ...d, course: { ...d.course, chapters: d.course.chapters || d.chapters || [] }, chapters: d.chapters || d.course.chapters || [] };
      }
      
```

### `courseContext`

```javascript
  courseContext: (id, communityId) =>
    http.get(`/courses/${id}/context`, { params: { community_id: communityId } }).then((r) => {
      const d = r.data || {};
      if (d.course) {
        return { ...d, course: { ...d.course, chapters: d.course.chapters || d.chapters || [] }, chapters: d.chapters || d.course.chapters || [] };
      }
      const { chapters = [], community, teachers = [], ...course } = d;
      return {
        course: { ...course, chapters },
        chapters,
        comm
```

### `saveCourse`

```javascript
  saveCourse: (id, communityId, payload, action) =>
    http
      .post(`/courses/${id}/save`, { community_id: communityId, payload, action })
      .then((r) => r.data),
  chapters: (courseId) =>
    http.get('/chapters', { params: { course_id: courseId } }).then((r) => r.data || []),
  chapter: (id) =>
    http.get(`/chapters/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, lessons: d.lessons || [], test: d.test || null };
    }),
  chapterContext: (id, courseId) =>
```

### `chapters`

```javascript
  chapters: (courseId) =>
    http.get('/chapters', { params: { course_id: courseId } }).then((r) => r.data || []),
  chapter: (id) =>
    http.get(`/chapters/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, lessons: d.lessons || [], test: d.test || null };
    }),
  chapterContext: (id, courseId) =>
    http.get(`/chapters/${id}/context`, { params: { course_id: courseId } }).then((r) => {
      const d = r.data || {};
      if (d.chapter) {
        return {
```

### `chapter`

```javascript
  chapter: (id) =>
    http.get(`/chapters/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, lessons: d.lessons || [], test: d.test || null };
    }),
  chapterContext: (id, courseId) =>
    http.get(`/chapters/${id}/context`, { params: { course_id: courseId } }).then((r) => {
      const d = r.data || {};
      if (d.chapter) {
        return {
          ...d,
          chapter: { ...d.chapter, lessons: d.chapter.lessons || d.lessons || [] },
```

### `chapterContext`

```javascript
  chapterContext: (id, courseId) =>
    http.get(`/chapters/${id}/context`, { params: { course_id: courseId } }).then((r) => {
      const d = r.data || {};
      if (d.chapter) {
        return {
          ...d,
          chapter: { ...d.chapter, lessons: d.chapter.lessons || d.lessons || [] },
          lessons: d.lessons || d.chapter.lessons || [],
        };
      }
      const { lessons = [], test = null, course, community, ...chapter } = d;
      return { chapter: { ...chapter, lessons, te
```

### `saveChapter`

```javascript
  saveChapter: (id, courseId, payload, action) =>
    http
      .post(`/chapters/${id}/save`, { course_id: courseId, payload, action })
      .then((r) => r.data),
  deleteChapter: (id) => http.delete(`/chapters/${id}`).then((r) => r.data),
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
```

### `deleteChapter`

```javascript
  deleteChapter: (id) => http.delete(`/chapters/${id}`).then((r) => r.data),
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lesson
```

### `deleteCourse`

```javascript
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { p
```

### `deleteCommunity`

```javascript
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = 
```

### `deleteLesson`

```javascript
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = r.data || {};
        if (d.lesson) return d;
        return { lesson: d, chapter:
```

### `lessons`

```javascript
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = r.data || {};
        if (d.lesson) return d;
        return { lesson: d, chapter: d.chapter || null, course: d.course || null, test: d.test || null };
     
```

### `lesson`

```javascript
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = r.data || {};
        if (d.lesson) return d;
        return { lesson: d, chapter: d.chapter || null, course: d.course || null, test: d.test || null };
      }),
  saveLesson: (id, chapterId, payload, action) =>
    http
      .post(`/lessons/${id}/save`, { chapter_id: chap
```

### `lessonContext`

```javascript
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = r.data || {};
        if (d.lesson) return d;
        return { lesson: d, chapter: d.chapter || null, course: d.course || null, test: d.test || null };
      }),
  saveLesson: (id, chapterId, payload, action) =>
    http
      .post(`/lessons/${id}/save`, { chapter_id: chapterId, payload, action })
      .then((r) => r.data),
```

### `saveLesson`

```javascript
  saveLesson: (id, chapterId, payload, action) =>
    http
      .post(`/lessons/${id}/save`, { chapter_id: chapterId, payload, action })
      .then((r) => r.data),
  students: () => http.get('/students').then((r) => r.data || []),
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.
```

### `students`

```javascript
  students: () => http.get('/students').then((r) => r.data || []),
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r
```

### `deleteStudent`

```javascript
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { 
```

### `admins`

```javascript
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (pa
```

### `deleteAdmin`

```javascript
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
 
```

### `teachers`

```javascript
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.d
```

### `teacher`

```javascript
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/$
```

### `studentInvites`

```javascript
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (s
```

### `teacherInvites`

```javascript
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatu
```

### `createInvite`

```javascript
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
```

### `expireInvite`

```javascript
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacher
```

### `resendAccessCode`

```javascript
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacher
```

### `issueAccessCode`

```javascript
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId }
```

### `updateStudentStatus`

```javascript
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teac
```

### `updateTeacherStatus`

```javascript
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.p
```

### `assignTeacherCommunity`

```javascript
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseI
```

### `removeTeacherCommunity`

```javascript
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teacher
```

### `assignTeacherCourse`

```javascript
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data
```

### `removeTeacherCourse`

```javascript
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/liv
```

### `updateTeacherPermissions`

```javascript
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payloa
```

### `translate`

```javascript
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus
```

### `liveClasses`

```javascript
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((
```

### `liveClass`

```javascript
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(norm
```

### `saveLiveClass`

```javascript
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  te
```

### `deleteLiveClass`

```javascript
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test
```

### `updateLiveClassStatus`

```javascript
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test) return { ...d, test: normalizeTest(d.test) };
      return { test: normalizeTest(
```

### `tests`

```javascript
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test) return { ...d, test: normalizeTest(d.test) };
      return { test: normalizeTest(d), attachment: d.attachment || null };
    }),
  saveTest: (id, payload, action) => {
    const att = payload?.attachment || {};
    cons
```

### `test`

```javascript
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test) return { ...d, test: normalizeTest(d.test) };
      return { test: normalizeTest(d), attachment: d.attachment || null };
    }),
  saveTest: (id, payload, action) => {
    const att = payload?.attachment || {};
    const status =
      action === 'publish' ? 'Published' : action === 'draft' ? 'Draft'
```

### `testContext`

```javascript
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test) return { ...d, test: normalizeTest(d.test) };
      return { test: normalizeTest(d), attachment: d.attachment || null };
    }),
  saveTest: (id, payload, action) => {
    const att = payload?.attachment || {};
    const status =
      action === 'publish' ? 'Published' : action === 'draft' ? 'Draft' : payload?.status || 'Draft';
    return http
      .post(`/tests/${id}/save
```

### `saveTest`

```javascript
  saveTest: (id, payload, action) => {
    const att = payload?.attachment || {};
    const status =
      action === 'publish' ? 'Published' : action === 'draft' ? 'Draft' : payload?.status || 'Draft';
    return http
      .post(`/tests/${id}/save`, {
        action,
        payload: {
          ...payload,
          status,
          chapter_id: att.chapter_id || payload?.chapter_id || null,
          course_id: att.course_id || payload?.course_id || null,
```

### `gradingPending`

```javascript
  gradingPending: () => http.get('/grading/pending').then((r) => r.data || []),
  gradingStats: () => http.get('/grading/stats').then((r) => r.data || { pending: 0, graded: 0 }),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSett
```

### `gradingStats`

```javascript
  gradingStats: () => http.get('/grading/stats').then((r) => r.data || { pending: 0, graded: 0 }),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media:
```

### `submission`

```javascript
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {})
```

### `saveSubmissionGrade`

```javascript
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
```

### `overviewStats`

```javascript
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append(
```

### `settings`

```javascript
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_
```

### `saveSettings`

```javascript
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_id', meta.lessonId);
    const { onProgress } = options;
    
```

### `media`

```javascript
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_id', meta.lessonId);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 }
```

### `uploadMedia`

```javascript
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_id', meta.lessonId);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 });
    return http
      .post('/media/upload', body, {
     
```

### `deleteMedia`

```javascript
  deleteMedia: (path) =>
    http.delete('/media', { params: { path } }).then((r) => r.data),
  storageConfig: () => http.get('/storage/config').then((r) => r.data),

  bunnyConfig: () => http.get('/bunny/config').then((r) => r.data),
  bunnyVideos: (params = {}) =>
    http
      .get('/bunny/videos', {
        params: {
          page: params.page || 1,
          itemsPerPage: params.itemsPerPage || 24,
          search: params.search || '',
```

### `storageConfig`

```javascript
  storageConfig: () => http.get('/storage/config').then((r) => r.data),

  bunnyConfig: () => http.get('/bunny/config').then((r) => r.data),
  bunnyVideos: (params = {}) =>
    http
      .get('/bunny/videos', {
        params: {
          page: params.page || 1,
          itemsPerPage: params.itemsPerPage || 24,
          search: params.search || '',
          orderBy: params.orderBy || 'date',
        },
```

### `bunnyConfig`

```javascript
  bunnyConfig: () => http.get('/bunny/config').then((r) => r.data),
  bunnyVideos: (params = {}) =>
    http
      .get('/bunny/videos', {
        params: {
          page: params.page || 1,
          itemsPerPage: params.itemsPerPage || 24,
          search: params.search || '',
          orderBy: params.orderBy || 'date',
        },
      })
      .then((r) => r.data),
```

### `bunnyVideos`

```javascript
  bunnyVideos: (params = {}) =>
    http
      .get('/bunny/videos', {
        params: {
          page: params.page || 1,
          itemsPerPage: params.itemsPerPage || 24,
          search: params.search || '',
          orderBy: params.orderBy || 'date',
        },
      })
      .then((r) => r.data),
  bunnyVideo: (id) => http.get(`/bunny/videos/${id}`).then((r) => r.data),
```

### `bunnyVideo`

```javascript
  bunnyVideo: (id) => http.get(`/bunny/videos/${id}`).then((r) => r.data),
  bunnyCreateVideo: (title) => http.post('/bunny/videos', { title }).then((r) => r.data),
  bunnyUpload: (title, file, options = {}) => {
    const body = new FormData();
    body.append('title', title);
    body.append('file', file);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 });
    return http
      .post('/bunny/upload', body, {
        head
```

### `bunnyCreateVideo`

```javascript
  bunnyCreateVideo: (title) => http.post('/bunny/videos', { title }).then((r) => r.data),
  bunnyUpload: (title, file, options = {}) => {
    const body = new FormData();
    body.append('title', title);
    body.append('file', file);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 });
    return http
      .post('/bunny/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
  
```

### `bunnyUpload`

```javascript
  bunnyUpload: (title, file, options = {}) => {
    const body = new FormData();
    body.append('title', title);
    body.append('file', file);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 });
    return http
      .post('/bunny/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
        onUploadProgress: (evt) => {
          const total = evt.total || file?.size || 0;
```

### `bunnyDeleteVideo`

```javascript
  bunnyDeleteVideo: (id) => http.delete(`/bunny/videos/${id}`).then((r) => r.data),
  bunnyStatistics: (params = {}) =>
    http.get('/bunny/statistics', { params }).then((r) => r.data),
  bunnyPlay: (id) => http.get(`/bunny/videos/${id}/play`).then((r) => r.data),
};

const WRITE_KEY =
  /^(save|delete|create|update|upload|expire|resend|issue|assign|remove|bunnyUpload|bunnyCreate|bunnyDelete|uploadMedia|deleteMedia)/;
// Never silently swap real academy data for mock — that hides 404/500s and s
```

### `bunnyStatistics`

```javascript
  bunnyStatistics: (params = {}) =>
    http.get('/bunny/statistics', { params }).then((r) => r.data),
  bunnyPlay: (id) => http.get(`/bunny/videos/${id}/play`).then((r) => r.data),
};

const WRITE_KEY =
  /^(save|delete|create|update|upload|expire|resend|issue|assign|remove|bunnyUpload|bunnyCreate|bunnyDelete|uploadMedia|deleteMedia)/;
// Never silently swap real academy data for mock — that hides 404/500s and shows wrong content.
const NO_MOCK_FALLBACK = new Set([
  'students',
  'admins',
  '
```

### `bunnyPlay`

```javascript
  bunnyPlay: (id) => http.get(`/bunny/videos/${id}/play`).then((r) => r.data),
};

const WRITE_KEY =
  /^(save|delete|create|update|upload|expire|resend|issue|assign|remove|bunnyUpload|bunnyCreate|bunnyDelete|uploadMedia|deleteMedia)/;
// Never silently swap real academy data for mock — that hides 404/500s and shows wrong content.
const NO_MOCK_FALLBACK = new Set([
  'students',
  'admins',
  'teachers',
  'communities',
  'community',
```

## Student `studentApi.js` methods

## CMS hooks

### `cms-al-salam-islamic-centre/frontend/src/hooks/use-toast.js`

```javascript
"use client";
// Inspired by react-hot-toast library
import * as React from "react"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString();
}

const toastTimeouts = new Map()

const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useAppNavigate.js`

```javascript
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/** Programmatic navigation (same API as useNavigate). */
export function useAppNavigate() {
  const navigate = useNavigate();
  return useCallback((to, options) => navigate(to, options), [navigate]);
}
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useChapterBuilder.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function chapterToForm(chapter) {
  return {
    name: chapter.name || '',
    description: chapter.description || '',
    status: chapter.status || 'Draft',
    test_id: chapter.test_id ?? null,
    lesson_order: (chapter.lessons || []).map((l) => l.id),
  };
}

export function useChapterBuilder(chapterIdProp) {
  const { courseId, chapterId: chapterIdParam, communityId: communityIdParam } = useParams();
  const chapterId = chapterIdProp ?? chapterIdParam;
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const isNew = chapterId === 'new';
  const swrKey = useMemo(
    () => ['chapterContext', chapterId, courseId],
    [chapterId, courseId]
  );

  const { data: context, isLoading, error } = useSWR(
    chapterId && (isNew ? courseId : true) ? swrKey : null,
    () => api.chapterContext(chapterId, courseId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    test_id: null,
    lesson_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useChapterEditor.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function chapterToForm(chapter) {
  return {
    name: chapter.name || '',
    description: chapter.description || '',
    status: chapter.status || 'Draft',
    test_id: chapter.test_id ?? null,
    lesson_order: (chapter.lessons || []).map((l) => l.id),
  };
}

export function useChapterEditor(chapterId) {
  const { courseId, communityId } = useParams();
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['chapterContext', chapterId, courseId],
    [chapterId, courseId]
  );

  const { data: context, isLoading, error } = useSWR(
    chapterId && chapterId !== 'new' ? swrKey : null,
    () => api.chapterContext(chapterId, courseId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    test_id: null,
    lesson_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCommunityBuilder.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { THEME_OPTIONS } from '@/lib/colors';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { toast } from 'sonner';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

const LANGUAGE_OPTIONS = ['English', 'Hindi / Urdu', 'Arabic'];
const GENDER_OPTIONS = ['Mixed', 'Women Only', 'Men Only'];

function communityToForm(community) {
  return {
    name: community.name || '',
    description: community.description || '',
    language: community.language || 'English',
    gender: community.gender || 'Mixed',
    color: community.color || 'green',
    icon: community.icon || 'mosque',
    logo: community.logo || '',
    approval_required: !!community.approval_required,
    invite_link: community.invite_link || '',
    course_order: (community.courses || []).map((c) => c.id),
  };
}

export function useCommunityBuilder(communityIdProp) {
  const { communityId: communityIdParam } = useParams();
  const communityId = communityIdProp ?? communityIdParam;
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const isNew = communityId === 'new';
  const swrKey = useMemo(() => ['communityContext', communityId], [communityId]);

  const { data: context, isLoading, error } = useSWR(
    communityId ? swrKey : null,
    () => api.communityContext(communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCommunityEditor.js`

```javascript
import { Navigate, useParams } from 'react-router-dom';

/** Legacy /edit URLs redirect to the unified manage (builder) page. */
export function useCommunityEditor(communityId) {
  return { redirect: communityId };
}

export function CommunityEditorRedirect() {
  const { communityId } = useParams();
  return <Navigate to={`/academy/communities/${communityId}/builder`} replace />;
}
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCourseBuilder.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';
import { localizedName } from '@/lib/content';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];
const COLOR_OPTIONS = ['green', 'pink', 'blue', 'orange'];

function courseToForm(course) {
  return {
    name: course.name || '',
    description: course.description || '',
    status: course.status || 'Draft',
    teacher_id: course.teacher_id ?? null,
    pass_mark: course.pass_mark ?? 70,
    color: course.color || 'green',
    chapter_order: (course.chapters || []).map((ch) => ch.id),
  };
}

function isPublishedStatus(status) {
  return String(status || '') === 'Published';
}

function chapterPublishPayload(ch) {
  return {
    name: ch.name || '',
    name_ar: ch.name_ar,
    description: ch.description || '',
    description_ar: ch.description_ar,
    color: ch.color || 'green',
    order: ch.order ?? 1,
    status: 'Published',
    test_attached: Boolean(ch.test_attached || ch.test_id),
    test_id: ch.test_id || null,
  };
}

function lessonPublishPayload(lesson) {
  return {
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCourseEditor.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];
const COLOR_OPTIONS = ['green', 'pink', 'blue', 'orange'];

function courseToForm(course) {
  return {
    name: course.name || '',
    description: course.description || '',
    status: course.status || 'Draft',
    teacher_id: course.teacher_id ?? null,
    pass_mark: course.pass_mark ?? 70,
    color: course.color || 'green',
    chapter_order: (course.chapters || []).map((ch) => ch.id),
  };
}

export function useCourseEditor(courseId) {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['courseContext', courseId, communityId],
    [courseId, communityId]
  );

  const { data: context, isLoading, error } = useSWR(
    courseId && courseId !== 'new' ? swrKey : null,
    () => api.courseContext(courseId, communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    teacher_id: null,
    pass_mark: 70,
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useLessonBuilder.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { requireFields } from '@/lib/scrollToRequiredField';

const emptyForm = {
  name: '',
  type: 'Video',
  bunny_video_id: '',
  materials: [],
  description: '',
  status: 'Draft',
  test_id: null,
};

function lessonToForm(lesson, context) {
  return {
    name: lesson.name || '',
    type: lesson.type || 'Video',
    bunny_video_id: lesson.bunny_video_id || '',
    materials: Array.isArray(lesson.materials) ? lesson.materials : [],
    description: lesson.description || '',
    status: lesson.status || 'Draft',
    test_id: lesson.test_id ?? context?.test?.id ?? null,
  };
}

export function useLessonBuilder() {
  const [searchParams] = useSearchParams();
  const chapterId = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(() => ['lessonContext', 'new', chapterId], [chapterId]);
  const { data: context, isLoading, error } = useSWR(
    chapterId ? swrKey : null,
    () => api.lessonContext('new', chapterId)
  );

  const [form, setForm] = useState(emptyForm);
  const [savedForm, setSavedForm] = useState(null);
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useLessonEditor.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { requireFields } from '@/lib/scrollToRequiredField';

const emptyForm = {
  name: '',
  type: 'Video',
  bunny_video_id: '',
  materials: [],
  description: '',
  status: 'Draft',
  test_id: null,
};

function lessonToForm(lesson, context) {
  return {
    name: lesson.name || '',
    type: lesson.type || 'Video',
    bunny_video_id: lesson.bunny_video_id || '',
    materials: Array.isArray(lesson.materials) ? lesson.materials : [],
    description: lesson.description || '',
    status: lesson.status || 'Draft',
    test_id: lesson.test_id ?? context?.test?.id ?? null,
  };
}

export function useLessonEditor(lessonId) {
  const [searchParams] = useSearchParams();
  const chapterFromQuery = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['lessonContext', lessonId, chapterFromQuery],
    [lessonId, chapterFromQuery]
  );
  const { data: context, isLoading, error } = useSWR(
    lessonId && lessonId !== 'new' ? swrKey : null,
    () => api.lessonContext(lessonId, chapterFromQuery || undefined)
  );
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/usePagination.js`

```javascript
import { useMemo, useState } from 'react';

export function usePagination(items, { pageSize: initialPageSize = 10 } = {}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const slice = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  const rangeStart = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(currentPage * pageSize, total);

  return {
    page: currentPage,
    setPage,
    pageSize,
    setPageSize,
    total,
    totalPages,
    items: slice,
    rangeStart,
    rangeEnd,
  };
}
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useTestBuilder.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';
import { emptyAttachment } from '@/lib/testAttach';

const defaultSettings = {
  grading_type: 'Auto-graded',
  pass_mark: 70,
  retakes: 2,
  teacher_comments: true,
  status: 'Draft',
};

function emptySnapshot() {
  return {
    title: '',
    desc: '',
    questions: [],
    settings: { ...defaultSettings },
    attachment: emptyAttachment(),
  };
}

function testToSnapshot(test, attachment = emptyAttachment()) {
  return {
    title: test.name || '',
    desc: test.description || '',
    questions: test.questions?.length ? test.questions : [],
    settings: {
      grading_type: test.grading_type || defaultSettings.grading_type,
      pass_mark: test.pass_mark ?? defaultSettings.pass_mark,
      retakes: test.retakes ?? defaultSettings.retakes,
      teacher_comments: test.teacher_comments ?? defaultSettings.teacher_comments,
      status: test.status || defaultSettings.status,
    },
    attachment,
  };
}

export function useTestBuilder(testId) {
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useUnsavedChangesGuard.js`

```javascript
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { UNSAFE_NavigationContext as NavigationContext } from 'react-router-dom';

/**
 * Blocks in-app navigations while `when` is true (works with BrowserRouter).
 * Returns a blocker object compatible with the UnsavedChangesDialog flow.
 */
export function useNavigationBlocker(when) {
  const { navigator } = useContext(NavigationContext);
  const [blocker, setBlocker] = useState({ state: 'unblocked' });
  const whenRef = useRef(when);
  const ignoreNextRef = useRef(false);

  useEffect(() => {
    whenRef.current = when;
    if (!when) {
      setBlocker({ state: 'unblocked' });
    }
  }, [when]);

  // Keep ref in sync during render so programmatic saves + navigate work after flushSync.
  whenRef.current = when;

  useEffect(() => {
    if (!navigator) return undefined;

    const push = navigator.push.bind(navigator);
    const replace = navigator.replace.bind(navigator);
    const go = navigator.go.bind(navigator);

    const retryNav = (fn) => {
      ignoreNextRef.current = true;
      setBlocker({ state: 'unblocked' });
      fn();
    };

    const maybeBlock = (retry) => {
      if (ignoreNextRef.current) {
        ignoreNextRef.current = false;
        retry();
        return;
      }
      if (!whenRef.current) {
        retry();
        return;
// …
```

## Student hooks

### `al-salam-islamic-centre/frontend/src/hooks/use-toast.js`

```javascript
"use client";
// Inspired by react-hot-toast library
import * as React from "react"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString();
}

const toastTimeouts = new Map()

const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useCourseDetailScreen.js`

```javascript
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCourseDetail } from "@/lib/mapApiContent";
import { pickLocalized } from "@/lib/i18n";

export function useCourseDetailScreen(courseId) {
  const navigate = useNavigate();
  const { t, lang, l } = useApp();
  const { hydrateCourseUnlock, getLessonStatus, canAccessLesson, canAccessTest, hasStartedCourse, markCourseStarted } = useProgress();
  const [course, setCourse] = useState(null);
  const [unlockMap, setUnlockMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([
      studentApi.course(courseId),
      hydrateCourseUnlock(courseId).catch(() => null),
    ])
      .then(([doc, map]) => {
        if (cancelled) return;
        const mapped = mapApiCourseDetail(doc);
        setCourse(mapped);
        setUnlockMap(map || {});
        const firstId = mapped?.modules?.[0]?.id;
        setExpanded(firstId ? { [firstId]: true } : {});
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Course not found");
        setCourse(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useDashboardCommunityExpand.js`

```javascript
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mas_dashboard_expanded_community";

export function useDashboardCommunityExpand(communityIds = []) {
  const [expandedCommunityId, setExpandedCommunityId] = useState(() => {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem(STORAGE_KEY);
  });

  useEffect(() => {
    if (!communityIds.length) return;
    setExpandedCommunityId((current) => {
      if (current && communityIds.includes(current)) return current;
      const stored =
        typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
      if (stored && communityIds.includes(stored)) return stored;
      return null;
    });
  }, [communityIds]);

  const toggleCommunity = useCallback((id) => {
    setExpandedCommunityId((current) => {
      const next = current === id ? null : id;
      if (typeof window !== "undefined") {
        if (next) sessionStorage.setItem(STORAGE_KEY, next);
        else sessionStorage.removeItem(STORAGE_KEY);
      }
      return next;
    });
  }, []);

  return { expandedCommunityId, toggleCommunity };
}
```

### `al-salam-islamic-centre/frontend/src/hooks/useDashboardData.js`

```javascript
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCommunity, pickUpcomingLiveClass } from "@/lib/mapApiContent";
import {
  filterDashboardCommunities,
  filterLiveClassesForGender,
} from "@/lib/genderGuardrails";

/**
 * Loads dashboard communities + courses + next live class from the shared Markaz API,
 * with gender segregation applied (joined communities preferred).
 */
export function useDashboardData() {
  const { enrolledCommunities, setEnrolledCommunities, token, user } = useApp();
  const [communities, setCommunities] = useState([]);
  const [liveClass, setLiveClass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [communityPayload, liveRows] = await Promise.all([
        studentApi.communities(),
        studentApi.liveClasses().catch(() => []),
      ]);

      const rows = communityPayload?.communities || [];

      // Keep local enrolled list in sync with API membership_status
      const fromApi = rows
        .filter((c) => c.membership_status === "joined")
        .map((c) => c.id);

      const enrolledIds = Array.from(
        new Set([...(enrolledCommunities || []), ...fromApi])
      );

      setEnrolledCommunities((prev) => {
        const merged = Array.from(new Set([...(prev || []), ...fromApi]));
        if (
          merged.length === (prev || []).length &&
          merged.every((id) => (prev || []).includes(id))
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useIsMobile.js`

```javascript
import { useState, useEffect } from "react";
import { MOBILE_MEDIA_QUERY } from "@/constants/breakpoints";

const DEBOUNCE_MS = 120;

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    let timer = null;

    const apply = () => setIsMobile(mq.matches);

    // Immediate correct value on mount (no debounce).
    apply();

    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(apply, DEBOUNCE_MS);
    };

    mq.addEventListener("change", onChange);
    return () => {
      clearTimeout(timer);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  return isMobile;
}
```

### `al-salam-islamic-centre/frontend/src/hooks/useLessonScreen.js`

```javascript
import { useEffect, useMemo, useState } from "react";
import { pickLocalized } from "@/lib/i18n";
import { studentApi } from "@/lib/studentApi";

export function useLessonScreen(courseId, lessonId, lang) {
  const [lesson, setLesson] = useState(null);
  const [chapterName, setChapterName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!lessonId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    studentApi
      .lesson(lessonId)
      .then(async (doc) => {
        if (cancelled) return;
        setLesson(doc);
        if (doc?.chapter_id) {
          try {
            const ch = await studentApi.chapter(doc.chapter_id);
            if (!cancelled) setChapterName(ch?.name || ch?.title || "");
          } catch {
            if (!cancelled) setChapterName("");
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Lesson not found");
        setLesson(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, courseId]);

  return useMemo(() => {
    const title = lesson
      ? pickLocalized(
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useRedirectIfAuthed.js`

```javascript
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { postAuthPath } from "@/lib/postAuthPath";

/**
 * If a session already exists, skip login and send members to the dashboard.
 */
export default function useRedirectIfAuthed() {
  const { user, token, enrolledCommunities } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || !user?.isAuthed) return;
    navigate(
      postAuthPath({
        onboardingComplete: user.onboarding_complete,
        joinedCommunityIds: enrolledCommunities,
      }),
      { replace: true }
    );
  }, [token, user?.isAuthed, user?.onboarding_complete, enrolledCommunities, navigate]);
}
```

### `al-salam-islamic-centre/frontend/src/hooks/useTestAttemptSession.js`

```javascript
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiTest } from "@/lib/mapApiContent";
import {
  getAssessment,
  getQuestionCorrectAnswer,
  computeAssessmentScore,
} from "@/lib/assessments";

const EMPTY_SESSION = {
  currentQuestionId: null,
  answers: {},
  revealed: {},
  submitted: false,
  score: null,
};

function trackerFor(session, question, currentQuestionId) {
  if (question.id === currentQuestionId) return "current";
  if (session.revealed[question.id]) {
    const correct = question.correct;
    const ans = session.answers[question.id];
    if (correct == null || correct === "") return "saved";
    return String(ans) === String(correct) ? "correct" : "incorrect";
  }
  if (session.answers[question.id] != null) return "saved";
  return "pending";
}

export function useTestAttemptSession(courseId, testId) {
  const navigate = useNavigate();
  const { t, l } = useApp();
  const { canAccessTest, submitTest: submitTestProgress } = useProgress();

  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(EMPTY_SESSION);

  useEffect(() => {
    if (!testId) return;
    let cancelled = false;
// …
```


---

<!-- source: docs/14-VERCEL-BACKEND.md -->

# Production backend for Markaz apps

## Why https://al-salam-islamic-centre.vercel.app login fails

The student build currently calls:

`POST /_/backend/api/auth/demo-login`

That path is the **old nested Mongo FastAPI stub** (`al-salam-islamic-centre/backend`),
not the real Supabase Markaz API (`Markaz/backend`). On Vercel it crashes with:

`FUNCTION_INVOCATION_FAILED` (HTTP 500)

Confirmed via curl — `/_/backend/api/*` → 500; SPA `/api/*` → HTML rewrite (not the API).

## Fix (two Vercel projects)

### 1) Deploy the real API

From the Markaz monorepo:

1. New Vercel project → Root Directory = `backend`
2. Framework: FastAPI / Python (auto-detect `server.py` + `app`)
3. Env vars (same as local `.env`):

| Variable | Required |
|----------|----------|
| `SUPABASE_URL` | yes |
| `SUPABASE_SERVICE_ROLE_KEY` | yes |
| `SUPABASE_ANON_KEY` | recommended |
| `DEMO_JWT_SECRET` | yes |
| `CORS_ORIGINS` | `https://al-salam-islamic-centre.vercel.app,https://cms-al-salam-islamic-centre.vercel.app` |
| Bunny / S3 keys | if you use video/materials |

4. Deploy → note the URL, e.g. `https://markaz-api-xxx.vercel.app`
5. Smoke test:

```bash
curl https://markaz-api-xxx.vercel.app/api/health
curl -X POST https://markaz-api-xxx.vercel.app/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"you@example.com\",\"password\":\"secret\",\"role\":\"student\"}"
```

### 2) Point the student (and CMS) apps at that API

In the **student** Vercel project settings:

| Variable | Value |
|----------|--------|
| `REACT_APP_BACKEND_URL` | `https://markaz-api-xxx.vercel.app` |

Rules:

- **No** trailing `/api` (the app appends `/api`)
- **No** `/_/backend`
- Redeploy the frontend after changing env (CRA bakes env in at build time)

Same for CMS if deployed on Vercel.

### 3) Student project settings

- Root Directory: `al-salam-islamic-centre` (uses SPA `vercel.json`) **or** `al-salam-islamic-centre/frontend`
- Remove any Experimental Services “backend” pointing at the nested Mongo `backend/`

## Local reminder

Leave `REACT_APP_BACKEND_URL` empty locally so `setupProxy.js` uses `/api` → `localhost:8000`.


---

<!-- source: docs/15-PERFORMANCE.md -->

# 15 — Performance (free Vercel + Supabase)

Markaz is often deployed on **Vercel Hobby** frontends/API and **Supabase free** Postgres.
That combination is the main reason clients feel “everything is slow,” especially after idle time.

## What clients feel

| Symptom | Likely cause |
|---------|--------------|
| First click after idle takes 5–30s | Vercel serverless cold start **and/or** Supabase project paused |
| Login / dashboard hangs then succeeds | BFF cold start + first Supabase round-trip |
| Pages feel fine after warm-up | Same — free tiers sleep |
| CMS overview / lists refetch often | Browser focus revalidation (mitigated via SWR defaults) |
| Expand/collapse jank on student dashboard | Framer Motion layout springs on mid-range devices |

## Stack bottlenecks

1. **Supabase free** may pause after inactivity. Keepalive cron (`keepalive/`) pings once/day (Hobby cron limit).
2. **Vercel Hobby API** cold-starts the FastAPI (or serverless) entry on each idle window.
3. **Startup work** historically re-applied all SQL migrations; BFF now records `schema_migrations` and skips already-applied files.
4. **Many small Supabase REST calls** (counts, nested course trees) — prefer batched selects where routes already do.
5. **CMS mock fallback** on some writes can hide failures; content reads no longer mock-fallback (correctness > silent wrong data).

## Mitigations already in repo

- `keepalive/` daily ping to Supabase (+ optional API health URL).
- BFF `sb_execute` / `sb_one` retries transient disconnects.
- Batched chapter/lesson queries on course/community GETs.
- CMS React Query: `staleTime` 60s, `refetchOnWindowFocus: false`.
- CMS SWR: `revalidateOnFocus: false`, short dedupe window.
- Overview stats counts fetched in parallel.
- Session expiry redirects to login instead of spinning on 401s.

## What to tell the client (honest)

Free hosting is fine for demos. For a smooth production UX:

1. Upgrade Supabase to a plan that **does not pause**.
2. Keep the API warm (paid Vercel / always-on host, or more frequent health pings on a paid cron).
3. Point frontends at the real Markaz API origin (`REACT_APP_BACKEND_URL`), not a stub.
4. Prefer CDN-cached static assets; videos stay on Bunny (already).

## Local vs production

- Local: CRA → `setupProxy` → FastAPI on `:8000` → Supabase. Latency is usually network to Supabase only.
- Production: browser → Vercel SPA → remote API → Supabase. Cold start compounds.

## Database indexes that matter for lists

See [03-DATABASE.md](./03-DATABASE.md). Especially:

- `idx_courses_community`, `idx_chapters_course`, `idx_lessons_chapter`
- `idx_memberships_profile`, `idx_live_starts`
- click_events indexes for analytics

Missing indexes hurt more as content grows; the free-tier pause problem hits even empty projects.

