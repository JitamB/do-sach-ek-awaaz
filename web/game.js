import clips from './rounds.js';

const pills = n => svg(n, i => `<circle class="pill" cx="${24 + i * 42}" cy="24" r="17"/><path class="pill" d="M${24 + i * 42} 7v34"/>`, i => `<path class="pill" d="M${24 + i * 42} 7a17 17 0 0 0 0 34z"/>`, 42, 48);
const packets = n => svg(n, i => `<path class="packet" d="M${10 + i * 34} 6h26l-3 7v26l3 7H${10 + i * 34}l3-7V13z"/>`, null, 34, 52);
function svg(n, whole, half, w, h) {
  let s = ''; for (let i = 0; i < Math.floor(n); i++) s += whole(i);
  if (n % 1) s += half(Math.floor(n));
  return `<svg viewBox="0 0 ${Math.ceil(n) * w + 8} ${h}" aria-hidden="true">${s}</svg>`;
}
const CANT = 'I can’t tell';

// `right` is what the written message really asked for.
const ROUNDS = [
  { id: 'bank', who: 'You answer calls for a bank.', scene: 'A customer can’t read, so their phone reads this message aloud. Listen to it.', ask: 'What do you tell them?',
    opts: [['has', 'You have ₹1,200'], ['owes', 'You owe ₹1,200']], right: 'owes', lost: 'the minus sign',
    a: ['Your account balance is ', '-', '₹1,200.'], b: ['Your account balance is ', '', '₹1,200.'], ma: 'Owes the bank', mb: 'Has money', heard: 'one thousand two hundred rupees' },
  { id: 'tablet', who: 'You look after your grandmother.', scene: 'The chemist sent a message about her medicine. Listen and take out her tablets.', ask: 'How much do you give her?',
    opts: [['one', '1 tablet', pills(1)], ['half', '1½ tablets', pills(1.5)]], right: 'half', lost: 'the half',
    a: ['Take 1', '½', ' tablet at night.'], b: ['Take 1', '', ' tablet at night.'], ma: 'One and a half', mb: 'One', heard: 'one tablet' },
  { id: 'milk', who: 'You are at the milk shop.', scene: 'Your family sent a message in Hindi. Each packet is half a litre.', ask: 'How many packets do you buy?',
    opts: [['two', '2 packets', packets(2)], ['three', '3 packets', packets(3)]], right: 'three', lost: 'the half',
    a: ['दूध 1', '½', ' लीटर लाना।'], b: ['दूध 1', '', ' लीटर लाना।'], ma: 'Bring one and a half litres: 3 packets', mb: 'Bring one litre: 2 packets', heard: 'एक लीटर' },
];

const stage = document.getElementById('stage'), steps = document.getElementById('steps');
let audio = null, off = () => {};
function play(src, el, bars) {
  const again = el.classList.contains('on'); off(); if (again) return Promise.resolve(false);
  return new Promise(res => {
    const a = audio = new Audio(src); let raf;
    const paint = f => bars.forEach((b, i) => b.classList.toggle('p', i / bars.length < f));
    const end = ok => { cancelAnimationFrame(raf); el.classList.remove('on'); a.pause(); paint(ok ? 1 : 0); off = () => {}; res(ok); };
    const tick = () => { paint(a.currentTime / (a.duration || 1)); raf = requestAnimationFrame(tick); };
    off = () => end(false); a.onended = () => end(true); a.onerror = () => { end(false); say('That recording did not load. Check your connection and press play again.'); };
    el.classList.add('on'); a.play().then(tick, () => end(false));
  });
}
const say = t => { const n = document.getElementById('note'); if (n) n.textContent = t; };
const bars = (peaks, cls = '', up = null) => peaks.map((p, i) => { const h = Math.max(up === null ? 3 : 2, p * (up === null ? 48 : 54)); return `<rect class="${cls}" x="${i * 6}" width="3.6" height="${h}" y="${up === null ? 26 - h / 2 : up ? 59 - h : 61}"/>`; }).join('');
const wave = p => `<svg viewBox="0 0 334 52" preserveAspectRatio="none" aria-hidden="true">${bars(p)}</svg>`;
const both = (c, cls = '') => `<svg class="one ${cls}" viewBox="0 0 334 120" preserveAspectRatio="none" aria-hidden="true">${bars(c.a.peaks, 'ra ' + cls, true)}${bars(c.b.peaks, 'rb ' + cls, false)}</svg>`;
function show(html, round) {
  off(); steps.innerHTML = round == null ? '' : ROUNDS.map((_, i) => `<li class="${i < round ? 'done' : i === round ? 'now' : ''}"${i === round ? ' aria-current="step"' : ''}><span hidden>Round ${i + 1}</span></li>`).join('');
  stage.innerHTML = `<div class="enter">${html}</div>`; scrollTo(0, 0); stage.focus({ preventScroll: true });
}
const $ = s => stage.querySelector(s), $$ = s => [...stage.querySelectorAll(s)];

function intro() {
  show(`<h1>Two truths, one voice.<br>Can you act on what you hear?</h1>${both(clips.bank, 'p')}
    <p>Three short messages: a bank, a chemist and your family. You can only listen, like someone on a phone call or someone who can’t read the screen.</p>
    <p class="soft">About 2 minutes. Turn your sound on. The messages are made up.</p>
    <button class="go" id="go">Hear the first message</button>`);
  $('#go').onclick = () => listen(0);
}

function listen(n) {
  const r = ROUNDS[n], c = clips[r.id];
  show(`<p class="soft">${r.who}</p><h2>${r.scene}</h2>
    <button class="voice" id="v"><span class="ic"></span><span><span class="t" id="vt">Play the message</span>${wave(c.a.peaks)}</span></button>
    <div class="act"><p>${r.ask}</p><div class="opts">${r.opts.map(([k, t, art]) => `<button class="opt" data-k="${k}" disabled>${art || ''}<span>${t}</span></button>`).join('')}
    <button class="opt wide" data-k="cant" disabled>${CANT}</button></div></div><p class="soft small" id="note" role="status" style="margin-top:14px">Listen first, then choose.</p>`, n);
  $('#v').onclick = async () => { if (await play(c.a.clip, $('#v'), $$('#v rect'))) { $('#vt').textContent = 'Play it again'; $$('.opt').forEach(b => b.disabled = false); say(''); } };
  $$('.opt').forEach(b => b.onclick = () => reveal(n, b.dataset.k));
}

function reveal(n, pick) {
  const r = ROUNDS[n], c = clips[r.id];
  const head = pick === r.right ? 'You’re right, but the voice didn’t tell you.' : pick === 'cant' ? 'You couldn’t have known.' : 'You heard it correctly. It was still wrong.';
  // The symbol never wraps away from the number it belongs to.
  const line = ([x, m, y]) => { const i = x.lastIndexOf(' ') + 1, j = y.search(/ |$/); return `${x.slice(0, i)}<span class="keep">${x.slice(i)}${m ? `<mark>${m}</mark>` : ''}${y.slice(0, j)}</span>${y.slice(j)}`; };
  show(`<h2>${head}</h2><p>The written message was the first one, in red. The voice skipped ${r.lost}, so it sounds just like the second one. Play both.</p>
    <div class="slips"><button class="slip a" id="a"><span class="play"></span><span class="w">${line(r.a)}</span><span class="soft small">${r.ma}</span></button>
    ${both(c)}
    <button class="slip b" id="b"><span class="play"></span><span class="w">${line(r.b)}</span><span class="soft small">${r.mb}</span></button></div>
    <p>Two truths. One voice. Both say “${r.heard}”.</p><p class="soft small" id="note" role="status"></p>
    <button class="go" id="go">Repair the message</button>`, n);
  $('#a').onclick = () => play(c.a.clip, $('#a'), $$('.ra')); $('#b').onclick = () => play(c.b.clip, $('#b'), $$('.rb'));
  $('#go').onclick = () => repaired(n);
}

function repaired(n) {
  const r = ROUNDS[n], c = clips[r.id], last = n === ROUNDS.length - 1;
  show(`<h2>Write the symbol as a word, and the voice says it.</h2>
    <div class="said"><p class="soft small">Before</p><p><b>${r.a.join('')}</b></p><p class="soft small" style="margin-top:8px">After</p><p><b>${c.fixed.text}</b></p></div>
    <button class="voice" id="v"><span class="ic"></span><span><span class="t">Play the repaired message</span>${wave(c.fixed.peaks)}</span></button>
    <p class="soft small" id="note" role="status" style="margin-top:14px"></p><button class="go" id="go" style="margin-top:10px">${last ? 'See what happened' : 'Next message'}</button>`, n);
  $('#v').onclick = () => play(c.fixed.clip, $('#v'), $$('#v rect')); $('#go').onclick = () => last ? end() : listen(n + 1);
}

function end() {
  show(`<h2>Someone reading would have caught all three. Someone listening had no chance.</h2>
    <ul class="recap">${ROUNDS.map(r => `<li><span class="red">${r.a.join('')}</span><span class="blue">${r.b.join('')}</span><span class="soft">Both spoken as “${r.heard}”</span></li>`).join('')}</ul>
    <p>These recordings are from Sarvam’s latest TTS model. Each message was recorded several times, and the words came out the same every time.</p>
    <button class="go" id="go">Play again</button>`);
  $('#go').onclick = intro;
}
intro();
