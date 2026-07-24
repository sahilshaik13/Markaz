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
