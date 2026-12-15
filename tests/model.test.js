import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { compat, computeDynamics } from '../src/model.js';
const d = JSON.parse(fs.readFileSync(new URL('../data/characters.json', import.meta.url)));
test('compat is symmetric and bounded', () => {
  const [a, b] = d.characters;
  assert.equal(compat(a.axes, b.axes), compat(b.axes, a.axes));
  assert.ok(Math.abs(compat(a.axes, b.axes)) <= 1);
});
test('editing traits changes affinity', () => {
  const before = computeDynamics(d).links.find((l) => l.a === 'sheldon' && l.b === 'georgie').affinity;
  const e = structuredClone(d); e.characters.find((c) => c.id === 'sheldon').axes = { ei: 0.8, sn: -0.8, tf: -0.2, jp: 0.7 };
  const after = computeDynamics(e).links.find((l) => l.a === 'sheldon' && l.b === 'georgie').affinity;
  assert.ok(after > before);
});
test('metrics exist', () => {
  const m = computeDynamics(d);
  assert.ok(m.householdTension > 0 && m.householdTension < 1);
  assert.ok(m.centrality.sheldon > m.centrality.peg);
});
