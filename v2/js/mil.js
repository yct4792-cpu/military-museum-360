/* Military Museum 360 — extra kit for vehicles, aircraft and ships. Call `var X = H.mil(K)` at the top of build().
   Scale is set per item: X.u = metres per unit (default 4). Ground top is y = 0. Vehicles point to +x (nose / bow / front). */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360, rnd = H.rnd, clamp = H.clamp;

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function ctex(c, rep, shared) {
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    if (shared) t.userData.shared = true;
    return t;
  }
  /* smooth interpolation through station values (Catmull-Rom on index) */
  function sampleStations(st, n) {
    var out = [], m = st.length - 1;
    for (var i = 0; i <= n; i++) {
      var s = (i / n) * m, k = Math.min(m - 1, Math.floor(s)), u = s - k;
      var p0 = st[Math.max(0, k - 1)], p1 = st[k], p2 = st[k + 1], p3 = st[Math.min(m, k + 2)], row = [];
      for (var j = 0; j < p1.length; j++) {
        var a = p0[j], b = p1[j], c = p2[j], d = p3[j];
        row.push(0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u));
      }
      out.push(row);
    }
    return out;
  }
  function sgnpow(v, e) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); }

  H.mil = function (K) {
    var M = K.m, X = { u: 4 };
    var scene = K.root.parent;

    /* ---------- materials ---------- */
    X.paint = function (c, o) { o = o || {}; return new T.MeshPhysicalMaterial({ color: c, roughness: o.r == null ? 0.58 : o.r, metalness: o.m == null ? 0.12 : o.m, clearcoat: o.cc == null ? 0.25 : o.cc, clearcoatRoughness: 0.5, map: o.map || null, side: o.side || T.FrontSide }); };
    X.glassDark = function () { return new T.MeshPhysicalMaterial({ color: '#18232e', roughness: 0.05, metalness: 0.4, clearcoat: 1, envMapIntensity: 1.8 }); };
    X.tex = ctex; X.canvas = canvas;

    /* ---------- lofted body (fuselage, hull, nacelle) along x ----------
       stations: [x, yc, halfWidth(z), halfHeight(y), squareness n (2 = round, 4 = boxy), zc(optional)]
       uv: u = 0 at the first station .. 1 at the last, v = 0 bottom, .25 +z side, .5 top, .75 -z side */
    X.loft = function (stations, mat, pos, o) {
      o = o || {};
      var rows = sampleStations(stations, o.n || 72), seg = o.seg || 48, P = [], UV = [], I = [];
      var x0 = rows[0][0], x1 = rows[rows.length - 1][0];
      rows.forEach(function (r, i) {
        var e = 2 / (r[4] || 2), zc = r[5] || 0;
        for (var j = 0; j <= seg; j++) {
          var a = (j / seg) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
          P.push(r[0], r[1] - r[3] * sgnpow(c, e), zc + r[2] * sgnpow(s, e));
          UV.push((r[0] - x0) / (x1 - x0), j / seg);
        }
      });
      var W = seg + 1;
      for (var i = 0; i < rows.length - 1; i++) for (var j = 0; j < seg; j++) {
        var a = i * W + j, b = a + 1, c = a + W, d = c + 1;
        I.push(a, c, b, b, c, d);
      }
      /* end caps */
      [0, rows.length - 1].forEach(function (ri, k) {
        var r = rows[ri], ci = P.length / 3; P.push(r[0], r[1], r[5] || 0); UV.push(k, 0.5);
        for (var j = 0; j < seg; j++) { var a = ri * W + j; if (k) I.push(ci, a, a + 1); else I.push(ci, a + 1, a); }
      });
      var g = new T.BufferGeometry();
      g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
      g.computeVertexNormals();
      if (o.flip) g.scale(-1, 1, 1);
      var m = K.mesh(g, mat, pos, o);
      m.loft = rows;
      return m;
    };
    /* a point on a loft surface: x along the body, angle a (0 bottom, PI/2 +z side, PI top), push out by off */
    X.onLoft = function (rows, x, a, off) {
      var k = 0, dec = rows[0][0] > rows[rows.length - 1][0];
      while (k < rows.length - 2 && (dec ? rows[k + 1][0] > x : rows[k + 1][0] < x)) k++;
      var r0 = rows[k], r1 = rows[k + 1], u = clamp((x - r0[0]) / ((r1[0] - r0[0]) || 1));
      var r = r0.map(function (v, i) { return v + ((r1[i] == null ? v : r1[i]) - v) * u; });
      var e = 2 / (r[4] || 2), s = Math.sin(a), c = Math.cos(a);
      return [x, r[1] - (r[3] + (off || 0)) * sgnpow(c, e), (r[5] || 0) + (r[2] + (off || 0)) * sgnpow(s, e)];
    };
    /* a curved patch lying on a loft (windows, doors, panels): x from xa to xb, angle from a0 to a1 */
    X.patch = function (rows, xa, xb, a0, a1, mat, o) {
      o = o || {};
      var nx = o.nx || 4, na = o.na || 6, off = o.off == null ? 0.004 : o.off, P = [], I = [];
      for (var i = 0; i <= nx; i++) for (var j = 0; j <= na; j++) P.push.apply(P, X.onLoft(rows, xa + (xb - xa) * i / nx, a0 + (a1 - a0) * j / na, off));
      for (var i2 = 0; i2 < nx; i2++) for (var j2 = 0; j2 < na; j2++) { var p = i2 * (na + 1) + j2, q = p + na + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
      var g = new T.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      var m = K.mesh(g, mat, null, o); m.material = m.material.clone ? m.material : m.material; m.material.side = T.DoubleSide;
      return m;
    };
    /* ---------- lifting surfaces (wings, tail planes, fins, blades) ----------
       secs: [{le:[x,y,z], c: chord (runs toward -x), t: thickness ratio, tw: twist radians}], o.up: 'y' (wing) or 'z' (fin) */
    X.foil = function (secs, mat, pos, o) {
      o = o || {};
      var N = o.pts || 18, up = o.up || 'y', P = [], I = [], prof = [];
      for (var i = 0; i <= N; i++) { var b = (1 - Math.cos((i / N) * Math.PI)) / 2; prof.push(b); }
      function yt(xx, t) { return 5 * t * (0.2969 * Math.sqrt(xx) - 0.126 * xx - 0.3516 * xx * xx + 0.2843 * xx * xx * xx - 0.1036 * xx * xx * xx * xx); }
      secs.forEach(function (s) {
        var ring = [];
        for (var i = N; i >= 0; i--) ring.push([prof[i], yt(prof[i], s.t) + (o.camber || 0) * 4 * prof[i] * (1 - prof[i])]);
        for (var j = 1; j < N; j++) ring.push([prof[j], -yt(prof[j], s.t) + (o.camber || 0) * 4 * prof[j] * (1 - prof[j])]);
        var tw = s.tw || 0, ct = Math.cos(tw), st = Math.sin(tw);
        ring.forEach(function (q) {
          var cx = -q[0] * s.c, cy = q[1] * s.c, rx = cx * ct - cy * st, ry = cx * st + cy * ct;
          if (up === 'y') P.push(s.le[0] + rx, s.le[1] + ry, s.le[2]);
          else P.push(s.le[0] + rx, s.le[1], s.le[2] + ry);
        });
      });
      var R = 2 * N;
      for (var k = 0; k < secs.length - 1; k++) for (var j = 0; j < R; j++) {
        var a = k * R + j, b = k * R + (j + 1) % R, c = a + R, d = b + R;
        I.push(a, b, c, b, d, c);
      }
      [0, secs.length - 1].forEach(function (si, e) {
        var ci = P.length / 3, s = secs[si];
        P.push(s.le[0] - s.c * 0.4, s.le[1], s.le[2]);
        for (var j = 0; j < R; j++) { var a = si * R + j, b = si * R + (j + 1) % R; if (e) I.push(ci, a, b); else I.push(ci, b, a); }
      });
      var g = new T.BufferGeometry();
      g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      var m = K.mesh(g, mat, pos, o);
      m.material = m.material.clone(); m.material.side = T.DoubleSide;
      return m;
    };
    /* left + right wing from root/tip definitions: root {le:[x,y], c, t}, tip {le:[x,y], c, t}, span half-length s */
    X.wings = function (root, tip, s, mat, o) {
      o = o || {};
      var n = o.n || 6, secs = [];
      for (var i = -n; i <= n; i++) {
        var u = Math.abs(i) / n, f = o.taper ? o.taper(u) : u;
        secs.push({ le: [root.le[0] + (tip.le[0] - root.le[0]) * f, root.le[1] + (tip.le[1] - root.le[1]) * u, (i / n) * s], c: root.c + (tip.c - root.c) * f, t: root.t + (tip.t - root.t) * u, tw: (o.twist || 0) * u });
      }
      return X.foil(secs, mat, null, o);
    };

    /* ---------- propeller spinning about x, facing +x. returns group with .spin(rate in rad/s, dt) ---------- */
    X.prop = function (nb, R, pos, o) {
      o = o || {};
      var g = K.group(pos, { p: o.p }), rot = K.group(null, { p: g });
      var mb = o.mat || X.paint('#2b2f33', { r: 0.5, m: 0.3 }), tipm = X.paint('#e8c13a', { r: 0.5 });
      K.lathe([[0, 0], [R * 0.17, 0.02], [R * 0.2, -R * 0.12], [R * 0.2, -R * 0.32], [0.001, -R * 0.33]].map(function (p) { return [p[0], -p[1]]; }), o.spinner || X.paint('#9aa2a8', { r: 0.4, m: 0.4 }), [0, 0, 0], { p: rot, rz: -Math.PI / 2 });
      for (var i = 0; i < nb; i++) {
        var b = K.group(null, { p: rot }); b.rotation.x = (i / nb) * Math.PI * 2;
        var w = R * (o.paddle ? 0.2 : 0.13), pts = [[-w * 0.35, R * 0.15], [w * 0.5, R * 0.18], [w * 0.62, R * 0.6], [w * 0.5, R * 0.93], [0, R], [-w * 0.42, R * 0.92], [-w * 0.5, R * 0.55]];
        var bl = K.extrude(pts, R * 0.025, mb, [0.02, 0, 0], { p: b, ry: Math.PI / 2, bevel: R * 0.008 });
        bl.rotation.y = Math.PI / 2 + (o.pitch == null ? 0.5 : o.pitch);
        K.extrude([[-w * 0.42, R * 0.9], [w * 0.5, R * 0.9], [w * 0.36, R * 0.97], [0, R], [-w * 0.38, R * 0.96]], R * 0.028, tipm, [0.02, 0, 0], { p: b, ry: Math.PI / 2 + (o.pitch == null ? 0.5 : o.pitch), bevel: 0.002 });
      }
      var disc = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: '#59616a', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
      disc.rotation.y = Math.PI / 2; disc.position.x = 0.03; g.add(disc);
      var ang = 0;
      g.spin = function (rate, dt) {
        ang += rate * dt; rot.rotation.x = ang;
        var fast = clamp((rate - 8) / 30);
        disc.material.opacity = fast * 0.32;
        rot.children.forEach(function (c, i) { if (i) c.visible = fast < 0.92 || (Math.floor(ang * 3) + i) % 2 === 0; });
      };
      return g;
    };

    /* ---------- wheel turning about z. returns group; set group.roll(angle) ---------- */
    X.wheel = function (r, w, pos, o) {
      o = o || {};
      var g = K.group(pos, { p: o.p }), s = K.group(null, { p: g });
      K.cyl(r, r, w, M.rubber('#1f2226'), null, { p: s, rx: Math.PI / 2, seg: 32 });
      K.torus(r * 0.86, r * 0.16, M.rubber('#26292d'), [0, 0, w * 0.5], { p: s });
      K.torus(r * 0.86, r * 0.16, M.rubber('#26292d'), [0, 0, -w * 0.5], { p: s });
      var hub = o.hub || M.metal('#9aa1a8');
      K.cyl(r * 0.55, r * 0.55, w * 1.04, hub, null, { p: s, rx: Math.PI / 2, seg: 24 });
      for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; K.cyl(r * 0.06, r * 0.06, w * 1.12, M.iron(), [Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, 0], { p: s, rx: Math.PI / 2, seg: 8 }); }
      g.roll = function (a) { s.rotation.z = a; };
      return g;
    };

    /* ---------- a person for scale (about 1.75 m), no face. o.kind: 'visitor' | 'crew' ---------- */
    X.person = function (pos, o) {
      o = o || {};
      var h = (o.m || 1.75) / X.u, g = K.group(pos, { p: o.p, ry: o.ry || 0 });
      var crew = o.kind === 'crew';
      var top = M.fabric(crew ? '#6f7a5a' : (o.shirt || '#4f86c6')), legs = M.fabric(crew ? '#6f7a5a' : (o.trousers || '#2f3a4e')), skin = M.matte(o.skin || '#c99a76'), shoe = M.rubber('#2a2522');
      [-1, 1].forEach(function (s) {
        K.box(h * 0.075, h * 0.05, h * 0.15, shoe, [h * 0.02, h * 0.025, s * h * 0.06], { p: g, r: h * 0.02 });
        K.cyl(h * 0.05, h * 0.045, h * 0.45, legs, [0, h * 0.27, s * h * 0.06], { p: g, seg: 14 });
        var arm = K.group([0, h * 0.8, s * h * 0.205], { p: g, rx: s * 0.08 });
        K.cyl(h * 0.038, h * 0.034, h * 0.33, top, [0, -h * 0.16, 0], { p: arm, seg: 12 });
        K.ball(h * 0.034, skin, [0, -h * 0.34, 0], { p: arm });
      });
      K.box(h * 0.21, h * 0.17, h * 0.3, legs, [0, h * 0.52, 0], { p: g, r: h * 0.06 });
      K.box(h * 0.22, h * 0.32, h * 0.38, top, [0, h * 0.68, 0], { p: g, r: h * 0.08 });
      K.cyl(h * 0.035, h * 0.04, h * 0.06, skin, [0, h * 0.86, 0], { p: g, seg: 12 });
      K.ball(h * 0.07, skin, [0, h * 0.93, 0], { p: g, s: [1, 1.15, 0.92] });
      if (crew || o.cap) { K.cyl(h * 0.073, h * 0.075, h * 0.05, M.fabric(o.capc || '#3a4450'), [0, h * 0.98, 0], { p: g, seg: 18 }); K.box(h * 0.09, h * 0.012, h * 0.11, M.fabric(o.capc || '#3a4450'), [h * 0.07, h * 0.96, 0], { p: g, r: 0.002 }); }
      else K.ball(h * 0.073, M.matte('#2b211b'), [-h * 0.012, h * 0.95, 0], { p: g, s: [1, 0.85, 0.95] });
      return g;
    };

    /* ---------- sky backdrop: vertical gradient as scene background; o.fog = distance ---------- */
    X.sky = function (o) {
      o = o || {};
      var c = canvas(4, 256), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, o.top || '#7fb0e0'); gr.addColorStop(0.55, o.mid || '#bcd7ef'); gr.addColorStop(1, o.low || '#e8eef4');
      g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
      var t = ctex(c); scene.background = t;
      if (o.fog !== false) scene.fog = new T.Fog(o.fogc || '#d9e6f1', o.near || 22, o.far || 70);
      return t;
    };

    /* ---------- moving ground. kind: 'apron' | 'runway' | 'field' | 'sand' | 'sea' | 'snow'. returns {g, move(dist), drop(y)} ---------- */
    X.ground = function (kind, o) {
      o = o || {};
      var g = K.group([0, 0, 0]);
      var c = canvas(512, 512), x = c.getContext('2d'), rep = o.rep || 16;
      var base = { apron: '#a8aaa6', runway: '#6e7175', field: '#7f9a55', sand: '#cdb487', sea: '#2f6c95', snow: '#eef2f6', dirt: '#8b7656' }[kind] || '#a0a0a0';
      x.fillStyle = base; x.fillRect(0, 0, 512, 512);
      for (var i = 0; i < 5000; i++) {
        var l = rnd(i) > 0.5;
        x.fillStyle = kind === 'field' ? (l ? 'rgba(160,190,100,.35)' : 'rgba(60,80,35,.35)') : kind === 'sea' ? (l ? 'rgba(170,215,240,.22)' : 'rgba(10,40,70,.25)') : (l ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.10)');
        var w = kind === 'sea' ? 6 + rnd(i + 2) * 24 : 1 + rnd(i + 2) * 3;
        x.fillRect(rnd(i + 1) * 512, rnd(i + 3) * 512, w, kind === 'sea' ? 1.5 : 1 + rnd(i + 4) * 3);
      }
      if (kind === 'apron' || kind === 'runway') {
        x.strokeStyle = 'rgba(40,40,40,.35)'; x.lineWidth = 2;
        for (var k = 0; k <= 512; k += 128) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 512); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(512, k); x.stroke(); }
        for (var s = 0; s < 18; s++) { x.fillStyle = 'rgba(30,30,30,' + (0.05 + rnd(s + 70) * 0.08) + ')'; x.beginPath(); x.ellipse(rnd(s + 9) * 512, rnd(s + 19) * 512, 20 + rnd(s) * 50, 8 + rnd(s + 1) * 20, rnd(s + 4) * 3, 0, 7); x.fill(); }
      }
      var t = ctex(c, [rep, rep]);
      var size = o.size || 140;
      var mat = new T.MeshStandardMaterial({ map: t, roughness: kind === 'sea' ? 0.18 : 0.9, metalness: kind === 'sea' ? 0.2 : 0 });
      var pl = new T.Mesh(new T.PlaneGeometry(size, size, 48, 48), mat); pl.rotation.x = -Math.PI / 2; pl.receiveShadow = true; g.add(pl);
      /* painted lines that scroll with the ground */
      var lines = K.group(null, { p: g }), lineTex = null;
      if (kind === 'runway' || kind === 'apron') {
        var lc = canvas(512, 32), lx = lc.getContext('2d');
        lx.fillStyle = 'rgba(0,0,0,0)'; lx.fillRect(0, 0, 512, 32);
        lx.fillStyle = kind === 'runway' ? '#f4f4f0' : '#f2c230';
        if (kind === 'runway') { for (var d = 0; d < 4; d++) lx.fillRect(d * 128 + 10, 8, 70, 16); } else lx.fillRect(0, 10, 512, 12);
        lineTex = ctex(lc, [size / 8, 1]);
        var lm = new T.Mesh(new T.PlaneGeometry(size, o.lineW || 0.22, 60, 1), new T.MeshStandardMaterial({ map: lineTex, transparent: true, roughness: 0.7, depthWrite: false }));
        lm.rotation.x = -Math.PI / 2; lm.position.set(0, 0.004, o.lineZ || 0); lm.receiveShadow = true; lines.add(lm);
      }
      var off = 0;
      return {
        g: g, mat: mat, tex: t,
        /* move the world backwards by dist units (vehicle moving +x) */
        move: function (dist) {
          off += dist; t.offset.x = (off / size) * rep; if (lineTex) lineTex.offset.x = (off / 8);
          if (kind === 'sea') t.offset.y = Math.sin(off * 0.02) * 0.02;
        },
        drop: function (y) { g.position.y = -y; },
        get off() { return off; }
      };
    };

    /* ---------- drifting clouds (sprites) around the scene; amount(S) 0..1, speed(S) units/s along -x ---------- */
    X.clouds = function (amount, speed, o) {
      o = o || {};
      var n = o.n || 26, ph = 0, span = o.span || 60;
      return K.particles(n, '#ffffff', o.size || 7, function (i, v, S) {
        if (i === 0) ph += S.dt * speed(S);
        if (i >= n * amount(S)) return false;
        var x = span / 2 - H.frac((rnd(i) * span + ph) / span) * span;
        v.set(x, (o.y || -3) + rnd(i + 3) * (o.h || 6), -14 + rnd(i + 5) * 26);
      }, { o: o.o == null ? 0.75 : o.o });
    };

    /* ---------- a simple far scenery strip (hangars / hills) on the horizon that scrolls slower ---------- */
    X.horizon = function (kind, o) {
      o = o || {};
      var g = K.group([0, 0, o.z || -30]), items = [];
      for (var i = 0; i < 14; i++) {
        var w = 4 + rnd(i) * 6, h = kind === 'hills' ? 2 + rnd(i + 1) * 4 : 1.0 + rnd(i + 1) * 1.4;
        var m = kind === 'hills' ? K.ball(w, M.matte('#8ea67a'), [i * 9 - 60, -w * 0.75 + h, 0], { p: g, s: [1.4, 0.5, 0.5], cast: false })
          : K.box(w, h, 3, M.matte(['#aeb3b2', '#a3aaa8', '#b8b6ad'][i % 3]), [i * 9 - 60, h / 2, 0], { p: g, cast: false, r: 0.05 });
        items.push(m);
      }
      return { g: g, move: function (d) { items.forEach(function (m) { m.position.x -= d; if (m.position.x < -64) m.position.x += 126; }); } };
    };

    /* soft exhaust / dust puffs emitted at a point and left behind (-x). amount(S) 0..1 */
    X.puffs = function (pos, amount, o) {
      o = o || {};
      var n = o.n || 30;
      return K.particles(n, o.color || '#9a9a9a', o.size || 0.6, function (i, v, S) {
        var k = amount(S); if (i >= n * k) return false;
        var u = H.frac(S.t * (o.rate || 0.8) + rnd(i));
        v.set(pos[0] - u * (o.len || 3), pos[1] + u * (o.rise || 0.6) + (rnd(i + 1) - 0.5) * 0.3 * u, pos[2] + (rnd(i + 2) - 0.5) * (o.w || 0.6) * (0.3 + u));
      }, { o: o.o == null ? 0.35 : o.o, p: o.p });
    };

    /* number readout helpers */
    X.kmh = function (v) { return '≈ ' + Math.round(v / 10) * 10 + ' km/h'; };
    return X;
  };
})();
