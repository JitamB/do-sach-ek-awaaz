import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import clips from '../web/rounds.js';
// The words on screen must be the words that were recorded.
test('every game message matches its recording', () => {
  const src = fs.readFileSync(new URL('../web/game.js', import.meta.url), 'utf8');
  for (const [id, c] of Object.entries(clips)) {
    const line = src.split('\n').find(l => l.includes(`id: '${id}'`));
    const part = k => eval(line.match(new RegExp(`${k}: (\\[.*?'\\])`))[1]);
    const text = part('text');
    assert.equal(text.join(''), c.a.text); assert.equal(text[0] + text[2], c.b.text); assert.equal(part('fixed').join(''), c.fixed.text);
    for (const k of ['a', 'b', 'fixed']) assert.ok(fs.existsSync(new URL(`../web/${c[k].clip}`, import.meta.url)));
  }
});
