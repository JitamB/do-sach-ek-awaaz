// One request to "Try your own message", the same online (api/try.js) and on your own computer (server.js)
import { tryMessage } from './try.js';
import { limit } from './limit.js';
const MAX = 120, no = (status, error) => ({ status, body: { error } });
export async function handle(method, raw, who) {
  if (method !== 'POST') return no(405, 'Send a message.'); if (raw.length > 2000) return no(413, 'That is too long.');
  let text; try { text = JSON.parse(raw).text; } catch {}
  text = typeof text === 'string' ? text.trim() : '';
  if (!text) return no(400, 'Type a message first.'); if ([...text].length > MAX) return no(400, `Keep it under ${MAX} letters.`);
  const log = e => console.error('try failed:', String(e.message).replaceAll(process.env.TTS_MODEL, 'the voice').slice(0, 200));
  try { const stop = await limit(who); if (stop) return no(429, stop); } catch (e) { log(e); return no(503, 'This is resting right now. Try again later.'); }
  try { return { status: 200, body: await tryMessage(text) }; } catch (e) { log(e); }
  // If the main voice is not available any more, the public one takes over
  if (process.env.TTS_FALLBACK) try { return { status: 200, body: await tryMessage(text, process.env.TTS_FALLBACK) }; } catch (e) { log(e); }
  return no(502, 'The voice did not answer. Try again.');
}
