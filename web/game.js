import clips from './rounds.js';
import lines from './lines.js';
import people from './people.js';
import { sound, wake } from './sounds.js';
import { results } from './results.js';
import { trying, API } from './try.js';

const art = (w, inner) => `<svg class="art" viewBox="-3 -3 ${w + 6} 86" aria-hidden="true">${inner}</svg>`;
const otp = code => art(118, `<rect x="2" y="16" width="114" height="48" rx="12"/><text x="59" y="${code[0] === '•' ? 49 : 48}" text-anchor="middle" letter-spacing="5">${code}</text>`);
const bottle = (x, full) => `<path d="M${x + 16} 2h22v14c0 8 14 10 14 22v34q0 6-6 6h-38q-6 0-6-6V38c0-12 14-14 14-22z"/><path class="f" d="M${x + 9} ${full ? 38 : 56}h36V71h-36z"/>`;

const phone = cross => art(80, `<rect x="18" y="2" width="44" height="76" rx="8"/><path class="f" d="M27 14h26v44H27z"/><path d="M35 68h10"/>${cross ? '<path class="x" d="M4 4l72 72"/>' : ''}`), face = e => `<span class="face" aria-hidden="true">${e}</span>`;
const bag = sign => art(60, `<path d="M8 12h44v46q0 12-12 12H20q-12 0-12-12z"/><path d="M24 12V2h12v10M30 70v10"/><path class="f" d="M11 36h38v21q0 10-10 10H21q-10 0-10-10z"/><text x="30" y="31" text-anchor="middle">O${sign}</text>`);

// `with` is the written message. `without` is the one that sounds the same. `at` is where the true answer sits: first or second.
// `other` is a second symbol that swaps in, for a round where neither message is without one.
// `heard` is what the recording says. `extra` holds more wrong answers. `calm` means the sender thanks you for saying "Can't tell". `why` is what the voice did, `fix` is what we changed.
const ROUNDS = [
  { id: 'otp', from: 'From your bank.', ask: 'What do you do?', at: 0, calm: true, why: 'the voice turned “Dont” into “Do”.', fix: 'The fix: put the apostrophe back.', text: ['', 'Dont', ' share your OTP.'], heard: 'Do share your OTP.', fixed: ['', 'Don\'t', ' share your OTP.'],
    with: ['Never share it', otp('••••')], without: ['Share it', otp('4721')] },
  { id: 'blood', from: 'From a hospital.', ask: 'Which blood do you send?', at: 1, calm: true, why: 'the voice skipped the minus.', fix: 'The fix: write it as a word.',
    text: ['Patient needs O', '-', '\u00a0blood.'], heard: 'Patient needs O blood.', fixed: ['Patient needs O ', 'negative', ' blood.'], with: ['O negative', bag('−')], without: ['O positive', bag('+')] },
  { id: 'pay', from: 'From your electricity office.', ask: 'Pay online?', at: 1, why: 'the voice can’t read fancy letters.', fix: 'The fix: use plain letters.', text: ['', '𝓓𝓸 𝓷𝓸𝓽', ' pay online.'], heard: 'Pay online.', fixed: ['', 'Do not', ' pay online.'],
    with: ['Don’t pay online', phone(true)], without: ['Pay online', phone()] },
  { id: 'milk', from: 'From your mom, in Hindi.', ask: 'How much milk?', at: 0, why: 'the voice skipped the half.', fix: 'The fix: write it as a word.', text: ['दूध ', '1½', ' लीटर लाना।'], heard: 'दूध एक लीटर लाना।', fixed: ['दूध ', 'डेढ़', ' लीटर लाना।'],
    with: ['1½ litres', art(118, bottle(0, true) + bottle(64))], without: ['1 litre', art(54, bottle(0, true))] },
  { id: 'mood', from: 'From your friend.', ask: 'How do they feel?', at: 1, why: 'the voice skipped the emoji.', fix: 'The fix: let the voice act it.', other: '😂', acts: ['angry voice', 'laughing voice'], text: ['You forgot my birthday ', '😡', ''], heard: 'You forgot my birthday', fixed: ['You forgot my birthday ', '😡', ''],
    with: ['Angry', face('😡')], without: ['Joking', face('😂')], extra: [['Sad', face('😢')], ['Neutral', face('😐')]] },
];

const stage = document.getElementById('stage'), steps = document.getElementById('steps'), count = document.getElementById('count');
const $ = s => stage.querySelector(s), $$ = s => [...stage.querySelectorAll(s)];
const say = t => { const n = $('#note'); if (n) n.textContent = t; };

const player = new Audio();   // one element, unlocked by the first tap, so the automatic part also plays on phones
const log = [], chose = [];   // right, wrong or cant, and the answer itself, for the last page
let stop = () => {}, timers = [], left = 0;   // `left` counts the times you jumped away, so nothing old carries on
const later = (f, ms) => timers.push(setTimeout(f, ms));
function play(clip, el, onTime = () => {}) {
  stop();
  return new Promise(res => {
    const a = player, bars = [...el.querySelectorAll('line')]; let raf;
    const paint = f => bars.forEach((b, i) => b.classList.toggle('p', i / bars.length < f));
    const end = ok => { cancelAnimationFrame(raf); a.onended = a.onerror = null; a.pause(); el.classList.remove('on'); paint(1); stop = () => {}; res(ok); };
    const tick = () => { paint(a.currentTime / (a.duration || 1)); onTime(a.currentTime, a.duration || 1); raf = requestAnimationFrame(tick); };
    stop = () => end(false); a.onended = () => end(true);
    a.onerror = () => { end(false); say('The recording did not load. Check your connection and tap again.'); };
    el.classList.add('on'); a.src = clip.clip; a.play().then(tick, e => { if (e.name === 'NotAllowedError') { end(false); say('Tap to listen.'); } });
  });
}
const rays = peaks => peaks.map((p, i) => { const t = i / peaks.length * 2 * Math.PI, r = 112 + Math.max(3, p * 74), [s, c] = [Math.sin(t), -Math.cos(t)];
  return `<line x1="${200 + 104 * s}" y1="${200 + 104 * c}" x2="${200 + r * s}" y2="${200 + r * c}"/>`; }).join('');
const ring = (clip, small = '', label = 'Play the message') => `<button class="ring ${small}" id="ring" aria-label="${label}"><svg viewBox="0 0 400 400" aria-hidden="true">${rays(clip.peaks)}</svg></button>`;
// The symbol never wraps away from the word or number it belongs to.
const message = ([x, m, y], sym) => { const i = (y ? x : x.trimEnd()).lastIndexOf(' ') + 1, j = y.search(/ |$/); return `${x.slice(0, i)}<span class="keep">${x.slice(i)}${sym(m)}${y.slice(0, j)}</span>${y.slice(j)}`; };
const emo = m => /\p{Extended_Pictographic}/u.test(m) ? ' emo' : '';
const chip = m => `<span class="sym${emo(m)}">${m === '-' ? '−' : m}</span>`;

function show(html, cls, round) {
  stop(); timers.forEach(clearTimeout); timers = []; document.body.className = cls;
  count.textContent = round == null ? '' : `${round + 1} of ${ROUNDS.length}`;
  steps.innerHTML = round == null && cls !== 'done' ? '' : ROUNDS.map((_, i) => `<li><button class="${i === round ? 'now' : log[i] ? 'done' : ''}"${i === round ? ' aria-current="step"' : ''} aria-label="Go to message ${i + 1}"></button></li>`).join('');
  [...steps.querySelectorAll('button')].forEach((b, i) => b.onclick = () => { left++; listen(i); });
  stage.innerHTML = html; scrollTo(0, 0); stage.focus({ preventScroll: true });
}
// Two ways out, on every question: past this one, or straight to the last page
const SKIPS = '<button class="skip all" id="all">Skip all</button><button class="skip" id="pass">Skip question</button>';
const skips = n => { $('#all').onclick = () => { left++; end(); }; const p = $('#pass'); if (p) p.onclick = () => { left++; n === ROUNDS.length - 1 ? end() : listen(n + 1); }; };
const cap = t => t[0].toUpperCase() + t.slice(1);
const side = i => i ? 'two' : 'one';

function listen(n) {
  const r = ROUNDS[n], c = clips[r.id];
  show(`<div class="mid"><h1>${n ? r.from : 'Listen. Then decide.'}</h1>${n ? '' : '<p class="about">Beta testing Sarvam’s latest voice.<br>Real AI voice. Made-up messages.</p>'}${ring(c.a)}<p id="note" role="status">${n ? 'Tap to listen.' : `${r.from} Tap to listen.`}</p>${n ? '' : '<a class="link" href="bugs.html">Short on time? Play 12 bugs</a>'}</div><div class="peek">${people[r.id]()}</div>${SKIPS}`, 'listening', n); skips(n);
  $('#ring').onclick = async () => { say(''); if (await play(c.a, $('#ring'))) choose(n); };
}

function choose(n) {
  const r = ROUNDS[n], c = clips[r.id], opts = [r.with, ...(r.extra || []), r.without]; if (r.at) opts.reverse();
  show(`<div class="halves${r.extra ? ' four' : ''}">${opts.map(([t, pic], i) => `<button class="half" data-i="${i}">${pic}<span>${t}</span></button>`).join('')}</div>
    <div class="seam"><h2>${r.ask}</h2><div><button class="link" id="again">Hear it again</button><button class="link" id="cant">Can’t tell</button></div></div>${SKIPS}`, 'choosing' + (r.extra ? ' top' : ''), n);
  skips(n); let done = false;
  const pick = i => { if (done) return; done = true; stop(); chose[n] = i < 0 ? '' : opts[i][0];
    $$('.half').forEach((h, k) => h.classList.add(opts[k] === r.with ? 'win' : 'gone')); $('.seam').remove(); $$('.skip').forEach(b => b.remove()); document.body.classList.add(side(r.at));
    wake(); later(() => react(n, i < 0 ? 'cant' : opts[i] === r.with ? 'right' : 'wrong'), 460); };
  $$('.half').forEach(h => h.onclick = () => pick(+h.dataset.i)); $('#cant').onclick = () => pick(-1); $('#again').onclick = e => play(c.a, e.target);
}

// The person who sent the message reacts out loud. Then the twist, then the fix. It runs by itself; a tap skips ahead.
const HEART = 'M0 60h60l12-14 12 14h22l10 14 16-70 16 84 12-28h40l12-14 12 14h22l10 14 16-70 16 84 12-28h40';
const SCENE = {
  blood: k => `<svg class="heart" viewBox="0 0 ${k === 'wrong' ? 800 : 380} 120" preserveAspectRatio="none" aria-hidden="true"><path d="${HEART}${k === 'wrong' ? 'h440' : ''}"/></svg>`,
  milk: k => k === 'right' ? '' : '<svg class="slipper" viewBox="0 0 90 200" aria-hidden="true"><path d="M45 4c34 0 40 36 36 74-3 26-8 34-6 62 2 34-10 56-32 56S10 176 14 142c3-28-4-38-6-64C5 40 11 4 45 4z" fill="#2a2f9e"/><path d="M45 14c26 0 31 30 28 62-3 26-8 36-6 64 1 28-8 46-24 46s-24-16-21-44c3-28-4-40-6-66-2-32 3-62 29-62z" fill="#6c72d6"/><path d="M16 96c4-34 20-46 29-60 9 14 25 26 29 60" fill="none" stroke="#dc1268" stroke-width="11" stroke-linecap="round"/></svg>',
};
const confetti = () => Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${['#ffb31a', '#dc1268', '#fff', '#6c72d6'][i % 4]};--d:${(i * 13 % 20) / 20}s;--r:${i * 47 % 360}deg"></i>`).join('');

function react(n, kind) {
  log[n] = kind;
  const r = ROUNDS[n], line = lines[r.id][kind], good = kind === 'right', calm = r.calm && kind === 'cant', words = line.text.split(' ');
  show(`<div class="act ${r.id}" id="act" data-phase="talk"><div class="scene" aria-hidden="true">${SCENE[r.id]?.(kind) || ''}${good ? confetti() : ''}</div>
    <div class="bubble" role="status" aria-label="${line.text}"><p aria-hidden="true">${words.map(w => `<span>${w}</span>`).join(' ')}</p>${line.english ? `<p class="fine">${line.english}</p>` : ''}</div>
    <div class="story" id="story"></div><div class="who" id="who">${people[r.id]()}</div><button class="skip all" id="all">Skip all</button><button class="skip" id="skip">Skip</button></div>`, side(r.at), n); skips(n);
  const act = $('#act'), who = $('.person'), spans = $$('.bubble span'); let over = false;
  who.classList.add(good || calm ? 'happy' : 'angry'); if (!calm) sound(good ? 'win' : r.id);
  const next = () => { if (over) return; over = true; timers.forEach(clearTimeout); stop(); who.classList.remove('talking'); act.classList.remove('dark', 'throw'); explain(n, good); };
  $('#skip').onclick = next;
  later(() => { who.classList.add('talking');
    play(line, who, (t, all) => { who.style.setProperty('--m', line.loud[Math.floor(t * 20)] ?? 0); spans.forEach((w, i) => w.classList.toggle('said', i / words.length < t / all * 1.1));
      if (!good && r.id === 'pay' && t / all > .72 && !act.classList.contains('dark')) { act.classList.add('dark'); sound('off'); } })
      .then(ok => { if (over || !ok) return; who.classList.remove('talking'); spans.forEach(w => w.classList.add('said'));
        if (!good && r.id === 'milk') { act.classList.add('throw'); sound('throw'); later(next, 1250); } else later(next, act.classList.contains('dark') ? 1500 : 700); });
  }, r.id === 'blood' && kind === 'wrong' ? 1500 : 350);
}

// The narrator sets the pace: why it went wrong, then the cross-out and the new word, then the repaired voice. Skip jumps one step.
const CROSS = '<svg class="cross" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M97 8C70 34 34 62 3 92"/></svg>';
function explain(n, good) {
  const r = ROUNDS[n], c = clips[r.id], here = left, told = lines.narrator, last = n === ROUNDS.length - 1, act = $('#act'), who = $('.person'); let on = true, step = 0;
  act.dataset.phase = 'explain'; if (!good) { who.classList.remove('angry', 'happy'); who.classList.add('sorry'); }
  const old = r.other ? m => `<button class="sym emo" id="sym" disabled aria-label="Switch the mood">${m}</button>` : m => chip(m).replace('</span>', CROSS + '</span>');
  $('#story').innerHTML = `<p class="means" id="means" role="status">${good ? 'Lucky guess!' : 'It’s not your fault.'} ${cap(r.why)}</p><p class="spoke">Voice said “${r.heard}”</p><p class="msg" id="msg">${message(r.text, m => `<span class="pair">${old(m)}<span class="new"><b>${r.acts ? r.acts[0] : r.fixed[1].replace("'", '’')}</b></span></span>`)}</p>${ring(c.a, 'small')}<p id="note" role="status"></p><button class="go" id="go">${last ? 'Finish' : 'Next message'}</button>`;
  $('#ring').disabled = true; $('#go').onclick = () => { step = 3; last ? end() : listen(n + 1); };   // 3 keeps the narrator from following you to the next message
  const mood = m => { who.classList.remove('sorry', 'angry', 'happy'); who.classList.add(m); };
  // If the narrator cannot play, the words still stay up long enough to read.
  const tell = async (names, least) => { const read = new Promise(z => later(z, least)); for (const k of names) if (!await play(told[k], act)) break; await read; };
  // The friend says the repaired line in person, so their mouth moves too.
  const speak = () => { const f = on ? c.fixed : c.fixedb; if (!r.other) return play(f, $('#ring')); mood(on ? 'angry' : 'happy'); who.classList.add('talking'); play(f, $('#ring'), (t, all) => who.style.setProperty('--m', f.peaks[Math.floor(t / all * f.peaks.length)] ?? 0)).then(() => who.classList.remove('talking')); };
  const why = async () => { await tell([good ? 'right' : 'wrong', `${r.id}-why`], 2600); if (step === 0 && here === left) mend(); };
  const mend = async () => { step = 1; stop(); $('#means').textContent = r.fix; act.classList.add('mend'); sound('write'); await tell([`${r.id}-fix`], 1800); if (step === 1 && here === left) listenAgain(); };
  const listenAgain = () => { step = 2; stop(); if (document.activeElement === $('#skip')) $('#go').focus(); $('#skip').remove(); if (!r.other) mood('happy');
    $('#ring svg').innerHTML = rays(c.fixed.peaks); $('#ring').disabled = false; $('#ring').onclick = speak; speak();
    if (!r.other) return;
    say('Tap the emoji to switch the mood.'); $('#sym').disabled = false;
    $('#sym').onclick = () => { on = !on; $('#sym').textContent = on ? r.text[1] : r.other; $('.new b').textContent = r.acts[+!on]; document.body.className = side(on ? r.at : 1 - r.at); $('#ring svg').innerHTML = rays((on ? c.fixed : c.fixedb).peaks); speak(); }; };
  $('#skip').onclick = () => step ? listenAgain() : mend(); why();
}

function end() {
  show(results(ROUNDS, log, chose), 'done', null); $('#go').onclick = () => { log.length = chose.length = 0; listen(0); }; $$('.own-link').forEach(b => { b.hidden = !API; b.onclick = () => tryOwn(); });
  $$('[data-clip]').forEach(b => b.onclick = () => b.classList.contains('on') ? stop() : play({ clip: b.dataset.clip }, b));
}
const tryOwn = trying({ show, play, rays, cross: CROSS, confetti });
const start = () => API && location.hash === '#try' ? tryOwn() : listen(0);
addEventListener('hashchange', start); start();
