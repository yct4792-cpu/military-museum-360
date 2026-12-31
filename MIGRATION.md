# Migration from V1 to V2

## File layout
| V1 | V2 |
|---|---|
| `source/src/index.html`, `app.css`, `js/app.js` (shell) | `source/v2/index.html`, `v2.css`, `js/app2.js` + `js/experiences.js` (new shell); V1 shell not used |
| `source/src/js/i-*.js`, `kit.js`, `engine.js`, `mil.js`, `families.js`, `spec.js` | Reused unchanged for each exhibit's 3D view, loaded only when an exhibit is opened |
| Exhibit text inside each `i-*.js` item | Extracted at build time by `source/tools/v2_data.js` into `source/v2/data/exhibits.js` (text only, no code) |
| `countries.js`, `land.js` | Reused unchanged |
| `img/*.jpg` | Copied to `v2/assets/thumbnails/` |
| Root `sw.js`, cache `mm360-<build>` | `v2/sw.js`, caches `mmv2-core-<build>`, `mmv2-optional` |

The V1 exhibit files stay the single source for exhibit text: edit them in `source/src/js/`, then rebuild both apps. Source checks and corrections live in `source/v2/data/sources.js` (`MM.VERIFIED`) and are applied as an overlay, so V1 text is not rewritten.

## Saved progress
- V1 saved only `mm360-lang` (language) and `mm360-best` (best quiz score).
- On first start V2 reads them, creates passport version 2 under `mm360v2-passport` and keeps an IndexedDB copy (`mm360v2`). V1 keys are left as they are.
- The passport carries a version number. Each future version adds a step in `MIGRATE` in `source/v2/js/store.js`; imports with a newer version than the app understands are refused.
- Export file format: `{ "app": "military-museum-360-v2", "exported": "<ISO time>", "passport": { ... } }`. Imports are validated (app name, version, field types, 2 MB limit) before anything is replaced.

## Routes
V1 used `#home`, `#list`, `#list-<room>`, `#i-<id>`, `#c-<country>`, `#time`, `#quiz`, `#countries`, `#nuclear`, `#compare`, `#about`. V2 routes: `#museum[-<gallery>|-tour]`, `#explore`, `#exp-<experience>[-<sub>]`, `#enc[-<room>]`, `#a-<id>` (article), `#v-<id>` (3D view), `#t-<topic>`, `#c-<country>`, `#countries`, `#nuclear`, `#glossary`, `#timeline[-<era>]`, `#quiz[-new|-review]`, `#mine`, `#about`, `#gallery-<gallery>`. V1 links do not open V2 pages; V2 is a separate address.
