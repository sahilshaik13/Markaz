# Markaz keepalive (Vercel Cron) — **fallback only**

Primary keepalive is the **GitHub Actions** workflow
[`.github/workflows/keepalive.yml`](../.github/workflows/keepalive.yml)
(every ~8 minutes → Supabase REST + FastAPI `/api/health`).

This Vercel project remains as a **documented fallback** because Vercel Hobby
allows at most **one cron per day**.

## What it does

- Cron: `0 12 * * *` (daily 12:00 UTC) → `GET /api/ping`
- Runs `SELECT id FROM communities LIMIT 1` via Supabase REST
- Optional: also hits `KEEP_ALIVE_API_URL` (e.g. your FastAPI `/api/health`)

## Prefer GitHub Actions

1. Repo → Settings → Secrets and variables → Actions
2. Add:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_ANON_KEY`)
   - `MARKAZ_API_HEALTH_URL` (e.g. `https://YOUR_API/api/health`)
3. Run **Actions → Keepalive → Run workflow** once to verify
4. Failures exit non-zero so the run shows red in Actions

## Deploy this Vercel fallback (optional)

```bash
cd keepalive
npx vercel
```

| Variable | Required | Notes |
|----------|----------|--------|
| `SUPABASE_URL` | yes | `https://YOUR_PROJECT.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | yes* | Preferred; or use `SUPABASE_ANON_KEY` |
| `CRON_SECRET` | recommended | Random string; blocks casual public hits |
| `KEEP_ALIVE_API_URL` | no | e.g. `https://your-api.example.com/api/health` |

\* Use the same keys as root `.env` (never commit them).

## Notes

- Vercel **Hobby** = at most **one cron per day** — not enough to stop free-tier pauses alone.
- GitHub Actions schedule is the primary warm path for Markaz.
- Neither replaces a paid always-on plan; they only reduce idle pauses.
