import { computeDynamics } from './model.js';
import { renderDossier } from './panel.js';

const data = await fetch('data/characters.json').then((r) => r.json());
export const state = { data, selected: null };
const svg = d3.select('#board'), W = () => svg.node().clientWidth, H = () => svg.node().clientHeight;
const zoomG = svg.append('g'); svg.call(d3.zoom().scaleExtent([0.4, 3]).on('zoom', (e) => zoomG.attr('transform', e.transform)));
const linkG = zoomG.append('g'), nodeG = zoomG.append('g');
const color = (a) => (a >= 0 ? d3.interpolateRgb('#6b7480', '#5f8a7a')(a) : d3.interpolateRgb('#6b7480', '#a8434a')(-a));

const nodes = data.characters.map((c) => ({ id: c.id, c }));
const sim = d3.forceSimulation(nodes)
  .force('charge', d3.forceManyBody().strength(-700))
  .force('center', d3.forceCenter(W() / 2, H() / 2))
  .force('collide', d3.forceCollide(62));

export function render() {
  const dyn = computeDynamics(state.data);
  const links = dyn.links.map((l) => ({ ...l, source: l.a, target: l.b }));
  sim.force('link', d3.forceLink(links).id((d) => d.id).distance((l) => 170 - 70 * l.affinity));
  const ls = linkG.selectAll('path').data(links, (l) => l.a + l.b).join('path').attr('class', 'link')
    .attr('stroke', (l) => color(l.affinity)).attr('stroke-width', (l) => 1 + 3 * Math.abs(l.affinity))
    .attr('stroke-dasharray', (l) => (l.kind === 'rival' ? '4 3' : null));
  ls.selectAll('title').data((l) => [l]).join('title').text((l) => `${l.a} ↔ ${l.b} · ${l.kind} · ${l.affinity.toFixed(2)}`);
  const ns = nodeG.selectAll('g.card').data(nodes, (d) => d.id).join((en) => {
    const g = en.append('g').attr('class', 'card').call(d3.drag()
      .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.2).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); }))
      .on('click', (e, d) => { state.selected = d.id; render(); });
    g.append('rect').attr('x', -52).attr('y', -22).attr('width', 104).attr('height', 44).attr('rx', 2);
    g.append('circle').attr('class', 'pin').attr('r', 4).attr('cy', -22);
    g.append('text').attr('class', 'nm').attr('text-anchor', 'middle').attr('y', -2);
    g.append('text').attr('class', 'type').attr('text-anchor', 'middle').attr('y', 13);
    return g;
  });
  ns.classed('sel', (d) => d.id === state.selected)
    .attr('transform', (d) => `rotate(0)`);
  ns.select('.nm').text((d) => d.c.name.replace(/ '.*'|Dr\. /g, '').split(' ').slice(0, 2).join(' '));
  ns.select('.type').text((d) => `${d.c.mbti} · ${d.c.group}`);
  sim.on('tick', () => {
    ls.attr('d', (l) => `M${l.source.x},${l.source.y} Q${(l.source.x + l.target.x) / 2},${(l.source.y + l.target.y) / 2 + 18} ${l.target.x},${l.target.y}`);
    ns.attr('transform', (d) => `translate(${d.x},${d.y}) rotate(${((d.id.length * 7) % 7) - 3})`);
  });
  sim.alpha(0.3).restart();
  const top = Object.entries(dyn.centrality).sort((a, b) => b[1] - a[1])[0][0];
  d3.select('#metrics').html(`Household tension <b>${(dyn.householdTension * 100).toFixed(0)}%</b> · Factions <b>${dyn.factions.length}</b> · Most connected <b>${state.data.characters.find((c) => c.id === top).name}</b>`);
  if (state.selected) renderDossier(state, dyn, render);
}
render();
