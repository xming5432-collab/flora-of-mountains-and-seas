import express from 'express';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');
const firebaseConfig = JSON.parse(
  readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);

const app = express();
app.disable('x-powered-by');

// Public Firebase web config (not a secret) consumed by the browser client.
app.get('/firebase-applet-config.json', (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.json(firebaseConfig);
});

app.get('/healthz', (_req, res) => res.type('text').send('ok'));

// Images change rarely; cache them longer. Everything else revalidates via ETag.
app.use('/images', express.static(path.join(publicDir, 'images'), { maxAge: '7d' }));
app.use(
  express.static(publicDir, {
    index: 'index.html',
    setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
  })
);

app.get('*', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));

const PORT = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
app.listen(PORT, host, () => {
  console.log(`Flora of Mountains & Seas listening on http://localhost:${PORT}`);
});
