import { store, charById } from './store.js';
const short = (id) => charById(id).name.replace(/ '.*?'|Dr\. |Pastor |Principal |Coach |Mr\. /g, '').split(' ')[0];

export function renderCharts(dyn) {
  const el = document.getElementById('v-charts'); el.innerHTML = '';
  heatmap(el, dyn); centrality(el, dyn); mbtiDist(el);
}

function block(el, title, sub) {
  const d = document.createElement('div'); d.innerHTML = `<h2 class="vt">${title}</h2><p class="hint" style="margin:0 0 8px">${sub}</p>`;
  el.append(d); return d3.select(d);
}

function heatmap(el, dyn) {
  const ids = Object.entries(dyn.centrality).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const n = ids.length, cs = 22, m = 90, M = new Map(dyn.links.flatMap((l) => [[l.a + l.b, l], [l.b + l.a, l]]));
  const svg = block(el, 'Affinity matrix', 'Each cell is the effective affinity between two characters (green = allies, red = conflict, blank = no direct tie). Sorted by influence.')
    .append('svg').attr('class', 'chart').attr('width', m + n * cs + 10).attr('height', m + n * cs + 10);
  const col = d3.scaleDiverging([-1, 0, 1], (t) => d3.interpolateRgb.gamma(1.2)('#b4454d', t < 0.5 ? '#3a424d' : '#6f9c8a')(Math.abs(t - 0.5) * 2));
  ids.forEach((a, i) => {
    svg.append('text').attr('x', m - 6).attr('y', m + i * cs + 15).attr('text-anchor', 'end').text(short(a));
    svg.append('text').attr('transform', `translate(${m + i * cs + 14},${m - 6}) rotate(-55)`).text(short(a));
    ids.forEach((b, j) => {
      const l = M.get(a + b);
      svg.append('rect').attr('x', m + j * cs).attr('y', m + i * cs).attr('width', cs - 2).attr('height', cs - 2).attr('rx', 2)
        .attr('fill', l ? col(l.affinity) : '#262c35').append('title').text(l ? `${short(a)} ↔ ${short(b)}: ${l.affinity.toFixed(2)} (${l.kind})` : '');
    });
  });
}

function centrality(el, dyn) {
  const rows = Object.entries(dyn.centrality).sort((a, b) => b[1] - a[1]);
  const w = 520, bh = 18, m = 150;
  const x = d3.scaleLinear([0, d3.max(rows, (r) => r[1])], [0, w - m - 40]);
  const svg = block(el, 'Social influence', 'Weighted degree: sum of |affinity| over all ties. Who the plot revolves around.')
    .append('svg').attr('class', 'chart fluid').attr('viewBox', `0 0 ${w} ${rows.length * bh + 10}`).style('--mw', w + 'px');
  rows.forEach(([id, v], i) => {
    svg.append('text').attr('x', m - 8).attr('y', i * bh + 13).attr('text-anchor', 'end').text(charById(id).name);
    svg.append('rect').attr('x', m).attr('y', i * bh + 3).attr('height', bh - 6).attr('width', x(v)).attr('rx', 2).attr('fill', '#7d8a9c');
    svg.append('text').attr('x', m + x(v) + 6).attr('y', i * bh + 13).text(v.toFixed(2));
  });
}

function mbtiDist(el) {
  const ax = [['ei', 'Introvert', 'Extravert'], ['sn', 'Sensing', 'Intuition'], ['tf', 'Thinking', 'Feeling'], ['jp', 'Judging', 'Perceiving']];
  const w = 520, rh = 46, m = 80;
  const x = d3.scaleLinear([-1, 1], [m, w - m]);
  const svg = block(el, 'Personality spread', 'Every character placed on each MBTI axis. Hover a dot for the name; edits move the dots.')
    .append('svg').attr('class', 'chart fluid').attr('viewBox', `0 0 ${w} ${ax.length * rh + 10}`).style('--mw', w + 'px');
  ax.forEach(([k, lo, hi], i) => {
    const y = i * rh + 22;
    svg.append('line').attr('x1', m).attr('x2', w - m).attr('y1', y).attr('y2', y).attr('stroke', '#444d59');
    svg.append('text').attr('x', m - 8).attr('y', y + 4).attr('text-anchor', 'end').text(lo);
    svg.append('text').attr('x', w - m + 8).attr('y', y + 4).text(hi);
    store.data.characters.forEach((c, j) => svg.append('circle').attr('cx', x(c.axes[k])).attr('cy', y + ((j % 3) - 1) * 6).attr('r', 5)
      .attr('fill', c.group === 'Cooper family' ? '#b4454d' : '#9aa6b5').attr('fill-opacity', 0.85).append('title').text(`${c.name} · ${c.mbti}`));
  });
  const counts = d3.rollups(store.data.characters, (v) => v.map((c) => c.name.split(' ')[0]).join(', '), (c) => c.mbti).sort((a, b) => b[1].length - a[1].length);
  const d = document.createElement('div'); d.style.fontSize = '12px';
  d.innerHTML = counts.map(([t, names]) => `<div><b>${t}</b> <span class="hint">${names}</span></div>`).join('');
  el.append(d);
}
