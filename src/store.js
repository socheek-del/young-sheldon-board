// Single in-memory store with localStorage persistence of edits.
const KEY = 'ys-board-edits-v1';
const listeners = new Set();
export const store = { canon: null, data: null, seasons: null, selected: null, view: 'board' };
export async function load() {
  const [c, s] = await Promise.all(['data/characters.json', 'data/seasons.json'].map((u) => fetch(u).then((r) => r.json())));
  store.canon = c; store.seasons = s.seasons;
  const saved = localStorage.getItem(KEY);
  store.data = saved ? JSON.parse(saved) : structuredClone(c);
}
export const onChange = (f) => listeners.add(f);
let t;
export function changed() {
  listeners.forEach((f) => f());
  clearTimeout(t); t = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(store.data)), 300);
}
export function resetToCanon() { store.data = structuredClone(store.canon); localStorage.removeItem(KEY); changed(); }
export const charById = (id) => store.data.characters.find((c) => c.id === id);
