/**
 * Daily keepalive ping for Supabase (and optional API health check).
 *
 * Env (set in Vercel project settings):
 *   SUPABASE_URL              — https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY — service role (preferred) or SUPABASE_ANON_KEY
 *   CRON_SECRET               — optional; if set, require Authorization: Bearer <secret>
 *   KEEP_ALIVE_API_URL        — optional; e.g. https://api.example.com/api/health
 *
 * Vercel Cron (Hobby): once per day — schedule in vercel.json is 12:00 UTC.
 */
module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, POST, HEAD');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  if (cronSecret) {
    const auth = req.headers.authorization || '';
    const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const isVercelCron = req.headers['x-vercel-cron'] === '1';
    // Allow Vercel Cron invocations, or manual calls with the shared secret.
    if (!isVercelCron && bearer !== cronSecret) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
  }

  const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const supabaseKey =
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      ok: false,
      error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY',
    });
  }

  const started = Date.now();
  const results = { supabase: null, api: null };

  try {
    const pingUrl = `${supabaseUrl}/rest/v1/communities?select=id&limit=1`;
    const sbRes = await fetch(pingUrl, {
      method: 'GET',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Accept: 'application/json',
        Prefer: 'count=exact',
      },
    });
    const bodyText = await sbRes.text();
    let rows = null;
    try {
      rows = JSON.parse(bodyText);
    } catch {
      rows = bodyText.slice(0, 200);
    }
    results.supabase = {
      ok: sbRes.ok,
      status: sbRes.status,
      rows: Array.isArray(rows) ? rows.length : null,
    };
    if (!sbRes.ok) {
      return res.status(502).json({
        ok: false,
        error: 'Supabase ping failed',
        results,
        ms: Date.now() - started,
      });
    }
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: `Supabase ping error: ${err.message || err}`,
      results,
      ms: Date.now() - started,
    });
  }

  const apiUrl = (process.env.KEEP_ALIVE_API_URL || '').trim();
  if (apiUrl) {
    try {
      const apiRes = await fetch(apiUrl, { method: 'GET' });
      results.api = { ok: apiRes.ok, status: apiRes.status, url: apiUrl };
    } catch (err) {
      results.api = { ok: false, error: String(err.message || err), url: apiUrl };
    }
  }

  return res.status(200).json({
    ok: true,
    message: 'keepalive ping ok',
    at: new Date().toISOString(),
    ms: Date.now() - started,
    results,
  });
};
