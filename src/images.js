// Actor portraits from Wikipedia's REST summary API, cached in localStorage. Falls back to initials.
const KEY = 'ys-img-cache-v1';
const cache = JSON.parse(localStorage.getItem(KEY) || '{}');
export async function loadImages(chars) {
  await Promise.all(chars.filter((c) => c.actorWiki && !(c.actorWiki in cache)).map(async (c) => {
    try {
      const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(c.actorWiki)}`);
      cache[c.actorWiki] = r.ok ? (await r.json()).thumbnail?.source ?? null : null;
    } catch { cache[c.actorWiki] = null; }
  }));
  localStorage.setItem(KEY, JSON.stringify(cache));
}
export const imgFor = (c) => (c.actorWiki ? cache[c.actorWiki] : null);
export const initials = (c) => c.name.replace(/'.*?'|Dr\.|Mr\.|Coach|Principal|Pastor/g, '').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
