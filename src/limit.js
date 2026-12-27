// Counts tries, so nobody can run up the bill. Online the counts live in a small database; on your own computer, in memory.
import { createHash } from 'node:crypto';
const DAY = 86400, now = new Map();
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);   // the day changes at midnight in India

// Vercel may put a prefix of your choice in front, as in MY_APP_KV_REST_API_URL
const setting = name => process.env[name] || process.env[Object.keys(process.env).sort().find(k => k.endsWith(`_${name}`))];

async function count(key) {
  const url = setting('KV_REST_API_URL'), token = setting('KV_REST_API_TOKEN');
  if (!url || !token) { if (process.env.VERCEL) throw new Error('no database connected'); now.set(key, (now.get(key) || 0) + 1); return now.get(key); }
  const r = await fetch(`${url}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify([['INCR', key], ['EXPIRE', key, 2 * DAY]]), signal: AbortSignal.timeout(4000) });
  const n = r.ok && (await r.json())[0]?.result; if (!Number.isInteger(n)) throw new Error(`database answered ${r.status}`); return n;
}

// Returns a message when the visitor has to stop, or nothing. If the counter fails, it throws, and nobody gets through.
export async function limit(who) {
  const perPerson = Number(process.env.TRIES_PER_PERSON || 20), perDay = Number(process.env.TRIES_PER_DAY || 200), day = today();
  // The visitor's address is scrambled, changes every day and is deleted after two days
  const person = createHash('sha256').update(`${day} ${who} ${setting('KV_REST_API_TOKEN') || ''}`).digest('hex').slice(0, 16);
  if (await count(`try:${day}:${person}`) > perPerson) return `You have used your ${perPerson} tries for today.`;   // checked first, so one person cannot use up everyone's tries
  if (await count(`try:${day}:all`) > perDay) return 'Today’s tries are used up. Come back tomorrow.';
}
