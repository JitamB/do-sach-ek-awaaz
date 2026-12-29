import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import clips from '../web/rounds.js';
import lines from '../web/lines.js';
import people from '../web/people.js';
import bugs from '../web/bugs-data.js';
import { TESTS, CAPS, results } from '../web/results.js';
// The words on screen must be the words that were recorded.
test('every game message matches its recording', () => {
  const src = fs.readFileSync(new URL('../web/game.js', import.meta.url), 'utf8');
  assert.equal([...src.matchAll(/\{ id: '(\w+)'/g)].length, 5);
  for (const [, id] of src.matchAll(/\{ id: '(\w+)'/g)) {
    const c = clips[id], line = src.slice(src.indexOf(`{ id: '${id}'`)).split(/\n  \{ id|\n\];/)[0].replaceAll('\\u00a0', ' ');
    const part = k => eval(line.match(new RegExp(`${k}: (\\[.*?'\\])`))[1]);
    const other = line.includes("other: '"); assert.equal(part('text').join(''), c.a.text); assert.equal(part('fixed').join(''), c.fixed.text);
    for (const k of ['a', 'b', 'fixed', ...(other ? ['fixedb'] : [])]) assert.ok(fs.existsSync(new URL(`../web/${c[k].clip}`, import.meta.url)));
  }
});
test('every round has a person with three recorded reactions, and a narrator', () => {
  const ids = [...fs.readFileSync(new URL('../web/game.js', import.meta.url), 'utf8').matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]);
  for (const k of ['wrong', 'right', ...ids.flatMap(id => [`${id}-why`, `${id}-fix`]), ...['typed', 'good', 'fix', 'mood', 'unsure', 'missed'].map(k => `try-${k}`)]) assert.ok(fs.existsSync(new URL(`../web/${lines.narrator[k].clip}`, import.meta.url)));
  for (const id of ids) { assert.match(people[id](), /class="head"/); for (const k of ['wrong', 'cant', 'right']) { assert.ok(lines[id][k].text); assert.ok(lines[id][k].loud.length > 20); assert.ok(fs.existsSync(new URL(`../web/${lines[id][k].clip}`, import.meta.url))); } }
});
test('every round says what the voice said, and it is not what was typed', () => {
  const rounds = fs.readFileSync(new URL('../web/game.js', import.meta.url), 'utf8').match(/text: \[.*?\], heard: '[^']+'/g);
  assert.equal(rounds.length, 5);
  for (const r of rounds) { const [, lost, heard] = r.match(/text: \['[^']*', '([^']+)'.*heard: '([^']+)'/); assert.ok(!heard.split(/[ .]/).includes(lost), r); }
});
test('the last page shows the measured numbers', () => {
  const load = f => JSON.parse(fs.readFileSync(new URL(`../eval/${f}`, import.meta.url)));
  for (const [i, set] of [[0, 'heldout-1'], [1, 'heldout-2'], [3, 'heldout-3'], [4, 'heldout-4']]) assert.equal(load(`${set}/cases.json`).filter(x => x.kind === 'risky').length, TESTS[i][4]);
  const report = fs.readFileSync(new URL('../docs/REPORT.md', import.meta.url), 'utf8');
  for (const row of ['| No fix | 14 / 18 |', '| **Code + Prism** | **44 / 45** |', '| No fix | 7 / 6 |', '| Code + Prism | 38 / 40 |', '| Tricky messages (40) | 7 | 10 | 32 |', '| Fresh exam (32 risky, 28 ordinary) | 5 / 6 | **28 / 29** |', '| Trick exam (24 risky, 20 ordinary) | 5 / 5 | **18 / 19** |']) assert.ok(report.includes(row), row);
  assert.deepEqual(TESTS.map(t => t.slice(2)), [[18, 45, 48], [6, 40, 48], [7, 32, 40], [6, 29, 32], [5, 19, 24]]);
  const study = fs.readFileSync(new URL('../docs/CAPITALS.md', import.meta.url), 'utf8');
  for (const row of ['| small letters | 48 of 48 |', '| **ALL CAPITALS** | **10 of 48** |', '| Our code, which puts ordinary words back in normal letters | **48 of 48** |', '| Bulbul v4 Flash, ALL CAPITALS | 45 of 48 |']) assert.ok(study.includes(row), row);
  assert.deepEqual(CAPS.map(c => c[1]), [48, 10, 48]);
});
test('the last page works however much you skipped, and all its clips exist', () => {
  const rounds = ['otp', 'blood', 'pay', 'milk', 'mood'].map(id => ({ id, text: ['a ', 'b', ' c'], heard: 'a c' }));
  const page = log => results(rounds, log, []);
  assert.match(page([]), /You skipped to the end/); assert.match(page(['wrong', , 'right']), /fooled you 1 out of 2 times/); assert.match(page(['right', , 'right']), /never fooled you/);
  assert.match(page(Array(5).fill('right')), /You got all five/); assert.match(page(['cant']), /You skipped this one/); assert.ok(!page(['cant']).includes('undefined'));
  for (const [, c] of page([]).matchAll(/data-clip="([^"]+)"/g)) assert.ok(fs.existsSync(new URL(`../web/${c}`, import.meta.url)), c);
});
test('every bug card has its clips, a request ID, and a fix the code really makes', async () => {
  const { repair, rules } = await import('../src/repair.js');
  for (const b of bugs) { for (const c of [b.clip, b.fixedClip]) assert.ok(fs.existsSync(new URL(`../web/${c}`, import.meta.url)), c);
    assert.match(b.request, /^\d{8}_[0-9a-f-]{36}$/); assert.ok(b.wrong[0] > 0); assert.equal((await repair(b.show.replace(/[{}]/g, ''), rules)).text, b.fixed); }
});
