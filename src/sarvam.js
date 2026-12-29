// Small wrappers around the Sarvam API. The key and the voice model come from the environment.
const A = 'https://api.sarvam.ai';
async function post(path, body, form) {
  for (let k = 0; ; k++) {
    let r;
    try { r = await fetch(A + path, { method: 'POST', signal: AbortSignal.timeout(60000),
      headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, ...(form ? {} : { 'Content-Type': 'application/json' }) }, body: form ? body() : JSON.stringify(body) }); }
    catch (e) { if (k === 3) throw e; await new Promise(z => setTimeout(z, 1500)); continue; }
    if (r.ok) return r.json();
    if (![429, 503, 504].includes(r.status) || k === 3) throw new Error(`${path} ${r.status}: ${(await r.text()).slice(0, 200)}`);
    await new Promise(z => setTimeout(z, 1000 * (Number(r.headers.get('retry-after')) || 2 * (k + 1))));
  }
}
export const VOICES = { en: ['en-IN', 'aparna_en_companion'], hi: ['hi-IN', 'roopa_hi_narration'], bn: ['bn-IN', 'bimal_bn_suspense'], ta: ['ta-IN', 'gokul_ta_narration'], te: ['te-IN', 'kavitha_te_narration'], kn: ['kn-IN', 'suchitra_kn_narration'], ml: ['ml-IN', 'roopa_hi_narration'], mr: ['mr-IN', 'mrunal_mr_narration'], gu: ['gu-IN', 'roopa_hi_narration'], pa: ['pa-IN', 'harpreet_pa_narration'], od: ['od-IN', 'roopa_hi_narration'] };
export async function speakWithId(text, lang, voice, model = process.env.TTS_MODEL) {
  const [language_code, speaker = voice] = voice ? [VOICES[lang][0]] : VOICES[lang];
  const r = await post('/text-to-speech', { text, language_code, speaker, model });
  return { wav: Buffer.from(r.audios[0], 'base64'), id: r.request_id, warnings: r.warnings || [] };
}
export const speak = async (...a) => (await speakWithId(...a)).wav;
export async function hear(wav, lang) {
  const r = await post('/speech-to-text', () => { const f = new FormData(); f.set('model', 'saaras:v4'); f.set('mode', 'verbatim'); f.set('language_code', VOICES[lang][0]); f.set('file', new Blob([wav], { type: 'audio/wav' }), 'a.wav'); return f; }, true);
  return r.transcript;
}
export async function chat(prompt) {
  const r = await post('/v1/chat/completions', { model: 'sarvam-105b', messages: [{ role: 'user', content: prompt }], max_tokens: 1500, temperature: 0.1, reasoning_effort: null });
  return r.choices[0].message.content || '';
}
export const decideRaw = (state, questions) => post('/v2/systemone', { model: 'sarvam-prism', state, questions });
