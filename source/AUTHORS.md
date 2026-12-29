# Writing items (example topic: home electrical items)

A bilingual (Simplified Chinese / English) 3D encyclopedia of 100 home electrical items, used on a phone by a family with
children in Malaysia. **The 3D scene is the most important part.** The request, in the user's words: every item has its own
moving 3D scene that looks as real as possible (lighting, shadows, textures, effects); play/pause/replay/speed/rotate/zoom/
full screen/sound; a control that changes the result; cut-away (X-ray) view; captions for each step; e.g. for a fan:
"how the electricity is delivered and makes the fan's motor work: from electricity → motor → movement → wind, with X-ray view".

## Where things are
- `src/js/kit.js` — the 3D building kit (READ IT ALL FIRST). `src/js/engine.js` — the simulator (skim).
- `src/js/example-item.js` — the worked example (ceiling fan). Copy its structure.
- You write ONE file (your assignment) in `src/js/`. **Do not edit kit.js, engine.js, app.js, index.html, app.css, tools/ or
  another set's file.** If something in the kit is broken, work round it and mention it in your final answer.

## File shape
```js
(function () {
  'use strict';
  var T = window.THREE, H = window.H360;
  /* your shared helpers, if any */
  H.item({ ... });   // one per item, exactly your assigned ids
})();
```

## Item fields (all required)
`id, room, e (emoji), n:'中|EN', what:'中|EN', how:'中|EN' (3-4 sentences), nums:[['标签|Label','value' or '值|value'] x3-4],
year (number), place:['城市, 国家|City, Country', lat, lon], hist:'中|EN', facts:['中|EN','中|EN'], safety:'中|EN',
quiz:[ ['问|Q', ['甲|A','乙|B','丙|C'], correctIndex, '为什么|why'] x3 ], wiki:['English Wikipedia title','中文维基条目名'],
media:'search words for Wikimedia Commons photos', ctrl:{n:'中|EN', min, max, step, val, names:[...] (one per position) OR unit},
out:function(v){return [['名|Name','值|value'], ...2-3 live readouts]}, chain:['电能|Electricity', ... 3-5 energy stages],
steps:[{c:'中|EN caption', chain:index, cam:[x,y,z]?, at:[x,y,z]?, xray:true?, d:seconds?} x4-5],
view:{cam:[x,y,z], at:[x,y,z]}, sound, build:function(K,S){...}`
Optional: `powerAt` (step index where power turns on, default 1), `loud:function(S){0..1}` (sound level), `bg`.

Text rules: `zh|en` split at the FIRST `|`, so never use `|` inside either half. Chinese in Simplified with full-width
punctuation. Short, clear, for a parent reading with a child. No brand names anywhere (no logos, no trademarked designs).
Facts come from general knowledge: use typical ranges ("约/about"), only well-established history (if several inventors,
say "one of the early ..."), never invent precise figures, quotes or records. `place` is a real city tied to that history.
The year shown must match `hist`. Every `safety` must be specific to the item (the page adds "children never open
appliances or touch mains" by itself).

Sound presets: fan, air, motor, hum, water, boil, heat, sizzle, zap, beep, tick, click, bell, music.

## The scene (`build(K, S)`)
`S` in updates: `S.t` (sim seconds), `S.dt` (0 when paused), `S.step`, `S.f` (0..1 within step), `S.v` (slider value),
`S.on` (step >= powerAt), `S.k` (0→1 smooth power ramp, use it to spin up motors), `S.xray`.
Animate with `K.on(function(){ ... })`; accumulate angles with `+= S.dt * speed` (never `S.t * speed`, which jumps when speed changes).
**Everything that moves or glows must depend on S.k / S.on and S.v**, so the slider visibly changes the result
(speed, heat, brightness, size of effect, number of bubbles, time on a display...). v=min that means "off" must really stop.
Don't `new` geometry/material/Vector3 inside update functions every frame.

Kit summary (`var M = K.m`): materials `M.plastic(c) M.gloss(c) M.matte(c) M.metal(c) M.chrome() M.steel() M.copper() M.brass()
M.iron() M.black() M.white() M.rubber(c) M.glass(c,opacity) M.wood(c) M.fabric(c) M.ceramic(c) M.glow(c,intensity) M.water(op)`.
Materials are cached and shared: to change one live, make your own (`M.glow(..)` is always new; otherwise `.clone()` or pass `{own:true}`).
Shapes (all `(dims..., material, [x,y,z], {p:parent, rx, ry, rz, shell:true, cast:false})`): `box(w,h,d, mat,pos,{r:radius})`,
`cyl(rTop,rBot,h,...{open:true, seg})`, `ball(r,...{s:[sx,sy,sz]})`, `dome`, `torus(R,r,...{arc})`, `lathe([[radius,y]...])`
(great for kettles, jugs, bulbs, lamp shades), `extrude([[x,y]...], depth)`, `tube(points, r, mat)`, `rod(a,b,r,mat)`,
`arrow(a,b,color,r)`, `group(pos)`.
Parts: `coil(pos,R,len,turns,wire,mat,{axis})`, `spiral(pos,r0,r1,turns,wire)` (flat hob coil), `element(pos,w,d,n,wire)` +
`K.heat(mesh, 0..1)` (glowing heater), `gear(R,teeth,depth,mat,pos)`, `pcb(w,d,pos)`, `motor(pos,{r,len,axis:'x'|'y'|'z'})`
→ `{g, rotor, run(angle, k)}` (add your fan/blade/drum to `rotor`-following groups yourself), `blades(n,r0,r1,width,pitch,mat,pos)`
(around z; spin `.rotation.z`), `grille(R,pos,{spokes,dome})`, `screen(w,h, draw(ctx,W,H,S), pos)` (live display, TVs, clocks),
`text(str,w,h,pos,{color,bg})`, `led(pos,color)` → `.set(bool)`, `glow(pos,color,size)` sprite (change `.material.opacity`),
`beam(from,to,endRadius,color)`, `battery(pos,width)`.
Effects: `particles(n,color,size, fn(i,vec,S){vec.set(..); return false to hide}, {tex:'soft'|'drop'|'spark', o, add, p})`,
`flow(points,{color,n,size,speed,when(S)})` current beads, `wind(from,dir,strength(S)->0..1,{n,spread,len,color})`,
`steam(pos, amount(S), {h,r,n,color,size})`, `bubbles(basePos,r,h,amount(S))`, `liquid(basePos,r,h,color)` → `.set(level, wobble, S.t)`,
`waves(pos,{n,color,r0,r1,axis,move:[x,y,z],speed,when(S)})` (sound/radio/microwave/heat rings), `field(pos,r,{when,color,tall})`
magnetic loops, `label('中|EN', pos or object, {from, to, xray:true})`, `shell(group)` (make a whole group see-through in X-ray),
`onlyXray(obj)`, `K.dim = 0..1` darkens the room (set it inside an update for lamps).

Power: `K.mains([x,y,z] socket on the wall (z = wall + 0.06), [cable points ... ending at the appliance inlet])` draws the
socket, plug, cable and flowing current. Ceiling/wall-wired things: run the cable from a wall switch. Battery things:
`K.battery` + `K.flow` from battery to the parts (when S.on). Continue the current with `K.flow` INSIDE the appliance
(switch → circuit → motor/heater/LED), so X-ray shows the whole path.

Backdrop: `K.room(kind, {wall:-3, paint, floor, tile, top, ground})`, kinds `'room'` (wood floor + wall), `'counter'`
(kitchen counter + tiled wall), `'bath'`, `'desk'`, `'outdoor'`, `'studio'`. The floor/counter/desk top is y = 0.

## What makes a scene good (check each one)
1. Instantly recognisable as that appliance: the right silhouette and details (handles, buttons, knobs, feet, vents, spout,
   dials, display, seams), rounded edges, sensible materials (steel, glass, ceramic, glossy plastic). Not a plain box.
2. Big in the frame. Object sits on y=0; keep it within x -2..2, y 0..3.6 (the phone is portrait, so tall and narrow is best,
   about 2.5-3 units). Small things (toothbrush, earbuds, bulb) are built large. Put the wall socket inside the frame
   (|x| <= 1.6), not hidden behind the appliance. `view.cam` about [3.5, 3, 7], `view.at` about [0, 1.3, 0].
3. Casing meshes are `shell:true`; inside there are real internals (motor, heater, compressor, coil, pump, PCB, magnet,
   LED chips...) laid out the way the real thing works, hidden by the opaque shell until X-ray.
4. 4-5 steps telling the chain: power arrives → inside: conversion (xray:true, closer cam) → key part working (xray) →
   the result you see/feel. Each step's caption matches what is moving on screen.
5. Labels on 2-4 key parts. Effects that show the invisible (air, heat, sound, radio, magnetic field, water).
6. Each scene is its own: no generic "box with a motor" reused across items. Shared helper functions for small details are fine.

## Test your own work (required)
```
cd the template folder
node tools/shot.js --file <your-file>.js --steps          # writes test/shots/<id>-real.png, -xray.png, -s0.png...
python3 -I tools/sheet.py test/shots/<SET>-real.png real id1,id2,...     # contact sheet, then Read the png
python3 -I tools/sheet.py test/shots/<SET>-xray.png xray id1,id2,...
```
(`node tools/shot.js id1,id2` re-shoots just some.) It must print `no errors`. Look at EVERY scene (real and X-ray, and spot
check steps) with the Read tool and improve any that look weak, clipped, floating, too small, hidden or unclear. Use a
sheet of at most 10 ids at a time so details stay visible. 

Write the file in a few chunks (e.g. 4-5 items per Write/append) and test as you go. Do not post messages to anyone, do
not call any mcp__hearthbot__ tool, do not push to git, do not install anything. Finish with a short answer: what you
built, what you could not do, any facts you are unsure of, and anything that is weaker than it should be.
