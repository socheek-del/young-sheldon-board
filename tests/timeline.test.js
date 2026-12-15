import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { seasonTension, diffDynamics, computeDynamics } from '../src/model.js';
const rd = (f) => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const d = rd('characters.json'), s = rd('seasons.json').seasons;
test('seasons cover 1-7 and events reference characters', () => {
  assert.deepEqual(s.map((x) => x.n), [1, 2, 3, 4, 5, 6, 7]);
  const ids = new Set(d.characters.map((c) => c.id));
  for (const x of s) for (const e of x.events) for (const w of e.who) assert.ok(ids.has(w), w);
});
test('season tension bounded, final season peaks above first', () => {
  const t = seasonTension(d, s);
  assert.ok(t.every((x) => x.tension >= 0 && x.tension <= 1));
  assert.ok(t[6].tension > t[0].tension);
});
test('diff detects edits', () => {
  const e = structuredClone(d); e.characters.find((c) => c.id === 'mary').axes = { ei: 0.9, sn: 0.9, tf: -0.9, jp: 0.9 };
  const df = diffDynamics(computeDynamics(d), computeDynamics(e));
  assert.ok(df.links.length > 0 && df.links.every((l) => l.a === 'mary' || l.b === 'mary'));
  assert.equal(diffDynamics(computeDynamics(d), computeDynamics(d)).links.length, 0);
});
