// "Try your own message": reads it as typed, listens to what came out, and if something was lost, repairs it and reads it again.
import { repair } from './repair.js';
import { prism, kept } from './prism.js';
import { speak, hear } from './sarvam.js';
const SCRIPTS = [['bn', /[\u0980-\u09ff]/], ['pa', /[\u0a00-\u0a7f]/], ['gu', /[\u0a80-\u0aff]/], ['od', /[\u0b00-\u0b7f]/], ['ta', /[\u0b80-\u0bff]/], ['te', /[\u0c00-\u0c7f]/], ['kn', /[\u0c80-\u0cff]/], ['ml', /[\u0d00-\u0d7f]/], ['hi', /[\u0900-\u0963\u0966-\u097f]/]];
// 20 loudness values a second, for the mouth and the ring
function loud(wav) { const s = new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + 44 + ((wav.length - 44) & ~1))), k = Math.round(wav.readUInt32LE(24) / 20), v = [];
  for (let i = 0; i < s.length; i += k) { let m = 0; for (const x of s.subarray(i, i + k)) m = Math.max(m, Math.abs(x)); v.push(m); } const top = Math.max(1, ...v); return v.map(x => +(x / top).toFixed(2)); }

export async function tryMessage(text, model) {
  const lang = SCRIPTS.find(([, re]) => re.test(text))?.[0] || 'en', friend = lang === 'en' || lang === 'hi', acts = friend && !model && process.env.VOICE_ACTS === '1';
  const r = await repair(text, prism, 0.65, { mood: acts, parts: true }), touched = r.parts.some(p => p.from), moody = r.parts.some(p => p.mood);
  // The friend's voice, because it acts well
  const read = async t => { const wav = await speak(t, lang, friend ? 'shubh_hi_stories_mixed' : undefined, model), heard = await hear(wav, lang).catch(() => ''); return { audio: 'data:audio/wav;base64,' + wav.toString('base64'), loud: loud(wav), heard }; };
  // A message with nothing to say, such as one emoji, comes back as null
  const quiet = e => { if (/nothing to speak|at least one character/.test(e.message)) return null; throw e; };
  const [before, after] = await Promise.all([read(text).catch(quiet), touched ? read(r.text).catch(quiet) : null]);
  if (!before) return { verdict: 'silent', parts: r.parts };
  // An emoji alone never counts as lost words
  const words = text.replace(/[\p{Extended_Pictographic}\ufe0f]+/gu, ' ').trim(), check = (x, typed) => x?.heard ? kept(typed, x.heard).catch(() => null) : null;
  const pictures = r.parts.some(p => p.to && /\p{Extended_Pictographic}/u.test(p.from));
  const clear = r.text.replace(/^(?:<\w+>|\[[A-Z]+\] )/, '').replace(/\p{Extended_Pictographic}/gu, '');
  // The first reading is judged against the typed and the repaired message: either one can show a loss. Prism takes "500 Cr" for crore, so code checks the bank words.
  const bank = r.changes.some(c => c.label === 'bank') && /crore|करोड़|doctor|डॉक्टर/i.test(before.heard);
  const [typed, mended, now] = await Promise.all([check(before, pictures ? text : words), touched && !moody ? check(before, clear) : null, check(after, clear)]);
  const was = bank || typed === false || mended === false ? false : typed;
  const verdict = moody && was ? 'mood' : touched ? (was && after && !moody ? 'good' : 'fix') : r.unsure.some(u => !u.options.includes('laughing')) ? 'unsure' : was === false ? 'missed' : was ? 'good' : 'unchecked';
  const fixed = verdict === 'fix' || verdict === 'mood';
  return { verdict, parts: r.parts, mood: r.mood, before, after: fixed ? after : null, covered: friend, ...(fixed && { stillWrong: now === false, checked: now !== null }) };
}
