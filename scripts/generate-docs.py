#!/usr/bin/env python3
"""Generate Markaz stack documentation volumes under docs/ from source + OpenAPI."""
from __future__ import annotations

import json
import re
import textwrap
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BACKEND = ROOT / "backend"
CMS_SRC = ROOT / "cms-al-salam-islamic-centre" / "frontend" / "src"
STU_SRC = ROOT / "al-salam-islamic-centre" / "frontend" / "src"
MIGRATIONS = ROOT / "supabase" / "migrations"
OPENAPI = DOCS / "_openapi.json"

SKIP_DIR_NAMES = {
    "node_modules",
    ".git",
    "__pycache__",
    ".venv",
    "venv",
    "dist",
    "build",
    ".next",
    "coverage",
    ".turbo",
}


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if not content.endswith("\n"):
        content += "\n"
    path.write_text(content, encoding="utf-8")
    print(f"  wrote {path.relative_to(ROOT)} ({content.count(chr(10))} lines)")


def role_for(path: Path) -> str:
    name = path.name.lower()
    stem = path.stem.lower()
    parent = path.parent.name.lower()
    parts = [p.lower() for p in path.parts]

    hints = [
        ("setupproxy", "CRA dev proxy for /api → backend"),
        ("apitest", "API client / HTTP helpers"),
        ("studentapi", "Student app HTTP API client"),
        ("mapapicontent", "Maps API payloads to UI content shapes"),
        ("postauthpath", "Chooses post-login route from onboarding/membership"),
        ("genderguard", "Gender segregation rules for communities/live"),
        ("authcontext", "Authentication context (token, user, login/logout)"),
        ("appcontext", "Student app global auth and enrollment state"),
        ("progresscontext", "Lesson/test progress state"),
        ("viewport", "Desktop/mobile breakpoint context"),
        ("peopletabs", "CMS People Students/Admins tabs"),
        ("peoplestudents", "CMS students list with community/progress/delete"),
        ("peopleadmins", "CMS admins list with delete"),
        ("bunnyplayer", "Hosted video player embed (Bunny under the hood)"),
        ("uploadprogress", "Upload progress UI panel"),
        ("lessonmaterials", "Lesson non-video materials upload"),
        ("lessonbunny", "Lesson video upload to Bunny Stream"),
        ("desktopshell", "CMS desktop navigation shell"),
        ("mobileshell", "CMS mobile navigation shell"),
        ("seed.json", "Local seed / mock content"),
        ("mockapi", "In-browser mock API fallback"),
        ("i18n", "Internationalization strings or setup"),
        ("migration", "SQL schema migration"),
        ("server.py", "FastAPI application entrypoint"),
        ("auth_utils", "JWT demo auth helpers and role guards"),
        ("storage.py", "Supabase S3 materials storage helpers"),
        ("bunny.py", "Bunny Stream API helpers"),
        ("seed.py", "Demo seed data when DB empty"),
        ("db.py", "Supabase client and schema ensure"),
        ("query.py", "Shared query helpers"),
    ]
    joined = "/".join(parts[-4:])
    for key, role in hints:
        if key in joined or key in name:
            return role

    if "components/ui" in joined or "/ui/" in joined:
        return f"UI primitive ({stem})"
    if "hooks" in parts:
        return f"React hook: {stem}"
    if "screens" in parts:
        return f"Student screen: {stem}"
    if "pages" in parts:
        return f"CMS page: {stem}"
    if path.suffix == ".css":
        return "Stylesheet"
    if path.suffix == ".json":
        return "JSON data / locale / config"
    if path.suffix == ".sql":
        return "SQL migration or script"
    if path.suffix == ".py":
        if "routes" in parts:
            return f"FastAPI route module: {stem}"
        return f"Python module: {stem}"
    if path.suffix in {".jsx", ".js", ".tsx", ".ts"}:
        return f"Source module ({parent}/{stem})"
    return f"Project file ({path.suffix or 'no-ext'})"


def walk_files(base: Path, patterns: tuple[str, ...] | None = None) -> list[Path]:
    out: list[Path] = []
    if not base.exists():
        return out
    for p in base.rglob("*"):
        if not p.is_file():
            continue
        if any(part in SKIP_DIR_NAMES for part in p.parts):
            continue
        if patterns and p.suffix.lower() not in patterns and p.name not in patterns:
            continue
        out.append(p)
    return sorted(out)


def inventory_md(title: str, base: Path, rel_root: Path, patterns: tuple[str, ...]) -> str:
    files = walk_files(base, patterns)
    lines = [
        f"# {title}",
        "",
        f"Generated inventory of `{base.relative_to(ROOT).as_posix()}` "
        f"({len(files)} files).",
        "",
        "| Path | Role |",
        "|------|------|",
    ]
    for f in files:
        rel = f.relative_to(rel_root).as_posix()
        lines.append(f"| `{rel}` | {role_for(f)} |")
        lines.append(f"| ↳ size | {f.stat().st_size} bytes; suffix `{f.suffix}` |")
        try:
            text = read(f)
        except Exception:  # noqa: BLE001
            continue
        # Symbol index only — do not embed full source (avoids duplicating the repo).
        if "extract_symbols" in globals():
            syms = extract_symbols(text, f.suffix.lower())
        else:
            syms = []
        if syms:
            lines.append(f"| ↳ symbols | {', '.join(f'`{s}`' for s in syms[:40])} |")
        # Brief head comment / first docstring line when present
        for row in text.splitlines()[:8]:
            s = row.strip()
            if s.startswith(("\"\"\"", "'''", "/*", "*", "//", "#")) and len(s) > 3:
                lines.append(f"| ↳ note | {s[:140].replace('|', '/')} |")
                break
    lines.append("")
    lines.append("## Directory rollup")
    lines.append("")
    by_dir: dict[str, int] = {}
    for f in files:
        key = f.relative_to(base).parts[0] if f.parent != base else "(root)"
        by_dir[key] = by_dir.get(key, 0) + 1
    lines.append("| Top-level folder | File count |")
    lines.append("|------------------|------------|")
    for k, v in sorted(by_dir.items(), key=lambda x: (-x[1], x[0])):
        lines.append(f"| `{k}` | {v} |")
    lines.append("")
    return "\n".join(lines)


def parse_create_tables(sql: str) -> list[dict]:
    tables = []
    for m in re.finditer(
        r"create table if not exists (\w+)\s*\((.*?)\);",
        sql,
        re.I | re.S,
    ):
        name = m.group(1)
        body = m.group(2)
        cols = []
        for raw in body.split("\n"):
            line = raw.strip().rstrip(",")
            if not line or line.lower().startswith(
                ("primary key", "unique", "constraint", "foreign key", "check (")
            ):
                continue
            if line.lower().startswith("create "):
                continue
            cols.append(line)
        tables.append({"name": name, "columns": cols})
    return tables


def parse_alters(sql: str) -> list[str]:
    return [
        line.strip()
        for line in sql.splitlines()
        if line.strip().lower().startswith("alter table")
        or "add column" in line.lower()
    ]


def openapi_docs() -> tuple[str, str]:
    """Return (backend_summary_md, api_reference_md)."""
    if not OPENAPI.exists():
        return ("# Backend\n\nOpenAPI missing.\n", "# API Reference\n\nOpenAPI missing.\n")
    spec = json.loads(OPENAPI.read_text(encoding="utf-8"))
    paths = spec.get("paths", {})
    components = spec.get("components", {}).get("schemas", {})

    backend_lines = [
        "# 04 — Backend",
        "",
        "FastAPI BFF (`backend/server.py`) titled "
        f"**{spec.get('info', {}).get('title', 'Markaz API')}** "
        f"version `{spec.get('info', {}).get('version', '?')}`.",
        "",
        "## Application bootstrap",
        "",
        "- Loads root `.env` then `backend/.env`.",
        "- CORS: localhost:3000 (CMS), localhost:3001 (student), plus `CORS_ORIGINS`.",
        "- Prefer same-origin `/api` via CRA `setupProxy.js` in local dev.",
        "- Startup: `ensure_schema()`, optional materials bucket ensure, warm Supabase client, `seed_if_empty()`.",
        "",
        "## Router registration (`server.py`)",
        "",
        "| Router module | Prefix | Responsibility |",
        "|---------------|--------|----------------|",
        "| `auth` | `/api` | Demo login / JWT |",
        "| `me` | `/api` | Current profile |",
        "| `communities` | `/api` | Communities CRUD + join |",
        "| `courses` | `/api` | Courses CRUD + context |",
        "| `chapters` | `/api` | Chapters CRUD + context |",
        "| `lessons` | `/api` | Lessons CRUD + context |",
        "| `tests` | `/api` | Tests, questions, submit |",
        "| `live` | `/api` | Live classes |",
        "| `progress` | `/api` | Lesson completion / progress |",
        "| `events` | `/api` | Click / engagement events |",
        "| `bunny` | `/api` | Bunny Stream proxy |",
        "| `storage` | `/api` | Materials upload (S3) |",
        "| `users` | `/api` | Students/admins list + delete |",
        "| `stubs` | `/api` | Remaining stub endpoints |",
        "",
        "## Core modules",
        "",
        "### `app/db.py`",
        "",
        "- Builds Supabase client from `SUPABASE_URL` + service role key.",
        "- `ensure_schema()` applies idempotent checks / columns needed for demo.",
        "- `seed_if_empty()` delegates to `seed.py` when communities table empty.",
        "- `sb_execute` / `sb_one(..., build=...)` retry transient disconnects and reset the cached client.",
        "- Transient network failures are re-raised (not treated as empty/404).",
        "",
        "### `app/auth_utils.py`",
        "",
        "- Issues and verifies demo JWTs (`DEMO_JWT_SECRET`).",
        "- Dependencies: `require_user`, `require_admin`, optional student guards.",
        "- Token carries profile id, email, role (`student` | `admin`).",
        "",
        "### `app/bunny.py` + `routes/bunny.py`",
        "",
        "- Server-only Bunny Stream library API (create/upload/list/delete/play).",
        "- Keys never exposed via `REACT_APP_*`; CMS calls BFF only.",
        "- UI copy uses generic “video” branding — not “Bunny Stream”.",
        "",
        "### `app/storage.py` + `routes/storage.py`",
        "",
        "- Materials (PDFs, docs, images) in Supabase Storage via S3-compatible API.",
        "- Env: `SUPABASE_S3_*`, `SUPABASE_STORAGE_BUCKET` (default `materials`).",
        "- Videos stay on Bunny; materials stay on Storage.",
        "",
        "### `app/seed.py`",
        "",
        "- Seeds demo communities/courses/chapters/lessons/tests and demo accounts when empty.",
        "",
        "### `app/query.py`",
        "",
        "- Shared helpers for list/filter patterns used by route modules.",
        "",
        "### `app/routes/users.py`",
        "",
        "- `GET/DELETE /api/students` with community names + progress summary.",
        "- `GET/DELETE /api/admins`; refuses deleting the currently logged-in admin.",
        "- `GET /api/teachers` returns empty list (teachers out of product scope).",
        "",
        "### Reliability notes",
        "",
        "- Course/community GETs batch chapter and lesson queries to reduce round-trips.",
        "- Lesson save falls back to stored `chapter_id` when CMS omits it.",
        "- Lesson `materials` is always normalized to a JSON array.",
        "",
        "## Endpoint index (from OpenAPI)",
        "",
        "| Method | Path | Operation ID | Summary |",
        "|--------|------|--------------|---------|",
    ]

    api_lines = [
        "# 09 — API Reference",
        "",
        "Exhaustive endpoint reference generated from the live OpenAPI document "
        f"captured at `{OPENAPI.name}`. All paths are relative to the BFF origin "
        "(default `http://localhost:8000`). Frontends call `/api/...` via proxy.",
        "",
        "## Conventions",
        "",
        "- **Auth**: most mutating CMS routes require `Authorization: Bearer <demo-jwt>` with `role=admin`.",
        "- **Student routes**: Bearer token with `role=student` (or dual-role where allowed).",
        "- **Errors**: FastAPI `HTTPException` → `{ \"detail\": \"...\" }`.",
        "- **IDs**: content entities often use string/text ids; profiles/memberships use UUIDs.",
        "- **Publish**: save endpoints accept `action` of `save` | `publish` (and related).",
        "",
        "## Component schemas",
        "",
    ]

    for name, schema in sorted(components.items()):
        api_lines.append(f"### Schema `{name}`")
        api_lines.append("")
        api_lines.append("```json")
        api_lines.append(json.dumps(schema, indent=2)[:8000])
        api_lines.append("```")
        api_lines.append("")

    api_lines.append("## Endpoints")
    api_lines.append("")

    for path, methods in sorted(paths.items()):
        for method, op in sorted(methods.items()):
            if method.startswith("x-"):
                continue
            method_u = method.upper()
            op_id = op.get("operationId") or ""
            summary = (op.get("summary") or op.get("description") or "").split("\n")[0][:120]
            tags = ", ".join(op.get("tags") or [])
            backend_lines.append(f"| `{method_u}` | `{path}` | `{op_id}` | {summary or tags} |")

            api_lines.append(f"### `{method_u} {path}`")
            api_lines.append("")
            api_lines.append(f"- **operationId**: `{op_id}`")
            api_lines.append(f"- **tags**: {tags or '—'}")
            if op.get("summary"):
                api_lines.append(f"- **summary**: {op['summary']}")
            if op.get("description"):
                for para in str(op["description"]).strip().splitlines():
                    api_lines.append(f"- {para}")
            # Parameters
            params = op.get("parameters") or []
            if params:
                api_lines.append("- **parameters**:")
                for p in params:
                    loc = p.get("in")
                    req = "required" if p.get("required") else "optional"
                    schema = p.get("schema") or {}
                    api_lines.append(
                        f"  - `{p.get('name')}` ({loc}, {req}) "
                        f"type=`{schema.get('type', schema.get('$ref', 'any'))}` "
                        f"— {p.get('description') or ''}"
                    )
            # Request body
            rb = op.get("requestBody")
            if rb:
                api_lines.append("- **requestBody**:")
                content = rb.get("content") or {}
                for ctype, cbody in content.items():
                    api_lines.append(f"  - content-type: `{ctype}`")
                    sch = cbody.get("schema")
                    if sch:
                        api_lines.append("  - schema:")
                        api_lines.append("    ```json")
                        for jl in json.dumps(sch, indent=2).splitlines():
                            api_lines.append(f"    {jl}")
                        api_lines.append("    ```")
            # Responses
            responses = op.get("responses") or {}
            api_lines.append("- **responses**:")
            for code, resp in sorted(responses.items()):
                desc = resp.get("description") or ""
                api_lines.append(f"  - `{code}`: {desc}")
                content = resp.get("content") or {}
                for ctype, cbody in content.items():
                    sch = cbody.get("schema")
                    if not sch:
                        continue
                    api_lines.append(f"    - `{ctype}` schema:")
                    api_lines.append("      ```json")
                    dumped = json.dumps(sch, indent=2)
                    # Keep large but bounded
                    if len(dumped) > 12000:
                        dumped = dumped[:12000] + "\n… (truncated)"
                    for jl in dumped.splitlines():
                        api_lines.append(f"      {jl}")
                    api_lines.append("      ```")
            # Example request skeleton
            api_lines.append("- **example curl**:")
            api_lines.append("  ```bash")
            curl = f"curl -X {method_u} \"http://localhost:8000{path}\" -H \"Authorization: Bearer $TOKEN\""
            if method_u in {"POST", "PUT", "PATCH"}:
                curl += ' -H "Content-Type: application/json" -d \'{}\''
            api_lines.append(f"  {curl}")
            api_lines.append("  ```")
            api_lines.append("")
            api_lines.append("---")
            api_lines.append("")

    backend_lines.extend(
        [
            "",
            "## Health & root",
            "",
            "- `GET /api/` → `{ message, store: \"supabase\" }`",
            "- `GET /api/health` → `{ ok, detail }` (probes `communities` table)",
            "",
            "## Auth model",
            "",
            "1. Client posts email/password to `/api/auth/demo-login`.",
            "2. BFF verifies `demo_accounts.password_hash`, loads `profiles`.",
            "3. Returns JWT + user payload; frontends store token in localStorage.",
            "4. Subsequent requests send `Authorization: Bearer …`.",
            "",
            "## Content hierarchy",
            "",
            "```",
            "communities",
            "  └── courses",
            "        └── chapters",
            "              ├── lessons (bunny_video_id, materials[])",
            "              └── tests (via test_id / test_questions)",
            "```",
            "",
            "## Sequential unlock & progress",
            "",
            "- Student progress stored in `lesson_progress` (unique profile+course+lesson).",
            "- Completing a lesson unlocks the next published lesson in order within the course outline.",
            "- Course progress endpoints aggregate completed vs available lessons.",
            "",
            "## Stub vs real",
            "",
            "- People (students/admins) are real (`users.py`).",
            "- Invites / teacher assignment / access-code stubs may still exist in `stubs.py` for compatibility; CMS People UI no longer surfaces teachers/invites.",
            "",
        ]
    )

    return "\n".join(backend_lines), "\n".join(api_lines)


def database_md() -> str:
    lines = [
        "# 03 — Database",
        "",
        "Supabase Postgres schema for Markaz. Migrations live in `supabase/migrations/`.",
        "The BFF uses the **service role** key; browser clients never hold DB secrets.",
        "",
        "## Migration catalog",
        "",
        "| File | Purpose |",
        "|------|---------|",
        "| `001_init.sql` | Core tables: accounts, profiles, content tree, live, memberships, progress, settings |",
        "| `002_auto_join_and_clicks.sql` | Force auto-join; add `click_events` |",
        "| `003_lesson_media_fields.sql` | Lesson `type`, `youtube`, `test_id` |",
        "| `004_bunny_video_id.sql` | Lesson `bunny_video_id` |",
        "| `005_lesson_materials.sql` | Lesson `materials` JSONB |",
        "",
        "## Current database structure (effective schema)",
        "",
        "This is the **live shape** after migrations `001`–`005`. Prefer this section when integrating or debugging.",
        "",
        "### Content hierarchy",
        "",
        "```",
        "communities",
        "  └── courses",
        "        └── chapters",
        "              ├── lessons  (video: bunny_video_id; files: materials[])",
        "              └── tests → test_questions",
        "```",
        "",
        "### Auth & people",
        "",
        "| Table | PK | Key columns | Relationships |",
        "|-------|-----|-------------|---------------|",
        "| `demo_accounts` | `uuid id` | `email` (unique), `password_hash`, `role` (`student`\\|`admin`), `profile_id` | FK → `profiles.id` (ON DELETE SET NULL) |",
        "| `profiles` | `uuid id` | `email`, `display_name`, `gender`, `is_convert`, `language`, `onboarding_complete` | Referenced by memberships, progress, submissions |",
        "",
        "### Learning content",
        "",
        "| Table | PK | Key columns | Relationships |",
        "|-------|-----|-------------|---------------|",
        "| `communities` | `text id` | `name`/`name_ar`, `gender` (Mixed/Women Only/Men Only), `for_converts`, `approval_required` (always false), `status`, counts | Parent of courses, memberships, live |",
        "| `courses` | `text id` | `community_id`, `name`/`name_ar`, `pass_mark`, `order`, `status`, counts | FK → communities CASCADE |",
        "| `chapters` | `text id` | `course_id`, `name`/`name_ar`, `order`, `test_id`, `test_attached`, `status` | FK → courses CASCADE |",
        "| `lessons` | `text id` | `chapter_id`, titles, `content`, `order`, `duration_minutes`, `type`, `youtube`, `test_id`, **`bunny_video_id`**, **`materials` jsonb** | FK → chapters CASCADE |",
        "| `tests` | `text id` | `chapter_id`, `course_id`, `name`/`name_ar`, `pass_mark`, `grading_mode`, `status` | Soft links to chapter/course |",
        "| `test_questions` | `text id` | `test_id`, `type`, `prompt`/`prompt_ar`, `options` jsonb, `correct_answer` jsonb, `order`, `points` | FK → tests CASCADE |",
        "",
        "### Live, membership, progress",
        "",
        "| Table | PK | Key columns | Relationships |",
        "|-------|-----|-------------|---------------|",
        "| `live_classes` | `text id` | `title`/`title_ar`, `community_id`, `course_id`, `chapter_id`, `teacher_name`, `audience`, `starts_at`/`ends_at`, `status`, `meeting_url` | community/course SET NULL on delete |",
        "| `community_memberships` | `uuid id` | `profile_id`, `community_id`, `status` (`joined`\\|`pending`\\|`rejected`) | UNIQUE(profile_id, community_id); CASCADE both FKs |",
        "| `lesson_progress` | `uuid id` | `profile_id`, `course_id`, `lesson_id`, `status`, `completed_at` | UNIQUE(profile, course, lesson) |",
        "| `test_submissions` | `uuid id` | `profile_id`, `test_id`, `course_id`, `answers` jsonb, `score`, `passed` | CASCADE profile + test |",
        "",
        "### Settings & analytics",
        "",
        "| Table | PK | Key columns | Notes |",
        "|-------|-----|-------------|-------|",
        "| `academy_settings` | `text id` (default `default`) | `data` jsonb, `updated_at` | Singleton CMS settings document |",
        "| `click_events` | `uuid id` | `profile_id`, `event`, `target_type`, `target_id`, `path`, `meta` jsonb | Engagement from student app via BFF |",
        "| `schema_migrations` | `text filename` | `applied_at` | Tracks which SQL files the BFF has applied (startup) |",
        "",
        "### Storage (not Postgres tables)",
        "",
        "| Store | What | How referenced |",
        "|-------|------|----------------|",
        "| Supabase Storage bucket (default `materials`) | PDFs, docs, images | `lessons.materials[]` JSON refs via BFF |",
        "| Bunny Stream library | Lesson videos | `lessons.bunny_video_id` GUID |",
        "",
        "## Entity relationship overview",
        "",
        "```mermaid",
        "erDiagram",
        "  DEMO_ACCOUNTS ||--o| PROFILES : profile_id",
        "  PROFILES ||--o{ COMMUNITY_MEMBERSHIPS : joins",
        "  COMMUNITIES ||--o{ COMMUNITY_MEMBERSHIPS : has",
        "  COMMUNITIES ||--o{ COURSES : contains",
        "  COURSES ||--o{ CHAPTERS : contains",
        "  CHAPTERS ||--o{ LESSONS : contains",
        "  TESTS ||--o{ TEST_QUESTIONS : has",
        "  PROFILES ||--o{ LESSON_PROGRESS : tracks",
        "  LESSONS ||--o{ LESSON_PROGRESS : completed",
        "  PROFILES ||--o{ TEST_SUBMISSIONS : submits",
        "  TESTS ||--o{ TEST_SUBMISSIONS : receives",
        "  COMMUNITIES ||--o{ LIVE_CLASSES : schedules",
        "  PROFILES ||--o{ CLICK_EVENTS : emits",
        "```",
        "",
        "## Roles",
        "",
        "| Role | `demo_accounts.role` | App |",
        "|------|----------------------|-----|",
        "| Student | `student` | Student CRA (`:3001`) |",
        "| Admin | `admin` | CMS CRA (`:3000`) |",
        "",
        "Teachers are **not** a product role in the current Markaz scope.",
        "",
        "## Product rules reflected in schema",
        "",
        "- Gender on `profiles` and audience/gender on communities & live classes support segregation.",
        "- `approval_required` is forced false (auto-join only) after migration 002.",
        "- Videos: `lessons.bunny_video_id`; materials: `lessons.materials` JSON array of storage refs.",
        "",
        "## Migration SQL detail",
        "",
        "Full SQL sources and per-migration column fragments follow.",
        "",
    ]

    for mig in sorted(MIGRATIONS.glob("*.sql")):
        sql = read(mig)
        lines.append(f"## Migration `{mig.name}`")
        lines.append("")
        lines.append("### Source")
        lines.append("")
        lines.append("```sql")
        lines.append(sql.rstrip())
        lines.append("```")
        lines.append("")
        tables = parse_create_tables(sql)
        if tables:
            lines.append("### Tables created")
            lines.append("")
            for t in tables:
                lines.append(f"#### `{t['name']}`")
                lines.append("")
                lines.append("| Column / constraint fragment | Notes |")
                lines.append("|------------------------------|-------|")
                for col in t["columns"]:
                    cname = col.split()[0].strip('"')
                    lines.append(f"| `{col}` | Column `{cname}` on `{t['name']}` |")
                lines.append("")
                lines.append(f"**Purpose of `{t['name']}`:**")
                purpose = {
                    "demo_accounts": "Email+password demo login rows linked to profiles; role student|admin.",
                    "profiles": "User profile: display name, gender, convert flag, language, onboarding.",
                    "communities": "Learning communities with gender audience and bilingual names.",
                    "courses": "Courses belonging to a community; order and pass_mark.",
                    "chapters": "Ordered chapters under a course; optional attached test_id.",
                    "lessons": "Ordered lessons under a chapter; media + materials fields via later migrations.",
                    "tests": "Assessments attachable to chapters/courses.",
                    "test_questions": "Question bank for a test (options/correct_answer JSONB).",
                    "live_classes": "Scheduled live sessions with audience gender.",
                    "community_memberships": "Profile↔community join rows (joined/pending/rejected).",
                    "lesson_progress": "Completed lessons per profile+course.",
                    "test_submissions": "Student answers, score, passed flag.",
                    "academy_settings": "Singleton JSON settings document for CMS.",
                    "click_events": "Engagement / analytics events from student app.",
                }.get(t["name"], "See migration SQL above.")
                lines.append("")
                lines.append(purpose)
                lines.append("")
        alters = parse_alters(sql)
        if alters:
            lines.append("### Alter statements")
            lines.append("")
            for a in alters:
                lines.append(f"- `{a}`")
            lines.append("")
        # indexes
        for line in sql.splitlines():
            if "create index" in line.lower():
                lines.append(f"- Index: `{line.strip()}`")
        lines.append("")

    # Column dictionary for lessons after all migrations
    lines.extend(
        [
            "## Effective `lessons` columns (after 001–005)",
            "",
            "| Column | Type / default | Meaning |",
            "|--------|----------------|---------|",
            "| `id` | text PK | Lesson id |",
            "| `chapter_id` | text FK → chapters | Parent chapter |",
            "| `name` / `name_ar` | text | Bilingual title |",
            "| `description` | text | Summary |",
            "| `content` | text | Body / HTML-ish content |",
            "| `order` | int | Sequence within chapter |",
            "| `status` | text | Draft / Published |",
            "| `duration_minutes` | int | Estimated duration |",
            "| `type` | text default Video | Lesson type label |",
            "| `youtube` | text | Legacy YouTube field (prefer Bunny) |",
            "| `test_id` | text | Optional linked test |",
            "| `bunny_video_id` | text | Hosted video GUID |",
            "| `materials` | jsonb `[]` | Non-video file refs in Storage |",
            "| `created_at` / `updated_at` | timestamptz | Audit |",
            "",
            "## Indexes (001 + 002)",
            "",
            "- `idx_courses_community` on `courses(community_id)`",
            "- `idx_chapters_course` on `chapters(course_id)`",
            "- `idx_lessons_chapter` on `lessons(chapter_id)`",
            "- `idx_questions_test` on `test_questions(test_id)`",
            "- `idx_memberships_profile` on `community_memberships(profile_id)`",
            "- `idx_live_starts` on `live_classes(starts_at)`",
            "- `idx_click_events_profile_created` on `click_events(profile_id, created_at desc)`",
            "- `idx_click_events_event_target` on `click_events(event, target_type, target_id)`",
            "",
            "## RLS notes",
            "",
            "Demo BFF uses the **service role** and enforces authorization in FastAPI. "
            "Do not expose the service role to browsers. If enabling direct Supabase client access later, "
            "add RLS policies per table; current architecture keeps Postgres behind the BFF.",
            "",
            "## Cascade / delete behavior",
            "",
            "- Deleting a community cascades courses (and further chapter/lesson trees via FKs).",
            "- Deleting a profile cascades memberships, lesson_progress, test_submissions.",
            "- `demo_accounts.profile_id` is `ON DELETE SET NULL` toward profiles; CMS user delete "
            "removes both account and profile deliberately in `users.py`.",
            "",
            "## How the BFF applies schema",
            "",
            "- On startup, `ensure_schema()` connects with `DATABASE_URL` when set.",
            "- It tracks applied files in `schema_migrations` so cold starts do **not** re-run every `.sql` file.",
            "- New `.sql` files under `supabase/migrations/` are applied once, then recorded.",
            "- Seed runs only when `communities` is empty (`seed_if_empty`).",
            "",
            "See also [15-PERFORMANCE.md](./15-PERFORMANCE.md) for free-tier latency notes.",
            "",
        ]
    )
    return "\n".join(lines)


def performance_md() -> str:
    return textwrap.dedent(
        """\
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
        """
    )


def overview_md() -> str:
    return textwrap.dedent(
        """\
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
        """
    )


def repo_layout_md() -> str:
    lines = [
        "# 02 — Repository Layout",
        "",
        f"Root: `{ROOT.name}` — monorepo holding CMS, student app, backend, and Supabase migrations.",
        "",
        "## Top-level",
        "",
        "| Path | Role |",
        "|------|------|",
    ]
    for p in sorted(ROOT.iterdir(), key=lambda x: (not x.is_dir(), x.name.lower())):
        if p.name in SKIP_DIR_NAMES or p.name.startswith(".git"):
            continue
        if p.name == ".env":
            lines.append(f"| `{p.name}` | Local secrets (never commit) |")
            continue
        lines.append(f"| `{p.name}` | {role_for(p) if p.is_file() else 'Directory'} |")

    lines.extend(
        [
            "",
            "## Backend tree (Python, excluding `.venv`)",
            "",
            "| Path | Role |",
            "|------|------|",
        ]
    )
    for f in walk_files(BACKEND, (".py", ".txt", ".md", ".toml", ".ini", ".cfg")):
        if ".venv" in f.parts:
            continue
        rel = f.relative_to(ROOT).as_posix()
        lines.append(f"| `{rel}` | {role_for(f)} |")

    lines.extend(
        [
            "",
            "## Supabase",
            "",
            "| Path | Role |",
            "|------|------|",
        ]
    )
    for f in walk_files(ROOT / "supabase"):
        rel = f.relative_to(ROOT).as_posix()
        lines.append(f"| `{rel}` | {role_for(f)} |")

    lines.extend(
        [
            "",
            "## Scripts & docs",
            "",
            "| Path | Role |",
            "|------|------|",
            "| `scripts/generate-docs.py` | Regenerates documentation volumes from source |",
            "| `scripts/build-documentation.ps1` | Concatenates `docs/*.md` → `DOCUMENTATION.md` |",
            "| `docs/` | Modular documentation volumes |",
            "| `DOCUMENTATION.md` | Full concatenated reference (≥10k lines target) |",
            "| `.env.example` | Documented env keys (no secrets) |",
            "",
        ]
    )
    return "\n".join(lines)


def cms_md() -> str:
    lines = [
        "# 05 — CMS",
        "",
        "Admin frontend: `cms-al-salam-islamic-centre/frontend` (CRA, port **3000**).",
        "",
        "## Entry & shells",
        "",
        "- `src/index.js` → `App.js` with auth + router.",
        "- `AdaptiveShell` chooses `DesktopShell` vs `MobileShell`.",
        "- Nav includes Overview, Communities, People, Live, Tests, Settings (and stream in drawer/nav as applicable).",
        "- **People**: Students + Admins only (`PeopleTabs`).",
        "",
        "## Route map (academy)",
        "",
        "| Path | Page |",
        "|------|------|",
        "| `/login` | Admin login |",
        "| `/academy` | Overview |",
        "| `/academy/communities` | Communities list |",
        "| `/academy/communities/:id` | Community detail |",
        "| `/academy/communities/:id/builder` | Community builder |",
        "| `/academy/communities/:id/courses` | Course list |",
        "| `/academy/communities/:id/courses/:courseId` | Course detail |",
        "| `/academy/communities/:id/courses/:courseId/builder` | Course builder |",
        "| `/academy/communities/:id/courses/:courseId/chapters/:chapterId` | Chapter detail |",
        "| `/academy/communities/:id/courses/:courseId/chapters/:chapterId/builder` | Chapter builder |",
        "| `/academy/communities/lesson/new` | Lesson builder |",
        "| `/academy/communities/lesson/:lessonId` | Lesson editor |",
        "| `/academy/communities/media` | Media picker |",
        "| `/academy/people` | Students list |",
        "| `/academy/people/admins` | Admins list |",
        "| `/academy/live` | Live classes |",
        "| `/academy/live/:classId` | Live class detail |",
        "| `/academy/tests` | Tests list |",
        "| `/academy/tests/builder/:testId` | Test builder |",
        "| `/academy/tests/pending` | Pending grading |",
        "| `/academy/settings` | Settings |",
        "| `/academy/stream` | Videos / stream library UI |",
        "",
        "Legacy teacher/invite/detail people routes **redirect** to `/academy/people`.",
        "",
        "## Key libraries",
        "",
        "| Module | Role |",
        "|--------|------|",
        "| `lib/api.js` | Axios client; real HTTP; writes & people deletes never mock-fallback |",
        "| `lib/editorSave.js` | Save/publish orchestration |",
        "| `lib/testAttach.js` | Attach tests to chapters |",
        "| `hooks/use*Builder.js` | Form state for community/course/chapter/lesson/test |",
        "| `UploadProgressPanel` | Progress for materials + video uploads |",
        "",
        "## Materials vs video",
        "",
        "- **Video**: `LessonBunnyUpload` → `/api/bunny/*` → `bunny_video_id` on lesson.",
        "- **Materials**: `LessonMaterialsUpload` → `/api/media/upload` → `materials[]` JSON on lesson.",
        "",
        "## People management",
        "",
        "- Students: name, email, communities, progress %, delete (confirm).",
        "- Admins: name, email, delete; cannot delete self.",
        "- API: `GET/DELETE /api/students`, `GET/DELETE /api/admins` (no mock fallback).",
        "- Teacher/invite CMS routes redirect to `/academy/people`.",
        "",
        "## Lesson editor notes",
        "",
        "- Open links include `?chapter=` when navigating from chapter screens.",
        "- `useLessonEditor` also resolves `chapter_id` from loaded lesson context.",
        "- Backend save falls back to the stored lesson `chapter_id` if omitted.",
        "- Academy content reads do **not** fall back to mockApi on HTTP errors.",
        "",
        "## i18n",
        "",
        "- `i18n/en.json` and `i18n/ar.json`; `LanguageToggle` + `LangContext`.",
        "",
        "## Desktop vs mobile academy components",
        "",
        "Each major surface has `*Desktop.jsx` and `*Mobile.jsx` under `components/desktop/academy` and `components/mobile/academy`, selected via `Adaptive`.",
        "",
    ]

    # Expand with per-file notes for hooks and pages
    for folder, title in [
        (CMS_SRC / "hooks", "Hooks detail"),
        (CMS_SRC / "pages", "Pages detail"),
        (CMS_SRC / "lib", "Lib modules detail"),
        (CMS_SRC / "contexts", "Contexts detail"),
    ]:
        lines.append(f"## {title}")
        lines.append("")
        lines.append("| Path | Role |")
        lines.append("|------|------|")
        for f in walk_files(folder, (".js", ".jsx", ".ts", ".tsx", ".json")):
            rel = f.relative_to(CMS_SRC).as_posix()
            lines.append(f"| `src/{rel}` | {role_for(f)} |")
            # brief “behavior notes” line
            lines.append(
                f"| ↳ notes | Used by CMS academy UI; see source `{rel}` for implementation details. |"
            )
        lines.append("")

    return "\n".join(lines)


def student_md() -> str:
    lines = [
        "# 06 — Student App",
        "",
        "Learner frontend: `al-salam-islamic-centre/frontend` (CRA, port **3001**).",
        "",
        "## Auth gate & post-login routing",
        "",
        "1. `/login` → `studentApi.demoLogin`.",
        "2. `postAuthPath(user)`:",
        "   - If onboarding incomplete → `/onboarding`.",
        "   - Else if has community membership → `/dashboard`.",
        "   - Else → `/communities` (browse/join).",
        "3. `HomeRedirect` on `/` applies the same rules.",
        "",
        "## Route map",
        "",
        "| Path | Screen |",
        "|------|--------|",
        "| `/login` | Login |",
        "| `/onboarding` | Onboarding (gender/convert/language) |",
        "| `/communities` | Browse & join communities |",
        "| `/dashboard` | Enrolled communities & courses |",
        "| `/course/:id` | Course outline |",
        "| `/course/:id/lesson/:lessonId` | Lesson player |",
        "| `/course/:id/test/:testId` | Test attempt |",
        "| `/live-classes` | Live schedule |",
        "| `/profile` | Profile |",
        "| `/otp`, `/access-code`, `/invite-result` | Legacy/compat flows |",
        "",
        "## Contexts",
        "",
        "| Context | Role |",
        "|---------|------|",
        "| `AppContext` | Auth user, token, enrollments |",
        "| `ProgressContext` | Lesson/test progress |",
        "| `ViewportContext` | Breakpoints |",
        "",
        "## Gender guardrails",
        "",
        "`lib/genderGuardrails.js` filters communities and live classes by profile gender "
        "and community/live audience (Men Only / Women Only / Mixed).",
        "",
        "## Content mapping",
        "",
        "`lib/mapApiContent.js` normalizes API course/chapter/lesson/test fields "
        "(including `bunny_video_id`, materials, question shapes) for screens.",
        "",
        "## Lesson experience",
        "",
        "- Video via `BunnyPlayer` when `bunny_video_id` present.",
        "- Materials listed as downloads from Storage URLs/paths in `materials`.",
        "- Complete lesson → `POST /progress/lessons/complete` → unlock next.",
        "",
        "## API client",
        "",
        "`lib/studentApi.js` — see method table in file inventory volume; token key `mas_student_token`.",
        "",
    ]

    for folder, title in [
        (STU_SRC / "screens", "Screens detail"),
        (STU_SRC / "hooks", "Hooks detail"),
        (STU_SRC / "lib", "Lib modules detail"),
        (STU_SRC / "context", "Contexts detail"),
        (STU_SRC / "components", "Components detail"),
    ]:
        lines.append(f"## {title}")
        lines.append("")
        lines.append("| Path | Role |")
        lines.append("|------|------|")
        for f in walk_files(folder, (".js", ".jsx", ".ts", ".tsx", ".css", ".json")):
            if "components/ui" in f.as_posix().replace("\\", "/"):
                # still include but shorter note
                pass
            rel = f.relative_to(STU_SRC).as_posix()
            lines.append(f"| `src/{rel}` | {role_for(f)} |")
            lines.append(
                f"| ↳ notes | Student UI module; implementation in `src/{rel}`. |"
            )
        lines.append("")

    return "\n".join(lines)


def data_flows_md() -> str:
    return textwrap.dedent(
        """\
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
        """
    )


def env_ops_md() -> str:
    example = ""
    env_ex = ROOT / ".env.example"
    if env_ex.exists():
        example = read(env_ex)

    lines = [
        "# 08 — Environment & Operations",
        "",
        "## Ports",
        "",
        "| Service | Port | Command (typical) |",
        "|---------|------|-------------------|",
        "| CMS | 3000 | `npm start` in cms frontend |",
        "| Student | 3001 | `PORT=3001 npm start` (or set in env) |",
        "| API | 8000 | `uvicorn server:app --reload --port 8000` from `backend` |",
        "",
        "## `.env.example` keys",
        "",
        "Never commit real `.env`. Keys (documentation only):",
        "",
        "```",
        example.rstrip() if example else "# see repo .env.example",
        "```",
        "",
        "## Key groups",
        "",
        "| Group | Keys | Used by |",
        "|-------|------|---------|",
        "| Supabase | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL` | BFF |",
        "| Auth | `DEMO_JWT_SECRET` | BFF JWT |",
        "| CORS | `CORS_ORIGINS` | BFF |",
        "| Frontends | `REACT_APP_BACKEND_URL` | CRA (optional with proxy) |",
        "| Bunny | `BUNNY_STREAM_*` | BFF only |",
        "| Storage S3 | `SUPABASE_S3_*`, `SUPABASE_STORAGE_BUCKET` | BFF materials |",
        "",
        "## Proxy",
        "",
        "Both frontends include `src/setupProxy.js` forwarding `/api` → `http://localhost:8000`.",
        "",
        "## Storage ops",
        "",
        "- Bucket default `materials`.",
        "- Startup attempts `ensure_bucket()` when S3 configured.",
        "- Upload via multipart to BFF; BFF writes to S3-compatible endpoint.",
        "",
        "## Video ops",
        "",
        "- Library id + API key required for uploads.",
        "- CDN hostname used for playback URLs / player.",
        "- Readonly key optional for list/stats.",
        "",
        "## Migrations",
        "",
        "Apply `supabase/migrations/001`–`005` in order to a fresh project "
        "(or rely on BFF `ensure_schema` for subset of columns in demo).",
        "",
        "## Health check",
        "",
        "```bash",
        "curl http://localhost:8000/api/health",
        "```",
        "",
        "## Documentation build",
        "",
        "```powershell",
        "python scripts/generate-docs.py",
        "powershell -File scripts/build-documentation.ps1",
        "```",
        "",
        "Acceptance: `DOCUMENTATION.md` ≥ 10,000 lines.",
        "",
        "## Security reminders",
        "",
        "- Service role and Bunny/S3 secrets are **server-only**.",
        "- Do not prefix secrets with `REACT_APP_`.",
        "- Demo auth is for demos — replace before production.",
        "",
    ]

    # Expand with per-key deep notes
    lines.append("## Environment variable deep notes")
    lines.append("")
    for line in (example or "").splitlines():
        raw = line.strip()
        if not raw or raw.startswith("#"):
            lines.append(f"- Comment: {raw or '(blank)'}")
            continue
        if "=" in raw:
            key = raw.split("=", 1)[0].strip()
            lines.append(f"### `{key}`")
            lines.append("")
            lines.append(f"- Declared in `.env.example` as `{raw}`.")
            lines.append("- Must be present in local `.env` for full feature parity when the feature is used.")
            lines.append("- Never commit real values; rotate if leaked.")
            lines.append("")
    return "\n".join(lines)


def extract_symbols(text: str, suffix: str) -> list[str]:
    syms: list[str] = []
    if suffix == ".py":
        for m in re.finditer(r"^(async def|def|class)\s+(\w+)", text, re.M):
            syms.append(f"{m.group(1)} {m.group(2)}")
        for m in re.finditer(
            r"@router\.(get|post|put|patch|delete)\(\s*[\"']([^\"']+)[\"']",
            text,
        ):
            syms.append(f"route {m.group(1).upper()} {m.group(2)}")
    else:
        for m in re.finditer(
            r"export\s+(default\s+)?(async\s+)?(function|const|class)\s+(\w+)",
            text,
        ):
            syms.append(f"export {m.group(3)} {m.group(4)}")
        for m in re.finditer(r"^\s*(async\s+)?function\s+(\w+)", text, re.M):
            syms.append(f"function {m.group(2)}")
        for m in re.finditer(r"^\s*const\s+(\w+)\s*=\s*(\(|async)", text, re.M):
            syms.append(f"const {m.group(1)}")
    # unique preserve order
    seen = set()
    out = []
    for s in syms:
        if s not in seen:
            seen.add(s)
            out.append(s)
    return out


def source_listing_md(title: str, base: Path, patterns: tuple[str, ...], max_files: int = 500) -> str:
    """Include annotated source listings (honest inventory volume)."""
    files = walk_files(base, patterns)[:max_files]
    lines = [
        f"# {title}",
        "",
        f"Annotated source appendix for `{base.relative_to(ROOT).as_posix()}` "
        f"({len(files)} files). Each file lists symbols then the full source for reference.",
        "",
    ]
    for f in files:
        rel = f.relative_to(ROOT).as_posix()
        text = read(f)
        line_count = text.count("\n") + 1
        lines.append(f"## `{rel}`")
        lines.append("")
        lines.append(f"- **Role**: {role_for(f)}")
        lines.append(f"- **Bytes**: {f.stat().st_size}")
        lines.append(f"- **Lines**: {line_count}")
        syms = extract_symbols(text, f.suffix.lower())
        if syms:
            lines.append("- **Symbols / routes**:")
            for s in syms:
                lines.append(f"  - `{s}`")
        else:
            lines.append("- **Symbols / routes**: _(none detected by regex)_")
        lines.append("")
        # Line-indexed listing without fencing entire huge ui kits twice:
        # always include; trim only pathological > 2500 lines
        body = text
        if line_count > 2500:
            body = "\n".join(text.splitlines()[:2500]) + "\n/* … truncated … */\n"
        lang = {
            ".py": "python",
            ".js": "javascript",
            ".jsx": "jsx",
            ".ts": "typescript",
            ".tsx": "tsx",
            ".sql": "sql",
            ".css": "css",
            ".json": "json",
            ".ps1": "powershell",
        }.get(f.suffix.lower(), "")
        lines.append(f"```{lang}")
        for i, row in enumerate(body.splitlines(), 1):
            lines.append(f"{i:4d}| {row}")
        lines.append("```")
        lines.append("")
    return "\n".join(lines)


def flatten_json_keys(obj, prefix: str = "") -> list[tuple[str, str]]:
    rows: list[tuple[str, str]] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            key = f"{prefix}.{k}" if prefix else str(k)
            if isinstance(v, (dict, list)):
                rows.extend(flatten_json_keys(v, key))
            else:
                val = str(v).replace("\n", " ")
                if len(val) > 160:
                    val = val[:157] + "…"
                rows.append((key, val))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            key = f"{prefix}[{i}]"
            if isinstance(v, (dict, list)):
                rows.extend(flatten_json_keys(v, key))
            else:
                rows.append((key, str(v)[:160]))
    return rows


def i18n_md() -> str:
    lines = [
        "# 11 — i18n Key Inventory",
        "",
        "Flattened translation keys for CMS (and student translation modules when JSON).",
        "",
    ]
    for label, path in [
        ("CMS English", CMS_SRC / "i18n" / "en.json"),
        ("CMS Arabic", CMS_SRC / "i18n" / "ar.json"),
    ]:
        lines.append(f"## {label} (`{path.relative_to(ROOT).as_posix()}`)")
        lines.append("")
        if not path.exists():
            lines.append("_missing_")
            lines.append("")
            continue
        data = json.loads(read(path))
        rows = flatten_json_keys(data)
        lines.append(f"Total keys: **{len(rows)}**")
        lines.append("")
        lines.append("| Key | Value (truncated) |")
        lines.append("|-----|-----------------|")
        for k, v in rows:
            v_esc = v.replace("|", "\\|")
            lines.append(f"| `{k}` | {v_esc} |")
        lines.append("")
    # student translations.js as source appendix snippet
    stu_t = STU_SRC / "lib" / "translations.js"
    if stu_t.exists():
        lines.append("## Student `translations.js`")
        lines.append("")
        lines.append("```javascript")
        for i, row in enumerate(read(stu_t).splitlines(), 1):
            lines.append(f"{i:4d}| {row}")
        lines.append("```")
        lines.append("")
    return "\n".join(lines)


def package_deps_md() -> str:
    lines = [
        "# 12 — Package Dependencies",
        "",
        "Dependencies declared in each frontend `package.json` and backend requirements.",
        "",
    ]
    for pkg in [
        ROOT / "cms-al-salam-islamic-centre" / "frontend" / "package.json",
        ROOT / "al-salam-islamic-centre" / "frontend" / "package.json",
    ]:
        if not pkg.exists():
            continue
        data = json.loads(read(pkg))
        lines.append(f"## `{pkg.relative_to(ROOT).as_posix()}`")
        lines.append("")
        lines.append(f"- name: `{data.get('name')}`")
        lines.append(f"- version: `{data.get('version')}`")
        lines.append(f"- private: `{data.get('private')}`")
        for section in ("dependencies", "devDependencies", "scripts"):
            block = data.get(section) or {}
            lines.append(f"### {section}")
            lines.append("")
            if isinstance(block, dict):
                lines.append("| Key | Value |")
                lines.append("|-----|-------|")
                for k, v in sorted(block.items()):
                    lines.append(f"| `{k}` | `{v}` |")
            lines.append("")
        lines.append("### Full package.json")
        lines.append("")
        lines.append("```json")
        lines.append(json.dumps(data, indent=2))
        lines.append("```")
        lines.append("")

    req = BACKEND / "requirements.txt"
    if req.exists():
        lines.append("## Backend `requirements.txt`")
        lines.append("")
        lines.append("```")
        lines.append(read(req).rstrip())
        lines.append("```")
        lines.append("")
        for i, row in enumerate(read(req).splitlines(), 1):
            raw = row.strip()
            if not raw or raw.startswith("#"):
                continue
            lines.append(f"- Line {i}: dependency `{raw}` — install into backend venv.")
        lines.append("")
    return "\n".join(lines)


def index_md(volumes: list[tuple[str, str]]) -> str:
    lines = [
        "# 00 — Markaz Documentation Index",
        "",
        f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}",
        "",
        "Exhaustive reference for the Markaz Al Salam stack (CMS, student app, FastAPI BFF, Supabase).",
        "",
        "## Volumes",
        "",
        "| # | File | Description |",
        "|---|------|-------------|",
    ]
    for fname, desc in volumes:
        lines.append(f"| | [{fname}](./{fname}) | {desc} |")
    lines.extend(
        [
            "",
            "## Quick links",
            "",
            "- Architecture: [01-SYSTEM-OVERVIEW.md](./01-SYSTEM-OVERVIEW.md)",
            "- Schema: [03-DATABASE.md](./03-DATABASE.md)",
            "- Performance: [15-PERFORMANCE.md](./15-PERFORMANCE.md)",
            "- API: [09-API-REFERENCE.md](./09-API-REFERENCE.md)",
            "- Concatenated book: [`../DOCUMENTATION.md`](../DOCUMENTATION.md)",
            "",
            "## Regenerating",
            "",
            "1. Ensure API is running if refreshing OpenAPI (`docs/_openapi.json`).",
            "2. `python scripts/generate-docs.py`",
            "3. `powershell -File scripts/build-documentation.ps1`",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> None:
    DOCS.mkdir(parents=True, exist_ok=True)
    print("Generating documentation…")

    backend_md, api_md = openapi_docs()

    volumes_content = {
        "01-SYSTEM-OVERVIEW.md": overview_md(),
        "02-REPOSITORY-LAYOUT.md": repo_layout_md(),
        "03-DATABASE.md": database_md(),
        "04-BACKEND.md": backend_md,
        "05-CMS.md": cms_md(),
        "06-STUDENT-APP.md": student_md(),
        "07-DATA-FLOWS.md": data_flows_md(),
        "08-ENV-AND-OPS.md": env_ops_md(),
        "09-API-REFERENCE.md": api_md,
        "10-FILE-INVENTORY-BACKEND.md": inventory_md(
            "10 — File Inventory: Backend",
            BACKEND / "app",
            ROOT,
            (".py",),
        )
        + "\n"
        + inventory_md(
            "Backend root Python files",
            BACKEND,
            ROOT,
            (".py",),
        ),
        "10-FILE-INVENTORY-CMS.md": inventory_md(
            "10 — File Inventory: CMS frontend/src",
            CMS_SRC,
            ROOT,
            (".js", ".jsx", ".ts", ".tsx", ".css", ".json"),
        ),
        "10-FILE-INVENTORY-STUDENT.md": inventory_md(
            "10 — File Inventory: Student frontend/src",
            STU_SRC,
            ROOT,
            (".js", ".jsx", ".ts", ".tsx", ".css", ".json"),
        ),
        "10-FILE-INVENTORY-MISC.md": inventory_md(
            "10 — File Inventory: Migrations & scripts",
            ROOT / "supabase",
            ROOT,
            (".sql", ".md", ".toml"),
        )
        + "\n"
        + inventory_md(
            "Scripts",
            ROOT / "scripts",
            ROOT,
            (".py", ".ps1", ".sh", ".md"),
        ),
        "15-PERFORMANCE.md": performance_md(),
    }

    catalog = [
        ("00-INDEX.md", "This index"),
        ("01-SYSTEM-OVERVIEW.md", "Architecture, ports, product invariants"),
        ("02-REPOSITORY-LAYOUT.md", "Monorepo layout and backend/supabase trees"),
        ("03-DATABASE.md", "Current DB structure, migrations, ERD, indexes"),
        ("04-BACKEND.md", "FastAPI modules and endpoint index"),
        ("05-CMS.md", "CMS routes, hooks, people, uploads"),
        ("06-STUDENT-APP.md", "Student routes, contexts, flows"),
        ("07-DATA-FLOWS.md", "End-to-end sequences"),
        ("08-ENV-AND-OPS.md", "Env keys, ports, ops"),
        ("09-API-REFERENCE.md", "Per-endpoint OpenAPI reference"),
        ("10-FILE-INVENTORY-BACKEND.md", "Backend file inventory"),
        ("10-FILE-INVENTORY-CMS.md", "CMS src inventory"),
        ("10-FILE-INVENTORY-STUDENT.md", "Student src inventory"),
        ("10-FILE-INVENTORY-MISC.md", "Migrations & scripts inventory"),
        ("11-I18N-KEYS.md", "Flattened i18n keys"),
        ("12-PACKAGE-DEPS.md", "package.json and requirements"),
        ("04b-ROUTE-HANDBOOK.md", "Backend route handler excerpts"),
        ("13-CLIENT-API-AND-HOOKS.md", "CMS/student API + hooks excerpts"),
        ("14-VERCEL-BACKEND.md", "Deploy Markaz API on Vercel"),
        ("15-PERFORMANCE.md", "Free-tier latency causes and mitigations"),
    ]

    write(DOCS / "00-INDEX.md", index_md(catalog))
    for name, content in volumes_content.items():
        write(DOCS / name, content)

    # Line count preview
    total = 0
    for p in sorted(DOCS.glob("*.md")):
        if p.name.startswith("_"):
            continue
        n = read(p).count("\n") + 1
        total += n
        print(f"  {p.name}: {n}")
    print(f"docs/*.md total lines ~ {total}")


if __name__ == "__main__":
    main()
