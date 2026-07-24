# Markaz keepalive (Vercel Cron)

Small Vercel project that **pings Supabase once a day** so a free-tier database is less likely to pause from inactivity.

## What it does

- Cron: `0 12 * * *` (daily 12:00 UTC) → `GET /api/ping`
- Runs `SELECT id FROM communities LIMIT 1` via Supabase REST
- Optional: also hits `KEEP_ALIVE_API_URL` (e.g. your FastAPI `/api/health`)

## Deploy

```bash
cd keepalive
npx vercel
```

Link a new Vercel project (or reuse one). Then set env vars in the Vercel dashboard:

| Variable | Required | Notes |
|----------|----------|--------|
| `SUPABASE_URL` | yes | `https://YOUR_PROJECT.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | yes* | Preferred; or use `SUPABASE_ANON_KEY` |
| `CRON_SECRET` | recommended | Random string; blocks casual public hits |
| `KEEP_ALIVE_API_URL` | no | e.g. `https://your-api.example.com/api/health` |

\* Use the same keys as root `.env` (never commit them).

Redeploy after setting env:

```bash
npx vercel --prod
```

## Manual test

```bash
curl "https://YOUR_KEEPALIVE.vercel.app/api/ping" \
  -H "Authorization: Bearer $CRON_SECRET"
```

## Notes

- Vercel **Hobby** allows at most **one cron per day** — this schedule matches that.
- Cron invocations from Vercel include `x-vercel-cron: 1`; if `CRON_SECRET` is set, those are allowed without a Bearer token.
- This does **not** replace a paid always-on plan; it only reduces idle pauses.
