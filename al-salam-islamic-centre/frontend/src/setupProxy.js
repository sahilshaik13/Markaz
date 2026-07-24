/**
 * Dev-only: proxy /api → FastAPI so the browser stays same-origin (no CORS).
 * Requires REACT_APP_BACKEND_URL to be unset or empty — see .env.example.
 */
const { createProxyMiddleware } = require('http-proxy-middleware');

const target = process.env.MARKAZ_API_PROXY || 'http://127.0.0.1:8000';

module.exports = function setupProxy(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target,
      changeOrigin: true,
      logLevel: 'warn',
      onError(err, req, res) {
        console.error('[api-proxy]', err.message);
        if (!res.headersSent) {
          res.writeHead(502, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              detail: 'API unavailable. Start the backend on :8000 (scripts/start-api.ps1).',
            })
          );
        }
      },
    })
  );
};
