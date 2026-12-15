# AGENTS.md — operating manual

Project: **Young Sheldon Case Board** — an interactive "detective crime board" of every recurring
character (2+ appearances) in *Young Sheldon*, with background, arc, MBTI analysis, and a live
social-dynamics simulation that reacts when you edit traits or backstories.

## Reading order (every session)
1. `AGENTS.md` (this file) → 2. `docs/PRODUCT.md` → 3. `docs/ARCHITECTURE.md`
4. `claude-progress.md` → 5. `feature_list.json` → 6. `git log --oneline -10`
7. Run `./init.sh` — it must pass before you change anything.

## Workflow
- Pick **exactly one** feature from `feature_list.json` with `"status": "todo"` (lowest id first).
- Implement it, run `./init.sh`, record evidence in `feature_list.json` (`evidence`, `testedAt`).
- Append a session entry to `claude-progress.md` (done / broken / next).
- Commit only when `./init.sh` passes.
- Bump the ?v= tag in index.html (git short hash) before deploying, to bust browser caches.
- **Always deploy** after changes: merge to `main` and push (GitHub Pages rebuilds), then verify the live URL.

## Layout & boundaries
- `data/characters.json` — source of truth for content. No logic.
- `src/model.js` — pure functions (MBTI compatibility, dynamics engine). No DOM. Tested in `tests/`.
- `src/board.js`, `src/panel.js`, `src/charts.js` — DOM/D3 rendering only; call into `model.js`.
- `index.html` + `src/style.css` — static, no build step. D3 loaded from CDN.

## Commands
- Verify: `./init.sh`  ·  Serve: `npm start` → python http.server (http://localhost:5173)

## Style rules
Muted, mature palette (slate/charcoal, ink, desaturated red string). No cream/orange/yellow
theme, no editorial serif for UI text. Content: write original summaries, never paste scripts.
