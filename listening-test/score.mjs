// Save each friend's answers as a text file in listening-test/answers/, then: node listening-test/score.mjs
import fs from 'node:fs';
const D = new URL('.', import.meta.url).pathname, cases = JSON.parse(fs.readFileSync(D + 'cases.json')), files = fs.readdirSync(D + 'answers').filter(f => f.endsWith('.txt'));
const blank = () => ({ right: 0, wrong: 0, cant: 0 }), table = Object.fromEntries(cases.map(c => [c.id, { broken: blank(), repaired: blank(), control: blank() }])), total = { broken: blank(), repaired: blank(), control: blank() };
for (const f of files) {
  const t = fs.readFileSync(D + 'answers/' + f, 'utf8'), v = t.match(/Listening test ([AB])/)?.[1], me = { broken: blank(), repaired: blank(), control: blank() };
  if (!v) { console.log(f, 'skipped: no test version found'); continue; }
  for (const c of cases) {
    const a = t.match(new RegExp(`^${c.id}: (.+) \\(\\d+\\)`, 'm'))?.[1]; if (!a) { console.log(f, 'has no answer for', c.id); continue; }
    const kind = !c.brokenIn ? 'control' : c.brokenIn === v ? 'broken' : 'repaired', r = a === c.right ? 'right' : /^Can.t tell$/.test(a) ? 'cant' : 'wrong';
    for (const o of [table[c.id][kind], total[kind], me[kind]]) o[r]++;
  }
  console.log(f, 'version', v, JSON.stringify(me));
}
const s = o => `${o.right} right, ${o.wrong} wrong, ${o.cant} can't tell`;
for (const c of cases) console.log(c.id.padEnd(9), c.brokenIn ? `broken: ${s(table[c.id].broken)} | repaired: ${s(table[c.id].repaired)}` : `control: ${s(table[c.id].control)}`);
for (const k in total) console.log('ALL', k.padEnd(8), s(total[k]));
