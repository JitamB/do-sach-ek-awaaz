// Measures pitch, pitch movement, loudness, speed, brightness and breathiness, then asks: can these tell the tags apart? node measure.mjs sound-out.json
import fs from 'node:fs';
export function feat(file) {
  const b = fs.readFileSync(file), at = b.indexOf('data') + 8, sr = b.readUInt32LE(24), s = new Int16Array(b.buffer.slice(b.byteOffset + at, b.byteOffset + at + ((b.length - at) & ~1)));
  const k = Math.round(sr / 8000), n = Math.floor(s.length / k), x = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < k; j++) m += s[i * k + j]; x[i] = m / k / 32768; }
  const R = sr / k, W = Math.round(.04 * R), H = Math.round(.01 * R), fr = [];
  for (let i = 0; i + 2 * W < n; i += H) { let e = 0, d = 0; for (let j = 0; j < W; j++) { e += x[i + j] ** 2; d += (x[i + j + 1] - x[i + j]) ** 2; }
    let best = 0, lag = 0; const c = []; for (let L = Math.floor(R / 450); L <= Math.ceil(R / 70); L++) { let ab = 0, bb = 0; for (let j = 0; j < W; j++) { ab += x[i + j] * x[i + j + L]; bb += x[i + j + L] ** 2; } const r = ab / Math.sqrt(e * bb + 1e-12); c.push([L, r]); if (r > best) { best = r; } }
    for (const [L, r] of c) if (r > .92 * best) { lag = L; break; }   // shortest strong lag, against octave errors
    fr.push({ e: Math.sqrt(e / W), v: best, f: R / lag, z: Math.sqrt(d / (e + 1e-12)) }); }
  const top = Math.max(...fr.map(q => q.e)), on = fr.map(q => q.e > .05 * top), a = on.indexOf(true), z = on.lastIndexOf(true), act = fr.slice(a, z + 1).filter(q => q.e > .05 * top), vo = act.filter(q => q.v > .6);
  const q = (l, p) => { l = [...l].sort((m, n) => m - n); return l[Math.floor(p * (l.length - 1))]; }, st = vo.map(v => 12 * Math.log2(v.f / 100));
  return { pitch: q(st, .5), move: q(st, .9) - q(st, .1), loud: 20 * Math.log10(Math.sqrt(act.reduce((m, v) => m + v.e ** 2, 0) / act.length)), secs: (z - a) * .01, bright: q(act.map(v => v.z), .5), voiced: vo.length / act.length };
}
if (process.argv[2]) {
  const D = JSON.parse(fs.readFileSync(process.argv[2])).filter(d => d.file).map(d => ({ ...d, s: d.id.split('-')[0], t: d.id.split('-')[1], f: feat(d.file) })), F = Object.keys(D[0].f), T = [...new Set(D.map(d => d.t))], S = [...new Set(D.map(d => d.s))];
  const mean = l => l.reduce((a, b) => a + b, 0) / l.length, sd = l => Math.sqrt(l.reduce((a, b) => a + (b - mean(l)) ** 2, 0) / (l.length - 1));
  for (const s of S) { console.log('\n' + s, D.find(d => d.s === s && d.t === 'none').text); console.log('tag'.padEnd(10), F.map(f => f.padStart(8)).join('')); for (const t of ['none', ...T.filter(t => t !== 'none')]) { const g = D.filter(d => d.s === s && d.t === t); console.log(t.padEnd(10), F.map(f => mean(g.map(d => d.f[f])).toFixed(2).padStart(8)).join('')); } }
  // leave one recording out; nearest average, features scaled by their take-to-take spread within a tag
  const conf = {}; let ok = 0, N = 0; const okS = {};
  for (const s of S) { const G = D.filter(d => d.s === s), sc = Object.fromEntries(F.map(f => [f, Math.sqrt(mean(T.map(t => sd(G.filter(d => d.t === t).map(d => d.f[f])) ** 2)))]));
    for (const d of G) { const g = T.map(t => { const h = G.filter(o => o !== d && o.t === t); return [t, F.reduce((m, f) => m + ((d.f[f] - mean(h.map(o => o.f[f]))) / sc[f]) ** 2, 0)]; }).sort((a, b) => a[1] - b[1])[0][0]; (conf[d.t] ??= {})[g] = (conf[d.t]?.[g] || 0) + 1; N++; if (g === d.t) { ok++; okS[s] = (okS[s] || 0) + 1; } } }
  console.log('\nright', ok, 'of', N, 'chance', (N / T.length).toFixed(0), okS); for (const t of T) console.log(t.padEnd(9), JSON.stringify(conf[t]));
}
