# Progress log

Read this at session start; append before handoff.

## Session 1 — 2026-12-15
- Done: harness scaffold (AGENTS.md, docs, feature_list.json, init.sh), F01 data, F02 model engine + tests, F03 board.
- Broken/unverified: nothing known.
- Next: F04 (what-if editor). Then F05 charts.

## Session 2 — 2026-12-15
- Done: F04 what-if lab, F05 charts, F06 timeline, F07 storyline, F08 diff, F09 extra characters, F10 portraits.
- Refactor: `src/app.js` is the entry; `store.js` holds state + localStorage; `board.js` adds zoom-to-fit.
- Broken/unverified: character text was written from memory and may contain inaccuracies (MacElroy, Peg, Herschel details).
  Portraits depend on Wikipedia being reachable; Tam & Herschel have no actor page set.
- Next ideas: fact-check pass on data; episode-level evidence; export board as PNG.

## Session 3 — 2026-12-15
- Done: F11 full-cast pass sourced from Wikipedia's character list. Fixed errors: Petersen = Rex Linn, Wilkins = Doc Farrow,
  drama teacher is Gene Lundy (was "Mr. Gilford"), Herschel = Billy Gardell, Peg = church secretary, Brenda works at bowling alley.
  Added McAllisters (Jim, Audrey, Connor, CeeCee), Swansons (Linda, Barry, Erica), Pastor Rob, Officer Robin, Ingram, Givens,
  librarian Hutchins, President Hagemeyer, June, Jana, Marcus, Bobbi. 39 chars / 90 relationships.
- Board: stronger collision, repeated auto-fit + Fit button.
- Unverified: "corrupt officer" not found in sources read; Octavia Spencer / Bill Fagerbakke roles only seen in summarized text, not added.

## Session 4 — 2026-12-15
- Done: F12 mobile layout. Deploy rule added to AGENTS.md (user asked: always deploy).
