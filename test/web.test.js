import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import clips from '../web/rounds.js';
import lines from '../web/lines.js';
import people from '../web/people.js';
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
  for (const k of ['wrong', 'right', ...ids.flatMap(id => [`${id}-why`, `${id}-fix`])]) assert.ok(fs.existsSync(new URL(`../web/${lines.narrator[k].clip}`, import.meta.url)));
  for (const id of ids) { assert.match(people[id](), /class="head"/); for (const k of ['wrong', 'cant', 'right']) { assert.ok(lines[id][k].text); assert.ok(lines[id][k].loud.length > 20); assert.ok(fs.existsSync(new URL(`../web/${lines[id][k].clip}`, import.meta.url))); } }
});
