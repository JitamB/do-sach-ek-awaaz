// Builds the game's recorded clips and their waveforms: node --env-file=... eval/make-clips.js <folder with approved wavs> [only these rounds]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { speak, hear } from '../src/sarvam.js';
import { repair, rules } from '../src/repair.js';
const src = process.argv[2];
// a and b sound the same; `fixed` is exactly what the fix writes for a. Wavs marked with a file were heard and approved in the quiz.
const R = {
  blood: { lang: 'en', a: ['Patient needs O- blood.', 'blood-a'], b: ['Patient needs O blood.', 'blood-b'], fixed: 'blood-fixed' },
  bank: { lang: 'en', a: ['Your account balance is -₹1,200.', '0_0_0'], b: ['Your account balance is ₹1,200.', '0_1_0'], fixed: '5_0_0' },
  tablet: { lang: 'en', a: ['Take 1½ tablet at night.', '4_0_0'], b: ['Take 1 tablet at night.', '4_1_1'] },
  pay: { lang: 'en', a: ['𝗗𝗼 𝗻𝗼𝘁 pay online.', 'pay-a'], b: ['Pay online.', 'pay-b'], fixed: 'pay-fixed' },
  // Acted with <angry> and [LAUGH]
  mood: { lang: 'en', a: ['You forgot my birthday 😡', 'mood-a'], b: ['You forgot my birthday 😂', 'mood-b'], fixed: 'mood-fixed', fixedb: 'mood-fixedb' },
  milk: { lang: 'hi', a: ['दूध 1½ लीटर लाना।', '2_0_0'], b: ['दूध 1 लीटर लाना।', '2_1_0'], fixed: '7_0_0' },
};
function peaks(wav, n = 56) {
  const d = wav.subarray(wav.indexOf('data') + 8), s = new Int16Array(d.buffer.slice(d.byteOffset, d.byteOffset + (d.length & ~1))), k = Math.floor(s.length / n), p = [];
  for (let i = 0; i < n; i++) { let m = 0; for (let j = i * k; j < (i + 1) * k; j++) m = Math.max(m, Math.abs(s[j])); p.push(m); }
  const top = Math.max(...p); return p.map(v => +(v / top).toFixed(2));
}
const only = process.argv[3]?.split(','), out = only ? (await import('../web/rounds.js')).default : {};
await Promise.all(Object.entries(R).filter(([id]) => !only || only.includes(id)).map(async ([id, r]) => {
  const fixedText = (await repair(r.a[0], rules)).text, items = { a: r.a, b: r.b, fixed: [fixedText, r.fixed], ...(r.fixedb && { fixedb: [r.b[0], r.fixedb] }) };
  out[id] = {};
  for (const [k, [text, file]] of Object.entries(items)) {
    const wav = file ? fs.readFileSync(`${src}/${file}.wav`) : await speak(text, r.lang), tmp = `.cache/${id}-${k}.wav`;
    fs.writeFileSync(tmp, wav);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-map_metadata', '-1', '-ac', '1', '-b:a', '80k', `web/clips/${id}-${k}.mp3`]);
    out[id][k] = { text, clip: `clips/${id}-${k}.mp3`, peaks: peaks(wav) };
    if (!file) console.log(id, k, text, '=>', await hear(wav, r.lang));
  }
}));
fs.writeFileSync('web/rounds.js', '// Written by eval/make-clips.js\nexport default ' + JSON.stringify(out) + ';\n');
