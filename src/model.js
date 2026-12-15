// Pure dynamics engine. No DOM.
const AX = ['ei', 'sn', 'tf', 'jp'];
const clamp = (x, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, x));

export function axesToType({ ei, sn, tf, jp }) {
  return (ei >= 0 ? 'E' : 'I') + (sn >= 0 ? 'N' : 'S') + (tf >= 0 ? 'F' : 'T') + (jp >= 0 ? 'P' : 'J');
}

// Similar on S/N and J/P eases understanding; complementary E/I and T/F gives mild attraction.
export function compat(a, b) {
  const sim = (k) => 1 - Math.abs(a[k] - b[k]); // 1 same .. -1 opposite
  return clamp(0.35 * sim('sn') + 0.3 * sim('jp') + 0.15 * -sim('ei') * 0.5 + 0.2 * sim('tf') - 0.4);
}

export function sharedFlags(a, b) {
  const s = a.flags.filter((f) => b.flags.includes(f)).length;
  return s / Math.max(1, Math.min(a.flags.length, b.flags.length));
}

export const LAMBDA = 0.35, MU = 0.25;

export function effectiveAffinity(rel, byId) {
  const a = byId[rel.a], b = byId[rel.b];
  return clamp(rel.base + LAMBDA * compat(a.axes, b.axes) + MU * (sharedFlags(a, b) - 0.3));
}

export function computeDynamics(data) {
  const byId = Object.fromEntries(data.characters.map((c) => [c.id, c]));
  const links = data.relationships.map((r) => ({ ...r, affinity: effectiveAffinity(r, byId) }));
  const centrality = Object.fromEntries(data.characters.map((c) => [c.id, 0]));
  for (const l of links) { centrality[l.a] += Math.abs(l.affinity); centrality[l.b] += Math.abs(l.affinity); }
  const fam = links.filter((l) => byId[l.a].group === 'Cooper family' && byId[l.b].group === 'Cooper family');
  const householdTension = fam.length ? fam.reduce((s, l) => s + (1 - l.affinity) / 2, 0) / fam.length : 0;
  return { links, centrality, householdTension, factions: factions(data.characters, links) };
}

// Union characters joined by positive affinity > 0.3 into factions.
export function factions(chars, links) {
  const p = Object.fromEntries(chars.map((c) => [c.id, c.id]));
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const l of links) if (l.affinity > 0.3) p[find(l.a)] = find(l.b);
  const out = {};
  for (const c of chars) (out[find(c.id)] ??= []).push(c.id);
  return Object.values(out).sort((a, b) => b.length - a.length);
}

export { AX, clamp };

// Tension per season: only characters active that season, plus plot-event shocks.
export function seasonTension(data, seasons) {
  return seasons.map((s) => {
    const sub = {
      characters: data.characters.filter((c) => c.seasons.includes(s.n)),
      relationships: [],
    };
    const ids = new Set(sub.characters.map((c) => c.id));
    sub.relationships = data.relationships.filter((r) => ids.has(r.a) && ids.has(r.b));
    const base = computeDynamics(sub).householdTension;
    const shock = s.events.reduce((t, e) => t + e.delta, 0);
    return { n: s.n, tension: clamp(base + shock, 0, 1), base };
  });
}

// Compare two dynamics results: changed links and faction membership changes.
export function diffDynamics(canon, edited, threshold = 0.05) {
  const key = (l) => l.a + '|' + l.b;
  const em = Object.fromEntries(edited.links.map((l) => [key(l), l]));
  const links = canon.links
    .map((l) => ({ a: l.a, b: l.b, kind: l.kind, before: l.affinity, after: em[key(l)]?.affinity ?? l.affinity }))
    .map((d) => ({ ...d, delta: d.after - d.before }))
    .filter((d) => Math.abs(d.delta) >= threshold)
    .sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  const fid = (fs) => Object.fromEntries(fs.flatMap((f) => f.map((id) => [id, f.slice().sort().join(',')])));
  const fc = fid(canon.factions), fe = fid(edited.factions);
  const moved = Object.keys(fc).filter((id) => fc[id] !== fe[id]);
  return { links, moved, tensionDelta: edited.householdTension - canon.householdTension };
}
