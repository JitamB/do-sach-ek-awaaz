// Makes test-A.html and test-B.html, each one file with its sounds inside: node listening-test/build.mjs
// A message that is broken in A is repaired in B, so nobody hears both. The page holds no written messages and no right answers.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const D = new URL('.', import.meta.url).pathname, cases = JSON.parse(fs.readFileSync(D + 'cases.json')), page = fs.readFileSync(D + 'page.html', 'utf8'), css = fs.readFileSync(D + '../web/style.css', 'utf8');
const mp3 = f => execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-map_metadata', '-1', '-ac', '1', '-b:a', '80k', '-f', 'mp3', '-']).toString('base64');
function peaks(f, n = 56) {
  const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '1', '-f', 's16le', '-']), s = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1))), k = Math.floor(s.length / n);
  const p = Array.from({ length: n }, (_, i) => s.subarray(i * k, (i + 1) * k).reduce((m, v) => Math.max(m, Math.abs(v)), 0)), top = Math.max(...p); return p.map(v => +(v / top).toFixed(2));
}
for (const V of ['A', 'B']) {
  const items = cases.map(c => { const f = `${D}clips/${c.id}-${c.brokenIn === V ? 'skipped' : 'words'}.wav`; return { id: c.id, ask: c.ask, options: c.options, clip: 'data:audio/mpeg;base64,' + mp3(f), peaks: peaks(f) }; });
  const out = page.replace('/*STYLE*/', () => css).replace('/*VERSION*/', V).replace('/*ITEMS*/[]', () => JSON.stringify(items));
  fs.writeFileSync(`${D}test-${V}.html`, out); console.log(`test-${V}.html`, Math.round(out.length / 1024) + ' KB');
}
