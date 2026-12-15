import { seasonTension, diffDynamics, computeDynamics } from './model.js';
import { store, charById } from './store.js';
const nm = (id) => charById(id).name;

export function renderTimeline() {
  const el = document.getElementById('v-timeline');
  const t = seasonTension(store.data, store.seasons), tc = seasonTension(store.canon, store.seasons);
  el.innerHTML = `<div><h2 class="vt">Household tension by season</h2><p class="hint" style="margin:0">Tension among the Coopers, using only the characters present that season plus the shock of key plot events. Dashed line = canon; solid = your edits.</p></div>`;
  const w = 760, h = 260, m = { l: 40, r: 20, t: 16, b: 30 };
  const x = d3.scalePoint(t.map((d) => d.n), [m.l, w - m.r]).padding(0.3), y = d3.scaleLinear([0, 1], [h - m.b, m.t]);
  const svg = d3.select(el).append('svg').attr('class', 'chart fluid').attr('viewBox', `0 0 ${w} ${h}`).style('--mw', w + 'px');
  svg.append('g').attr('class', 'ax').attr('transform', `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickFormat((n) => 'S' + n));
  svg.append('g').attr('class', 'ax').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')));
  const line = d3.line().x((d) => x(d.n)).y((d) => y(d.tension)).curve(d3.curveMonotoneX);
  svg.append('path').attr('d', line(tc)).attr('fill', 'none').attr('stroke', '#6b7480').attr('stroke-dasharray', '4 4');
  svg.append('path').attr('d', line(t)).attr('fill', 'none').attr('stroke', '#b4454d').attr('stroke-width', 2.5);
  svg.selectAll('circle').data(t).join('circle').attr('cx', (d) => x(d.n)).attr('cy', (d) => y(d.tension)).attr('r', 4).attr('fill', '#b4454d')
    .append('title').text((d) => `Season ${d.n}: ${(d.tension * 100).toFixed(0)}%`);
  const ev = document.createElement('div');
  ev.innerHTML = store.seasons.map((s) => `<div class="season"><div><h3>Season ${s.n}</h3><div class="yr">${s.years}</div></div>
    <div class="notes">${s.events.map((e) => `<div class="note"><b>${e.what}</b><br><small>${e.who.map(nm).join(', ')} · ${e.delta > 0 ? '+' : ''}${Math.round(e.delta * 100)} tension</small></div>`).join('')}</div></div>`).join('');
  el.append(ev);
}

export function renderStory() {
  document.getElementById('v-story').innerHTML = `<div><h2 class="vt">The case file — season by season</h2></div>` +
    store.seasons.map((s) => `<div class="season"><div><h3>${s.title}</h3><div class="yr">Season ${s.n} · ${s.years}</div></div>
      <div><p>${s.summary}</p><div class="hint">Persons of interest: ${[...new Set(s.events.flatMap((e) => e.who))].map(nm).join(', ')}</div></div></div>`).join('');
}

export function renderDiff(dyn) {
  const df = diffDynamics(computeDynamics(store.canon), dyn);
  const changedChars = store.data.characters.filter((c) => {
    const k = store.canon.characters.find((x) => x.id === c.id);
    return JSON.stringify([c.axes, c.flags, c.background, c.arc, c.development]) !== JSON.stringify([k.axes, k.flags, k.background, k.arc, k.development]);
  });
  const el = document.getElementById('v-diff');
  if (!changedChars.length && !df.links.length) { el.innerHTML = `<h2 class="vt">What changed</h2><p class="hint">No edits yet. Open a dossier on the Board and move a slider.</p>`; return; }
  el.innerHTML = `<h2 class="vt">What changed vs. canon</h2>
    <p>Household tension: <b class="${df.tensionDelta > 0 ? 'down' : 'up'}">${df.tensionDelta > 0 ? '+' : ''}${(df.tensionDelta * 100).toFixed(1)} pts</b> ·
    Characters who switched faction: <b>${df.moved.length ? df.moved.map(nm).join(', ') : 'none'}</b></p>
    <p class="hint">Edited characters: ${changedChars.map((c) => {
      const k = store.canon.characters.find((x) => x.id === c.id);
      return `${c.name} (${k.mbti}${k.mbti !== c.mbti ? ' → ' + c.mbti : ''})`; }).join(', ') || '—'}</p>
    <table class="diff"><tr><th>Relationship</th><th>Kind</th><th>Canon</th><th>Now</th><th>Δ</th><th>Why</th></tr>
    ${df.links.map((l) => `<tr><td>${nm(l.a)} ↔ ${nm(l.b)}</td><td>${l.kind}</td><td>${l.before.toFixed(2)}</td><td>${l.after.toFixed(2)}</td>
      <td class="${l.delta > 0 ? 'up' : 'down'}">${l.delta > 0 ? '+' : ''}${l.delta.toFixed(2)}</td><td class="hint">${why(l)}</td></tr>`).join('')}</table>`;
}

function why(l) {
  const out = [];
  const cr = store.canon.relationships.find((r) => r.a === l.a && r.b === l.b), dr = store.data.relationships.find((r) => r.a === l.a && r.b === l.b);
  if (cr.base !== dr.base) out.push('base weight edited');
  for (const id of [l.a, l.b]) {
    const c = charById(id), k = store.canon.characters.find((x) => x.id === id);
    if (JSON.stringify(c.axes) !== JSON.stringify(k.axes)) out.push(`${c.name.split(' ')[0]}'s personality`);
    if (JSON.stringify(c.flags) !== JSON.stringify(k.flags)) out.push(`${c.name.split(' ')[0]}'s backstory`);
  }
  return out.join(', ');
}
