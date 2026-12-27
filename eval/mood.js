// Which mood does an emoji carry? Compares a plain emoji table with Prism: node --env-file=... eval/mood.js mood.json out.json
import fs from 'node:fs';
import { repair } from '../src/repair.js';
import { prism } from '../src/prism.js';
const [, , inFile, outFile] = process.argv, L = JSON.parse(fs.readFileSync(inFile)); let i = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (i < L.length) { const x = L[i++], want = [x.want].flat();
  x.out = {}; for (const [k, d, p] of [['table', undefined, 0], ['prism', prism, 0.65]]) { const r = await repair(x.text, d, p, { mood: true }), u = r.unsure.find(s => s.options.includes('laughing')); x.out[k] = { mood: u ? 'unsure' : r.mood ?? 'none', ...(u && { guess: u.guess, p: u.p }) }; x.out[k].score = u ? 'unsure' : want.includes(r.mood ?? 'plain') ? 'right' : 'wrong'; } } }));
fs.writeFileSync(outFile, JSON.stringify(L, null, 1));
for (const [name, g] of [['all', L], ['clear', L.filter(x => !x.tricky)], ['tricky', L.filter(x => x.tricky)]]) for (const k of ['table', 'prism']) console.log(name, k, ['right', 'wrong', 'unsure'].map(s => `${g.filter(x => x.out[k].score === s).length} ${s}`).join(', '));
