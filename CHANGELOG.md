# Changelog

## V2.0.0-rc.1 — 31 December 2026 (branch `v2-immersive-museum`, folder `/v2/`)

Release candidate. Not merged into `main`; the V1 app at the site root is unchanged.

### Fixed (defects found in V1, fixed in V2)
- **A. Category search.** In V1 `listPage()` used `(!room || i.room === room || s)`, so any search text ignored the chosen category (typing "a" in Transport showed all 129). V2 keeps the category, adds a separate **Search all** switch, shows the active filters with **Clear filters**, and searches Chinese and English with case, width, punctuation and extra spaces normalised, plus aliases (C-130 / C130 / Hercules / 大力神, Black Hawk, Abrams and others) and country names. Test: transport stays at ≤ 10, Search all widens it.
- **B. Leftover wording from the earlier appliance project.** The quiz heading "电器大挑战 / Big quiz" is now **军事历史知识挑战 / Military History Challenge**; the timeline's "发明时间线 … 电器" text is gone; the "Home Electrics 360" header comments in `kit.js` and `engine.js` are corrected in the V2 copies. A test scans every built V2 file for 电器, 家电 and Home Electrics.
- **C. Data totals.** V1's README said 37 countries while the data has 38. V2 never types totals: exhibits (129), categories (16), country pages (38), galleries (12) and text-only country names (9) are counted from the data at build and run time. A build check (`source/tools/v2_data.js`) audits ids, categories, country references, quiz shape and bilingual fields (0 errors, 0 warnings). Country names that appear only in user lists are shown as plain text chips, not links.
- **D. Quiz.** Fisher–Yates shuffle replaces `sort(() => Math.random() - 0.5)` (tested over 60,000 shuffles, chi-square 5.7 for 6 orders); one answer per question (no duplicate submissions); explanation after each answer; best score updates on screen at once; an unfinished round continues where it stopped; wrong answers go to a **Review mistakes** list.
- **E. External media.** One request at a time with `AbortController`, a request number so a late reply can never overwrite a newer one, a 9-second timeout, and clear messages for offline, missing article, broken picture and network error (with Retry). V1's open-ended Commons and YouTube searches are replaced by the article's own Wikipedia summary (zh or en), with pictures accepted only from upload.wikimedia.org and labelled with their source.
- **F. Accessibility.** Dialogs use `role="dialog"`, `aria-modal`, a focus trap, Escape to close and focus returned to the button that opened them; skip link; labelled navigation, buttons and fields; visible focus outlines; headings receive focus after navigation; touch targets mostly 44 px or more (category chips and small tour buttons are 36–38 px); text size setting; reduced motion setting.
- **G. WebGL failure.** If WebGL is missing or the context is lost, the museum switches to a 2D floor-plan tour, 3D buttons are disabled (never dead), a **Try 3D again** button appears, and each exhibit's 3D view becomes a 2D step guide.

### Added
- Walkable three.js museum with 12 connected galleries (doorways with brass frames, glass roofs and trusses, skylights, gallery-colour dado bands, suspended bilingual signs, floor guide lines, benches, faceless people for scale, showcases and framed wall panels for all 129 exhibits, interactive stations), collision, lazy detail building and neighbour-only drawing, graphics modes Auto / Low / Medium / High / Ultra, adaptive pixel ratio, context-loss handling.
- Free walk, guided tour (with cinematic letterbox mode for portrait and landscape), floor plan teleport, reset and remembered position.
- Eight experiences (time machine, globe, human scale, science lab, humanitarian missions, archive, curator, junior explorer).
- Encyclopedia with three reading levels, verification statuses (Verified, Historical estimate, Disputed, Illustrative, Pending verification), sources with access dates, 8 topic articles, glossary.
- Learning passport with badges, statistics, export / import / reset, and V1 → V2 migration.
- New visual identity (palette #101923, #202C36, #F4F2EA, #C8A66A, #2B998F, #E8DFCF) with 37 drawn SVG icons replacing emoji menus.
- Synthesised sound (ambience, footsteps, page turn, chime) after the first tap, mute and volume; narration with the device voice; subtitles.
- V2 service worker and manifest scoped to `/v2/`, offline core, optional download pack with progress and removal, update notice, offline indicator.
- Asset folders and licence manifest (`v2/assets/manifest.json`, ASSET_LICENSES.md).
- Automated tests (`source/tests/v2-tests.js`), museum preview renderer (`source/tools/soft_museum.js`), content audit (`source/tools/v2_audit.js`).

### Content corrections found while checking sources (V2 overlay; V1 text untouched)
- Sputnik 1: orbit about **98** minutes (NASA), not 96.
- Nagasaki: 74,000 deaths by the end of 1945 (Atomic Heritage Foundation), shown as a historical estimate because published estimates differ.
- 1909 Wright Military Flyer: the Army required at least **64 km/h** in still air (Smithsonian); the earlier speed figure was replaced.
- HMS Victory: completed in 1765 after 13 years in reserve; oldest commissioned warship (National Museum of the Royal Navy).

## V1 — 29 December 2026 (`main`, commit 43691cc)
129 exhibits in 16 rooms, 38 country records, world map, nuclear page, quiz. Live on GitHub Pages.
