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
