import test from 'node:test';
import assert from 'node:assert/strict';
const KEYS = ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'VERCEL', 'TRIES_PER_PERSON', 'TRIES_PER_DAY'], real = globalThis.fetch;
const fresh = () => import(`../src/limit.js?${Math.random()}`);
function setup(env, db) { for (const k of KEYS) delete process.env[k]; Object.assign(process.env, env); globalThis.fetch = db; }
test.after(() => setup({}, real));
const store = () => { const m = new Map(); return async (url, { body }) => Response.json(JSON.parse(body).map(([c, k]) => c === 'INCR' ? { result: m.set(k, (m.get(k) || 0) + 1).get(k) } : { result: 1 })); };
const DB = { KV_REST_API_URL: 'https://db.test', KV_REST_API_TOKEN: 't' };
test('one person stops at their own limit without using up the rest', async () => {
  setup({ ...DB, TRIES_PER_PERSON: '2', TRIES_PER_DAY: '4' }, store()); const { limit } = await fresh();
  assert.equal(await limit('a'), undefined); assert.equal(await limit('a'), undefined); for (let i = 0; i < 9; i++) assert.match(await limit('a'), /your 2 tries/);
  assert.equal(await limit('b'), undefined); assert.equal(await limit('c'), undefined); assert.match(await limit('d'), /used up/);
});
test('the counts survive a restart of the code', async () => {
  setup({ ...DB, TRIES_PER_PERSON: '1' }, store()); assert.equal(await (await fresh()).limit('a'), undefined); assert.match(await (await fresh()).limit('a'), /your 1 tries/);
});
test('a prefix in front of the database names is fine, and the read-only key is never used', async () => {
  const seen = []; const db = store(); setup({ VERCEL: '1', TRIES_PER_PERSON: '1' }, (url, o) => { seen.push(url, o.headers.Authorization); return db(url, o); });
  const names = { SARVAM_SACH_KV_REST_API_READ_ONLY_TOKEN: 'read', SARVAM_SACH_KV_REST_API_TOKEN: 'write', SARVAM_SACH_KV_REST_API_URL: 'https://mine.test', SARVAM_SACH_KV_URL: 'redis://x' }; Object.assign(process.env, names);
  const { limit } = await fresh(); assert.equal(await limit('a'), undefined); assert.match(await limit('a'), /your 1 tries/); for (const k in names) delete process.env[k];
  assert.deepEqual([...new Set(seen)], ['https://mine.test/pipeline', 'Bearer write']);
});
test('if the counter is missing or broken online, nobody gets through', async () => {
  setup({ VERCEL: '1' }, real); await assert.rejects((await fresh()).limit('a'), /no database/);
  setup(DB, async () => new Response('no', { status: 500 })); await assert.rejects((await fresh()).limit('a'), /500/);
});
test('on your own computer it counts in memory', async () => { setup({ TRIES_PER_PERSON: '1' }, real); const { limit } = await fresh(); assert.equal(await limit('a'), undefined); assert.match(await limit('a'), /tries/); });
test('another website cannot spend the tries', async () => {
  setup({ ...DB }, async () => { throw new Error('should not be reached'); }); const { default: api } = await import('../api/try.js');
  const r = await api.fetch(new Request('https://x/api/try', { method: 'POST', body: '{"text":"hi"}', headers: { 'sec-fetch-site': 'cross-site' } })); assert.equal(r.status, 403);
});
