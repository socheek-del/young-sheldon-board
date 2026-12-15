import { axesToType } from './model.js';
import { store, changed, charById, resetToCanon } from './store.js';
import { imgFor } from './images.js';

const AXES = [['ei', 'I', 'E', 'Introvert ↔ Extravert'], ['sn', 'S', 'N', 'Sensing ↔ Intuition'], ['tf', 'T', 'F', 'Thinking ↔ Feeling'], ['jp', 'J', 'P', 'Judging ↔ Perceiving']];
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const panel = () => document.getElementById('panel');

export function renderDossier() {
  const c = charById(store.selected);
  panel().classList.toggle('open', !!c);
  if (!c) { panel().innerHTML = `<p class="hint">Click a suspect card to open their dossier and edit their traits.</p>`; return; }
  const canon = store.canon.characters.find((x) => x.id === c.id);
  const rels = store.data.relationships.map((r, i) => ({ r, i })).filter(({ r }) => r.a === c.id || r.b === c.id);
  const src = imgFor(c);
  panel().innerHTML = `<button class="btn" id="closePanel">Close ✕</button><div class="dossier">
    ${src ? `<img class="hero" src="${src}" alt="">` : ''}
    <h2>${esc(c.name)}</h2><div class="sub">${esc(c.group)} · Seasons ${c.seasons[0]}–${c.seasons.at(-1)} · <b id="mbti">${c.mbti}</b>${canon && canon.mbti !== c.mbti ? ` <span class="down">(canon ${canon.mbti})</span>` : ''}</div>
    <h3>Background <small>(editable)</small></h3><p contenteditable data-f="background">${esc(c.background)}</p>
    <h3>Main story</h3><p contenteditable data-f="arc">${esc(c.arc)}</p>
    <h3>Role in the social web</h3><p>${esc(c.role)}</p>
    <h3>Personality — what-if</h3><div class="edit">
      ${AXES.map(([k, lo, hi, t]) => `<label title="${t}"><span>${lo}</span><input type="range" min="-1" max="1" step="0.05" value="${c.axes[k]}" data-ax="${k}"><span>${hi}</span><output>${c.axes[k].toFixed(2)}</output></label>`).join('')}
    </div>
    <h3>How the traits developed</h3><p contenteditable data-f="development">${esc(c.development)}</p>
    <h3>Backstory flags — what-if</h3><div class="edit flags">
      ${store.data.flags.map((f) => `<label><input type="checkbox" data-flag="${f}" ${c.flags.includes(f) ? 'checked' : ''}>${f.replace('_', ' ')}</label>`).join('')}
    </div>
    <h3>Connections — base weight</h3><div class="edit">
      ${rels.map(({ r, i }) => `<div class="rel"><span>${esc(charById(r.a === c.id ? r.b : r.a).name)} <small>${r.kind}</small></span><input type="range" min="-1" max="1" step="0.05" value="${r.base}" data-rel="${i}"><output id="eff-${i}"></output></div>`).join('')}
      <p class="hint" style="margin:6px 0 0">Number = effective affinity (base + personality + shared backstory).</p>
    </div>
    <p style="margin-top:14px"><button class="btn" id="reset">Reset everything to canon</button></p>
  </div>`;
  const p = panel();
  p.querySelector('#closePanel').addEventListener('click', () => { store.selected = null; renderDossier(); changed(); });
  p.scrollTop = 0;
  p.querySelectorAll('[data-ax]').forEach((el) => el.addEventListener('input', () => {
    c.axes[el.dataset.ax] = +el.value; el.nextElementSibling.nextElementSibling.textContent = (+el.value).toFixed(2);
    c.mbti = axesToType(c.axes); p.querySelector('#mbti').textContent = c.mbti; changed();
  }));
  p.querySelectorAll('[data-flag]').forEach((el) => el.addEventListener('change', () => {
    const f = el.dataset.flag; c.flags = el.checked ? [...new Set([...c.flags, f])] : c.flags.filter((x) => x !== f); changed();
  }));
  p.querySelectorAll('[data-rel]').forEach((el) => el.addEventListener('input', () => { store.data.relationships[+el.dataset.rel].base = +el.value; changed(); }));
  p.querySelectorAll('[contenteditable]').forEach((el) => el.addEventListener('input', () => { c[el.dataset.f] = el.textContent; changed(); }));
  p.querySelector('#reset').addEventListener('click', () => { resetToCanon(); renderDossier(); });
}

// Lightweight refresh of computed numbers while the user drags sliders.
export function refreshDossier(dyn) {
  if (!store.selected) return;
  dyn.links.forEach((l) => {
    const i = store.data.relationships.findIndex((r) => r.a === l.a && r.b === l.b);
    const o = document.getElementById('eff-' + i);
    if (o) { o.textContent = l.affinity.toFixed(2); o.className = l.affinity >= 0 ? 'up' : 'down'; }
  });
}
