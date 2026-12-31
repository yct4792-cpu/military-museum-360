# Asset licences — Military Museum 360 V2

Machine-readable list: `v2/assets/manifest.json` (source: `source/v2/assets/manifest.json`).

| Asset | Origin | Licence | Shown as |
|---|---|---|---|
| Museum building, walls, roofs, showcases, benches, signs, plaques, floor textures | Drawn in code at run time (`v2js/museum.js`) | Same as this project | Illustration |
| 3D exhibit models (129) | Drawn in code at run time (V1 kit: `js/kit.js`, `js/mil.js`, `js/families.js`, `js/spec.js`, `js/i-*.js`) | Same as this project | "Illustration (artist-made, not a historical photo)" |
| Exhibit thumbnails (129 JPG, `assets/thumbnails/`) | Renders of the project's own 3D models | Same as this project | Illustration |
| App icon, 37 interface icons, floor plan SVG | Drawn for this project | Same as this project | — |
| Sounds (ambience, footsteps, page turn, chime) | Synthesised in the browser with Web Audio | Same as this project | — |
| Narration | The visitor's own device voice (speech synthesis); nothing recorded or shipped | n/a | — |
| Coastlines (`js/land.js`) | Natural Earth via the world-atlas package, simplified | Natural Earth: public domain; world-atlas: ISC | Approximate present-day coastlines, with a note that borders changed over time |
| three.js r149 (`lib/three.min.js`) | three.js authors | MIT | — |

## External content, fetched only when the visitor asks
- **Wikipedia summaries** in the "Pictures and reading" dialog: text under CC BY-SA, pictures from Wikimedia Commons under their own licences. They are fetched live, labelled with their source, never cached by the service worker, and not part of this package. Pictures are accepted only from `upload.wikimedia.org`.
- **OpenStreetMap** links in the archive's "Then and now" open the OpenStreetMap site in a new tab; no map tiles are embedded.

## Not included, on purpose
- No historical photographs, scans or film. The `assets/history/` folder is empty until each item has a reviewed licence and source.
- No AI-generated images. No hotlinked images or scripts (a test checks the page and styles).
- No national insignia, logos or real faces on any model.

## Rule for adding assets
Add a row to `source/v2/assets/manifest.json` (path, kind, origin, licence, author, source URL, `authentic: true|false`) before the file is used. Generated or artist-made images must never be labelled as authentic history.
