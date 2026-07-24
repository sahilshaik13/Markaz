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
