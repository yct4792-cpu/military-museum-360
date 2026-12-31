# QA report — Military Museum 360 V2 (release candidate)

Date: 31 December 2026. Build `8e262a07`. Branch `v2-immersive-museum`. Statuses are **PASS**, **FAIL**, **BLOCKED** (could not be run in this environment) and **NOT TESTED**. Nothing below is reported as passed unless it was executed.

## Summary
| | Result |
|---|---|
| Automated tests (jsdom, run on the built `/v2/` folder) | **114 PASS, 0 FAIL** of 114 |
| Gallery previews (software renderer, real scene graph) | 12 gallery views + overview + 4 portrait views produced, see `source/tests/screenshots/` |
| Live site (after you chose to put V2 online) | Opened `/v2/` in a cloud Chrome browser without WebGL at 1440×813 and 500×900: 2D museum fallback, encyclopedia category filter (10 / 129), science lab and the update notice worked. Two defects found there and fixed: hidden dialog and toast showing as empty boxes, and boxed-in labels in the lab and figure cards. 3D was not seen, because that browser has no WebGL |
| Real phones, Safari, Firefox, 3D | **BLOCKED**: no device, no Safari or Firefox, no WebGL browser here |
| V1 at the site root | Files unchanged; V2 merged into `main` on 31 Dec 2026 at your request, under `/v2/` only |

Test engine: jsdom 24.1.3, node v22.24.0. Run: `node source/tests/v2-tests.js`. Raw results: `source/tests/results/v2-results.json`.

## Bug-fix verification (defects A–G)
| Defect | Test evidence | Status |
|---|---|---|
| A. Category search bypass | "a" in Transport stays ≤ 10 and in Transport; Search all widens; active filter chip, Clear filters, case/punctuation/space normalisation, Chinese, aliases, country names | PASS |
| B. Legacy appliance wording | Scan of every built file for 电器, 家电, Home Electrics: none; quiz title is 军事历史知识挑战 / Military History Challenge | PASS |
| C. Data totals and integrity | 129 / 16 / 38 / 12 generated from data; unique ids; every user country is a page or a declared text-only name; every exhibit in exactly one gallery; all 391 routes render | PASS |
| D. Quiz | Fisher–Yates uniformity (chi-square under 20.5 over 60,000 runs); one submission per question; explanation; best score on screen at once; round continues; mistakes review | PASS |
| E. External media | Abort on switch and on close; stale reply ignored; broken picture, empty article, network error with Retry, offline without a request | PASS. Timeout path (9 s) checked by code reading only: NOT TESTED |
| F. Accessibility | Dialog role and aria-modal, focus in, Tab trap, Escape, focus return, labelled icon buttons, skip link, labelled navigation | PASS in jsdom. Screen readers (VoiceOver, TalkBack, NVDA) and real keyboard focus order: NOT TESTED |
| G. WebGL failure | 2D floor plan with 12 galleries, 3D controls disabled not dead, Try 3D again, 2D step guide for exhibits | PASS (jsdom has no WebGL). Context loss on a real GPU: NOT TESTED |

## All automated tests
| Status | Area | Test | Detail |
|---|---|---|---|
| PASS | boot | App boots with no script errors |  |
| PASS | data | 129 exhibits | 129 |
| PASS | data | 16 categories, all used | 16 |
| PASS | data | 38 country records | 38 |
| PASS | data | Totals are generated from data | {"exhibits":129,"categories":16,"countries":38,"galleries":12,"topics":8,"articles":175,"a |
| PASS | data | Exhibit ids are unique |  |
| PASS | data | Every user country is a country page or a declared text-only name | 9 text-only names |
| PASS | data | Every exhibit has 3 valid quiz questions |  |
| PASS | data | Every exhibit is shown in exactly one gallery |  |
| PASS | data | 12 galleries on a connected 4×3 grid |  |
| PASS | i18n | Exhibit text has Chinese and English |  |
| PASS | i18n | Every interface string has Chinese and English (163) |  |
| PASS | i18n | Every dictionary key used in code exists |  |
| PASS | content | Claims model covers every exhibit |  |
| PASS | content | Verification counts available | {"verified":16,"estimate":2,"disputed":0,"illustrative":129,"pending":811,"removed":0} |
| PASS | content | Every source record has URL, publisher, access date and status |  |
| PASS | content | No claim is marked verified without a source |  |
| PASS | bugs | B: no legacy appliance wording ("电器", "Home Electrics") anywhere in /v2/ |  |
| PASS | bugs | B: quiz is titled 军事历史知识挑战 / Military History Challenge |  |
| PASS | search | Transport category has 10 entries | 10 |
| PASS | search | A: "a" inside Transport stays in Transport | 10 results |
| PASS | search | A: Search all with "a" goes beyond the category | 129 results |
| PASS | search | Case-insensitive and punctuation-insensitive (C-130, c130, C 130) | c-130,c-130,c-130 |
| PASS | search | Chinese search (运输机) finds transport aircraft |  |
| PASS | search | Alias search (Hercules, 大力神, Black Hawk) | c-130,c-130 |
| PASS | search | Country-name search (Malaysia / 马来西亚) | 35 |
| PASS | search | Extra spaces are normalised |  |
| PASS | search | A (UI): typing "a" on the Transport page shows ≤10 cards and an active-filter chip | 10 cards |
| PASS | search | A (UI): Search all toggle widens results | 129 |
| PASS | search | A (UI): Clear filters link shown |  |
| PASS | search | A (UI): Clear filters resets to all 129 | 129 |
| PASS | search | Empty result shows a helpful message |  |
| PASS | quiz | D: shuffle is unbiased (6 orders, chi-square < 20.5, p>0.001) | chi2=3.72 {"102":10025,"120":10124,"201":10057,"210":9889,"012":9976,"021":9929} |
| PASS | quiz | Challenge round has 10 questions | 10 |
| PASS | quiz | D: an answer can be submitted only once | 1 saved |
| PASS | quiz | D: explanation shown after answering |  |
| PASS | quiz | D: best score updates immediately on screen | 最高分Best: 4 / 10 |
| PASS | quiz | D: wrong answers go to the mistakes list |  |
| PASS | quiz | D: an unfinished round continues where it stopped |  |
| PASS | quiz | D: review mistakes page lists the wrong answer | 1 |
| PASS | a11y | F: media dialog opens with role=dialog and aria-modal |  |
| PASS | a11y | F: focus moves into the dialog | dlgClose |
| PASS | media | E: switching source aborts the earlier request |  |
| PASS | media | E: only the newest request can fill the dialog (no stale result) | 图片来自 Wikimedia，版权见原页面Picture from Wikimedia; see the source  |
| PASS | media | E: a broken picture is replaced by a message |  |
| PASS | media | E: an empty or missing article shows "no summary" and a link |  |
| PASS | media | E: a network error shows a retry button |  |
| PASS | media | E: offline shows a message and makes no request |  |
| PASS | a11y | F: Escape closes the dialog |  |
| PASS | media | E: closing the dialog aborts its request |  |
| PASS | a11y | F: focus returns to the button that opened the dialog | media |
| PASS | a11y | F: Tab is trapped inside the dialog |  |
| PASS | a11y | F: icon-only buttons have labels |  |
| PASS | a11y | F: skip link and labelled main navigation |  |
| PASS | a11y | F: search box has a label |  |
| PASS | webgl | G: jsdom reports no WebGL (test premise) |  |
| PASS | webgl | G: museum shows the 2D floor plan when WebGL is missing | 12 gallery links |
| PASS | webgl | G: 3D controls are disabled, not dead |  |
| PASS | webgl | G: "Try 3D again" button is present |  |
| PASS | webgl | G: 2D tour moves between galleries (lab page shows its exhibits and experiences) |  |
| PASS | webgl | G: 3D exhibit falls back to a 2D step guide with working buttons |  |
| PASS | webgl | G: 2D step guide Next works |  |
| PASS | i18n | Switching language does not re-render the page (article, scroll, quiz state kept) |  |
| PASS | i18n | Language choice is saved |  |
| PASS | encyclopedia | Three reading levels give different depth (explorer < student < encyclopedia) | {"explorer":905,"student":2751,"encyclopedia":3817} |
| PASS | encyclopedia | Encyclopedia level shows verification statuses and sources |  |
| PASS | routes | All 391 routes render with a heading and no undefined/NaN text |  |
| PASS | routes | Unknown route shows a friendly page |  |
| PASS | routes | No dead internal links on the main pages (130 checked) |  |
| PASS | experiences | Humanitarian mission rewards cooperation (best choices give full score) | {"score":9,"max":9} |
| PASS | experiences | Junior mission "Find the dates" completes with all answers right |  |
| PASS | experiences | Junior mission hint is shown |  |
| PASS | experiences | Be the Curator saves title, order and captions | {"title":"My flight show","theme":"aviation","items":[{"id":"f-16","cap":""},{"id":"c-47", |
| PASS | experiences | Human scale gives a size ratio | C-130 “大力神”运输机C-130 Hercules: 30 m — 大约是参照人身高的about 17.0× 倍the reference height |
| PASS | experiences | Human scale switches to imperial units |  |
| PASS | experiences | Time machine changes period with the year | 冷战与太空时代Cold War and space age 1946–1991 |
| PASS | experiences | Globe has an accessible country list and a border caveat (2D map in jsdom) |  |
| PASS | experiences | Globe country info opens |  |
| PASS | experiences | Archive drawer opens and items are labelled record or illustration |  |
| PASS | experiences | Archive book turns pages |  |
| PASS | lab | lab-plane: glide distance = h × L/D (1.6 m × 5 = 8 m) | {"d":8} |
| PASS | lab | lab-wing: lift at sea level = ½ρv²SC (ρ=1.225) | {"rho":1.225,"L":602929.6875,"m":61.46072247706422} |
| PASS | lab | lab-float: pine 600 in fresh water floats 60% under | {"f":0.6} |
| PASS | lab | lab-orbit: 400 km orbit: v ≈ 7.67 km/s, T ≈ 92.6 min | {"v":7672.594396313682,"T":92.41430281468871} |
| PASS | lab | lab-eo: swath = 2h·tan(θ/2) (693 km, 20° → 244 km) | {"s":244.38919526193246} |
| PASS | lab | Every slider in all 10 demos changes the result |  |
| PASS | lab | 10 civilian science demos |  |
| PASS | passport | V1 progress (language, best score) migrates to V2 |  |
| PASS | passport | Import rejects files from other apps or bad shapes |  |
| PASS | passport | Import of invalid JSON changes nothing |  |
| PASS | passport | Reset clears progress |  |
| PASS | passport | Export then import restores progress | 1 |
| PASS | passport | Stats: completion, articles, accuracy, learning time | {"galleries":12,"articles":175,"done":16,"accuracy":80,"answered":5,"minutes":0,"completio |
| PASS | passport | Badges are awarded from real progress | firstSteps,reader,scholar,explorer,grandTour,scientist,curator |
| PASS | passport | My Museum says progress is local only, with no cloud sync |  |
| PASS | passport | Reset asks for confirmation first |  |
| PASS | passport | Cancelling the reset keeps progress |  |
| PASS | passport | No personal data fields (name, email, age, school) are stored |  |
| PASS | museum | 12 galleries built with showcases and clickable exhibits | 146 clickables, 2031 meshes, 37380 triangles |
| PASS | museum | Every exhibit can be clicked somewhere in the 3D museum | 0 not in a showcase:  |
| PASS | museum | Walkable: every gallery can be reached on foot from the entrance (collision radius 0.35 m) | all 12 reached |
| PASS | museum | Atrium start point is not inside a wall or case |  |
| PASS | museum | Visitors cannot walk through outer walls |  |
| PASS | pwa | V2 cache names do not start with "mm360-" (V1 deletes those) |  |
| PASS | pwa | Manifest scope and start are the /v2/ folder |  |
| PASS | pwa | Every core offline file exists | 32 files |
| PASS | pwa | Page CSS and scripts carry a content version, and the worker refreshes from the network on install |  |
| PASS | files | Hidden elements stay hidden even when a class sets display (found in the live check) |  |
| PASS | files | Every file the page references exists |  |
| PASS | files | Every exhibit 3D file exists | 11 files |
| PASS | files | Every exhibit thumbnail exists |  |
| PASS | files | No hotlinked images or scripts in page or styles |  |
| PASS | files | V1 production files untouched (root index.html still V1) |  |
| PASS | boot | No script errors during the whole run |  |

## Browsers and viewports
| Target | Status | Why |
|---|---|---|
| Chrome / Edge desktop 1366×768, 1920×1080 | BLOCKED | No browser binaries in this environment |
| Firefox desktop | BLOCKED | Same |
| Safari macOS | BLOCKED | Same |
| iPhone Safari 390×844, 375×667 | BLOCKED | No device or simulator |
| Android Chrome 360×800, 412×915 | BLOCKED | No device or emulator |
| Tablet 768×1024 portrait and landscape | BLOCKED | Same |
| Install as app (PWA), offline after install | BLOCKED | Needs the deployed https site |
| Real WebGL walking, frame rate, touch joystick, pinch, pointer lock | BLOCKED | Needs a browser with WebGL |
| Audio after first tap, narration voices | NOT TESTED | Needs a real browser |

Layout at phone sizes was checked only by reading the CSS (safe areas, `dvh`, 44 px main buttons, no fixed widths over 100%). That is not a test.

## Performance report
| Measure | Value | How measured |
|---|---|---|
| First-load core (offline cache) | 1273 KB in 20 files, about 365 KB compressed | Build output, gzip −9 of each file |
| Largest files | three.js 594 KB (149 KB gz), exhibit text 324 KB (94 KB gz), coastlines 63 KB (19 KB gz) | File sizes |
| V2 interface code | app2 67 KB, experiences 34 KB, museum 41 KB, content 34 KB (about 72 KB gz together) | File sizes |
| Whole `/v2/` folder | 2817 KB in 175 files | Build output |
| Museum scene, all 12 galleries built | 2031 meshes, 37380 triangles, 152 colliders, 146 clickable items | `soft_museum.js` |
| Drawn at once while walking | Current gallery and its neighbours only (about a third of the above) | By design in `museum.js` |
| Exhibit 3D files | Loaded only when that exhibit is opened (largest 68 KB) | By design |
| Frame rate on phones and computers | NOT TESTED | Needs a real device |

Graphics modes: Low (pixel ratio 0.75, no shadows, 6 cases per gallery), Medium (1.0), High (1.5, shadows), Ultra (2.0, shadows); Auto picks Medium on touch devices or 4 cores or fewer, else High, and lowers the pixel ratio if frames run slow.

## Screenshots
Software previews of the real museum scene (`node source/tools/soft_museum.js`): flat colours, no shadows or reflections, sign text not drawn. They check layout, scale, doorways and that exhibits are on show; they are **not** pictures of the final WebGL look.
- `museum-01-atrium` … `museum-12-hall` at 480×320, `museum-overview` (roofs lifted), and portrait 390×640 views of the atrium, aviation, lab and peace galleries.
- Live-site screenshots of the 2D pages were taken in the cloud browser during the check (not stored in the repository).

## Manual checks still needed before release
1. Deploy `/v2/` as a preview (see DEPLOYMENT.md) and open it on an iPhone, an Android phone and a computer.
2. Walk all 12 galleries in free walk and in the guided tour; try the joystick, swipe, tap-to-walk, pinch and keyboard.
3. Turn off WebGL (or use a very old device) and confirm the 2D tour.
4. Install the app, go offline, and open the encyclopedia; then download the optional pack and open a 3D exhibit offline.
5. Check text fit in 中, 中+EN and EN at the largest text size.
6. Screen reader pass on one article, the quiz and a dialog.
