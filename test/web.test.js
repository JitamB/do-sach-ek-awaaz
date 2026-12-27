import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import clips from '../web/rounds.js';
// The words on screen must be the words that were recorded.
test('every game message matches its recording', () => {
  const src = fs.readFileSync(new URL('../web/game.js', import.meta.url), 'utf8');
  assert.equal([...src.matchAll(/\{ id: '(\w+)'/g)].length, 5);
  for (const [, id] of src.matchAll(/\{ id: '(\w+)'/g)) {
    const c = clips[id], line = src.slice(src.indexOf(`{ id: '${id}'`)).split(/\n  \{ id|\n\];/)[0].replaceAll('\\u00a0', ' ');
    const part = k => eval(line.match(new RegExp(`${k}: (\\[.*?'\\])`))[1]);
    const text = part('text');
    assert.equal(text.join(''), c.a.text); const other = line.match(/other: '(.+?)'/)?.[1] ?? '';
    assert.equal((text[0] + other + text[2]).trim().toLowerCase(), c.b.text.toLowerCase()); assert.equal(part('fixed').join(''), c.fixed.text);
    for (const k of ['a', 'b', 'fixed', ...(other ? ['fixedb'] : [])]) assert.ok(fs.existsSync(new URL(`../web/${c[k].clip}`, import.meta.url)));
  }
});
