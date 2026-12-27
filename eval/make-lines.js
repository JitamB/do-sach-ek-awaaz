// What each character says after your answer, with the mood it is acted in: node eval/make-lines.js <folder with approved wavs>
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const LINES = {
  blood: { voice: 'ritu_en_medical', wrong: '<angry>Wrong blood! The patient died, because of you.', cant: '<angry>You took too long! The patient died, because of you.', right: '<happy>O negative! You just saved a life.' },
  bank: { voice: 'rohan_en_recovery', wrong: '<angry>You have money? No! You owe us twelve hundred rupees!', cant: "<angry>You don't know? You owe us twelve hundred rupees!", right: '<happy>Correct! I wish every customer was like you.' },
  pay: { voice: 'ashwin_en_sports', wrong: '<angry>I said do not pay online! Now sit in the dark.', cant: '<angry>Still thinking? Too late! Now sit in the dark.', right: '<happy>Well done! Your lights stay on.' },
  milk: { voice: 'roopa_hi_conversational', wrong: '<angry>सिर्फ़ एक लीटर? मैंने डेढ़ लीटर बोला था! कान कहाँ हैं तुम्हारे?', cant: '<angry>दूध कहाँ है? इतना भी समझ नहीं आया?', right: '<happy>पूरा डेढ़ लीटर! शाबाश, मेरे बच्चे!' },
  mood: { voice: 'shubh_hi_stories_mixed', wrong: '<angry>Hello? I am angry! Very, very angry!', cant: "<angry>You can't even tell? I am furious!", right: '<happy>Yes! You know me so well.' },
};
// The narrator, simran_en_narration
const NARRATOR = { wrong: "It's not your fault.", right: 'Lucky guess!',
  'blood-why': 'The message said O negative. The voice skipped the minus sign.', 'blood-fix': 'So we write it as a word. Negative. Now listen.',
  'bank-why': 'There was a minus sign before the money. The voice skipped it.', 'bank-fix': 'So we write it as a word. Minus. Now listen.',
  'pay-why': "Do not was typed in fancy letters. The voice can't read them.", 'pay-fix': 'So we write it in plain letters. Now listen.',
  'milk-why': 'Mom wrote one and a half. The voice skipped the half.', 'milk-fix': 'So we write it as a word. Now listen.',
  'mood-why': 'There was an angry emoji. The voice skipped it.', 'mood-fix': 'So we let the voice act angry. Now listen.',
  'try-typed': 'First, exactly as you typed it.', 'try-good': 'Good! Nothing was lost.', 'try-fix': 'That went wrong. So we fix it like this. Now listen.', 'try-mood': 'The feeling was lost. So we let the voice act it. Now listen.',
  'try-unsure': 'I am not sure what this means. So I would ask you first.', 'try-missed': 'Hmm. This one got past our fix. We need to teach it.' };
const ENGLISH = { wrong: 'Only one litre? I said one and a half! Where are your ears?', cant: 'Where is the milk? You didn’t get even this much?', right: 'The full one and a half litres! Well done, my child!' };
// 20 loudness values a second, for the mouth
function loud(wav) { const s = new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + 44 + ((wav.length - 44) & ~1))), k = Math.round(wav.readUInt32LE(24) / 20), v = [];
  for (let i = 0; i < s.length; i += k) { let m = 0; for (const x of s.subarray(i, i + k)) m = Math.max(m, Math.abs(x)); v.push(m); } const top = Math.max(...v); return v.map(x => +(x / top).toFixed(2)); }
const mp3 = (f, clip) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${process.argv[2]}/${f}.wav`, '-map_metadata', '-1', '-ac', '1', '-b:a', '80k', `web/${clip}`]);
const out = { narrator: {} };
for (const [k, text] of Object.entries(NARRATOR)) { out.narrator[k] = { text, clip: `clips/tell-${k}.mp3` }; mp3(`tell-${k}`, `clips/tell-${k}.mp3`); }
for (const [id, { voice, ...say }] of Object.entries(LINES)) for (const [k, t] of Object.entries(say)) { const f = `${process.argv[2]}/say-${id}-${k}.wav`, clip = `clips/say-${id}-${k}.mp3`; mp3(`say-${id}-${k}`, clip);
  (out[id] ??= {})[k] = { text: t.replace(/<\w+>/, '').replaceAll("'", '’'), ...(id === 'milk' && { english: ENGLISH[k] }), clip, loud: loud(fs.readFileSync(f)) }; }
fs.writeFileSync('web/lines.js', '// Written by eval/make-lines.js\nexport default ' + JSON.stringify(out) + ';\n');
