import clips from './rounds.js';

const art = (w, inner) => `<svg class="art" viewBox="-3 -3 ${w + 6} 86" aria-hidden="true">${inner}</svg>`;
const coins = cls => art(154, [0, 54, 108].map((x, i) => Array.from({ length: i + 2 }, (_, k) => `<rect class="${cls}" x="${x}" y="${64 - k * 19}" width="46" height="13" rx="6"/>`).join('')).join(''));
const bottle = (x, full) => `<path d="M${x + 16} 2h22v14c0 8 14 10 14 22v34q0 6-6 6h-38q-6 0-6-6V38c0-12 14-14 14-22z"/><path class="f" d="M${x + 9} ${full ? 38 : 56}h36V71h-36z"/>`;

const phone = cross => art(80, `<rect x="18" y="2" width="44" height="76" rx="8"/><path class="f" d="M27 14h26v44H27z"/><path d="M35 68h10"/>${cross ? '<path class="x" d="M4 4l72 72"/>' : ''}`), face = e => `<span class="face" aria-hidden="true">${e}</span>`;
const bag = sign => art(60, `<path d="M8 12h44v46q0 12-12 12H20q-12 0-12-12z"/><path d="M24 12V2h12v10M30 70v10"/><path class="f" d="M11 36h38v21q0 10-10 10H21q-10 0-10-10z"/><text x="30" y="31" text-anchor="middle">O${sign}</text>`);

// `with` is the written message. `without` is the one that sounds the same. `at` is where the true answer sits: first or second.
// `other` is a second symbol that swaps in, for a round where neither message is without one.
// `extra` holds more wrong answers. `oops` is said after a wrong pick, `why` is what the voice did, `fix` is what we changed.
const ROUNDS = [
  { id: 'blood', from: 'From a hospital.', ask: 'Which blood do you send?', at: 1, oops: 'Wrong blood!', why: 'the voice skipped the minus.', fix: 'The fix: write it as a word.',
    text: ['Patient needs O', '-', '\u00a0blood.'], fixed: ['Patient needs O ', 'negative', ' blood.'], with: ['O negative', bag('−')], without: ['O positive', bag('+')] },
  { id: 'bank', from: 'From your bank.', ask: 'Have it, or owe it?', at: 0, oops: 'No, you owe it!', why: 'the voice skipped the minus.', fix: 'The fix: write it as a word.', text: ['Your account balance is ', '-', '₹1,200.'], fixed: ['Your account balance is ', 'minus', ' ₹1,200.'],
    with: ['You owe ₹1,200', coins('d')], without: ['You have ₹1,200', coins('f')] },
  { id: 'pay', from: 'From your electricity office.', ask: 'Pay online?', at: 1, oops: 'Don’t pay!', why: 'the voice can’t read fancy letters.', fix: 'The fix: use plain letters.', text: ['', '𝗗𝗼 𝗻𝗼𝘁', ' pay online.'], fixed: ['', 'Do not', ' pay online.'],
    with: ['Don’t pay online', phone(true)], without: ['Pay online', phone()] },
  { id: 'milk', from: 'From home, in Hindi.', ask: 'How much milk?', at: 0, oops: 'Not enough milk!', why: 'the voice skipped the half.', fix: 'The fix: write it as a word.', text: ['दूध 1', '½', ' लीटर लाना।'], fixed: ['दूध ', 'डेढ़', ' लीटर लाना।'],
    with: ['1½ litres', art(118, bottle(0, true) + bottle(64))], without: ['1 litre', art(54, bottle(0, true))] },
  { id: 'mood', from: 'From your friend.', ask: 'How do they feel?', at: 1, oops: 'They were angry!', why: 'the voice skipped the emoji.', fix: 'The fix: let the voice act it.', other: '😂', text: ['You forgot my birthday ', '😡', ''], fixed: ['You forgot my birthday ', '😡', ''],
    with: ['Angry', face('😡')], without: ['Joking', face('😂')], extra: [['Sad', face('😢')], ['Neutral', face('😐')]] },
];

const stage = document.getElementById('stage'), steps = document.getElementById('steps');
const $ = s => stage.querySelector(s), $$ = s => [...stage.querySelectorAll(s)];
const say = t => { const n = $('#note'); if (n) n.textContent = t; };

const player = new Audio();   // one element, unlocked by the first tap, so the automatic part also plays on phones
let stop = () => {}, timer;
function play(clip, el) {
  stop();
  return new Promise(res => {
    const a = player, bars = [...el.querySelectorAll('line')]; let raf;
    const paint = f => bars.forEach((b, i) => b.classList.toggle('p', i / bars.length < f));
    const end = ok => { cancelAnimationFrame(raf); a.onended = a.onerror = null; a.pause(); el.classList.remove('on'); paint(1); stop = () => {}; res(ok); };
    const tick = () => { paint(a.currentTime / (a.duration || 1)); raf = requestAnimationFrame(tick); };
    stop = () => end(false); a.onended = () => end(true);
    a.onerror = () => { end(false); say('The recording did not load. Check your connection and tap again.'); };
    el.classList.add('on'); a.src = clip.clip; a.play().then(tick, e => { if (e.name === 'NotAllowedError') { end(false); say('Tap to listen.'); } });
  });
}
// The losing sound: three falling notes and a sad slide.
let ctx;
function lose() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  const t0 = ctx.currentTime + .02, out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 1100; low.connect(out); out.connect(ctx.destination); out.gain.value = .22;
  [[311, 0, .24], [294, .27, .24], [277, .54, .24], [262, .81, .75]].forEach(([f, at, d], i) => { const o = ctx.createOscillator(), g = ctx.createGain(), a = t0 + at; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, a); if (i === 3) o.frequency.linearRampToValueAtTime(f * .84, a + d);
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1, a + .03); g.gain.setValueAtTime(1, a + d - .09); g.gain.linearRampToValueAtTime(0, a + d); o.connect(g); g.connect(low); o.start(a); o.stop(a + d); });
}
const lines = peaks => peaks.map((p, i) => { const t = i / peaks.length * 2 * Math.PI, r = 112 + Math.max(3, p * 74), [s, c] = [Math.sin(t), -Math.cos(t)];
  return `<line x1="${200 + 104 * s}" y1="${200 + 104 * c}" x2="${200 + r * s}" y2="${200 + r * c}"/>`; }).join('');
const ring = (clip, small = '', label = 'Play the message') => `<button class="ring ${small}" id="ring" aria-label="${label}"><svg viewBox="0 0 400 400" aria-hidden="true">${lines(clip.peaks)}</svg></button>`;
// The symbol never wraps away from the word or number it belongs to.
const message = ([x, m, y], sym) => { const i = (y ? x : x.trimEnd()).lastIndexOf(' ') + 1, j = y.search(/ |$/); return `${x.slice(0, i)}<span class="keep">${x.slice(i)}${sym(m)}${y.slice(0, j)}</span>${y.slice(j)}`; };
const emo = m => /\p{Extended_Pictographic}/u.test(m) ? ' emo' : '';
const chip = m => `<span class="sym${emo(m)}">${m === '-' ? '−' : m}</span>`;

function show(html, cls, round) {
  stop(); clearTimeout(timer); document.body.className = cls;
  steps.innerHTML = round == null ? '' : ROUNDS.map((_, i) => `<li class="${i < round ? 'done' : i === round ? 'now' : ''}"${i === round ? ' aria-current="step"' : ''} aria-label="Message ${i + 1}"></li>`).join('');
  stage.innerHTML = html; scrollTo(0, 0); stage.focus({ preventScroll: true });
}
const cap = t => t[0].toUpperCase() + t.slice(1);
const side = i => i ? 'two' : 'one';

function listen(n) {
  const r = ROUNDS[n], c = clips[r.id];
  show(`<div class="mid"><h1>${n ? r.from : 'A message you can only hear.'}</h1>${ring(c.a)}<p id="note" role="status">${n ? 'Tap to listen.' : `${r.from} Tap to listen.`}</p></div>`, '', n);
  $('#ring').onclick = async () => { say(''); if (await play(c.a, $('#ring'))) choose(n); };
}

function choose(n) {
  const r = ROUNDS[n], c = clips[r.id], opts = [r.with, ...(r.extra || []), r.without]; if (r.at) opts.reverse();
  show(`<div class="halves${r.extra ? ' four' : ''}">${opts.map(([t, pic], i) => `<button class="half" data-i="${i}">${pic}<span>${t}</span></button>`).join('')}</div>
    <div class="seam"><h2>${r.ask}</h2><div><button class="link" id="again">Hear it again</button><button class="link" id="cant">Can’t tell</button></div></div>`, 'choosing' + (r.extra ? ' top' : ''), n);
  let done = false;
  const pick = i => { if (done) return; done = true; stop();
    $$('.half').forEach((h, k) => h.classList.add(opts[k] === r.with ? 'win' : 'gone')); $('.seam').remove(); document.body.classList.add(side(r.at));
    if (i >= 0 && opts[i] !== r.with) lose(); timer = setTimeout(() => result(n, i < 0 ? null : opts[i] === r.with), 460); };
  $$('.half').forEach(h => h.onclick = () => pick(+h.dataset.i)); $('#cant').onclick = () => pick(-1); $('#again').onclick = e => play(c.a, e.target);
}

// Runs by itself: what went wrong, then the fix, then the repaired voice.
function result(n, right) {
  const r = ROUNDS[n], c = clips[r.id], last = n === ROUNDS.length - 1; let on = true;
  show(`<div class="mid"><p class="means" id="means" role="status">${right ? `Right! But ${r.why}` : right === null ? cap(r.why) : `${r.oops} ${cap(r.why)}`}</p>
    <p class="msg" id="msg">${message(r.text, chip)}</p>${ring(c.a, 'small')}<p id="note" role="status"></p><button class="go wait" id="go">${last ? 'Finish' : 'Next message'}</button></div>`, side(r.at), n);
  const speak = () => play(on ? c.fixed : c.fixedb, $('#ring')); $('#ring').disabled = true;
  $('#go').onclick = () => last ? end() : listen(n + 1);
  timer = setTimeout(() => {
    $('#means').textContent = r.fix; $('#msg').innerHTML = message(r.fixed, r.other ? m => `<button class="sym emo new" id="sym" aria-label="Switch the mood">${m}</button>` : m => chip(m).replace('sym', 'sym new'));
    $('#ring svg').innerHTML = lines(c.fixed.peaks); $('#ring').disabled = false; $('#ring').onclick = speak; $('#go').classList.remove('wait'); speak();
    if (!r.other) return;
    say('Tap the emoji to switch the mood.');
    $('#sym').onclick = () => { on = !on; $('#sym').textContent = on ? r.text[1] : r.other; document.body.className = side(on ? r.at : 1 - r.at); $('#ring svg').innerHTML = lines((on ? c.fixed : c.fixedb).peaks); speak(); };
  }, 3200);
}

function end() {
  show(`<div class="mid"><h1>One tiny symbol. A different truth.</h1>
    <ul class="recap">${ROUNDS.map((r, i) => `<li><button class="${side(r.at)}" data-i="${i}" aria-label="Play: ${r.text.join("")}"><span>${message(r.text, chip)}</span></button></li>`).join('')}</ul>
    <p class="fine" id="note" role="status">The voice is Sarvam’s latest TTS model. The messages are made up.</p><button class="go" id="go">Play again</button></div>`, '', null);
  $$('.recap button').forEach(b => b.onclick = () => play(clips[ROUNDS[b.dataset.i].id].a, b)); $('#go').onclick = () => listen(0);
}
listen(0);
