// The last page: how you did, the capitals study, more bugs to hear, whether the fix works, and suggestions. Numbers come from docs/REPORT.md and docs/CAPITALS.md.
import bugs from './bugs-data.js';
import people from './people.js';
const REPO = 'https://github.com/JitamB/do-sach-ek-awaaz/blob/main/docs/';
// Risky messages: right without a fix, right with code + Prism, all
export const TESTS = [['Symbols', 'O-, 1½', 18, 45, 48], ['Everyday typing', '𝓷𝓸𝓽, ⬅️', 6, 40, 48], ['Checked by a second AI', '', 7, 32, 40], ['A mix of everything', '', 6, 29, 32], ['Written to trick our fix', '', 5, 19, 24]];
// The same 24 notices, two recordings each
export const CAPS = [['small letters', 48], ['CAPITALS', 10], ['CAPITALS, after our fix', 48]];
// Only the part that changes: the bug, what it does to you, what the voice says, and the same part after the fix
const MORE = [['lakh', '₹10 lakh sounds like ₹10', 'ten rupees L', '₹10 lakh'], ['dose', '100 times the dose', 'twenty five milligram', '0.25 mg'], ['balance', 'It doesn’t say you owe money', 'one thousand two hundred', 'minus ₹1,200'],
  ['turn', 'Which way?', 'Turn at the temple', 'Turn left'], ['midnight', 'Midnight or noon?', 'twelve thirty', '12:30 am']].map(([id, so, says, fixed]) => ({ ...bugs.find(b => b.id === id), so, says, fixed }));
const TELL = [
  ['Say when something is skipped', 'Apps usually get no hint that part of a message is missing.'],
  ['Test CAPITALS before release', 'Many real notices are written that way.'],
  ['Keep real words in [brackets]', '“Read the word [happy] aloud” lost “happy” in all 3 tries.'],
  ['Warn about unknown tags', '&lt;calm&gt; was read out as “less than calm greater than”.'],
];
const TAG = { right: 'Lucky guess', wrong: 'Fooled', cant: 'Careful' };
const mark = s => s.replace(/\S*\{[^}]+\}\S*/gu, w => `<span class="keep">${w}</span>`).replace(/\{(.+?)\}/gu, '<span class="sym">$1</span>');
const hear = (cls, clip, small, text) => `<button class="clip ${cls}" data-clip="${clip}"><small>${small}</small>${text}</button>`;

// `log` holds right, wrong or cant for every round you answered, `chose` the answer picked
export const results = (rounds, log, chose) => { const of = k => rounds.filter((_, i) => log[i] === k).length, fooled = of('wrong'), unsure = of('cant'), done = fooled + unsure + of('right'), all = rounds.length;
  const title = !done ? 'You skipped to the end.' : fooled && done === 1 ? 'The voice fooled you.' : fooled ? `The voice fooled you ${fooled} out of ${done} times.` : unsure || done < all ? 'The voice never fooled you.' : 'You got all five. The voice got none.';
  return `<div class="end">
  <section class="you"><h1>${title}</h1>${!done ? '<p>No score, no judgement. Tap a dot above to try any message.</p>' : unsure ? `
    <p>You said “Can’t tell” ${unsure === 1 ? 'once' : unsure === 2 ? 'twice' : `${unsure} times`}. That’s the careful answer: the meaning really was lost.</p>` : ''}
    <div class="crowd">${rounds.map(({ id }, i) => people[id]().replace('class="person', `class="${log[i] === 'right' ? 'happy' : log[i] ? 'sorry' : ''} person`)).join('')}</div>
    <div class="next"><button class="go own-link">Try your own message</button><a class="go line" href="bugs.html">Play 12 bugs</a></div><button class="link" id="go">${done ? 'Play again' : 'Play the game'}</button>
    ${done ? `<details class="five"><summary>Your five messages</summary><ol>${rounds.map(({ text: [a, m, b], heard }, i) => `<li><p class="wrote">${a}<span class="sym">${m === '-' ? '−' : m}</span>${b}</p><p>Voice said “${heard}”</p><p>${!log[i] ? 'You skipped this one' : `${chose[i] ? `You chose “${chose[i]}”` : 'You said “Can’t tell”'}<b class="${log[i]}">${TAG[log[i]]}</b>`}</p></li>`).join('')}</ol></details>` : ''}</section>
  <section class="caps"><h2>CAPITAL LETTERS confuse it</h2>
    <div class="split"><div><p class="wrote"><span class="sym">YOUR APPOINTMENT</span> IS CONFIRMED.</p>${hear('bad', 'clips/end-caps.mp3', 'Voice said', '“Zimmer AP Point Mart is confirmed”')}${hear('ok', 'clips/end-caps-fixed.mp3', 'After our fix', '“Your appointment is confirmed”')}<p class="jump"><b>10</b> <span>→</span> <b>48</b> <small>of 48 right, before and after our fix</small></p></div>
    <div><p>We wrote 24 notices in small letters and in CAPITALS, and recorded each one twice.</p>
    <ul class="bars">${CAPS.map(([name, n], i) => `<li class="${['', 'low', 'fixed'][i]}"><span>${name}</span><b>${n} <small>of 48 right</small></b><i style="--w:${n / 48}"></i></li>`).join('')}</ul>
    <p class="fine">Bulbul v4 Flash, the released voice, got 45 of 48 in CAPITALS.</p></div></div>
    <div class="learn"><h3>Can a voice learn CAPITALS?</h3><p>We trained a small, different, open model on 20 words it got wrong. It also got better at 20 other hard words we left out: <b>33% to 44%</b>. It’s an early result, but a good sign. <a href="${REPO}CAPITALS.md">Read the study</a></p></div></section>
  <section class="more"><h2>More things it gets wrong</h2><div class="row head" aria-hidden="true"><span>You type</span><span>It says</span><span>After our fix</span></div>
    ${MORE.map(b => `<div class="row"><div><p class="wrote">${mark(b.show)}</p><p class="fine">${b.so}</p></div>${hear('bad', b.clip, 'It says', `“${b.says}”`)}${hear('ok', b.fixedClip, 'Fixed', `“${b.fixed}”`)}</div>`).join('')}<a class="go" href="bugs.html">Play all 12 bugs</a></section>
  <section class="proof"><h2>Does the fix work?</h2><div class="split"><div><p>Mostly. We tested it on new messages it had never seen.</p><p class="friends">Two friends listened too. They understood <b>1 of 10</b> messages before, and <b>9 of 10</b> after.</p><p class="fine">It also broke 4 of 152 ordinary messages. Saaras wrote down the recordings, and an AI reviewed the scores.</p></div><div><ul>${TESTS.map(([name, eg, b, a, n]) => `<li><span>${name}${eg ? ` <small>${eg}</small>` : ''}</span><b>${b} → ${a} <small>of ${n}</small></b><i style="--a:${b / n};--b:${a / n}"></i></li>`).join('')}</ul>
    <p class="key"><i></i>right before <i class="after"></i>right after the fix</p></div></div></section>
  <section class="todo"><h2>To the Sarvam team</h2>
    <div class="idea"><div><h3>Next idea: let the emoji set the tone</h3><p>Today the voice skips emoji, so an angry message and a joke sound alike. But it can already act. In our test, Sarvam Prism read the words and the emoji together and picked the right mood for <b>21 of 24</b> messages.</p></div>
      <div><p class="wrote">You forgot my birthday 😡</p>${hear('bad', 'clips/mood-a.mp3', 'Today', 'No anger')}${hear('ok', 'clips/mood-fixed.mp3', 'With the mood', 'Angry')}</div></div>
    <ul class="tell">${TELL.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
    <p class="links"><a class="link" href="film.mp4">Watch the film</a> <a class="link" href="${REPO}REPORT.md">How we tested</a></p>
    <p class="fine">Recorded in December 2026 with Sarvam’s latest TTS model. The messages and people are made up. Software did most of the listening.</p></section></div>`; };
