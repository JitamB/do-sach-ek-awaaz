// Makes a written message safe to speak: finds symbols the voice drops or misreads and writes them as words.
// Code settles the certain ones. The rest go to `decide`, which picks a meaning from a fixed list.
// Nothing else in the sentence is ever touched.
import { TYPING, TYPING_MEANINGS, MOOD, TAGS, plainLetters, typingRules } from './typing.js';

const N = '0-9०-९';
const L = 'A-Za-z\\u0900-\\u0963\\u0970-\\u097f';
const isHindi = s => /[\u0900-\u0963\u0966-\u097f]/.test(s);
const otherScript = s => /[\u0980-\u0dff]/.test(s);   // Bengali, Tamil and others: only the letters are made plain
const num = s => Number(s.replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966));

export const MEANINGS = {
  minus: 'The dash is a minus sign: subtraction, a number below zero, or a school grade such as A minus or B minus',
  negative: 'The dash means NEGATIVE, as in a blood group or the result of a medical test or report',
  range: 'The dash means TO: a span from one number to another, such as times, ages, prices, pages or amounts',
  hyphen: 'The dash is only a joiner or separator, as in a code, a flat number, a match score or a title, and would not be read out',
  plus: 'The plus sign means add, in addition, or above, or is part of a grade or phone number',
  positive: 'The plus sign means POSITIVE, as in a blood group or the result of a medical test or report',
  per: 'The slash means PER, as in a price or a speed',
  or: 'The slash means OR, between two choices',
  fraction: 'The slash makes a fraction: part of one whole',
  date: 'The slash separates the day and month of a date',
  outof: 'The slash means OUT OF, as in marks or a score',
  other: 'The slash is part of a name, address, code, reference number or a pair of readings',
  ratio: 'The colon makes a ratio or a mixing proportion',
  time: 'The colon is part of a clock time or a reference',
  ...TYPING_MEANINGS,
};

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTHS_HI = ['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
const WORDS = {
  minus: ['minus', 'माइनस'], negative: ['negative', 'नेगेटिव'], positive: ['positive', 'पॉज़िटिव'],
  range: ['to', 'से'], per: ['per', 'प्रति'], or: ['or', 'या'], ratio: ['to', 'अनुपात'],
};
const FRACTIONS = {
  '½': ['half', 'आधा', 'a half'], '¼': ['one quarter', 'एक चौथाई', 'a quarter'], '¾': ['three quarters', 'तीन चौथाई'],
  '⅓': ['one third', 'एक तिहाई'], '⅔': ['two thirds', 'दो तिहाई'],
};
const SLASH_FRACTIONS = { '1/2': '½', '1/4': '¼', '3/4': '¾', '1/3': '⅓', '2/3': '⅔' };
const UNITS = { m: ['metres', 'मीटर'], cm: ['centimetres', 'सेंटीमीटर'], km: ['kilometres', 'किलोमीटर'], ft: ['feet', 'फ़ीट'], मी: ['metres', 'मीटर'], मीटर: ['metres', 'मीटर'] };
const MARKS = { '✅': 0, '✓': 0, '✔': 0, '❌': 1, '✗': 1, '✘': 1, '☑': 2, '☒': 2, '☐': 3, '👍': 4, '👎': 5, '↑': 6, '↓': 7 };
const MARK_WORDS = [['tick', 'टिक'], ['cross', 'क्रॉस'], ['ticked', 'टिक किया हुआ'], ['not ticked', 'टिक नहीं'], ['thumbs up', 'थम्स अप'], ['thumbs down', 'थम्स डाउन'], ['up', 'ऊपर'], ['down', 'नीचे']];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
const plain = (s, set) => [...s].map(c => c === '⁻' ? '-' : set.indexOf(c)).join('');

function fraction(whole, f, hi) {
  if (!hi) return whole ? `${whole} and ${FRACTIONS[f][2] || FRACTIONS[f][0]}` : FRACTIONS[f][0];
  if (!whole) return FRACTIONS[f][1];
  const n = num(whole);
  if (f === '½') return n === 1 ? 'डेढ़' : n === 2 ? 'ढाई' : `साढ़े ${whole}`;
  if (f === '¼') return `सवा ${whole}`;
  if (f === '¾') return `पौने ${n + 1}`;
  return `${whole} सही ${FRACTIONS[f][1]}`;
}

// Leave these exactly as they are: links, emails, full dates, phone numbers.
const SKIP = new RegExp([
  'https?://\\S+', 'www\\.\\S+', '\\S+@\\S+\\.\\S+',
  `(?<![${N}])[${N}]{1,4}([-/.])[${N}]{1,2}\\1[${N}]{2,4}(?![${N}])`,
  `\\+?[${N}]{2,}(?:-[${N}]{2,}){2,}`, `(?<![${N}])\\+?[${N}]{2,5}-[${N}]{5,}`, `[${N}]{5}-[${N}]{5}`,
].join('|'), 'g');

// Each finder returns { text, label } when certain, or { options, write } when the meaning depends on context.
const FINDERS = [
  ...TYPING,
  // ₹500/- : the ending has no meaning of its own
  [new RegExp(`(?<=[${N}])\\s?/[-–−](?![${N}])`, 'g'), () => ({ text: '', label: 'drop' })],
  [/\bw\/o\b/gi, () => ({ text: 'without', label: 'without' })],
  // Tea w/ milk, tea w/milk. Not a/w or b/w
  [/(?<![\w/])w\/(?=(\s?)[a-z])/gi, m => ({ text: m[1] ? 'with' : 'with ', label: 'with' })],
  [/\band\/or\b/gi, () => ({ text: 'and or', label: 'or' })],
  [/(?<![A-Za-z0-9])([+\-−–])ve\b/gi, (m, hi) => { const k = m[1] === '+' ? 'positive' : 'negative'; return { text: WORDS[k][+hi], label: k }; }],
  // O-ve, AB +ve : a blood group
  [/(?<=(?:^|[^A-Za-z\u0900-\u097f])(?:AB|A|B|O|एबी|ए|बी|ओ))\s?([+\-−–])\s?ve\b/g, (m, hi) => { const k = m[1] === '+' ? 'positive' : 'negative'; return { text: ` ${WORDS[k][+hi]}`, label: k }; }],
  [new RegExp(`([${N}]+)?\\s?([½¼¾⅓⅔])`, 'g'), (m, hi) => ({ text: (m[0].startsWith(' ') ? ' ' : '') + fraction(m[1], m[2], hi), label: 'fraction' })],
  [new RegExp(`(?<![${N}${L}.])\\.(?=[${N}])`, 'g'), () => ({ text: '0.', label: 'decimal' })],
  [/(?<![A-Za-z\u0900-\u097f])(mc|[µμ])(g|l|m|s)(?![A-Za-z])/gi, (m, hi) => /^mc$/i.test(m[1]) && !/g/i.test(m[2]) ? null :
    ({ text: ' ' + { g: ['micrograms', 'माइक्रोग्राम'], l: ['microlitres', 'माइक्रोलीटर'], m: ['micrometres', 'माइक्रोमीटर'], s: ['microseconds', 'माइक्रोसेकंड'] }[m[2].toLowerCase()][+hi], label: 'unit' })],
  [new RegExp(`(?<![${L}])(cm|km|ft|m|मीटर|मी)([²³])`, 'g'), (m, hi) => ({ text: ` ${(m[2] === '²' ? ['square', 'वर्ग'] : ['cubic', 'घन'])[+hi]} ${UNITS[m[1]][+hi]}`, label: 'unit' })],
  [/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m, hi) => { const p = plain(m[0], SUP).replace('-', ['minus ', 'माइनस '][+hi]);
    return { text: p === '2' ? [' squared', ' स्क्वेयर'][+hi] : p === '3' ? [' cubed', ' क्यूब'][+hi] : [` to the power ${p}`, ` की घात ${p}`][+hi], label: 'power' }; }],
  [/[₀₁₂₃₄₅₆₇₈₉]+/g, m => ({ text: ` ${plain(m[0], SUB)} `, label: 'subscript' })],
  [/([✅✓✔❌✗✘☑☒☐👍👎↑↓])\ufe0f?/gu, (m, hi) => ({ text: ` ${MARK_WORDS[MARKS[m[1]]][+hi]} `, label: 'mark' })],
  [new RegExp(`~\\s?(?=[₹${N}])`, 'g'), (m, hi) => ({ text: ['about ', 'लगभग '][+hi], label: 'about' })],
  [new RegExp(`(?<=(?<![${N}:])[${N}]{1,3}):(?=[${N}]{1,3}(?![${N}:]))`, 'g'), (m, hi) =>
    ({ options: ['ratio', 'time'], at: 0, len: 1, write: k => k === 'ratio' ? ` ${WORDS.ratio[+hi]} ` : null })],

  // Dash
  [/\s?[-−–]\s?/g, (m, hi, s) => {
    const a = s.slice(0, m.index), b = s.slice(m.index + m[0].length);
    const spaceL = /^\s/.test(m[0]) || a === '' , spaceR = /\s$/.test(m[0]) || b === '';
    const digitL = new RegExp(`[${N}]$`).test(a), digitR = new RegExp(`^(₹|Rs\\.?|\\$)?\\s?\\.?[${N}]`).test(b);
    const wordL = new RegExp(`[${L}]$`).test(a), wordR = new RegExp(`^[${L}]`).test(b);
    const w = k => ({ minus: ` ${WORDS.minus[+hi]} `, negative: ` ${WORDS.negative[+hi]} `, range: ` ${WORDS.range[+hi]} `, hyphen: wordL && digitR && !spaceL && !spaceR ? ' ' : null }[k]);
    const at = m[0].search(/[-−–]/);
    // " -₹840", ": -18" : touching a number on the right only, and no number before it
    if (digitR && !spaceR && !digitL && (spaceL || /[:(=]$/.test(a))) return { text: w('minus'), label: 'minus' };
    // X-ray, "Monday - closed": only "B- donors" (dash touching the left word alone) can carry a meaning
    if (wordL && wordR && spaceL === spaceR && !s.includes('=')) return null;
    if (!digitL && !wordL && !digitR && !/[)\]]$/.test(a)) return null;
    const options = digitL && digitR ? ['minus', 'range', 'hyphen'] : digitR || digitL ? ['minus', 'hyphen'] : ['negative', 'minus', 'hyphen'];
    return { options, at, len: 1, write: w };
  }],
  // Plus
  [/\s?\+\s?/g, (m, hi, s) => new RegExp(`^[${N}]`).test(s.slice(m.index + m[0].length)) || new RegExp(`[${N}]$`).test(s.slice(0, m.index)) ? null
    : ({ options: ['plus', 'positive'], at: m[0].indexOf('+'), len: 1, write: k => k === 'positive' ? ` ${WORDS.positive[+hi]} ` : null })],
  // Slash between numbers
  [new RegExp(`(?<![${N}/.])([${N}]{1,3})\\s?/\\s?([${N}]{1,3})(?![${N}/])`, 'g'), (m, hi) => {
    const x = num(m[1]), y = num(m[2]), options = [];
    if (x < y) options.push('fraction');
    if ((x <= 31 && y <= 12 || x <= 12 && y <= 31) && x && y) options.push('date');
    options.push('outof', 'other');
    return { options, at: m[0].indexOf('/'), len: 1, write: k => {
      if (k === 'fraction') return SLASH_FRACTIONS[`${x}/${y}`] ? fraction('', SLASH_FRACTIONS[`${x}/${y}`], hi) : null;
      if (k === 'date') { const [d, mo] = y <= 12 ? [x, y] : [y, x]; return `${d} ${(hi ? MONTHS_HI : MONTHS)[mo - 1]}`; }
      if (k === 'outof') return hi ? `${m[2]} में से ${m[1]}` : `${m[1]} out of ${m[2]}`;
      return null;
    } };
  }],
  // Slash before a word
  [new RegExp(`(?<=[${N}${L}])\\s?/\\s?(?=[${L}])`, 'g'), (m, hi) =>
    ({ options: ['per', 'or', 'other'], at: m[0].indexOf('/'), len: 1, write: k => WORDS[k] ? ` ${WORDS[k][+hi]} ` : null })],
];

export function find(text, mood = false) {
  if (otherScript(text)) return [];
  const hi = isHindi(text), taken = [...text.matchAll(SKIP)].map(m => [m.index, m.index + m[0].length]), spans = [];
  const free = (a, b) => taken.every(([x, y]) => b <= x || a >= y);
  for (const [re, make] of FINDERS) for (const m of text.matchAll(re)) {
    const start = m.index, end = start + m[0].length;
    if (!free(start, end)) continue;
    const r = make(m, hi, text);
    if (!r) continue;
    taken.push([start, end]);
    if (r.options) r.marked = text.slice(0, start + r.at) + '«' + text.slice(start + r.at, start + r.at + r.len) + '»' + text.slice(start + r.at + r.len);
    spans.push({ start, end, raw: m[0], ...r });
  }
  const m = mood && text.match(MOOD[0]);
  if (m && free(m.index, m.index + m[0].length)) spans.push({ start: m.index, end: m.index + m[0].length, raw: m[0], ...MOOD[1](m), marked: text });
  return spans.sort((a, b) => a.start - b.start);
}

// decide(text, spans) -> one { label, p } per unclear span. Below `minP`, the symbol is reported, not guessed.
// With `mood`, a mood emoji also becomes a stage direction for voices that can act.
export async function repair(input, decide = rules, minP = 0, { mood = false, parts = false } = {}) {
  const text = plainLetters(input), spans = find(text, mood), open = spans.filter(s => s.options);
  const picks = open.length ? await decide(text, open) : [];
  open.forEach((s, i) => { s.p = picks[i].p ?? 1; s.label = picks[i].label; s.unsure = s.p < minP; s.text = s.unsure ? null : s.write(s.label); });
  let out = '', at = 0;
  for (const s of spans) { out += text.slice(at, s.start) + (s.text ?? s.raw); at = s.end; }
  out += text.slice(at);
  const changes = spans.filter(s => s.text != null).map(s => ({ from: s.raw.trim(), to: s.text.trim(), label: s.label, by: s.options ? 'choice' : 'code', p: s.p }));
  if (text !== input) changes.unshift({ from: input, to: text, label: 'plain letters', by: 'code' });
  const acted = spans.find(s => s.mood && s.text != null);
  if (changes.length) out = out.replace(/ {2,}/g, ' ').replace(/ ([,.;:!?।])/g, '$1').trim();
  if (acted) out = TAGS[acted.label] + out;
  return { text: out, changes, ...(mood && { mood: acted?.label }), ...(parts && { parts: split(input, text, spans) }), unsure: spans.filter(s => s.unsure).map(s => ({ symbol: s.raw.trim(), options: s.options, guess: s.label, p: s.p })) };
}

// The message cut into pieces for showing: plain strings, { from, to }, { from, mood } and { unsure }.
function split(input, text, spans) {
  const a = input.split(/(\s+)/), b = text.split(/(\s+)/), same = a.length === b.length, out = [];
  let p = 0; const words = b.map((w, i) => { const s = p; p += w.length; return { s, e: p, was: same ? a[i] : w, now: w }; });
  const add = x => { const last = out.at(-1), gap = out.at(-2);
    if (typeof x === 'string') { if (x) typeof last === 'string' ? out[out.length - 1] += x : out.push(x); }
    else if (x.letters && last === ' ' && gap?.letters) { out.pop(); gap.from += ' ' + x.from; gap.to += ' ' + x.to; } else out.push(x); };
  const plain = (s, e) => words.forEach(w => { if (w.e <= s || w.s >= e) return; if (w.was !== w.now && w.s >= s && w.e <= e) add({ from: w.was, to: w.now, letters: true }); else add(text.slice(Math.max(s, w.s), Math.min(e, w.e))); });
  let at = 0;
  for (const s of spans) {
    plain(at, s.start); at = s.end; const raw = s.raw.trim(), whole = words.find(w => w.s === s.start && w.e === s.end), from = whole?.was ?? raw, lead = s.raw.match(/^\s*/)[0], tail = s.raw.slice(lead.length + raw.length);
    add(lead); if (s.unsure) add({ unsure: from }); else if (s.mood && s.label !== 'plain') add({ from, mood: s.label }); else if (s.mood || s.text == null || s.text.trim() === from) add(from); else add({ from, to: s.text.trim() }); add(tail);
  }
  plain(at, text.length); return out.map(({ letters, ...x }, i) => typeof out[i] === 'string' ? out[i] : x);
}

// The no-AI option: the best guess ordinary code can make from nearby words.
export function rules(text, spans) {
  const has = re => re.test(text);
  const test = has(/report|test|screen|result|culture|covid|dengue|malaria|hiv|रिपोर्ट|टेस्ट|जांच|जाँच|नतीजा|डेंगू|मलेरिया|कोविड/i);
  return spans.map(s => {
    const typed = typingRules(text, s);
    if (typed) return { label: typed };
    const o = s.options, a = text.slice(0, s.start), b = text.slice(s.end);
    const blood = /(^|[^A-Za-z\u0900-\u097f])(AB|A|B|O|एबी|ए|बी|ओ)$/.test(a) && !has(/grade|ग्रेड/i);
    if (o.includes('ratio')) return { label: has(/dilute|mix|ratio|proportion|part|मिला|अनुपात|घोल/i) ? 'ratio' : 'time' };
    if (o.includes('positive')) return { label: blood || test ? 'positive' : 'plus' };
    if (o.includes('per')) return { label: new RegExp(`[${N}]\\s?[a-zA-Z\\u0900-\\u097f]*$`).test(a) ? 'per' : 'or' };
    if (o.includes('outof')) {
      const [x, y] = s.raw.split('/').map(v => num(v.trim()));
      if (o.includes('fraction') && SLASH_FRACTIONS[`${x}/${y}`]) return { label: 'fraction' };
      if (has(/mark|score|exam|अंक|नंबर|परीक्षा/i)) return { label: 'outof' };
      if (o.includes('date') && has(/\bon\b|date|next|camp|due|before|till|by |को |तारीख|दिन|तक/i)) return { label: 'date' };
      return { label: 'other' };
    }
    if (o.includes('range')) {
      if (has(/=|solve|minus|घटा/i)) return { label: 'minus' };
      const x = num((a.match(new RegExp(`[${N}]+$`)) || ['0'])[0]), y = num((b.match(new RegExp(`[${N}]+`)) || ['0'])[0]);
      return { label: x < y ? 'range' : 'hyphen' };
    }
    if (o.includes('negative')) return { label: blood || test && /^\s*(\.|,|।|$|है)/.test(b) ? 'negative' : has(/grade|ग्रेड/i) ? 'minus' : 'hyphen' };
    return { label: has(/=|solve/i) ? 'minus' : 'hyphen' };
  });
}
