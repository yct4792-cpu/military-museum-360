/* V2 walkable museum: twelve connected galleries built from real geometry (procedural architecture),
   free walk with collision, guided tour, teleport, graphics levels, lazy gallery detail, context-loss handling.
   MM.Museum.build(THREE, opts) makes the scene only (used by the preview renderer);
   MM.Museum.create(host, opts) adds the renderer, controls and loop. */
(function () {
  'use strict';
  var MM = (window.MM = window.MM || {});
  var R = 20, HALF = 9, WALL = 0.4, DOOR = 4.4, EYE = 1.6, RAD = 0.35;
  var PI = Math.PI;
  function cellCenter(c) { return { x: (c[0] - 1.5) * R, z: -c[1] * R }; }
  MM.cellCenter = cellCenter;

  /* ---------------- procedural textures ---------------- */
  function canvasTex(T, w, h, draw, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); draw(g, w, h);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t;
  }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var FLOORS = {
    concrete: function (g, w, h) { g.fillStyle = '#b9b5ad'; g.fillRect(0, 0, w, h); for (var i = 0; i < 900; i++) { g.fillStyle = 'rgba(' + (rnd(i) > 0.5 ? '255,255,255' : '60,55,50') + ',' + (0.03 + rnd(i + 3) * 0.05) + ')'; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2 + rnd(i + 4) * 6, 2 + rnd(i + 5) * 6); } g.strokeStyle = 'rgba(70,65,60,.25)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); },
    wood: function (g, w, h) { for (var y = 0; y < h; y += 32) { g.fillStyle = 'hsl(30,' + (35 + rnd(y) * 10) + '%,' + (38 + rnd(y + 1) * 10) + '%)'; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(40,20,10,.35)'; g.fillRect(0, y, w, 2); g.fillRect((rnd(y + 2) * w) | 0, y, 2, 32); for (var k = 0; k < 6; k++) { g.fillStyle = 'rgba(60,30,15,.12)'; g.fillRect(0, y + 4 + k * 4.5, w, 1); } } },
    stone: function (g, w, h) { g.fillStyle = '#d8d3c8'; g.fillRect(0, 0, w, h); for (var x = 0; x < w; x += 64) for (var y = 0; y < h; y += 64) { g.fillStyle = 'hsl(40,10%,' + (78 + rnd(x * 7 + y) * 8) + '%)'; g.fillRect(x + 1, y + 1, 62, 62); } },
    lab: function (g, w, h) { g.fillStyle = '#dfe4e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c3cacd'; g.lineWidth = 2; for (var x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } },
    dark: function (g, w, h) { g.fillStyle = '#2a3140'; g.fillRect(0, 0, w, h); for (var i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,255,255,' + rnd(i) * 0.06 + ')'; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 3, 3); } },
    soft: function (g, w, h) { var cs = ['#f0c27a', '#8fc7b9', '#f3a58f', '#a8c3e8']; for (var x = 0; x < w; x += 64) for (var y = 0; y < h; y += 64) { g.fillStyle = cs[((x + y) / 64) % 4]; g.fillRect(x, y, 64, 64); } }
  };
  function signTex(T, text, sub, accent) {
    return canvasTex(T, 1024, 256, function (g, w, h) {
      g.fillStyle = '#101923'; g.fillRect(0, 0, w, h); g.fillStyle = accent || '#C8A66A'; g.fillRect(0, h - 14, w, 14);
      g.fillStyle = '#F4F2EA'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 74px "Noto Sans SC", "PingFang SC", sans-serif'; g.fillText(text, w / 2, h * 0.38);
      g.fillStyle = '#C8A66A'; g.font = '500 46px "Helvetica Neue", Arial, sans-serif'; g.fillText(sub || '', w / 2, h * 0.74);
    });
  }
  function plaqueTex(T, zh, en, no) {
    return canvasTex(T, 512, 256, function (g, w, h) {
      g.fillStyle = '#E8DFCF'; g.fillRect(0, 0, w, h); g.fillStyle = '#202C36'; g.textAlign = 'left'; g.textBaseline = 'top';
      g.font = '600 44px "Noto Sans SC", sans-serif'; g.fillText(zh.slice(0, 11), 28, 34); g.font = '500 32px Arial, sans-serif'; g.fillText(en.slice(0, 26), 28, 104);
      g.fillStyle = '#2B998F'; g.font = '700 28px Arial, sans-serif'; g.fillText(no, 28, 182);
    });
  }

  /* ---------------- the scene ---------------- */
  MM.Museum = { R: R };
  MM.Museum.build = function (T, opts) {
    opts = opts || {};
    var q = opts.quality || 'medium', rich = q !== 'low';
    var scene = new T.Scene(); scene.background = new T.Color('#dfe6ea'); scene.fog = new T.Fog('#dfe6ea', 30, 90);
    var root = new T.Group(); scene.add(root);
    var mat = {
      wall: new T.MeshStandardMaterial({ color: '#EDE7DA', roughness: 0.92 }), sand: new T.MeshStandardMaterial({ color: '#E8DFCF', roughness: 0.8 }), wallDark: new T.MeshStandardMaterial({ color: '#202C36', roughness: 0.85 }),
      steel: new T.MeshStandardMaterial({ color: '#6e767d', roughness: 0.35, metalness: 0.85 }), brass: new T.MeshStandardMaterial({ color: '#C8A66A', roughness: 0.32, metalness: 0.9 }),
      glass: new T.MeshPhysicalMaterial({ color: '#dceff2', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false }),
      wood: new T.MeshStandardMaterial({ color: '#8a5f3b', roughness: 0.6 }), plinth: new T.MeshStandardMaterial({ color: '#202C36', roughness: 0.55 }),
      skylight: new T.MeshBasicMaterial({ color: '#fbfaf4' }), shadow: new T.MeshBasicMaterial({ map: canvasTex(T, 128, 128, function (g, w) { var r = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false }),
      guide: new T.MeshBasicMaterial({ color: '#2B998F' }), person: new T.MeshStandardMaterial({ color: '#7a8792', roughness: 0.8 }),
      teal: new T.MeshStandardMaterial({ color: '#2B998F', roughness: 0.5 }), ivory: new T.MeshStandardMaterial({ color: '#E8DFCF', roughness: 0.8 })
    };
    var floorMat = {};
    Object.keys(FLOORS).forEach(function (k) { floorMat[k] = new T.MeshStandardMaterial({ map: canvasTex(T, 256, 256, FLOORS[k], [6, 6]), roughness: k === 'stone' || k === 'concrete' ? 0.42 : 0.7, metalness: 0 }); });
    var geoBox = new T.BoxGeometry(1, 1, 1);
    function box(w, h, d, m, x, y, z, p) { var o = new T.Mesh(geoBox, m); o.scale.set(w, h, d); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || root).add(o); return o; }
    var colliders = [], clickables = [], walls = [];
    function solid(x0, z0, x1, z1) { colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); }
    var G = MM.GALLERIES, at = {};
    G.forEach(function (g) { at[g.c[0] + ',' + g.c[1]] = g; });
    function H(g) { return g.style === 'atrium' ? 12 : g.style === 'hangar' ? 10 : g.style === 'memorial' ? 8 : 7; }
    /* walls: each grid edge once; a doorway where two galleries meet, the entrance on the atrium's south side */
    function wall(x0, z0, x1, z1, h, door, glassDoor) {
      var horiz = Math.abs(z1 - z0) < 0.01, len = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      var parts = door ? [[-len / 2, -DOOR / 2], [DOOR / 2, len / 2]] : [[-len / 2, len / 2]];
      parts.forEach(function (p) {
        var l = p[1] - p[0], c = (p[0] + p[1]) / 2;
        var o = horiz ? box(l, h, WALL, mat.wall, mx + c, h / 2, mz) : box(WALL, h, l, mat.wall, mx, h / 2, mz + c);
        walls.push(o);
        if (horiz) solid(mx + c - l / 2, mz - WALL / 2 - 0.05, mx + c + l / 2, mz + WALL / 2 + 0.05); else solid(mx - WALL / 2 - 0.05, mz + c - l / 2, mx + WALL / 2 + 0.05, mz + c + l / 2);
      });
      if (door) {
        var lh = h - 3.4; if (horiz) box(DOOR, lh, WALL, mat.wall, mx, 3.4 + lh / 2, mz); else box(WALL, lh, DOOR, mat.wall, mx, 3.4 + lh / 2, mz);
        /* brass door frame and gallery entrance marker */
        [-1, 1].forEach(function (s) { if (horiz) box(0.12, 3.4, WALL + 0.1, mat.brass, mx + s * DOOR / 2, 1.7, mz); else box(WALL + 0.1, 3.4, 0.12, mat.brass, mx, 1.7, mz + s * DOOR / 2); });
        if (glassDoor) { var gd = horiz ? box(DOOR, 3.3, 0.06, mat.glass, mx, 1.65, mz) : box(0.06, 3.3, DOOR, mat.glass, mx, 1.65, mz); gd.castShadow = false; if (horiz) solid(mx - DOOR / 2, mz - 0.2, mx + DOOR / 2, mz + 0.2); else solid(mx - 0.2, mz - DOOR / 2, mx + 0.2, mz + DOOR / 2); }
      }
    }
    for (var cx = 0; cx <= 4; cx++) for (var cz = 0; cz < 3; cz++) {
      var a = at[(cx - 1) + ',' + cz], b = at[cx + ',' + cz], x = (cx - 2) * R, z = -cz * R;
      var h = Math.max(a ? H(a) : 0, b ? H(b) : 0);
      wall(x, z - R / 2, x, z + R / 2, h, !!(a && b));
    }
    for (var c2 = 0; c2 < 4; c2++) for (var r2 = 0; r2 <= 3; r2++) {
      var a2 = at[c2 + ',' + (r2 - 1)], b2 = at[c2 + ',' + r2], x2 = (c2 - 1.5) * R, z2 = -r2 * R + R / 2;
      var h2 = Math.max(a2 ? H(a2) : 0, b2 ? H(b2) : 0), entrance = r2 === 0 && b2 && b2.id === 'atrium';
      wall(x2 - R / 2, z2, x2 + R / 2, z2, h2, !!(a2 && b2) || entrance, entrance);
    }
    /* outside apron and entrance canopy */
    var apron = new T.Mesh(new T.PlaneGeometry(140, 30, 20, 6), new T.MeshStandardMaterial({ color: '#9aa39a', roughness: 0.9 })); apron.rotation.x = -PI / 2; apron.position.set(0, -0.02, R / 2 + 15); apron.receiveShadow = true; root.add(apron);

    var rooms = {};
    G.forEach(function (g) {
      var c = cellCenter(g.c), h = H(g), grp = new T.Group(); grp.name = g.id; root.add(grp);
      var fl = new T.Mesh(new T.PlaneGeometry(R, R, 10, 10), floorMat[g.floor] || floorMat.concrete); fl.rotation.x = -PI / 2; fl.position.set(c.x, 0, c.z); fl.receiveShadow = true; fl.userData.floor = true; grp.add(fl);
      /* wall finish: sand plaster, a gallery-colour dado band, dark skirting and a cornice, kept clear of the doorways */
      var acc = new T.MeshStandardMaterial({ color: g.accent, roughness: 0.6 }), F0 = R / 2 - WALL / 2 - 0.02;
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) {
        [[-R / 2 + 0.3, -DOOR / 2 - 0.15], [DOOR / 2 + 0.15, R / 2 - 0.3]].forEach(function (sg) {
          var L = sg[1] - sg[0], m = (sg[0] + sg[1]) / 2, ax = d[0] ? c.x + d[0] * F0 : c.x + m, az = d[1] ? c.z + d[1] * F0 : c.z + m, sx = d[0] ? 0.04 : L, sz = d[0] ? L : 0.04;
          box(sx, 0.12, sz, mat.wallDark, ax, 0.06, az, grp); box(sx, 0.9, sz, mat.sand, ax - d[0] * 0.01, 0.57, az - d[1] * 0.01, grp); box(sx, 0.06, sz, acc, ax - d[0] * 0.02, 1.04, az - d[1] * 0.02, grp); box(sx, 0.14, sz, mat.ivory, ax, h - 0.12, az, grp);
        });
      });
      /* ceiling with skylight or glass roof */
      var ceilY = h;
      if (g.style === 'atrium' || g.style === 'hangar' || g.style === 'pavilion') {
        var n = 6;
        for (var i = 0; i <= n; i++) { box(R, 0.25, 0.25, mat.steel, c.x, ceilY, c.z - R / 2 + i * R / n, grp); box(0.25, 0.25, R, mat.steel, c.x - R / 2 + i * R / n, ceilY, c.z, grp); }
        var gl = new T.Mesh(new T.PlaneGeometry(R, R), mat.glass); gl.rotation.x = PI / 2; gl.position.set(c.x, ceilY + 0.15, c.z); grp.add(gl);
        if (g.style === 'hangar') for (var t = -2; t <= 2; t++) { var tr = new T.Group(); tr.position.set(c.x + t * 4, ceilY - 0.6, c.z); grp.add(tr); box(0.18, 0.18, R - 0.6, mat.steel, 0, 0, 0, tr); box(0.12, 1.0, 0.12, mat.steel, 0, 0.4, -4, tr); box(0.12, 1.0, 0.12, mat.steel, 0, 0.4, 4, tr); }
      } else {
        box(R, 0.3, R, g.style === 'space' ? mat.wallDark : mat.ivory, c.x, ceilY + 0.15, c.z, grp);
        for (var s = -1; s <= 1; s += 2) { var sk = new T.Mesh(new T.PlaneGeometry(5, 3), mat.skylight); sk.rotation.x = PI / 2; sk.position.set(c.x + s * 4.5, ceilY - 0.01, c.z); grp.add(sk); }
      }
      /* suspended bilingual sign and floor guidance line */
      var sign = new T.Mesh(new T.PlaneGeometry(6, 1.5), new T.MeshBasicMaterial({ map: signTex(T, String(g.no).padStart(2, '0') + ' ' + MM.part(g.n, 0), MM.part(g.n, 1), g.accent), side: T.DoubleSide }));
      sign.position.set(c.x, Math.min(h - 1.2, 5.2), c.z + HALF - 0.6); grp.add(sign);
      [[0.25, 0.01, R * 0.9, 0, -0.0], [R * 0.9, 0.01, 0.25, 0, 0]].forEach(function (d, k) { var gl2 = box(d[0], d[1], d[2], mat.guide, c.x, 0.012, c.z, grp); gl2.castShadow = false; gl2.material = new T.MeshBasicMaterial({ color: g.accent, transparent: true, opacity: 0.55 }); });
      rooms[g.id] = { g: g, group: grp, c: c, h: h, detail: null, light: null };
    });
    /* lights: sky, sun through the roofs, a soft fill */
    var hemi = new T.HemisphereLight('#f6f4ec', '#8a8072', 0.85); scene.add(hemi);
    var sun = new T.DirectionalLight('#fff6e6', 1.25); sun.position.set(-30, 60, 25); sun.target.position.set(-10, 0, -20); scene.add(sun); scene.add(sun.target);
    if (q === 'high' || q === 'ultra') { sun.castShadow = true; var sz = q === 'ultra' ? 2048 : 1024; sun.shadow.mapSize.set(sz, sz); var sc = sun.shadow.camera; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50; sc.near = 10; sc.far = 160; sun.shadow.bias = -0.0005; }
    scene.add(new T.AmbientLight('#ffffff', 0.18));

    /* ---------------- gallery detail (built on first visit) ---------------- */
    function person(p, x, z, ry, child) {
      var s = child ? 1.2 / 1.75 : 1, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; p.add(g);
      box(0.34 * s, 0.82 * s, 0.2 * s, mat.person, 0, 0.41 * s, 0, g); box(0.42 * s, 0.6 * s, 0.24 * s, mat.person, 0, 1.12 * s, 0, g);
      var hd = new T.Mesh(new T.SphereGeometry(0.12 * s, 14, 10), mat.person); hd.position.y = 1.58 * s; g.add(hd); return g;
    }
    function blob(p, x, z, w, d) { var o = new T.Mesh(new T.PlaneGeometry(w, d), mat.shadow); o.rotation.x = -PI / 2; o.position.set(x, 0.015, z); p.add(o); }
    function bench(p, x, z, ry) { var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; p.add(g); box(2.2, 0.08, 0.5, mat.wood, 0, 0.45, 0, g); [-0.9, 0.9].forEach(function (s) { box(0.08, 0.45, 0.45, mat.steel, s, 0.22, 0, g); }); blob(p, x, z, 2.6, 0.9); colliders.push({ x0: x - 1.2, z0: z - 0.4, x1: x + 1.2, z1: z + 0.4 }); }
    /* a small, simple model inside each display case, shaped by category (outside shape only) */
    function mini(p, e, s) {
      var m = new T.MeshStandardMaterial({ color: e.room === 'ship' || e.room === 'sub' ? '#8f9aa2' : e.room === 'sat' ? '#d2b257' : e.room === 'bomb' ? '#6c7360' : '#a7aea4', roughness: 0.45, metalness: 0.3 });
      var g = new T.Group(); p.add(g);
      var r = e.room;
      if (['transport', 'fighter', 'drone'].indexOf(r) >= 0 || e.id === 'spitfire' || e.id === 'c-47' || e.id === 'wright-flyer') { box(0.9 * s, 0.12 * s, 0.12 * s, m, 0, 0, 0, g); box(0.22 * s, 0.02 * s, 0.9 * s, m, 0.05 * s, 0.03 * s, 0, g); box(0.1 * s, 0.18 * s, 0.02 * s, m, -0.42 * s, 0.1 * s, 0, g); box(0.1 * s, 0.02 * s, 0.3 * s, m, -0.42 * s, 0.04 * s, 0, g); }
      else if (r === 'heli' || e.id === 's-61-nuri') { box(0.5 * s, 0.2 * s, 0.18 * s, m, 0, 0, 0, g); box(0.5 * s, 0.05 * s, 0.05 * s, m, -0.45 * s, 0.03 * s, 0, g); box(1.0 * s, 0.01 * s, 0.05 * s, m, 0, 0.16 * s, 0, g).rotation.y = 0.6; }
      else if (r === 'ship' || e.id === 'hms-victory' || e.id === 'tunas-samudera' || e.id === 'usns-mercy' || e.id === 'mistral' || e.id === 'replenishment') { box(1.0 * s, 0.14 * s, 0.2 * s, m, 0, 0, 0, g); box(0.3 * s, 0.18 * s, 0.14 * s, m, 0.05 * s, 0.15 * s, 0, g); }
      else if (r === 'sub') { var cy = new T.Mesh(new T.CapsuleGeometry ? new T.CapsuleGeometry(0.08 * s, 0.8 * s, 6, 12) : new T.CylinderGeometry(0.08 * s, 0.08 * s, 0.9 * s, 14), m); cy.rotation.z = PI / 2; g.add(cy); box(0.14 * s, 0.12 * s, 0.05 * s, m, 0.1 * s, 0.11 * s, 0, g); }
      else if (r === 'sat' || e.id === 'sputnik-1') { box(0.22 * s, 0.26 * s, 0.22 * s, m, 0, 0.05 * s, 0, g); box(0.02 * s, 0.22 * s, 0.9 * s, new T.MeshStandardMaterial({ color: '#1b2a55', roughness: 0.3, metalness: 0.5 }), 0, 0.05 * s, 0, g); }
      else if (r === 'missile' || r === 'bomb') { var mb = new T.Mesh(new T.CylinderGeometry(0.06 * s, 0.07 * s, 0.9 * s, 14), m); mb.rotation.z = PI / 2; g.add(mb); }
      else if (r === 'smallarms') { box(0.7 * s, 0.05 * s, 0.03 * s, m, 0, 0, 0, g); box(0.18 * s, 0.1 * s, 0.03 * s, new T.MeshStandardMaterial({ color: '#7a4b26', roughness: 0.6 }), -0.3 * s, -0.03 * s, 0, g); }
      else { box(0.7 * s, 0.22 * s, 0.34 * s, m, 0, 0, 0, g); [-0.22, 0.22].forEach(function (xx) { [-1, 1].forEach(function (zz) { var w = new T.Mesh(new T.CylinderGeometry(0.07 * s, 0.07 * s, 0.05 * s, 14), mat.wallDark); w.rotation.x = PI / 2; w.position.set(xx * s, -0.11 * s, zz * 0.18 * s); g.add(w); }); }); }
      return g;
    }
    function showcase(p, e, x, z, ry, gid) {
      var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
      box(1.4, 0.9, 1.0, mat.plinth, 0, 0.45, 0, g);
      var cs = box(1.36, 0.9, 0.96, mat.glass, 0, 1.36, 0, g); cs.castShadow = false;
      [[-0.68, -0.48], [0.68, -0.48], [-0.68, 0.48], [0.68, 0.48]].forEach(function (k) { box(0.03, 0.9, 0.03, mat.brass, k[0], 1.36, k[1], g); });
      var md = mini(g, e, 1.0); md.position.set(0, 1.2, 0); md.rotation.y = 0.5;
      var pl = new T.Mesh(new T.PlaneGeometry(0.7, 0.35), new T.MeshBasicMaterial({ map: plaqueTex(T, MM.part(e.n, 0), MM.part(e.n, 1), String(gid).padStart(2, '0') + ' · ' + (e.year || '')) }));
      pl.position.set(0, 0.62, 0.505); pl.rotation.x = -0.25; g.add(pl);
      blob(p, x, z, 2.0, 1.6);
      var hitbox = box(1.5, 1.9, 1.1, new T.MeshBasicMaterial({ visible: false }), 0, 0.95, 0, g); hitbox.castShadow = false; hitbox.userData.action = { type: 'exhibit', id: e.id };
      clickables.push(hitbox);
      var cw = Math.abs(Math.cos(ry)) > 0.5 ? [0.8, 0.6] : [0.6, 0.8]; colliders.push({ x0: x - cw[0], z0: z - cw[1], x1: x + cw[0], z1: z + cw[1] });
      return g;
    }
    var texLoader = null;
    function panel(p, e, x, z, ry, gid) {
      var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
      box(1.02, 0.98, 0.05, mat.wallDark, 0, 1.62, 0, g);
      if (!texLoader) texLoader = new T.TextureLoader();
      var tex = texLoader.load('assets/thumbnails/' + e.id + '.jpg'); tex.encoding = T.sRGBEncoding;
      var pic = new T.Mesh(new T.PlaneGeometry(0.9, 0.62), new T.MeshBasicMaterial({ map: tex, color: '#ffffff' })); pic.position.set(0, 1.76, 0.03); g.add(pic);
      var pl = new T.Mesh(new T.PlaneGeometry(0.9, 0.26), new T.MeshBasicMaterial({ map: plaqueTex(T, MM.part(e.n, 0), MM.part(e.n, 1), String(gid).padStart(2, '0') + ' · ' + (e.year || '')) }));
      pl.position.set(0, 1.28, 0.03); g.add(pl);
      var hb = box(1.1, 1.3, 0.5, new T.MeshBasicMaterial({ visible: false }), 0, 1.55, 0.25, g); hb.castShadow = false; hb.userData.action = { type: 'exhibit', id: e.id }; clickables.push(hb);
    }
    function station(p, x, z, label, action, color) {
      var g = new T.Group(); g.position.set(x, 0, z); p.add(g);
      box(1.6, 0.95, 0.8, new T.MeshStandardMaterial({ color: color || '#2B998F', roughness: 0.5 }), 0, 0.48, 0, g);
      var scr = new T.Mesh(new T.PlaneGeometry(1.4, 0.5), new T.MeshBasicMaterial({ map: signTex(T, MM.part(label, 0), MM.part(label, 1), '#2B998F') })); scr.position.set(0, 1.3, 0); scr.rotation.x = -0.35; g.add(scr);
      box(0.08, 0.5, 0.08, mat.steel, 0, 1.0, -0.1, g);
      var hb = box(1.7, 1.7, 0.9, new T.MeshBasicMaterial({ visible: false }), 0, 0.85, 0, g); hb.castShadow = false; hb.userData.action = action; clickables.push(hb);
      blob(p, x, z, 2.2, 1.4); colliders.push({ x0: x - 0.9, z0: z - 0.5, x1: x + 0.9, z1: z + 0.5 });
    }
    function detail(id) {
      var rm = rooms[id]; if (!rm || rm.detail) return; var g = rm.g, c = rm.c, grp = new T.Group(); rm.group.add(grp); rm.detail = grp;
      var list = g.exhibits.slice(0, rich ? 10 : 6);
      /* cases around the walls, leaving doorways free */
      var spots = [[-6.5, -6.5, 0], [-2.2, -6.5, 0], [2.2, -6.5, 0], [6.5, -6.5, 0], [-7, -1.8, PI / 2], [7, -1.8, -PI / 2], [-7, 2.8, PI / 2], [7, 2.8, -PI / 2], [-6.0, 6.8, PI], [6.0, 6.8, PI]];
      list.forEach(function (eid, i) { var e = MM.byId[eid], sp = spots[i]; if (e && sp) showcase(grp, e, c.x + sp[0], c.z + sp[1], sp[2], g.no); });
      /* the rest hang as framed illustration panels on the walls, clear of the doorways, so every exhibit can be found on foot */
      var rest = g.exhibits.slice(list.length), wallSpots = [], tl = [-8.4, -7.2, -6.0, -4.8, -3.6, 3.6, 4.8, 6.0, 7.2, 8.4], F = HALF + 1 - WALL / 2 - 0.06;
      [[0, -F, 0], [-F, 0, PI / 2], [F, 0, -PI / 2], [0, F, PI]].forEach(function (wl) { tl.forEach(function (t) { wallSpots.push(wl[0] ? [wl[0], t, wl[2]] : [t, wl[1], wl[2]]); }); });
      if (g.archive) wallSpots = wallSpots.filter(function (sp) { return sp[1] > -F + 0.5; });
      rest.forEach(function (eid, i) { var e = MM.byId[eid], sp = wallSpots[i]; if (e && sp) panel(grp, e, c.x + sp[0], c.z + sp[1], sp[2], g.no); });
      if (g.exhibits.length > list.length) station(grp, c.x - 3.2, c.z + 6.8, '展品目录|Exhibit index', { type: 'gallery', id: g.id }, '#202C36');
      bench(grp, c.x, c.z + 2.6, 0);
      person(grp, c.x + 1.8, c.z + 2.0, -0.6, false);
      /* signature pieces and interactive stations per gallery */
      if (g.style === 'atrium') {
        box(4.2, 1.05, 1.2, mat.wood, c.x - 5.5, 0.52, c.z + 4.5, grp); box(4.3, 0.06, 1.3, mat.brass, c.x - 5.5, 1.08, c.z + 4.5, grp); colliders.push({ x0: c.x - 7.7, z0: c.z + 3.8, x1: c.x - 3.3, z1: c.z + 5.2 });
        station(grp, c.x + 4.5, c.z + 4.5, '服务台与导览|Information and tours', { type: 'exp', id: 'tour' }, '#C8A66A');
        /* a suspended biplane frame, like early flying machines */
        var bp = new T.Group(); bp.position.set(c.x, 7.5, c.z - 1); grp.add(bp); [0, 1.4].forEach(function (yy) { box(9, 0.06, 1.6, mat.ivory, 0, yy, 0, bp); }); for (var k = -4; k <= 4; k += 2) box(0.05, 1.4, 0.05, mat.wood, k, 0.7, 0.6, bp);
        [-3, 3].forEach(function (xx) { var cbl = box(0.02, 4, 0.02, mat.steel, xx, 3.4, 0, bp); cbl.castShadow = false; });
      }
      if (g.style === 'space') { var earth = new T.Mesh(new T.SphereGeometry(1.6, 40, 28), new T.MeshStandardMaterial({ color: '#2f6fb3', roughness: 0.6 })); earth.position.set(c.x, 3.4, c.z); earth.userData.spin = true; grp.add(earth); scene.userData.spinners = (scene.userData.spinners || []).concat([earth]);
        for (var st = 0; st < (rich ? 120 : 40); st++) { var sp = new T.Mesh(new T.SphereGeometry(0.03, 4, 3), mat.skylight); sp.position.set(c.x + (rnd(st) - 0.5) * 18, rm.h - 0.2 - rnd(st + 1) * 0.3, c.z + (rnd(st + 2) - 0.5) * 18); grp.add(sp); }
        colliders.push({ x0: c.x - 1.7, z0: c.z - 1.7, x1: c.x + 1.7, z1: c.z + 1.7 }); }
      if (g.lab) { station(grp, c.x - 3, c.z, '科学实验台|Science lab', { type: 'exp', id: 'lab' }); station(grp, c.x + 3, c.z, '人体比例|Human scale', { type: 'exp', id: 'scale' }); }
      if (g.archive) { for (var d = 0; d < 4; d++) { box(1.6, 2.2, 0.6, mat.wood, c.x - 4.8 + d * 3.2, 1.1, c.z - 8.4, grp); } colliders.push({ x0: c.x - 6, z0: c.z - 8.8, x1: c.x + 6, z1: c.z - 8 }); station(grp, c.x, c.z - 1, '打开档案抽屉|Open the archive drawers', { type: 'exp', id: 'archive' }, '#9b7b4b'); station(grp, c.x - 3.5, c.z - 1, '时光机|Time machine', { type: 'exp', id: 'time' }, '#202C36'); }
      if (g.globe) { var gb = new T.Mesh(new T.SphereGeometry(1.2, 40, 28), new T.MeshStandardMaterial({ color: '#3a78b8', roughness: 0.55 })); gb.position.set(c.x, 2.0, c.z); grp.add(gb); scene.userData.spinners = (scene.userData.spinners || []).concat([gb]); box(1.2, 0.8, 1.2, mat.plinth, c.x, 0.4, c.z, grp);
        var gh = box(2.6, 3.2, 2.6, new T.MeshBasicMaterial({ visible: false }), c.x, 1.6, c.z, grp); gh.userData.action = { type: 'exp', id: 'globe' }; clickables.push(gh); colliders.push({ x0: c.x - 1.3, z0: c.z - 1.3, x1: c.x + 1.3, z1: c.z + 1.3 }); }
      if (g.aid) { var pad = new T.Mesh(new T.CircleGeometry(3, 40), new T.MeshBasicMaterial({ color: '#c9ccc8' })); pad.rotation.x = -PI / 2; pad.position.set(c.x, 0.02, c.z - 0.5); grp.add(pad); station(grp, c.x, c.z - 0.5, '人道救援任务|Humanitarian missions', { type: 'exp', id: 'aid' }, '#c0392b'); }
      if (g.peace) { var pool = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshStandardMaterial({ color: '#5f8fa8', roughness: 0.08, metalness: 0.2 })); pool.rotation.x = -PI / 2; pool.position.set(c.x, 0.05, c.z); grp.add(pool); box(6.4, 0.25, 3.4, mat.ivory, c.x, 0.03, c.z, grp); colliders.push({ x0: c.x - 3.2, z0: c.z - 1.7, x1: c.x + 3.2, z1: c.z + 1.7 });
        for (var col = -3; col <= 3; col++) box(0.5, rm.h - 0.4, 0.5, mat.ivory, c.x + col * 2.4, (rm.h - 0.4) / 2, c.z - 8.6, grp);
        station(grp, c.x + 4.5, c.z + 4, '和平与条约|Peace and treaties', { type: 'topic', id: 't-test-ban' }, '#7f8c8d'); }
      if (g.junior) { ['#f0c27a', '#8fc7b9', '#f3a58f'].forEach(function (cc, i) { box(1, 1, 1, new T.MeshStandardMaterial({ color: cc, roughness: 0.7 }), c.x - 5 + i * 1.2, 0.5, c.z - 4, grp); }); colliders.push({ x0: c.x - 5.6, z0: c.z - 4.6, x1: c.x - 2, z1: c.z - 3.4 }); person(grp, c.x - 1.5, c.z + 1.5, 0.4, true);
        station(grp, c.x + 3, c.z - 1, '小小探索家任务|Junior missions', { type: 'exp', id: 'junior' }, '#e8a33d'); }
      if (g.achievements) { for (var bd = 0; bd < 10; bd++) { var disc = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.06, 28), mat.brass); disc.rotation.x = PI / 2; disc.position.set(c.x - 6.75 + bd * 1.5, 2.4, c.z - 9.25); grp.add(disc); }
        station(grp, c.x - 3, c.z, '我的学习护照|My learning passport', { type: 'page', id: 'mine' }, '#C8A66A'); station(grp, c.x + 3, c.z, '我来策展|Be the curator', { type: 'exp', id: 'curator' }); }
      if (g.style === 'maritime') { var hull = new T.Group(); hull.position.set(c.x, 4.6, c.z - 1); grp.add(hull); box(5, 0.6, 1.1, mat.wood, 0, 0, 0, hull); for (var mm = -1; mm <= 1; mm++) box(0.06, 3, 0.06, mat.wood, mm * 1.5, 1.6, 0, hull); [-2, 2].forEach(function (xx) { var cbl2 = box(0.02, 2.4, 0.02, mat.steel, xx, 1.5, 0, hull); cbl2.castShadow = false; }); }
      if (g.id === 'history') station(grp, c.x + 3.5, c.z + 4.5, '国家与地区|Countries', { type: 'page', id: 'countries' }, '#8a6f4e');
      if (g.id === 'transport') station(grp, c.x, c.z - 1, '空运救灾|Disaster relief by air', { type: 'topic', id: 't-relief' }, '#d98a3a');
      grp.traverse(function (o) { if (o.isMesh && q === 'low') o.castShadow = false; });
    }
    return { scene: scene, root: root, rooms: rooms, colliders: colliders, clickables: clickables, detail: detail, sun: sun, mat: mat, H: H };
  };

  /* entrance view of each gallery: stand inside the doorway nearest the atrium side and look in */
  MM.Museum.viewpoint = function (g) {
    var c = cellCenter(g.c);
    if (g.id === 'atrium') return { x: c.x, z: c.z + 8.5, yaw: 0, pitch: 0.04 };
    return { x: c.x, z: c.z + 6.5, yaw: 0, pitch: -0.02 };
  };

  /* ---------------- live museum: renderer, controls, tour ---------------- */
  MM.Museum.create = function (host, o) {
    var T = window.THREE;
    o = o || {};
    var quality = o.quality || 'auto', isTouch = matchMedia('(pointer: coarse)').matches;
    var q = quality === 'auto' ? (isTouch || (navigator.hardwareConcurrency || 4) <= 4 ? 'medium' : 'high') : quality;
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: q !== 'low', powerPreference: 'high-performance' }); } catch (e) { if (o.onFail) o.onFail(e); return null; }
    if (!renderer.getContext()) { if (o.onFail) o.onFail(new Error('no context')); return null; }
    var prMax = { low: 0.75, medium: 1, high: 1.5, ultra: 2 }[q] || 1, pr = Math.min(window.devicePixelRatio || 1, prMax);
    renderer.setPixelRatio(pr); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = q === 'high' || q === 'ultra'; renderer.shadowMap.type = T.PCFSoftShadowMap;
    host.appendChild(renderer.domElement); renderer.domElement.setAttribute('aria-label', MM.tx('navMuseum')); renderer.domElement.tabIndex = 0;
    var W = MM.Museum.build(T, { quality: q }), scene = W.scene;
    var cam = new T.PerspectiveCamera(70, 1, 0.08, 140);
    var st = o.start || MM.Museum.viewpoint(MM.gById.atrium);
    var P = { x: st.x, z: st.z, yaw: st.yaw || 0, pitch: st.pitch || 0, eye: o.eye || EYE };
    var moveKeys = {}, lookV = { x: 0, y: 0 }, joy = { x: 0, y: 0 }, target = null, tour = null, paused = false, running = true, raf = 0, lastT = performance.now(), frameAvg = 16, stepAcc = 0;
    var sens = o.sensitivity || 1, reduced = !!o.reducedMotion, current = null;
    function room() { var col = Math.round(P.x / R + 1.5), row = Math.round(-P.z / R); var g = MM.GALLERIES.filter(function (x) { return x.c[0] === col && x.c[1] === row; })[0]; return g || null; }
    function collide(nx, nz) {
      for (var k = 0; k < 3; k++) {
        W.colliders.forEach(function (b) {
          var cx = Math.max(b.x0, Math.min(nx, b.x1)), cz = Math.max(b.z0, Math.min(nz, b.z1)), dx = nx - cx, dz = nz - cz, d2 = dx * dx + dz * dz;
          if (d2 < RAD * RAD) { if (d2 < 1e-8) { /* inside: push out along the shortest axis */ var l = nx - b.x0, r = b.x1 - nx, t = nz - b.z0, bb = b.z1 - nz, m = Math.min(l, r, t, bb); if (m === l) nx = b.x0 - RAD; else if (m === r) nx = b.x1 + RAD; else if (m === t) nz = b.z0 - RAD; else nz = b.z1 + RAD; } else { var d = Math.sqrt(d2); nx = cx + dx / d * RAD; nz = cz + dz / d * RAD; } }
        });
      }
      /* stay inside the building (or on the entrance apron) */
      nx = Math.max(-2 * R + RAD + 0.3, Math.min(2 * R - RAD - 0.3, nx)); nz = Math.max(-2.5 * R + RAD + 0.3, Math.min(R / 2 + 12, nz));
      return [nx, nz];
    }
    function place() { cam.position.set(P.x, P.eye, P.z); cam.rotation.set(P.pitch, P.yaw, 0, 'YXZ'); }
    function visibility() {
      var g = room(); if (g && g !== current) { current = g; W.detail(g.id); if (o.onRoom) o.onRoom(g); }
      /* draw only the current gallery and its neighbours (doorway sightlines), building their detail lazily */
      Object.keys(W.rooms).forEach(function (id) { var r = W.rooms[id], cg = current ? current.c : [1, 0], near = Math.abs(r.g.c[0] - cg[0]) + Math.abs(r.g.c[1] - cg[1]) <= 1; r.group.visible = near; if (near && !r.detail && (!current || r.g !== current)) setTimeout(function () { W.detail(id); }, 50); });
    }
    function resize() { var w = host.clientWidth || 300, h = host.clientHeight || 300; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; cam.aspect = w / h; cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix(); }
    resize(); place(); visibility();
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(host); else window.addEventListener('resize', resize);

    /* ---- input ---- */
    var el = renderer.domElement, down = null, pinch = null;
    function key(e, v) { var k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].indexOf(k) >= 0) { moveKeys[k] = v; if (k.indexOf('arrow') === 0) e.preventDefault(); if (v) { stopTour(); target = null; } } }
    function kd(e) { if (document.activeElement && /input|textarea|select/i.test(document.activeElement.tagName)) return; if (!host.isConnected || host.offsetParent === null) return; key(e, true); }
    function ku(e) { key(e, false); }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    var ray = new T.Raycaster(), ndc = new T.Vector2();
    function pick(cx, cy) {
      var r = el.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam);
      var hits = ray.intersectObjects(W.clickables.filter(function (h) { var p = h; while (p) { if (!p.visible && p !== h) return false; p = p.parent; } return true; }), false);
      if (hits.length && hits[0].distance < 9) { if (o.onAction) o.onAction(hits[0].object.userData.action); return; }
      var floors = []; Object.keys(W.rooms).forEach(function (id) { if (W.rooms[id].group.visible) floors.push(W.rooms[id].group.children[0]); });
      var fh = ray.intersectObjects(floors, false); if (fh.length) { target = { x: fh[0].point.x, z: fh[0].point.z }; stopTour(); }
    }
    el.addEventListener('pointerdown', function (e) {
      el.focus({ preventScroll: true });
      if (e.pointerType === 'touch') return;
      down = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) {
      if (document.pointerLockElement === el) { P.yaw -= e.movementX * 0.0024 * sens; P.pitch = clampP(P.pitch - e.movementY * 0.0024 * sens); return; }
      if (!down || e.pointerId !== down.id) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
      P.yaw -= dx * 0.005 * sens; P.pitch = clampP(P.pitch - dy * 0.005 * sens); stopTour();
    });
    el.addEventListener('pointerup', function (e) { if (down && down.moved < 6) pick(e.clientX, e.clientY); down = null; });
    function clampP(p) { return Math.max(-1.1, Math.min(1.1, p)); }
    /* touch: left half joystick, right half look, a short tap interacts or walks there, two fingers zoom */
    var touches = {};
    el.addEventListener('touchstart', function (e) {
      e.preventDefault();
      Array.prototype.forEach.call(e.changedTouches, function (t) { var r = el.getBoundingClientRect(), left = t.clientX - r.left < r.width * 0.42 && t.clientY - r.top > r.height * 0.35; touches[t.identifier] = { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, left: left, t0: performance.now(), moved: 0 }; if (left && o.onJoy) o.onJoy(true, t.clientX - r.left, t.clientY - r.top, 0, 0); });
      var ids = Object.keys(touches); if (ids.length === 2) { var a = touches[ids[0]], b = touches[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: cam.fov }; }
    }, { passive: false });
    el.addEventListener('touchmove', function (e) {
      e.preventDefault();
      Array.prototype.forEach.call(e.changedTouches, function (t) { var s = touches[t.identifier]; if (!s) return; var dx = t.clientX - s.x, dy = t.clientY - s.y; s.moved += Math.abs(dx) + Math.abs(dy); s.x = t.clientX; s.y = t.clientY;
        if (s.left) { var jx = Math.max(-1, Math.min(1, (s.x - s.x0) / 50)), jy = Math.max(-1, Math.min(1, (s.y - s.y0) / 50)); joy.x = jx; joy.y = jy; stopTour(); target = null; if (o.onJoy) o.onJoy(true, s.x0 - el.getBoundingClientRect().left, s.y0 - el.getBoundingClientRect().top, jx, jy); }
        else if (!pinch) { P.yaw -= dx * 0.006 * sens; P.pitch = clampP(P.pitch - dy * 0.006 * sens); stopTour(); } });
      var ids = Object.keys(touches); if (pinch && ids.length === 2) { var a = touches[ids[0]], b = touches[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); cam.fov = Math.max(40, Math.min(85, pinch.fov * pinch.d / Math.max(20, d))); cam.updateProjectionMatrix(); }
    }, { passive: false });
    function tend(e) {
      Array.prototype.forEach.call(e.changedTouches, function (t) { var s = touches[t.identifier]; if (!s) return; if (s.left) { joy.x = joy.y = 0; if (o.onJoy) o.onJoy(false); } else if (s.moved < 10 && performance.now() - s.t0 < 400 && !pinch) pick(t.clientX, t.clientY); delete touches[t.identifier]; });
      if (Object.keys(touches).length < 2) pinch = null;
    }
    el.addEventListener('touchend', tend); el.addEventListener('touchcancel', tend);
    el.addEventListener('wheel', function (e) { e.preventDefault(); cam.fov = Math.max(40, Math.min(85, cam.fov + e.deltaY * 0.02)); cam.updateProjectionMatrix(); }, { passive: false });
    el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); running = false; cancelAnimationFrame(raf); if (o.onLost) o.onLost(); }, false);
    el.addEventListener('webglcontextrestored', function () { if (o.onRestored) o.onRestored(); }, false);
    var visH = function () { if (document.hidden) { cancelAnimationFrame(raf); } else if (running && !paused) { lastT = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', visH);

    /* ---- guided tour ---- */
    function tourStops() { return MM.GALLERIES.map(function (g) { var v = MM.Museum.viewpoint(g); return { g: g, x: v.x, z: v.z, yaw: v.yaw, pitch: v.pitch, caption: g.intro }; }); }
    function stopTour() { if (tour && tour.playing) { tour.playing = false; if (o.onTour) o.onTour(tour); } }
    function goStop(i, instant) {
      var stops = tour.stops; i = Math.max(0, Math.min(stops.length - 1, i)); tour.i = i; var s = stops[i];
      tour.from = { x: P.x, z: P.z, yaw: P.yaw, pitch: P.pitch }; tour.to = s; tour.t = 0;
      var dist = Math.hypot(s.x - P.x, s.z - P.z); tour.dur = instant || reduced ? 0 : Math.max(1.5, dist / 3.2);
      tour.hold = 0; if (o.onCaption) o.onCaption(s.caption, s.g, i, stops.length);
    }
    var api = {
      renderer: renderer, scene: scene,
      state: function () { var g = room(); return { x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(3), pitch: +P.pitch.toFixed(3), gallery: g ? g.id : null }; },
      teleport: function (id) { var g = MM.gById[id]; if (!g) return; var v = MM.Museum.viewpoint(g); W.detail(id); P.x = v.x; P.z = v.z; P.yaw = v.yaw; P.pitch = v.pitch; target = null; stopTour(); place(); visibility(); },
      reset: function () { api.teleport('atrium'); },
      tourStart: function (fromI) { tour = { stops: tourStops(), i: 0, playing: true, speed: tour ? tour.speed : 1 }; goStop(fromI || 0); if (o.onTour) o.onTour(tour); },
      tourPlay: function (p) { if (!tour) return api.tourStart(); tour.playing = p; if (o.onTour) o.onTour(tour); },
      tourStep: function (d) { if (!tour) api.tourStart(); goStop(tour.i + d); tour.playing = true; if (o.onTour) o.onTour(tour); },
      tourSpeed: function (s) { if (tour) tour.speed = s; },
      tourEnd: function () { tour = null; if (o.onTour) o.onTour(null); },
      setReducedMotion: function (v) { reduced = v; }, setSensitivity: function (v) { sens = v; }, setEye: function (h) { P.eye = h; place(); },
      lock: function () { if (el.requestPointerLock) el.requestPointerLock(); },
      pause: function (p) { paused = p; if (p) cancelAnimationFrame(raf); else if (running) { lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } },
      stats: function () { var tri = 0, calls = 0; scene.traverse(function (x) { if (x.isMesh && x.visible) { calls++; var g = x.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return { pixelRatio: pr, quality: q, frameMs: +frameAvg.toFixed(1), fps: Math.round(1000 / frameAvg), meshes: calls, triangles: Math.round(tri), renderer: renderer.info ? renderer.info.render : null }; },
      dispose: function () {
        running = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', visH); if (ro) ro.disconnect();
        scene.traverse(function (x) { if (x.geometry) x.geometry.dispose(); if (x.material) { (Array.isArray(x.material) ? x.material : [x.material]).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); } });
        renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); if (el.parentNode) el.parentNode.removeChild(el);
      }
    };
    function frame(now) {
      if (!running || paused) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; frameAvg = frameAvg * 0.95 + dt * 1000 * 0.05;
      /* adaptive pixel ratio on Auto: lower it if frames are slow for a while */
      if (quality === 'auto' && frameAvg > 38 && pr > 0.6) { pr = Math.max(0.6, pr - 0.1); renderer.setPixelRatio(pr); resize(); frameAvg = 22; }
      var mx = 0, mz = 0, k = moveKeys;
      if (k.w || k.arrowup) mz -= 1; if (k.s || k.arrowdown) mz += 1; if (k.a) mx -= 1; if (k.d) mx += 1; if (k.arrowleft) P.yaw += 1.6 * dt * sens; if (k.arrowright) P.yaw -= 1.6 * dt * sens;
      mx += joy.x; mz += joy.y;
      var speed = (k.shift ? 4.2 : 2.4), moving = false;
      if (tour && tour.playing) {
        var s = tour.to; tour.t += dt * (tour.speed || 1);
        var u = tour.dur ? Math.min(1, tour.t / tour.dur) : 1, e = u * u * (3 - 2 * u), f = tour.from;
        var dy = ((s.yaw - f.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
        P.x = f.x + (s.x - f.x) * e; P.z = f.z + (s.z - f.z) * e; P.yaw = f.yaw + dy * e; P.pitch = f.pitch + (s.pitch - f.pitch) * e; moving = u < 1;
        if (u >= 1) { tour.hold += dt * (tour.speed || 1); P.yaw = s.yaw + Math.sin(tour.hold * 0.25) * (reduced ? 0 : 0.25); if (tour.hold > 7) { if (tour.i < tour.stops.length - 1) goStop(tour.i + 1); else { tour.playing = false; if (o.onTour) o.onTour(tour); } } }
      } else {
        if (target) { var tx = target.x - P.x, tz = target.z - P.z, td = Math.hypot(tx, tz); if (td < 0.3) target = null; else { var ang = Math.atan2(-tx, -tz); P.yaw += (((ang - P.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * Math.min(1, dt * 4); mz = -1; mx = 0; } }
        if (mx || mz) {
          var l = Math.min(1, Math.hypot(mx, mz)), dir = Math.atan2(mx, mz), sx = Math.sin(P.yaw + dir) * 0, cs = Math.cos(P.yaw), sn = Math.sin(P.yaw);
          var vx = (mx * cs + mz * sn) / Math.max(1, Math.hypot(mx, mz)) * speed * l * dt, vz = (-mx * sn + mz * cs) / Math.max(1, Math.hypot(mx, mz)) * speed * l * dt;
          var n = collide(P.x + vx, P.z + vz); if (target && Math.hypot(n[0] - P.x, n[1] - P.z) < Math.hypot(vx, vz) * 0.2) target = null; P.x = n[0]; P.z = n[1]; moving = true; void sx; void dir;
        }
      }
      if (moving) { stepAcc += dt * speed; if (stepAcc > 0.75) { stepAcc = 0; if (o.onStep) o.onStep(); } }
      (scene.userData.spinners || []).forEach(function (sp) { sp.rotation.y += dt * (reduced ? 0.02 : 0.12); });
      place(); visibility();
      renderer.render(scene, cam);
      if (o.onFrame) o.onFrame(P);
    }
    raf = requestAnimationFrame(frame);
    return api;
  };
})();
