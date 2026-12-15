# Architecture

```
data/characters.json ──► src/model.js (pure) ──► src/board.js   (D3 force graph, "case board")
                              │                ├► src/panel.js   (dossier + what-if editor)
                              │                └► src/charts.js  (heat-map, timeline, MBTI bars)
                              └── tests/*.test.js (node --test)
```

## Dynamics engine (`model.js`)
- Each character: `mbti` axes in [-1,1] (`ei, sn, tf, jp`), `backstory` flags (e.g. `faith`, `ambition`).
- Each relationship: `base` affinity in [-1,1] from canon + `kind` (family, romance, rival, friend, mentor).
- `effectiveAffinity(a,b) = base + λ·compat(a.mbti,b.mbti) + μ·sharedFlags(a,b)`, clamped.
  Edits change `mbti`/flags → affinities recompute → string color/thickness + metrics re-render.
- Metrics: household tension, faction clustering (sign of affinity), centrality (weighted degree).

State lives in one in-memory store; edits are kept in `localStorage` with a "reset to canon" button.
