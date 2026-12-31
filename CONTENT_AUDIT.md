# Content audit — Military Museum 360 V2

Review date: **31 December 2026**. Numbers below come from `node source/tools/v2_audit.js` on the built `/v2/` data; they are counted, not typed.

## Totals (generated)
| Item | Count |
|---|---|
| Exhibits | 129 |
| Categories | 16 |
| Country pages | 38 |
| Country names shown as text only (no page): Romania, Belgium, Denmark, Estonia, Algeria, Greece, Portugal, South Africa, Austria | 9 |
| Galleries | 12 |
| Topic articles | 8 |
| Quiz questions | 387 |
| Exhibit facts | 258 |
| Exhibit numbers (size, speed, crew and similar) | 442 |

Build check (`source/tools/v2_data.js`): 0 errors, 0 warnings. 2 notes: "Replenishment ship" and "Naval mine" are general types, not one exact model.

## Verification status of statements
Each exhibit is split into statements: its history paragraph, each number, each fact, and its 3D model.

| Status | Statements | Meaning |
|---|---|---|
| Verified | 16 | Checked on 31 Dec 2026 against the named source, which was opened and read |
| Historical estimate | 2 | Taken from a named source, but published estimates differ (Hiroshima and Nagasaki deaths) |
| Disputed | 0 | |
| Illustrative | 129 | The 3D model of each exhibit: a simplified illustration of the outside shape |
| Pending verification | 811 | Written from general knowledge in V1 and not yet checked source by source |

By kind: history paragraphs 4 verified, 2 estimate, 123 pending; numbers 9 verified, 433 pending; facts 3 verified, 255 pending.

**What this means for readers:** most statements are still pending. The app says so on every article at the Encyclopedia reading level, and nothing is marked verified without a source record.

## Corrections made while checking
| Exhibit | Statement | V1 | V2 (source) |
|---|---|---|---|
| Sputnik 1 | fact 1 | about 96 minutes per orbit | about **98** minutes (NASA History) |
| Fat Man | history | about 70,000 deaths | **74,000** by the end of 1945, estimates differ (Atomic Heritage Foundation) |
| 1909 Wright Military Flyer | history, number 2 | speed figure from general knowledge | Army trials required at least **64 km/h** in still air; first military airplane (Smithsonian) |
| HMS Victory | history | general summary | completed in 1765 after 13 years in reserve; oldest commissioned warship (National Museum of the Royal Navy) |

## Sources opened on 31 Dec 2026 (marked "checked")
| Source | Publisher | Used for |
|---|---|---|
| How many people died because of the atomic bombing? | City of Hiroshima | Little Boy history (estimate) |
| Survivors of Hiroshima and Nagasaki | Atomic Heritage Foundation / National Museum of Nuclear Science & History | Fat Man history (estimate) |
| Sputnik and the Dawn of the Space Age | NASA History | Sputnik 1: history, 2 numbers, 1 fact |
| 1909 Wright Military Flyer | Smithsonian National Air and Space Museum | history, 2 numbers |
| Tsar Bomba | The National WWII Museum | history, 3 numbers |
| HMS Victory facts | National Museum of the Royal Navy | history, numbers and facts (5 statements) |

The United Nations peacekeeping data page was opened but showed no figures in the page text, so it was not used to verify anything.

## Country figures
Carried over from V1, gathered on 29 Dec 2026 from secondary pages that report IISS, SIPRI, Lowy Institute and UN figures (marked "secondary" in `data/sources.js`). 142 figures shown, every one with its source and year; 62 shown as estimates; 48 places show "No reliable public figure" or "Not on the list" instead of a number. Equipment counts date from about 2020 and are labelled out of date. Nuclear numbers are published estimates only, listed in country order, never ranked.

## Neutrality and safety checks
- No "strongest" or ranking wording: a search of all content found one match of "strongest", in a humanitarian mission explanation ("without organising, the strongest may take too much"), which is not a ranking.
- Equipment is shown from the outside only; no operating, targeting, maintenance, internal mechanism, tactical or combat content; no reward for destruction. Humanitarian missions reward cooperation, fairness and care.
- Archive: 3 items are labelled illustrations; 3 are text summaries of sources (2 linked to checked sources, 1 treaty summary marked pending). No historical photographs are shown, because none have been reviewed for licence yet.
- Topic articles: 5 cite checked sources, 1 cites a pending source (peacekeeping), 2 have no source yet (relief, mines) and say that sentences without a source are pending.

## Next checks recommended
1. Exhibit numbers with the most reader impact (size, crew, first-flight year) for the 30 most visited exhibits.
2. Country user lists (fleets change).
3. Licensed historical photographs for the archive, each with a record in `v2/assets/manifest.json`.
