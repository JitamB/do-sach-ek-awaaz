// The last page: how you did, what else gets lost, whether the fix works, and what we would tell Sarvam. Numbers come from docs/REPORT.md.
import wall from './wall.js';
import people from './people.js';
// Risky messages: right without a fix, right with code + Prism, all
export const TESTS = [['Symbols', 'O-, 1½, ₹500-1000', 18, 45, 48], ['Everyday typing', '𝓷𝓸𝓽, CAPITALS, ⬅️', 6, 40, 48], ['Second tester', 'a mix of both', 7, 32, 40]];
const ISSUES = [
  ['It skips without a warning', 'The app gets no hint that a word is missing.', 'Tell the app what was dropped.'],
  ['It trips over capitals', 'It got 5 of 30 recordings right. The public voice got 25.', 'Test capitals before release.'],
  ['It eats words in brackets', '“Read the word [happy] aloud” lost “happy” in all 3 tries.', 'Keep the word unless it is a stage direction.'],
  ['It reads unknown tags aloud', '&lt;calm&gt; becomes “less than calm greater than”.', 'Warn, and don’t say it.'],
];
const dots = (before, after, all) => Array.from({ length: all }, (_, i) => `<i class="${i < before ? 'was' : i < after ? 'now' : 'no'}" style="--i:${i}"></i>`).join('');
const mark = s => s.replace(/\{(.+?)\}/g, '<span class="sym">$1</span>');

// `log` holds one of right, wrong or cant for every round
export const results = (ids, log) => { const fooled = log.filter(k => k !== 'right').length;
  return `<div class="end">
  <section class="you"><h1>${fooled ? `The voice fooled you ${fooled} out of ${ids.length} times.` : 'You got all five. The voice got none.'}</h1>
    <div class="crowd">${ids.map((id, i) => people[id]().replace('class="person', `class="${log[i] === 'right' ? 'happy' : 'sorry'} person`)).join('')}</div>
    <div class="next"><button class="go own-link">Try your own message</button><button class="link" id="go">Play again</button></div></section>
  <section class="wall"><h2>Here’s what else it gets wrong</h2><p>Tap to hear.</p><div class="bubbles">${wall.map((w, i) => `<button data-i="${i}"><span class="wrote">${mark(w.written)}</span><span class="heard">“${w.heard}”</span></button>`).join('')}</div><p id="note" role="status"></p></section>
  <section class="proof"><h2>Our fix catches most of it</h2><p>Every dot is a new message our fix had never seen.</p>
    <ul class="key"><li><i class="was"></i>Already right</li><li><i class="now"></i>Fixed</li><li><i class="no"></i>Still wrong</li></ul>
    ${TESTS.map(([name, eg, b, a, all]) => `<div class="test"><h3>${name}</h3><p class="fine">${eg}</p><div class="dots" role="img" aria-label="${b} of ${all} right before, ${a} of ${all} after">${dots(b, a, all)}</div><p class="count"><b>${b}</b> right before, <b>${a}</b> after, of ${all}</p></div>`).join('')}
    <p class="aside">It broke 1 of 104 ordinary messages.</p></section>
  <section class="feel"><h2>An emoji isn’t enough</h2>
    <div class="faces"><p><span>😭</span>I got the scholarship!<b>Happy</b></p><p><span>😭</span>You forgot my birthday<b>Sad</b></p></div>
    <p class="big">So Sarvam Prism reads the words too. It got the mood right for <b>21 of 24</b> messages. A plain emoji list got <b>12</b>.</p>
    <p class="big">And acting never changed a number or a “not”, in <b>96</b> recordings.</p></section>
  <section class="todo"><h2>What we’d tell Sarvam</h2><ol>${ISSUES.map(([t, d, f]) => `<li><h3>${t}</h3><p>${d}</p><p class="do">${f}</p></li>`).join('')}</ol>
    <p class="fine">Every voice is Sarvam’s latest TTS model. The messages and people are made up. Software judged most of this; two friends have checked part of it by ear.</p><button class="go own-link">Try your own message</button></section></div>`; };
