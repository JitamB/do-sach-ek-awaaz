// Which of the known bugs does a voice still have? One command, under a minute, about ₹3:
//   npm run check-voice -- --model bulbul:v4-flash
// Options: --speaker name, --takes 3, --cases file.json. Clips, request IDs and a report go to check-results/.
// Each message is spoken as typed and in a safe spelling. If the safe spelling fails too, we can't blame the typing, so the verdict is "can't tell".
import fs from 'node:fs';
import { speakWithId, hear } from '../src/sarvam.js';
export const right = (c, heard) => new RegExp(c.right, 'i').test(heard.replace(/[’`]/g, "'"));
export function verdict(typed, safe) {   // lists of true (right) and false (wrong)
  if (!typed.length || !safe.length || safe.some(x => !x)) return "can't tell";
  return typed.every(Boolean) ? 'fine' : typed.some(Boolean) ? 'sometimes' : 'still there';
}
async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
  const model = arg('model', process.env.TTS_MODEL), speaker = arg('speaker', 'aparna_en_companion'), takes = Number(arg('takes', 3)), cases = JSON.parse(fs.readFileSync(arg('cases', new URL('voice-check.json', import.meta.url))));
  if (!process.env.SARVAM_API_KEY || !model) { console.error('Put SARVAM_API_KEY in .env, and choose a voice model with --model.'); process.exit(2); }
  const dir = `check-results/${new Date().toISOString().slice(0, 19).replace(/\D/g, '-')}/`; fs.mkdirSync(dir, { recursive: true });
  const jobs = cases.flatMap(c => [...Array(takes).keys()].map(t => ({ c, how: 'typed', t })).concat([0, 1].map(t => ({ c, how: 'safe', t })))), done = [], all = jobs.length; let n = 0;
  console.log(`Checking ${cases.length} bugs with ${all} recordings…`);
  const queue = jobs.sort(() => Math.random() - .5);
  await Promise.all([1, 2, 3, 4].map(async () => { for (let j; j = queue.shift();) { try {
    const { wav, id, warnings } = await speakWithId(j.c[j.how], j.c.lang || 'en', speaker, model), clip = `${j.c.id}-${j.how}-${j.t + 1}.wav`; fs.writeFileSync(dir + clip, wav);
    const heard = await hear(wav, j.c.lang || 'en'); done.push({ bug: j.c.id, how: j.how, text: j.c[j.how], heard, right: right(j.c, heard), request: id, warnings, clip });
  } catch (e) { console.error('\nNot recorded:', j.c.id, e.message.slice(0, 120)); } process.stdout.write(`\r${++n} of ${all}`); } }));
  const rows = cases.map(c => { const of = how => done.filter(d => d.bug === c.id && d.how === how), typed = of('typed'), safe = of('safe'), bad = typed.find(d => !d.right);
    return { c, typed, safe, bad, verdict: typed.length < takes || safe.length < 2 ? "can't tell" : verdict(typed.map(d => d.right), safe.map(d => d.right)) }; });
  const count = (l) => `${l.filter(d => d.right).length} of ${l.length}`, icon = { fine: '✅ fine', sometimes: '⚠️ sometimes', 'still there': '❌ still there', "can't tell": "❔ can't tell" };
  console.log('\n'); for (const r of rows) console.log(icon[r.verdict].padEnd(15), r.c.typed.padEnd(38), r.bad ? `heard: ${r.bad.heard}` : '');
  const wrong = done.filter(d => d.how === 'typed' && !d.right), sum = v => rows.filter(r => r.verdict === v).length;
  const last = `${sum('fine')} fine, ${sum('sometimes')} sometimes, ${sum('still there')} still there, ${sum("can't tell")} can't tell. ${wrong.filter(d => !d.warnings.length).length} of ${wrong.length} wrong recordings came with no warning.`; console.log('\n' + last);
  fs.writeFileSync(dir + 'recordings.json', JSON.stringify(done, null, 1));
  fs.writeFileSync(dir + 'report.md', `# Voice check\n\n${last}\n\nRight means that Saaras wrote down the part that carries the meaning. Listen before you trust it.\n\n| Verdict | Typed | Right as typed | Right in safe spelling | Heard | Request ID |\n|---|---|---|---|---|---|\n${rows.map(r => `| ${icon[r.verdict]} | ${r.c.typed} | ${count(r.typed)} | ${count(r.safe)} | ${r.bad?.heard || ''} | ${r.bad?.request || ''} |`).join('\n')}\n`);
  console.log(`Report and clips: ${dir}`); process.exitCode = rows.every(r => r.verdict === 'fine') ? 0 : 1;
}
if (process.argv[1]?.endsWith('check-voice.js')) await main();
