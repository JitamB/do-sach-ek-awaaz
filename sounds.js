// Small sound effects made in the browser, so there is nothing to download.
let ctx;
export function wake() { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); }
function tone(from, to, at, secs, type = 'sine', vol = .12) { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + secs);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + Math.max(.01, secs - .05)); g.gain.linearRampToValueAtTime(0, t + secs); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + secs); }
function noise(at, secs, from, to, vol = .2) { const t = ctx.currentTime + at, b = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + secs); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + secs); s.connect(f).connect(g).connect(ctx.destination); s.start(t); }
const FX = {
  blood: () => { tone(880, 880, 0, .09); tone(880, 880, .38, .09); tone(820, 820, .76, 1.1, 'sine', .08); },   // heart monitor goes flat
  bank: () => { noise(.5, .12, 300, 120, .5); tone(120, 60, .5, .16, 'square', .1); },                         // stamp
  mood: () => noise(0, .7, 3000, 6000, .12),                                                                    // steam
  off: () => { noise(0, .06, 2500, 1500, .3); tone(300, 40, .03, .7, 'sawtooth', .07); },                       // power cut
  throw: () => { noise(0, .55, 400, 2600, .25); noise(.56, .16, 260, 90, .9); tone(130, 50, .56, .18, 'sine', .3); },   // slipper
  write: () => { noise(.05, .3, 2600, 1700, .16); for (let i = 0; i < 5; i++) noise(.62 + i * .1, .08, 3200, 2300, .1); },   // pen
  win: () => { tone(660, 660, 0, .12, 'triangle', .14); tone(880, 880, .12, .12, 'triangle', .14); tone(1320, 1320, .24, .3, 'triangle', .14); },
};
export const sound = name => { if (ctx) FX[name]?.(); };
