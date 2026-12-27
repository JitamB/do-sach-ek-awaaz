// The failures you can tap on the last page. Each is the first of at least three recordings, and Saaras heard the words shown: node eval/make-wall.js <folder with wavs>
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
// {} marks what was lost or garbled
const WALL = [
  ['failed', 'PAYMENT {FAILED}', 'Payment was'], ['left', 'Turn {⬅️} at the temple', 'Turn at the temple'], ['pill', '{🔵} गोली लेना, {🔴} नहीं', 'गोली लेना नहीं'], ['lakh', 'The flat costs ₹10{L}', 'ten rupees L'],
  ['tuesday', 'The clinic is open {Tue.}', 'The clinic is open, Pam'], ['bus', 'Bus at {0010} hrs', 'Bus at ten hours'], ['tea', 'One tea {w/o} sugar', 'One T W by O sugar'], ['meeting', 'मीटिंग {~5~} 6 बजे है', 'मीटिंग पाँच छह बजे है'],
  ['peroxide', 'The bottle has H{₂}O{₂}', 'The bottle has H O'], ['pipe', 'The pipe is 5{"} wide', 'The pipe is five wide'], ['train', 'Train: Delhi {→} Agra', 'Train Delhi gives Agra'], ['time', 'Meet at 7.{0}5 pm', 'seven five p m'],
];
for (const [id] of WALL) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${process.argv[2]}/wall-${id}.wav`, '-map_metadata', '-1', '-ac', '1', '-b:a', '64k', `web/clips/wall-${id}.mp3`]);
fs.writeFileSync('web/wall.js', '// Written by eval/make-wall.js\nexport default ' + JSON.stringify(WALL.map(([id, written, heard]) => ({ written, heard, clip: `clips/wall-${id}.mp3` }))) + ';\n');
