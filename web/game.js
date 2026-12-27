import clips from './rounds.js';

const art = (w, inner) => `<svg class="art" viewBox="-3 -3 ${w + 6} 86" aria-hidden="true">${inner}</svg>`;
const coins = cls => art(154, [0, 54, 108].map((x, i) => Array.from({ length: i + 2 }, (_, k) => `<rect class="${cls}" x="${x}" y="${64 - k * 19}" width="46" height="13" rx="6"/>`).join('')).join(''));
const pill = '<circle cx="40" cy="40" r="38"/><path d="M40 2v76"/>', half = '<path d="M130 2a38 38 0 0 0 0 76z"/>';
const bottle = (x, full) => `<path d="M${x + 16} 2h22v14c0 8 14 10 14 22v34q0 6-6 6h-38q-6 0-6-6V38c0-12 14-14 14-22z"/><path class="f" d="M${x + 9} ${full ? 38 : 56}h36V71h-36z"/>`;

// `with` is the written message. `without` is the one that sounds the same. `at` is where the true answer sits: first or second.
const ROUNDS = [
  { id: 'bank', from: 'From your bank.', ask: 'Have it, or owe it?', at: 1, text: ['Your account balance is ', '-', '₹1,200.'], fixed: ['Your account balance is ', 'minus', ' ₹1,200.'],
    with: ['You owe ₹1,200', coins('d')], without: ['You have ₹1,200', coins('f')] },
  { id: 'tablet', from: 'From your chemist.', ask: 'How much do you take?', at: 0, text: ['Take 1', '½', ' tablet at night.'], fixed: ['Take 1 ', 'and a half', ' tablet at night.'],
    with: ['1½ tablets', art(132, pill + half)], without: ['1 tablet', art(80, pill)] },
  { id: 'milk', from: 'From home, in Hindi.', ask: 'How much milk?', at: 1, text: ['दूध 1', '½', ' लीटर लाना।'], fixed: ['दूध ', 'डेढ़', ' लीटर लाना।'],
    with: ['1½ litres', art(118, bottle(0, true) + bottle(64))], without: ['1 litre', art(54, bottle(0, true))] },
];

const stage = document.getElementById('stage'), steps = document.getElementById('steps');
const $ = s => stage.querySelector(s), $$ = s => [...stage.querySelectorAll(s)];
const say = t => { const n = $('#note'); if (n) n.textContent = t; };

let stop = () => {};
function play(clip, el) {
  stop();
  return new Promise(res => {
    const a = new Audio(clip.clip), bars = [...el.querySelectorAll('line')]; let raf;
    const paint = f => bars.forEach((b, i) => b.classList.toggle('p', i / bars.length < f));
    const end = ok => { cancelAnimationFrame(raf); a.onended = a.onerror = null; a.pause(); el.classList.remove('on'); paint(1); stop = () => {}; res(ok); };
    const tick = () => { paint(a.currentTime / (a.duration || 1)); raf = requestAnimationFrame(tick); };
    stop = () => end(false); a.onended = () => end(true);
    a.onerror = () => { end(false); say('The recording did not load. Check your connection and tap again.'); };
    el.classList.add('on'); a.play().then(tick, () => {});
  });
}
const lines = peaks => peaks.map((p, i) => { const t = i / peaks.length * 2 * Math.PI, r = 112 + Math.max(3, p * 74), [s, c] = [Math.sin(t), -Math.cos(t)];
  return `<line x1="${200 + 104 * s}" y1="${200 + 104 * c}" x2="${200 + r * s}" y2="${200 + r * c}"/>`; }).join('');
const ring = (clip, small = '', label = 'Play the message') => `<button class="ring ${small}" id="ring" aria-label="${label}"><svg viewBox="0 0 400 400" aria-hidden="true">${lines(clip.peaks)}</svg></button>`;
// The symbol never wraps away from the number it belongs to.
const message = ([x, m, y], sym) => { const i = x.lastIndexOf(' ') + 1, j = y.search(/ |$/); return `${x.slice(0, i)}<span class="keep">${x.slice(i)}${sym(m)}${y.slice(0, j)}</span>${y.slice(j)}`; };
const chip = m => `<span class="sym">${m === '-' ? '−' : m}</span>`;

function show(html, cls, round) {
  stop(); document.body.className = cls;
  steps.innerHTML = round == null ? '' : ROUNDS.map((_, i) => `<li class="${i < round ? 'done' : i === round ? 'now' : ''}"${i === round ? ' aria-current="step"' : ''} aria-label="Message ${i + 1}"></li>`).join('');
  stage.innerHTML = html; scrollTo(0, 0); stage.focus({ preventScroll: true });
}
const side = i => i ? 'two' : 'one';

function listen(n) {
  const r = ROUNDS[n], c = clips[r.id];
  show(`<div class="mid"><h1>${n ? r.from : 'A message you can only hear.'}</h1>${ring(c.a)}<p id="note" role="status">${n ? 'Tap to listen.' : `${r.from} Tap to listen.`}</p></div>`, '', n);
  $('#ring').onclick = async () => { say(''); if (await play(c.a, $('#ring'))) choose(n); };
}

function choose(n) {
  const r = ROUNDS[n], c = clips[r.id], opts = r.at ? [r.without, r.with] : [r.with, r.without];
  show(`<div class="halves">${opts.map(([t, pic], i) => `<button class="half" data-i="${i}">${pic}<span>${t}</span></button>`).join('')}</div>
    <div class="seam"><h2>${r.ask}</h2><div><button class="link" id="again">Hear it again</button><button class="link" id="cant">Can’t tell</button></div></div>`, 'choosing', n);
  let done = false;
  const pick = i => { if (done) return; done = true; stop();
    $$('.half').forEach((h, k) => h.classList.add(k === r.at ? 'win' : 'gone')); $('.seam').remove();
    setTimeout(() => reveal(n, i === r.at), 460); };
  $$('.half').forEach(h => h.onclick = () => pick(+h.dataset.i)); $('#cant').onclick = () => pick(-1); $('#again').onclick = e => play(c.a, e.target);
}

function reveal(n, right) {
  const r = ROUNDS[n], c = clips[r.id]; let on = true;
  show(`<div class="mid"><p class="means" id="means" role="status">${right ? 'Right! But the voice never said it.' : 'The voice skipped something.'}</p>
    <p class="msg">${message(r.text, m => `<button class="sym" id="sym" aria-pressed="true" aria-label="${m === '-' ? 'minus sign' : 'half'}">${m === '-' ? '−' : m}</button>`)}</p>
    ${ring(c.a, 'small')}<p id="note" role="status">Tap the pink symbol.</p><button class="go" id="go">Fix it</button></div>`, side(r.at), n);
  const speak = () => play(on ? c.a : c.b, $('#ring'));
  $('#ring').onclick = speak; $('#go').onclick = () => fixed(n);
  $('#sym').onclick = () => {
    on = !on; const s = $('#sym'); s.classList.toggle('out', !on); s.setAttribute('aria-pressed', on);
    document.body.className = side(on ? r.at : 1 - r.at); $('#means').textContent = (on ? r.with : r.without)[0];
    $('#ring svg').innerHTML = lines((on ? c.a : c.b).peaks); say('New meaning. Same words.'); speak();
  };
}

function fixed(n) {
  const r = ROUNDS[n], c = clips[r.id], last = n === ROUNDS.length - 1;
  show(`<div class="mid"><p class="means">${r.with[0]}. Now you can hear it.</p><p class="msg">${message(r.fixed, chip)}</p>${ring(c.fixed, 'small')}<p id="note" role="status"></p><button class="go" id="go">${last ? 'Finish' : 'Next message'}</button></div>`, side(r.at), n);
  $('#ring').onclick = () => play(c.fixed, $('#ring')); $('#go').onclick = () => last ? end() : listen(n + 1); $('#ring').onclick();
}

function end() {
  show(`<div class="mid"><h1>One tiny symbol. A different truth.</h1>
    <ul class="recap">${ROUNDS.map((r, i) => `<li><button class="${side(r.at)}" data-i="${i}" aria-label="Play: ${r.text.join("")}"><span>${message(r.text, chip)}</span></button></li>`).join('')}</ul>
    <p class="fine" id="note" role="status">The voice is Sarvam’s latest TTS model. The messages are made up.</p><button class="go" id="go">Play again</button></div>`, '', null);
  $$('.recap button').forEach(b => b.onclick = () => play(clips[ROUNDS[b.dataset.i].id].a, b)); $('#go').onclick = () => listen(0);
}
listen(0);
