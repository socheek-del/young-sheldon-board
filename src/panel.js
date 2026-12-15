const AXES = [['ei', 'I', 'E'], ['sn', 'S', 'N'], ['tf', 'T', 'F'], ['jp', 'J', 'P']];
export function renderDossier(state, dyn, rerender) {
  const c = state.data.characters.find((x) => x.id === state.selected);
  const name = (id) => state.data.characters.find((x) => x.id === id).name;
  const rels = dyn.links.filter((l) => l.a === c.id || l.b === c.id).sort((a, b) => b.affinity - a.affinity);
  document.getElementById('panel').innerHTML = `<div class="dossier">
    <h2>${c.name}</h2><div class="sub">${c.group} · Seasons ${c.seasons[0]}–${c.seasons.at(-1)} · <b>${c.mbti}</b></div>
    <h3>Background</h3><p>${c.background}</p>
    <h3>Main story</h3><p>${c.arc}</p>
    <h3>Role in the social web</h3><p>${c.role}</p>
    <h3>Personality profile</h3>${AXES.map(([k, lo, hi]) => `<div class="axis"><span>${lo}</span><div class="bar"><i style="left:${(c.axes[k] + 1) * 50}%"></i></div><span>${hi}</span></div>`).join('')}
    <h3>How the traits developed</h3><p>${c.development}</p>
    <h3>Backstory flags</h3>${c.flags.map((f) => `<span class="tag">${f}</span>`).join('')}
    <h3>Connections</h3>${rels.map((l) => `<div>${name(l.a === c.id ? l.b : l.a)} <span style="color:var(--muted)">· ${l.kind} · ${l.affinity.toFixed(2)}</span></div>`).join('')}
  </div>`;
}
