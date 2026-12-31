# 军事博物馆 360 · Military Museum 360

> **Branch `v2-immersive-museum`:** this branch adds **V2, a walkable international history and engineering museum**, in the `/v2/` folder. The V1 app at the repository root is unchanged. Since 31 Dec 2026 V2 is also merged into `main` and served under `/v2/` of the same site, with V1 still at the root. See [V2 at a glance](#v2-at-a-glance), DEPLOYMENT.md (preview, release and rollback), QA_REPORT.md, CONTENT_AUDIT.md, ASSET_LICENSES.md, MIGRATION.md and CHANGELOG.md.

## V2 at a glance
- **Walkable 3D museum (three.js):** 12 connected galleries on a 4 × 3 floor plan: 01 entrance atrium, 02 aviation history, 03 maritime heritage, 04 humanitarian transportation, 05 space and Earth science, 06 civilian engineering laboratory, 07 historical photography archive, 08 international history, 09 humanitarian and rescue pavilion, 10 peace and remembrance, 11 junior discovery lab, 12 visitor achievement hall. All 129 exhibits are on show (glass showcases plus framed wall panels), each one clickable.
- **Three ways to move:** free walk (W A S D or arrows, mouse look, optional pointer lock; on phones a joystick, swipe to look, tap to walk, pinch to zoom), a guided tour with captions, pause, previous, skip, speed and return to entrance, and an instant floor plan with "You are here". Collision with walls and cases, Reset position, and the last position is remembered.
- **2D everywhere 3D is not available:** when WebGL is missing or lost, the museum becomes a 2D floor-plan tour with every gallery and exhibit, and each 3D exhibit becomes a 2D step guide.
- **Eight experiences:** time machine, world history globe, human scale (metric or imperial, adult or child), civilian science lab (10 demos with real formulas), humanitarian missions (fictional, rewarding cooperation), historical archive (drawers, zoom, book pages; record vs illustration labelled), be the curator (saved), junior explorer (missions with hints).
- **Encyclopedia:** 129 exhibit articles, 38 country pages, 8 topic articles and a glossary, at three reading levels (Explorer 6–9, Student 10–15, Encyclopedia), with per-statement verification status and sources at the Encyclopedia level.
- **Fixes from V1:** category search, quiz title, data totals, fair quiz shuffle, cancellable media requests, accessible dialogs and the WebGL fallback (see CHANGELOG.md).
- **Learning passport:** progress stays on this device only (localStorage with an IndexedDB copy), with versioned migration from V1, JSON export and import with validation, and reset with confirmation. No cloud sync and no personal data.
- **Offline:** V2 has its own service worker scoped to `/v2/`; the encyclopedia and interface work offline, and 3D exhibits and pictures can be downloaded as an optional pack.

Build V2: `python3 source/tools/build_v2.py` (writes `/v2/`; never edit `/v2/` by hand). Test: `node source/tests/v2-tests.js` (needs jsdom). Museum previews: `node source/tools/soft_museum.js`.

---

## V1 (live on `main`)

A bilingual (中 / 中+EN / EN), phone-first 3D museum encyclopedia of military equipment and the armed forces of the world, for families and learners.

- **129 exhibits in 16 rooms:** transport aircraft, fighters, helicopters, drones, tanks, armoured vehicles, trucks and engineering vehicles, ships, submarines, air defence, artillery, satellites, historic museum pieces, and three display rooms (missiles and rockets, bombs on display, historic guns) shown as still museum pieces for outside shape and size only.
- **Each exhibit:** a moving 3D model with a 1.75 m person for scale, play / pause / replay / speed / sound, captions, what it is, its role, size, general speed or range, countries that use it, history, fun facts and a 3-question quiz. Transport aircraft also have an inside view of seats and cargo space.
- **Countries:** world map and 38 country pages (all 11 ASEAN members included) with personnel, budget, share of GDP, main equipment counts, peacekeeping and disaster relief. Every figure shows its source and year, marked as an estimate where it is one. Side-by-side comparison, and a nuclear page with published estimates, treaties and history only.

## Scope
Educational and neutral towards every country. Equipment is shown from the outside only: no cut-aways, internal mechanisms, or anything about building, modifying, operating or using it. No real insignia, logos or faces.

## What is only an illustration, and what was not checked
See the in-app **About** page (ℹ️). In short: every model is a simplified shape drawn in code from public photos; a few exhibits are general types rather than one exact model; exhibit facts are rounded general knowledge not checked source by source; country equipment counts date from about 2020.

## Layout
- Repository root: the built app, ready to serve as a static site (open `index.html` over https to install it on Android or iPhone).
- `source/src/`: the editable app (three.js scenes in `js/i-*.js`, builders in `js/spec.js`, `js/families.js`, `js/mil.js`).
- `source/tools/`: `build.py` (builds the app), `soft.js` (software preview renderer used to check every model), `pages.js` (page walker), contact-sheet scripts.

Rebuild: `cd source && python3 -I tools/build.py`, then copy `source/app/` to the root.
