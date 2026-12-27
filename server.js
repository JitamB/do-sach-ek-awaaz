// Serves the game and hides the API key: node --env-file=.env server.js
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { handle } from './src/handle.js';
const SAFE = Object.fromEntries(JSON.parse(fs.readFileSync(new URL('./vercel.json', import.meta.url))).headers[0].headers.map(h => [h.key, h.value]));
const WEB = new URL('./web/', import.meta.url).pathname, PORT = process.env.PORT || 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp3': 'audio/mpeg', '.png': 'image/png', '.mp4': 'video/mp4' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/try') {
    let raw = ''; for await (const c of req) { raw += c; if (raw.length > 5000) break; }
    const { status, body } = await handle(req.method, raw, req.socket.remoteAddress);
    res.writeHead(status, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(body));
  }
  const file = path.join(WEB, path.normalize(decodeURIComponent(url.pathname)).replace(/\/$/, '/index.html'));
  if (!file.startsWith(WEB) || !TYPES[path.extname(file)] || !fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache', ...SAFE }); fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
