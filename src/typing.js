// Everyday typing the voice drops or garbles: styled letters, capitals, crossed-out text, arrows, emoji, times and short forms.
// Same contract as the finders in repair.js: { text, label } when certain, { options, write } when the meaning depends on the message.
const N = '0-9०-९', L = 'A-Za-z\\u0900-\\u0963\\u0970-\\u097f';

const SMALL = Object.fromEntries([...'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘʀꜱᴛᴜᴠᴡʏᴢ'].map((c, i) => [c, 'abcdefghijklmnoprstuvwyz'[i]]));
// 𝗻𝗼𝘁, ⓝⓞⓣ, ｎｏｔ, ɴᴏᴛ, ① -> ordinary letters and digits. Only these ranges, so ½ and ² are left for their own rules.
export const plainLetters = s => s.replace(/[\u{1D400}-\u{1D7FF}\u{1F130}-\u{1F149}\u{1F170}-\u{1F189}①-⑳Ⓐ-ⓩ！-～]\ufe0f?/gu, c => { const k = c.codePointAt(0);
  return k >= 0x1F170 ? String.fromCharCode(65 + k - 0x1F170) : k >= 0x1F130 && k < 0x1F14A ? String.fromCharCode(65 + k - 0x1F130) : c.replace('\ufe0f', '').normalize('NFKC'); })
  .replace(/[\ufb00-\ufb06]/g, c => c.normalize('NFKC'))   // ﬁ, ﬂ: joined letters copied from a PDF
  .replace(/[ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘʀꜱᴛᴜᴠᴡʏᴢ]{2,}/g, w => [...w].map(c => SMALL[c]).join(''))
  .replace(/(?<=[A-Za-z])[`´′](?=[a-z])/g, "'").replace(/(?:[^\s\u0336]\u0336)+/g, w => `~${w.replace(/\u0336/g, '')}~`);

export const TYPING_MEANINGS = {
  word: 'An ordinary word typed in capitals, to be read as a word', letters: 'A short form whose letters are read one by one, or a name that must stay in capitals',
  named: 'The emoji stands in for a word: without it the message loses information', decoration: 'The emoji only decorates, and the message is complete without it',
  right: 'The arrow is a direction: turn or go right', to: 'The arrow means TO, from one thing to the next',
  laughing: 'The writer is joking or laughing', happy: 'The writer is glad, excited or celebrating', angry: 'The writer is angry, annoyed or sarcastic', sad: 'The writer is sad, hurt or sorry',
  afraid: 'The writer is scared or worried', plain: 'No strong mood: polite, thankful, or the emoji only decorates',
};
export const TAGS = { laughing: '[LAUGH] ', happy: '<happy>', angry: '<angry>', sad: '<sad>', afraid: '<fear>', plain: '' };
const MOODS = Object.keys(TAGS);
// The no-AI mood option: one mood per emoji, whatever the message says.
export const MOOD_TABLE = Object.fromEntries(Object.entries({ laughing: '😂🤣😆😅💀', happy: '😊😀😃😄😁🥳😍🥰❤🎉👏', angry: '😡😠🤬😤🙄😒', sad: '😭😢💔😞😔😩😫☹🥺', afraid: '😱😨😰😟😬', plain: '🙏🙂' }).flatMap(([m, s]) => [...s].map(c => [c, m])));

const COLOURS = { '🔴': ['red', 'लाल', 'लाल'], '🟢': ['green', 'हरा', 'हरी'], '🔵': ['blue', 'नीला', 'नीली'], '🟡': ['yellow', 'पीला', 'पीली'], '🟠': ['orange', 'नारंगी', 'नारंगी'], '⚫': ['black', 'काला', 'काली'], '⚪': ['white', 'सफ़ेद', 'सफ़ेद'], '🟣': ['purple', 'बैंगनी', 'बैंगनी'], '🟤': ['brown', 'भूरा', 'भूरी'] };
const SURE = { '👦': ['boy', 'लड़का'], '👧': ['girl', 'लड़की'], '⬅': ['left', 'बाएँ'], '←': ['left', 'बाएँ'], '⬆': ['up', 'ऊपर'], '⬇': ['down', 'नीचे'], '↗': ['up and to the right', 'ऊपर दाएँ'], '↖': ['up and to the left', 'ऊपर बाएँ'], '↘': ['down and to the right', 'नीचे दाएँ'], '↙': ['down and to the left', 'नीचे बाएँ'], '🚫': ['no', 'मना है:'], '🚭': ['no smoking', 'धूम्रपान मना'], '🆓': ['free', 'मुफ़्त'] };
const THINGS = { '🔥': ['fire', 'आग'], '🥜': ['peanuts', 'मूँगफली'], '🏥': ['hospital', 'अस्पताल'], '📦': ['box', 'डिब्बा'], '🚗': ['car', 'कार'], '🚌': ['bus', 'बस'], '🚆': ['train', 'ट्रेन'], '✈': ['flight', 'फ़्लाइट'], '🏠': ['home', 'घर'], '🏫': ['school', 'स्कूल'], '📞': ['phone', 'फ़ोन'], '💊': ['medicine', 'दवा'], '🥛': ['milk', 'दूध'], '🍎': ['apples', 'सेब'], '🍌': ['bananas', 'केले'], '🥚': ['eggs', 'अंडे'], '🍞': ['bread', 'ब्रेड'], '🍚': ['rice', 'चावल'], '🐕': ['dog', 'कुत्ता'], '🐶': ['dog', 'कुत्ता'], '🐱': ['cat', 'बिल्ली'], '🌧': ['rain', 'बारिश'], '💰': ['money', 'पैसे'], '🔑': ['key', 'चाबी'], '🎂': ['cake', 'केक'], '⚠': ['warning', 'सावधान'], '☎': ['phone', 'फ़ोन'], '⏰': ['alarm', 'अलार्म'], '👶': ['baby', 'बच्चा'], '🍕': ['pizza', 'पिज़्ज़ा'], '☕': ['coffee', 'कॉफ़ी'], '🍵': ['tea', 'चाय'], '🚲': ['cycle', 'साइकिल'], '🛑': ['stop', 'रुको'], '🐍': ['snake', 'साँप'], '🌶': ['chilli', 'मिर्च'], '💧': ['water', 'पानी'], '👓': ['glasses', 'चश्मा'], '☂': ['umbrella', 'छाता'], '👟': ['shoes', 'जूते'], '📱': ['phone', 'फ़ोन'], '💻': ['laptop', 'लैपटॉप'], '📚': ['books', 'किताबें'], '🎒': ['bag', 'बैग'], '🎫': ['ticket', 'टिकट'], '🧾': ['bill', 'बिल'], '🥔': ['potatoes', 'आलू'], '🧅': ['onions', 'प्याज़'], '🍅': ['tomatoes', 'टमाटर'], '🐟': ['fish', 'मछली'] };
const DAYS = { Mon: 'Monday', Tue: 'Tuesday', Tues: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Thur: 'Thursday', Thurs: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
// Capitals nobody needs to ask about
const LETTERS = new Set('OTP UPI NEFT IMPS RTGS NACH SMS ATM PIN KYC EMI GST PAN IFSC ID TV PM AM IST UPS USB PDF CCTV BP ECG MRI CT ICU OPD HR CEO MD MBBS BA BSC MA MBA IIT NIT IIM CBSE ICSE NEET JEE UPSC SSC RBI SBI HDFC ICICI LIC PNB IRCTC NASA ISRO BJP INC MLA MP IAS IPS DM SP FIR RTO DL RC AC DC KG GB MB KB TB MW KW LED LCD QR URL FAQ RSVP ASAP COD MRP PNR TT TC OK DJ VIP RO PVC AI IPL ODI BCCI ORS HB RBC WBC HIV AIDS TB BMI XL XXL XS SOS RT AED USD INR'.split(' '));
const PLAIN = new Set('NO NOT ON OF IS IN AT TO BY THE AND FOR ARE BE DO GO IF MY OUR OR WE YOU YOUR FROM WITH THIS THAT WILL CAN ALL ANY NEW OLD NOW DAY PAY USE KEEP ONLY'.split(' '));
const TITLE = { DR: 'Dr', MR: 'Mr', MRS: 'Mrs', MS: 'Ms', RS: 'Rs', JAN: 'January', FEB: 'February', MAR: 'March', APR: 'April', JUN: 'June', JUL: 'July', AUG: 'August', SEP: 'September', SEPT: 'September', OCT: 'October', NOV: 'November', DEC: 'December',
  ...Object.fromEntries('Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April June July August September October November December'.split(' ').map(d => [d.toUpperCase(), d])), TUE: 'Tuesday', TUES: 'Tuesday', THU: 'Thursday', THUR: 'Thursday', THURS: 'Thursday' };
const digits = d => Number(d.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966));
// The voice drops am and pm in Hindi, so Hindi gets सुबह, दोपहर, शाम or रात instead.
const clock = (h, min, hi, s) => { const t = `${h % 12 || 12}:${min}`; if (!hi) return `${t} ${h < 12 ? 'am' : 'pm'}`;
  return `${/सुबह|दोपहर|शाम|रात/.test(s) ? '' : (h < 4 || h > 19 ? 'रात ' : h < 12 ? 'सुबह ' : h < 16 ? 'दोपहर ' : 'शाम ')}${t} बजे`; };
// "Your balance is Rs.500 Cr." is credit, "a profit of ₹500 Cr" is crore. Prism got this wrong with high confidence, so code decides:
// a message about one person's account, and an ordinary amount of three digits or more.
const PAID = /\b(?:upi|neft|imps|rtgs)\b/i;   // these move ordinary amounts, never crores
const OWN = /\b(?:your|my|a\/c|acct|avl|xx\w*\d+)\b|^\s*(?:closing\s|opening\s)?bal(?:ance)?\b|आपक[ाेी]|मेर[ाेी]|खात[ाे]\s+[0-9०-९]/i, BANK = /\b(?:bal|balance|a\/c|acct?|account|avl|credited|debited|txn|statement)\b|बैलेंस|खात[ाे]/i, BIG = /\b(?:firm|company|profit|loss|trust|revenue|turnover|budget|fund|grew|property)\b|कंपनी|मुनाफ़?ा|घाटा|बजट/i;
const MEDIA = /\b(?:video|audio|clip|song|track|recording|timer|countdown|film|reel)\b|वीडियो|टाइमर|ऑडियो|क्लिप/i;   // here 00:30 is a length, not midnight
const ROMAN = { II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
const pad = w => ` ${w} `;

export const TYPING = [
  // Text in square or angle brackets that the voice would take as a stage direction
  [/[[<]\s*(laugh|laughs|laughing|cry|crying|sigh|cough|happy|sad|angry|fear|confused|whisper|shout|excited)\s*[\]>]/gi, m => ({ text: `(${m[1]})`, label: 'literal' })],
  // ~5~ 6 : crossed out
  [/~(?=\S)([^~\n]{1,40}?)(?<=\S)~(\s*)/g, (m, hi, s) => { const more = /^[^\s.,;:!?।]/.test(s.slice(m.index + m[0].length));
    return { text: more ? (hi ? `${m[1]} नहीं, ` : `not ${m[1]} but `) : (hi ? `${m[1]}, कटा हुआ${m[2]}` : `${m[1]}, crossed out${m[2]}`), label: 'crossed out' }; }],
  // 7.05 pm, 5.30 बजे, 0010 hrs
  [new RegExp(`(?<![${N}.:])([${N}]{1,2})[.:]([0-5०-५][${N}])\\s?([ap])\\.?m\\b\\.?(\\s+पर)?`, 'gi'), (m, hi, s) => hi ? { text: clock(digits(m[1]) % 12 + (/p/i.test(m[3]) ? 12 : 0), String(digits(m[2])).padStart(2, '0'), true, s), label: 'time' } : null],
  [new RegExp(`(?<![${N}.:])([${N}]{1,2})\\.([0-5०-५][${N}])(?=\\s?(?:[ap]\\.?m\\b|बजे|बजकर))`, 'gi'), m => ({ text: `${m[1]}:${m[2]}`, label: 'time' })],
  // 0045 hrs is always a time. 1500 hrs is one only after "at", "by" and similar, or before पर, से, तक: "lasts 1500 hours" is a duration.
  [/(?<![\d:.])(?:([01]\d|2[0-3]):?([0-5]\d)\s?(?:hrs|hours)\b|([01]\d|2[0-3])([0-5]\d)(?=\s?बजे))(\s+पर)?/gi, (m, hi, s) => { const h = +(m[1] ?? m[3]), min = m[2] ?? m[4], raw = m[1] ?? m[3];
    if (!raw.startsWith('0') && !m[0].includes(':') && !/(?:\b(?:at|by|from|till|until|around)|@|:)\s*$/i.test(s.slice(0, m.index)) && !m[5] && !/^\s+(?:से|तक|पर)/.test(s.slice(m.index + m[0].length)) && m[1]) return null;
    return { text: m[3] ? `${h % 12 || 12}:${min}` : clock(h, min, hi, s), label: 'time' }; }],
  [/\b(Mon|Tues?|Wed|Thu(?:rs?)?|Fri|Sat|Sun)\.(?=(\s+[a-z0-9(\u0900-\u097f]|,|\s*$|\s+(?:and|to)\b|\s*[-–]))/g, (m, hi, s) => ({ text: DAYS[m[1]] + (/^\s*$/.test(s.slice(m.index + m[0].length)) ? '.' : ''), label: 'day' })],
  // Dont, wasnt : the voice can lose the "not"
  [/(?<!\b(?:the|a|his|her|their|its|my|our|your)\s)\b(do|does|did|is|are|was|were|has|have|had|could|should|would|must|ca|wo)nt\b(?![.\/_-]\w)/gi, (m, hi, s) => { const w = `${m[1]}n't`; return { text: m[0] !== m[0].toUpperCase() ? w : /(^|[.!?]\s*)$/.test(s.slice(0, m.index)) ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase(), label: 'short' }; }],
  // Bank messages: Dr. is debit, and Cr. can be credit or crore
  [/\bis (Dr|Cr)\.?(?=\s+(?:by|with)\b)/g, m => ({ text: m[1] === 'Dr' ? 'is debited' : 'is credited', label: 'bank' })],
  [new RegExp(`(?<=(?:₹|Rs\\.?|INR)\\s?[${N}][${N},.]*\\s?)(?:Dr|DR)\\b(?!\\.?\\s+(?:[A-Z]|(?!(?:हु|कि|कट|हो|से)[\u0900-\u097f]*)[\u0900-\u097f]))(\\.(?=\\s+[a-z\u0900-\u097f]))?`, 'g'), (m, hi) => ({ text: ['debit', 'डेबिट'][+hi], label: 'bank' })],
  [new RegExp(`(?<=[${N}]\\s?)(?:Cr|CR|cr)\\b(\\.(?=\\s+[a-z\u0900-\u097f]))?`, 'g'), (m, hi, s) => { const gap = /\s$/.test(s.slice(0, m.index)) ? '' : ' ', crore = gap + ['crore', 'करोड़'][+hi];
    const own = BANK.test(s) && !BIG.test(s) && (PAID.test(s) || OWN.test(s) && /[0-9०-९]{3}(?:\.[0-9०-९]+)?\s?$/.test(s.slice(0, m.index))); return { text: own ? gap + ['credit', 'क्रेडिट'][+hi] : crore, label: own ? 'bank' : 'unit' }; }],
  [/(?<![A-Za-z])(Cr|Dr)\.?(?=\s?(?:₹|Rs|INR))/g, (m, hi, s) => BANK.test(s) ? { text: (m[1] === 'Cr' ? ['credit', 'क्रेडिट'] : ['debit', 'डेबिट'])[+hi], label: 'bank' } : null],
  // 00:30 loses its midnight, and Ward IV is read as a word
  [/(?<=\b(?:at|by|from|till|until|before|after)\s|@\s?)00:([0-5]\d)(?![\d:])/gi, (m, hi, s) => MEDIA.test(s) ? null : ({ text: clock(0, m[1], hi, s), label: 'time' })],
  [/(?<![\d०-९:])(?:00|००):([0-5०-५][0-9०-९])(?:\s?बजे|\s+पर(?![\u0900-\u097f]))/g, (m, hi, s) => MEDIA.test(s) ? null : ({ text: clock(0, String(digits(m[1])).padStart(2, '0'), true, s), label: 'time' })],
  [/(?<=(?:\b(?:Class|Ward|Chapter|Platform|Schedule|Section|Unit)|कक्षा|क्लास|वार्ड)\s)(?<!(?:Section|Unit)\s(?=[VX](?![IVX])))(XII|XI|IX|X|VIII|VII|VI|IV|V|III|II)(?![A-Za-z0-9/&-]|\s+(?:drip|line|fluids?|cannula|injection|antibiotics?)\b)/g, m => ({ text: String(ROMAN[m[1]]), label: 'number' })],
  // Money and measures
  [new RegExp(`((?:₹|Rs\\.?|INR)\\s?[${N}][${N},.]*)\\s?(L|lacs?)\\b(?!\\s?per)`, 'g'), (m, hi) => ({ text: `${m[1]} ${['lakh', 'लाख'][+hi]}`, label: 'unit' })],
  [new RegExp(`(₹|Rs\\.?)\\s?[-−–](?=[${N}])`, 'g'), (m, hi) => ({ text: `${['minus', 'माइनस'][+hi]} ${m[1]}`, label: 'minus' })],
  [/(\d)\s?LPA\b/g, m => ({ text: `${m[1]} lakh per annum`, label: 'unit' })],
  [new RegExp(`(?<![${N}'’′.])([${N}]+(?:\\.[${N}]+)?)\\s?("|”|″|'|’|′)(?![${N}A-Za-z])`, 'g'), (m, hi, s) => { if ((s.slice(0, m.index).match(/["“”]/g) || []).length % 2 && /["”]/.test(m[2])) return null;
    return { text: `${m[1]} ${/["”″]/.test(m[2]) ? ['inches', 'इंच'][+hi] : ['feet', 'फ़ीट'][+hi]}`, label: 'unit' }; }],
  [/\b(tsp|tbsp)s?\b(?:\.(?=\s+[a-z\u0900-\u097f]))?/gi, (m, hi) => ({ text: /^tb/i.test(m[1]) ? ['tablespoon', 'बड़ा चम्मच'][+hi] : ['teaspoon', 'छोटा चम्मच'][+hi], label: 'unit' })],
  [new RegExp(`(?<=[${N}])\\s?°(?!\\s?[CFNSEWcf])`, 'g'), (m, hi) => ({ text: [' degrees', ' डिग्री'][+hi], label: 'unit' })],
  [/(?<=\d)\s?ms\b/g, (m, hi) => ({ text: [' milliseconds', ' मिलीसेकंड'][+hi], label: 'unit' })],
  [/≈\s?/g, (m, hi) => ({ text: ['about ', 'लगभग '][+hi], label: 'about' })],
  [/(?<=(?:press|dial|enter|दबाएँ|दबाएं|डायल)\s)\*/gi, (m, hi) => ({ text: ['star ', 'स्टार '][+hi], label: 'key' })],
  [new RegExp(`(?<![^\\s])\\*(?=[${N}]*#?\\s*(?:दबा|डायल|मिला))`, 'g'), () => ({ text: 'स्टार ', label: 'key' })],
  // Short forms with a slash. W/o before a name is "wife of".
  [/\b([SDWsdw])\/[oO]\.?(?=\s+(?:Sh\.?|Shri|Late|Mr\.?|Smt\.?|[A-Z\u0900-\u097f])\s*[A-Za-z]*)/g, (m, hi) => m[1] === 'w' ? null : ({ text: { s: ['son of', 'सन ऑफ़'], d: ['daughter of', 'डॉटर ऑफ़'], w: ['wife of', 'वाइफ़ ऑफ़'] }[m[1].toLowerCase()][+hi], label: 'family' })],
  [/\bc\/o\b/gi, () => ({ text: 'care of', label: 'short' })], [/\bb\/w\b/gi, () => ({ text: 'between', label: 'short' })],
  [/\ba\/c\b(?=\s*(?:no|number|num|holder|is|has|balance|ending|xx|\d|:))/gi, () => ({ text: 'account', label: 'short' })],
  // Pictures that carry the meaning
  [/([🔴🟢🔵🟡🟠⚫⚪🟣🟤])\ufe0f?/gu, (m, hi, s) => { const c = COLOURS[m[1]], next = s.slice(m.index + m[0].length).match(/^\s*([\u0900-\u097f]+)/)?.[1] || ''; return { text: pad(hi ? c[/ी$/.test(next) ? 2 : 1] : c[0]), label: 'colour' }; }],
  [/(👦|👧|⬅|←|⬆|⬇|↗|↖|↘|↙|🚫|🚭|🆓)[\ufe0f\u{1F3FB}-\u{1F3FF}]*/gu, (m, hi, s) => ({ text: pad(m[1] === '🚭' && /\bno\s*$/i.test(s.slice(0, m.index)) ? 'smoking' : SURE[m[1]][+hi]), label: 'picture' })],
  [/([★⭐]\ufe0f?)+(☆*)/gu, (m, hi) => { const a = (m[0].match(/[★⭐]/gu) || []).length, b = m[2].length; return { text: pad(b ? (hi ? `${a + b} में से ${a} स्टार` : `${a} out of ${a + b} stars`) : (hi ? `${a} स्टार` : `${a} star${a > 1 ? 's' : ''}`)), label: 'stars' }; }],
  [/\s?[➡→]\ufe0f?\s?/gu, (m, hi) => ({ options: ['right', 'to', 'decoration'], at: m[0].search(/[➡→]/), len: 1, write: k => k === 'right' ? pad(['right', 'दाएँ'][+hi]) : k === 'to' ? pad(['to', 'से'][+hi]) : null })],
  [new RegExp(`(${Object.keys(THINGS).join('|')})[\\ufe0f\\u{1F3FB}-\\u{1F3FF}]*`, 'gu'), (m, hi, s) => s.toLowerCase().includes(THINGS[m[1]][+hi]) ? null : ({ options: ['named', 'decoration'], at: 0, len: m[1].length, write: k => k === 'named' ? pad(THINGS[m[1]][+hi]) : null })],
  // Capitals
  [/(?<![A-Za-z0-9@#&./'’*_-])([A-Z]{2,}(?:['’][A-Z]+)?)(?![A-Za-z0-9@&/_-]|\.[A-Z]|\+)/g, (m, hi, s) => { const w = m[1];
    if (LETTERS.has(w) || /^[IVX]+$/.test(w)) return null;
    const start = /(^|[.!?:]\s*)$/.test(s.slice(0, m.index)), low = start ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase();
    if (/\b(DR|MR|MRS|MS|SMT|SHRI)\.?\s$/i.test(s.slice(0, m.index))) return { text: w[0] + w.slice(1).toLowerCase(), label: 'word' };
    if (TITLE[w]) return { text: TITLE[w], label: 'word' };
    if (PLAIN.has(w) || /['’]/.test(w) || w.length >= 4 && /[AEIOUY]/.test(w)) return { text: low, label: 'word' };
    return { options: ['word', 'letters'], at: 0, len: w.length, write: k => k === 'word' ? low : null }; }],
];
// One mood question per message, about its first mood emoji. The voice already drops the emoji itself.
export const MOOD = [new RegExp(`(${Object.keys(MOOD_TABLE).join('|')})\\ufe0f?`, 'u'), m => ({ options: MOODS, at: 0, len: m[1].length, mood: true, write: () => '' })];

export function typingRules(text, s) {
  const o = s.options;
  if (o.includes('laughing')) return MOOD_TABLE[[...s.raw][0]] || 'plain';
  if (o.includes('letters')) return s.raw.length >= 4 || /^[^AEIOU]*[AEIOU]/.test(s.raw) && !/^[A-Z]{2}$/.test(s.raw) ? 'word' : 'letters';
  if (o.includes('named')) return s.end >= text.trim().length && text.trim().split(/\s+/).length > 3 ? 'decoration' : 'named';
  if (o.includes('right')) return /turn|go |take|मुड़|जाना|जाओ/i.test(text) ? 'right' : 'to';
}
