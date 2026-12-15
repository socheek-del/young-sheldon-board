import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { axesToType } from '../src/model.js';
const d = JSON.parse(fs.readFileSync(new URL('../data/characters.json', import.meta.url)));
test('characters are complete and recurring', () => {
  for (const c of d.characters) {
    for (const k of ['id', 'name', 'background', 'arc', 'role', 'development', 'mbti']) assert.ok(c[k], `${c.id}.${k}`);
    assert.equal(axesToType(c.axes), c.mbti, `${c.id} axes match mbti`);
    assert.ok(c.flags.every((f) => d.flags.includes(f)), `${c.id} flags`);
  }
});
test('relationships reference real characters', () => {
  const ids = new Set(d.characters.map((c) => c.id));
  for (const r of d.relationships) assert.ok(ids.has(r.a) && ids.has(r.b), `${r.a}-${r.b}`);
});
