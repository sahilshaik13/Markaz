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
