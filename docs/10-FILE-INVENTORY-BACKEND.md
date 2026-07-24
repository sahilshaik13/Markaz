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
| ↳ size | 4457 bytes; suffix `.py` |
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
| ↳ size | 6884 bytes; suffix `.py` |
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
| ↳ size | 4457 bytes; suffix `.py` |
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
| ↳ size | 6884 bytes; suffix `.py` |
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
| ↳ size | 3538 bytes; suffix `.py` |
| ↳ symbols | `def on_startup`, `def root`, `def health` |
| ↳ note | """Markaz shared demo API — Supabase-backed FastAPI BFF.""" |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `app` | 22 |
| `scripts` | 2 |
| `(root)` | 1 |
