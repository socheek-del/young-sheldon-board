import { computeDynamics } from './model.js';
import { store, load, onChange, charById } from './store.js';
import { loadImages } from './images.js';
import { initBoard, renderBoard, fit } from './board.js';
import { renderDossier, refreshDossier } from './panel.js';
import { renderCharts } from './charts.js';
import { renderTimeline, renderStory, renderDiff } from './views.js';

await load();
const views = { charts: renderCharts, timeline: renderTimeline, story: renderStory, diff: renderDiff };

function metrics(dyn) {
  const top = Object.entries(dyn.centrality).sort((a, b) => b[1] - a[1])[0][0];
  d3.select('#metrics').html(`Household tension <b>${(dyn.householdTension * 100).toFixed(0)}%</b> · Factions <b>${dyn.factions.length}</b> · Most connected <b>${charById(top).name}</b>`);
}
function update({ reheat = 0.08 } = {}) {
  const dyn = computeDynamics(store.data);
  metrics(dyn); renderBoard(dyn, { reheat }); refreshDossier(dyn);
  if (views[store.view]) views[store.view](dyn);
}
function select(id) { store.selected = id; renderDossier(); update({ reheat: 0 }); }

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => {
  store.view = b.dataset.v;
  document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('on', x === b));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + store.view));
  update({ reheat: 0 });
}));

initBoard(select);
onChange(() => update());
update({ reheat: 1 });
loadImages(store.data.characters).then(() => { update({ reheat: 0 }); if (store.selected) renderDossier(); });
document.getElementById('fitbtn').addEventListener('click', () => fit());
