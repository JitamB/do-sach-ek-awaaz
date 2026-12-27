// Compares four options on the same messages: node --env-file=... eval/run.js cases.json out.json
import fs from 'node:fs';
import { repair, rules } from '../src/repair.js';
import { prism } from '../src/prism.js';
import { speak, hear, chat } from '../src/sarvam.js';
import { rewritePrompt } from './rewrite-prompt.js';
const [, , inFile, outFile] = process.argv, cases = JSON.parse(fs.readFileSync(inFile)), t0 = Date.now(), MIN_P = 0.65;
async function pool(items, fn, n = 4) { let i = 0; const out = []; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } })); return out; }
async function rewrite(text) {
  const raw = await chat(rewritePrompt(text));
  try { const j = JSON.parse(raw.match(/\{[\s\S]*\}/)[0]); return { text: j.text, unsure: j.unsure ? [{}] : [] }; } catch { return { text, unsure: [], failed: raw.slice(0, 200) }; }
}
const timed = async f => { const t = Date.now(), r = await f(); return { ...r, ms: Date.now() - t }; };
const rows = await pool(cases, async c => ({ ...c, out: {
  nothing: { text: c.text, unsure: [], ms: 0 }, rules: await timed(() => repair(c.text, rules)),
  rewrite: await timed(() => rewrite(c.text)), prism: await timed(() => repair(c.text, prism, MIN_P)) } }));
fs.writeFileSync(outFile, JSON.stringify(rows, null, 1));
const keys = [...new Set(rows.filter(r => r.kind !== 'unclear').flatMap(r => Object.values(r.out).map(o => r.lang + '|' + o.text)))];
const heard = new Map(await pool(keys, async k => { const [lang, text] = [k.slice(0, 2), k.slice(3)]; try { return [k, await hear(await speak(text, lang), lang)]; } catch (e) { return [k, 'ERROR ' + e.message]; } }));
const has = (h, p) => h.includes(p.toLowerCase());
for (const r of rows) for (const o of Object.values(r.out)) {
  o.heard = heard.get(r.lang + '|' + o.text);
  if (r.kind === 'unclear') continue;
  const h = o.heard.toLowerCase(); o.ok = r.must.every(g => g.some(p => has(h, p))) && !(r.never || []).some(p => has(h, p));
}
fs.writeFileSync(outFile, JSON.stringify(rows, null, 1));
for (const kind of ['risky', 'fine', 'unclear']) { const g = rows.filter(r => r.kind === kind);
  console.log(kind, g.length, Object.fromEntries(Object.keys(rows[0].out).map(m => [m, `${g.filter(r => r.out[m].ok).length} ok, ${g.filter(r => r.out[m].unsure.length).length} unsure`]))); }
const med = m => rows.map(r => r.out[m].ms).sort((a, b) => a - b)[rows.length >> 1];
console.log(keys.length, 'clips', Math.round((Date.now() - t0) / 1000), 's; median ms', { rewrite: med('rewrite'), prism: med('prism') }, 'errors', [...heard.values()].filter(h => h.startsWith('ERROR')).length);
