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
