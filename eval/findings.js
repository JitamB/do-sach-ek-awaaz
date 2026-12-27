// Records findings and saves what Saaras heard into data/findings.json, skipping takes already saved:
// node --env-file=.env eval/findings.js <label> <times as written> <times in words>
import fs from 'node:fs';
import { speak, hear } from '../src/sarvam.js';
const [, , label, asWritten = 3, inWords = 1] = process.argv, FILE = 'data/findings.json', list = JSON.parse(fs.readFileSync(FILE));
fs.mkdirSync('.cache/findings', { recursive: true });
const jobs = list.flatMap(f => [['text', 'heard', asWritten], ['words', 'wordsHeard', inWords]].filter(([k]) => f[k]).flatMap(([k, to, n]) => {
  const have = (f[to][label] ??= []); return Array.from({ length: Math.max(0, n - have.length) }, (_, i) => ({ f, k, have, i: have.length + i })); }));
console.log(jobs.length, 'recordings to make');
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j; (j = jobs.shift());) {
    const wav = await speak(j.f[j.k], j.f.lang);
    fs.writeFileSync(`.cache/findings/${label}-${j.f.id}-${j.k}-${j.i}.wav`, wav);
    j.have.push(await hear(wav, j.f.lang)); fs.writeFileSync(FILE, JSON.stringify(list, null, 1) + '\n');
  }
}));
