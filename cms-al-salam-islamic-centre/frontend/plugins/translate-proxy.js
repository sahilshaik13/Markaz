const translate = require('google-translate-api-x');

async function handleTranslate(req, res) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', async () => {
    try {
      const parsed = JSON.parse(body || '{}');
      const texts = Array.isArray(parsed.texts) ? parsed.texts : [];
      const pending = texts.map((t) => String(t || '').trim()).filter(Boolean);

      if (!pending.length) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ translations: [] }));
        return;
      }

      const result = await translate(pending, { from: 'en', to: 'ar' });
      const translations = Array.isArray(result)
        ? result.map((r) => r.text || '')
        : [result.text || ''];

      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ translations }));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: err.message || 'Translation failed' }));
    }
  });
}

function setupTranslateProxy(devServer) {
  if (!devServer?.app) return;
  devServer.app.post('/api/translate', handleTranslate);
}

module.exports = { setupTranslateProxy };
