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
