# 军事博物馆 360 · Military Museum 360

A bilingual (中 / 中+EN / EN), phone-first 3D museum encyclopedia of military equipment and the armed forces of the world, for families and learners.

- **129 exhibits in 16 rooms:** transport aircraft, fighters, helicopters, drones, tanks, armoured vehicles, trucks and engineering vehicles, ships, submarines, air defence, artillery, satellites, historic museum pieces, and three display rooms (missiles and rockets, bombs on display, historic guns) shown as still museum pieces for outside shape and size only.
- **Each exhibit:** a moving 3D model with a 1.75 m person for scale, play / pause / replay / speed / sound, captions, what it is, its role, size, general speed or range, countries that use it, history, fun facts and a 3-question quiz. Transport aircraft also have an inside view of seats and cargo space.
- **Countries:** world map and 37 country pages (all 11 ASEAN members included) with personnel, budget, share of GDP, main equipment counts, peacekeeping and disaster relief. Every figure shows its source and year, marked as an estimate where it is one. Side-by-side comparison, and a nuclear page with published estimates, treaties and history only.

## Scope
Educational and neutral towards every country. Equipment is shown from the outside only: no cut-aways, internal mechanisms, or anything about building, modifying, operating or using it. No real insignia, logos or faces.

## What is only an illustration, and what was not checked
See the in-app **About** page (ℹ️). In short: every model is a simplified shape drawn in code from public photos; a few exhibits are general types rather than one exact model; exhibit facts are rounded general knowledge not checked source by source; country equipment counts date from about 2020.

## Layout
- Repository root: the built app, ready to serve as a static site (open `index.html` over https to install it on Android or iPhone).
- `source/src/`: the editable app (three.js scenes in `js/i-*.js`, builders in `js/spec.js`, `js/families.js`, `js/mil.js`).
- `source/tools/`: `build.py` (builds the app), `soft.js` (software preview renderer used to check every model), `pages.js` (page walker), contact-sheet scripts.

Rebuild: `cd source && python3 -I tools/build.py`, then copy `source/app/` to the root.
