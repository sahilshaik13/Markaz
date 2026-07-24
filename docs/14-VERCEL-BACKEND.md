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
