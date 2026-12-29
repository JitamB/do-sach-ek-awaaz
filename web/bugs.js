// Bugs you can play: what was typed, what the voice said, and the same message after our fix.
import bugs from './bugs-data.js';
const mark = s => s.replace(/\{(.+?)\}/gu, '<span class="sym">$1</span>'), all = ([n, of]) => `${n} of ${of}`;
const row = (name, [bad, of]) => `<div class="tally"><span>${name}</span><span class="takes" role="img" aria-label="wrong in ${bad} of ${of} recordings">${Array.from({ length: of }, (_, i) => `<i class="${i < bad ? 'bad' : 'ok'}"></i>`).join('')}</span></div>`;
const card = b => `<article id="${b.id}">
  <p class="typed">${mark(b.show)}</p>
  <div class="hear"><button class="says" data-clip="${b.clip}"><small>Heard as</small>“${b.heard}”</button><button class="mend" data-clip="${b.fixedClip}"><small>After our fix</small>“${b.fixed.replace(/\.$/, '').replace("'", '’')}”</button></div>
  <div class="foot"><div><p class="harm">${b.harm}</p>${b.ear ? `<p class="ear">👂 A team member played this clip and heard “${b.ear}” too.</p>` : ''}</div><div>${row('Newest voice', b.wrong)}${row('Bulbul v4 Flash', b.public)}</div></div>
  <details><summary>For Sarvam’s team</summary><p>Wrong in ${all(b.wrong)} recordings, with a quality warning on ${b.warned}. Fixed in ${all(b.fixedRight)}.</p><p>Request ID of this clip: <code>${b.request}</code> <button class="link copy" data-id="${b.request}">Copy</button></p></details></article>`;
const part = (title, text, list) => `<section><h2>${title}</h2><p>${text}</p>${list.map(card).join('')}</section>`, fresh = bugs.filter(b => b.public[0] === 0), both = bugs.filter(b => b.public[0] > 0);
document.querySelector('#bugs').innerHTML = `<div class="top"><h1>Bugs you can play</h1><p>Hear Sarvam’s latest AI voice change what a message means. Then hear it fixed.</p><p class="key"><i class="bad"></i> wrong recording <i class="ok"></i> right recording</p></div>
${part('New in the newest voice', 'Bulbul v4 Flash usually gets these right.', fresh)}${part('In both voices', 'One repair could help them both.', both)}
<p class="fine">All messages are made up. “Heard as” is what Sarvam’s Saaras wrote down, so press play and judge for yourself. We picked these 12 because they fail often. They do not show how often it happens in real life. Other testers found the lost minus signs too, including Kathputli and vaani-bench.</p>`;
let audio, on;
const stop = () => { audio?.pause(); on?.classList.remove('on'); on = null; };
document.addEventListener('click', async e => {
  const c = e.target.closest('.copy'); if (c) { try { await navigator.clipboard.writeText(c.dataset.id); c.textContent = 'Copied'; } catch { getSelection().selectAllChildren(c.previousElementSibling); } return; }
  const b = e.target.closest('[data-clip]'); if (!b) return;
  const again = b === on; stop(); if (again) return;
  audio = new Audio(b.dataset.clip); on = b; b.classList.add('on'); audio.onended = stop; audio.play().catch(stop);
});
