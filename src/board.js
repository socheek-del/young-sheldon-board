import { computeDynamics } from './model.js';
import { store } from './store.js';
import { imgFor, initials } from './images.js';

const color = (a) => (a >= 0 ? d3.interpolateRgb('#6b7480', '#6f9c8a')(a) : d3.interpolateRgb('#6b7480', '#b4454d')(-a));
let sim, linkG, nodeG, nodes, onSelect, svgSel, zoom, fitted = false;

export function initBoard(select) {
  onSelect = select;
  const svg = svgSel = d3.select('#board');
  const zoomG = svg.append('g');
  zoom = d3.zoom().scaleExtent([0.2, 3]).on('zoom', (e) => zoomG.attr('transform', e.transform));
  svg.call(zoom);
  const defs = svg.append('defs');
  defs.append('clipPath').attr('id', 'ph').append('rect').attr('x', -56).attr('y', -24).attr('width', 40).attr('height', 48).attr('rx', 2);
  linkG = zoomG.append('g'); nodeG = zoomG.append('g');
  const { clientWidth: W, clientHeight: H } = svg.node();
  nodes = store.data.characters.map((c) => ({ id: c.id }));
  [1500, 3500, 6000].forEach((t) => setTimeout(() => { if (!fitted) fit(); }, t));
  svg.on('wheel.userzoom mousedown.userzoom touchstart.userzoom', () => { fitted = true; });
  sim = d3.forceSimulation(nodes).force('charge', d3.forceManyBody().strength(-1400))
    .force('center', d3.forceCenter(W / 2, H / 2)).force('collide', d3.forceCollide(78).strength(1).iterations(3))
    .force('x', d3.forceX(W / 2).strength(0.03)).force('y', d3.forceY(H / 2).strength(0.05));
}

export function renderBoard(dyn, { reheat = 0.3 } = {}) {
  const byId = Object.fromEntries(store.data.characters.map((c) => [c.id, c]));
  const links = dyn.links.map((l) => ({ ...l, source: l.a, target: l.b }));
  sim.force('link', d3.forceLink(links).id((d) => d.id).distance((l) => 200 - 90 * l.affinity).strength(0.12));
  const ls = linkG.selectAll('path').data(links, (l) => l.a + l.b).join('path').attr('class', 'link')
    .attr('stroke', (l) => color(l.affinity)).attr('stroke-width', (l) => 1 + 3.5 * Math.abs(l.affinity))
    .attr('stroke-opacity', 0.85).attr('stroke-dasharray', (l) => (l.kind === 'rival' ? '5 4' : null));
  ls.selectAll('title').data((l) => [l]).join('title')
    .text((l) => `${byId[l.a].name} ↔ ${byId[l.b].name}\n${l.kind} · affinity ${l.affinity.toFixed(2)}`);
  const ns = nodeG.selectAll('g.card').data(nodes, (d) => d.id).join((en) => {
    const g = en.append('g').attr('class', 'card').call(d3.drag()
      .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.2).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on('end', (e) => { if (!e.active) sim.alphaTarget(0); }))
      .on('click', (e, d) => onSelect(d.id));
    g.append('rect').attr('x', -60).attr('y', -28).attr('width', 132).attr('height', 56).attr('rx', 2);
    g.append('rect').attr('class', 'photo-bg').attr('x', -56).attr('y', -24).attr('width', 40).attr('height', 48);
    g.append('text').attr('class', 'initials').attr('x', -36).attr('y', 5).attr('text-anchor', 'middle');
    g.append('image').attr('x', -56).attr('y', -24).attr('width', 40).attr('height', 48)
      .attr('preserveAspectRatio', 'xMidYMin slice').attr('clip-path', 'url(#ph)');
    g.append('circle').attr('class', 'pin').attr('r', 4).attr('cx', 6).attr('cy', -28);
    g.append('text').attr('class', 'nm').attr('x', -10).attr('y', -6);
    g.append('text').attr('class', 'nm2').attr('x', -10).attr('y', 7);
    g.append('text').attr('class', 'type').attr('x', -10).attr('y', 20);
    return g;
  });
  ns.classed('sel', (d) => d.id === store.selected);
  ns.each(function (d) {
    const c = byId[d.id], g = d3.select(this), src = imgFor(c);
    const parts = c.name.replace(/ '.*?'/, '').split(' ');
    g.select('.nm').text(parts[0]); g.select('.nm2').text(parts.slice(1).join(' '));
    g.select('.type').text(c.mbti);
    g.select('.initials').text(initials(c));
    g.select('image').attr('href', src ?? null).style('display', src ? null : 'none');
  });
  sim.on('tick', () => {
    ls.attr('d', (l) => `M${l.source.x},${l.source.y} Q${(l.source.x + l.target.x) / 2},${(l.source.y + l.target.y) / 2 + 22} ${l.target.x},${l.target.y}`);
    ns.attr('transform', (d) => `translate(${d.x},${d.y}) rotate(${(d.id.charCodeAt(0) % 5) - 2})`);
  });
  sim.on('end', () => { if (!fitted) { fit(); fitted = true; } });
  sim.alpha(Math.max(sim.alpha(), reheat)).restart();
}

export function fit() {
  const { clientWidth: W, clientHeight: H } = svgSel.node();
  const [x0, x1] = d3.extent(nodes, (d) => d.x), [y0, y1] = d3.extent(nodes, (d) => d.y);
  if (!W || !H) return;
  const k = Math.min(2, 0.9 / Math.max((x1 - x0 + 160) / W, (y1 - y0 + 90) / H));
  if (!isFinite(k)) return;
  svgSel.call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
}
