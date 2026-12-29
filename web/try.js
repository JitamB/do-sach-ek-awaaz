// "Try your own message": you type, the friend reads it, and if something was lost you see and hear the fix.
import people from './people.js';
import lines from './lines.js';
import { sound, wake } from './sounds.js';
// The page needs our small server, which keeps the key hidden. GitHub cannot run it, so there the way in is not shown.
export const API = location.hostname.endsWith('github.io') ? '' : '/api/try';
const IDEAS = ['Patient needs O- blood', '𝓝𝓮𝓿𝓮𝓻 pay online', 'कल मत आना 😡', 'PAYMENT FAILED', 'See you at 5'];
const VOICE = { laughing: ['laughing voice', 'happy'], happy: ['happy voice', 'happy'], angry: ['angry voice', 'angry'], sad: ['sad voice', 'sorry'], afraid: ['scared voice', 'sorry'] };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function trying({ show, play, rays, cross, confetti }) {
  const $ = s => document.querySelector(s);
  function ask(text = '') {
    show(`<div class="mid try"><h1>Try your own message.</h1><form id="form"><textarea id="text" rows="2" maxlength="120" placeholder="Type a message" aria-label="Your message">${esc(text)}</textarea><button class="go">Read it aloud</button></form>
      <div class="ideas" aria-label="Examples">${IDEAS.map(t => `<button>${t}</button>`).join('')}</div><p class="fine">It reads 11 languages. Our fix works in Hindi and English for now. After 30 December, you’ll hear Bulbul v4 Flash here, because our access to the latest voice ends. Flash gets “Dont” and CAPITALS right more often.</p><p id="note" role="status"></p></div><div class="peek">${people.mood()}</div>`, 'listening', null);
    const send = t => t.trim() ? read(t.trim()) : ($('#note').textContent = 'Type a message first.');
    $('#form').onsubmit = e => { e.preventDefault(); send($('#text').value); }; $('#text').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send($('#text').value); } };
    document.querySelectorAll('.ideas button').forEach(b => b.onclick = () => send(b.textContent));
  }
  async function read(text) {
    wake();
    show(`<div class="act own" id="act" data-phase="explain"><div class="scene" aria-hidden="true"></div><div class="story"><p class="means" id="means" role="status">First, as you typed it.</p><p class="msg ${text.length > 70 ? 'longer' : text.length > 32 ? 'long' : ''}" id="msg">${esc(text)}</p><button class="ring small" id="ring" disabled aria-label="Play the message"><svg viewBox="0 0 400 400" aria-hidden="true">${rays(Array(56).fill(.12))}</svg></button><div class="after" id="after" hidden></div></div><div class="who">${people.mood()}</div></div>`, 'two', null);
    const act = $('#act'), who = $('.act .person'), here = () => act.isConnected, face = m => { who.classList.remove('happy', 'angry', 'sorry'); if (m) who.classList.add(m); };
    const wait = ms => new Promise(z => setTimeout(z, ms)), means = t => { $('#means').textContent = t; };
    const tell = async (k, least) => { await Promise.all([play(lines.narrator[k], act), wait(least)]); };
    const say = async x => { const r = $('#ring'), n = x.loud.length; r.querySelector('svg').innerHTML = rays(Array.from({ length: 56 }, (_, i) => x.loud[Math.floor(i / 56 * n)] ?? 0)); r.disabled = false; who.classList.add('talking');
      await play({ clip: x.audio }, r, t => who.style.setProperty('--m', x.loud[Math.floor(t * 20)] ?? 0)); if (here()) who.classList.remove('talking'); };
    const finish = (again = '') => { const a = $('#after'); a.hidden = false; a.innerHTML = `${again}<button class="go" id="more">Try another</button>`; $('#more').onclick = () => ask(); };
    // The narrator starts at once, which also covers the wait for the answer
    const [res] = await Promise.all([fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) }).then(r => r.json()).catch(() => ({ error: 'No answer. Check your connection and try again.' })), tell('try-typed', 900)]);
    if (!here()) return;
    if (res.error) { means(res.error); return finish(); }
    if (res.verdict === 'silent') { means('There are no words to read here.'); face('sorry'); return finish(); }
    await say(res.before); if (!here()) return; await wait(350); if (!here()) return;
    $('#ring').onclick = () => say(res.after || res.before);

    // Right words, but a skipped emoji is still a loss
    if (res.verdict === 'good' && /\p{Extended_Pictographic}/u.test(text)) { means(`We heard “${res.before.heard}” The words are right, but the emoji was skipped.`); face('sorry'); return finish(); }
    if (res.verdict === 'good') { means(`We heard “${res.before.heard}” Nothing was lost.`); face('happy'); sound('win'); act.querySelector('.scene').innerHTML = confetti(); await tell('try-good', 900); return here() && finish(); }
    if (res.verdict === 'unchecked') { means('We couldn’t check this one. Did it sound right to you?'); return finish(); }
    if (res.verdict === 'missed') { means(`We heard “${res.before.heard}” ${res.covered ? 'Our fix missed this one.' : 'Our fix only works in Hindi and English for now.'}`); face('sorry'); await tell('try-missed', 1800); return here() && finish(); }
    if (res.verdict === 'unsure') { const u = res.parts.find(p => p.unsure); means(`“${u.unsure}” could mean more than one thing. We’d ask you first.`); face('sorry'); await tell('try-unsure', 1800); return here() && finish(); }

    const moody = res.verdict === 'mood';
    means(moody ? 'The feeling was lost.' : res.before.heard ? `We heard “${res.before.heard}”` : 'This part can get lost.'); face('sorry');
    $('#msg').innerHTML = res.parts.map(p => typeof p === 'string' ? esc(p) : p.unsure ? esc(p.unsure) : p.mood ? `<span class="pair"><span class="sym emo">${esc(p.from)}</span><span class="new small"><b>${VOICE[p.mood][0]}</b></span></span>` : `<span class="pair"><span class="sym">${esc(p.from)}${cross}</span><span class="new"><b>${esc(p.to) || 'not read'}</b></span></span>`).join('');
    const changed = res.parts.filter(p => p.to != null).length; if (changed > 1) $('#msg').classList.add('many');
    await wait(700); if (!here()) return; act.classList.add('mend'); sound('write');
    await tell(moody ? 'try-mood' : 'try-fix', 2200); if (!here()) return;
    means(moody ? 'Now with the feeling.' : `We changed ${changed === 1 ? 'one part' : `${changed} parts`}.`); face(moody || res.mood ? VOICE[res.mood]?.[1] ?? 'happy' : 'happy'); await say(res.after); if (!here()) return;
    means(res.stillWrong ? `Better, but we still heard “${res.after.heard}”` : res.checked ? `Fixed. We heard “${res.after.heard}”` : 'We couldn’t check this one. Did it sound right to you?');
    finish('<button class="hear" id="was">As typed</button><button class="hear" id="now">Fixed</button>');
    $('#was').onclick = () => { face(); say(res.before); }; $('#now').onclick = () => { face(VOICE[res.mood]?.[1] ?? 'happy'); say(res.after); };
  }
  return ask;
}
