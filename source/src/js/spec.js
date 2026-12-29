/* Spec-driven builders: an exhibit describes its shape in metres and these functions draw and animate it.
   H.spec.plane / heli / veh / ship / sub / sat, plus H.spec.steps.* for the standard captioned steps. */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360, F = H.fam, ease = H.ease, clamp = H.clamp, rnd = H.rnd;
  var SP = (H.spec = {});
  var PI = Math.PI;

  function paintFor(X, sp, rep) {
    if (sp.camo) return X.paint('#ffffff', { map: F.camo(sp.camo, rep || 2), r: 0.75, cc: 0 });
    return X.paint('#ffffff', { map: F.panel(sp.color || '#9aa3ab', 5, rep || 3), r: sp.rough || 0.55 });
  }
  /* body stations from simple numbers (metres). f = 0 at the nose, 1 at the tail */
  function bodyStations(L, u, b) {
    var x0 = L / 2 / u, out = [], nose = b.nose || 0.18, tail = b.tail || 0.62, tr = b.tailR == null ? 0.3 : b.tailR, sq = b.sq || 2.4;
    var fs = [0, nose * 0.12, nose * 0.35, nose * 0.65, nose, (nose + tail) / 2, tail, tail + (1 - tail) * 0.35, tail + (1 - tail) * 0.7, 0.995, 1];
    fs.forEach(function (f) {
      var r;
      if (f <= nose) { var q = f / nose; r = Math.pow(Math.sin(q * PI / 2), b.np || 0.75); r = Math.max(0.03, r); }
      else if (f <= tail) r = 1;
      else { var q2 = (f - tail) / (1 - tail); r = 1 - (1 - tr) * Math.pow(q2, b.tp || 1.2); }
      if (f === 1) r = Math.max(0.02, tr * 0.5);
      var up = f > tail ? (b.up || 0) * Math.pow((f - tail) / (1 - tail), 1.3) : 0;
      var droop = f < nose ? (b.droop || 0) * (1 - f / nose) : 0;
      var hgt = b.H / 2 * r, wid = b.W / 2 * r;
      out.push([x0 - f * L / u, (b.y + up + droop) / u, wid / u, (f > tail && b.up ? hgt * (1 - 0.35 * (f - tail) / (1 - tail)) : hgt) / u, f < nose * 0.4 ? 2 : sq]);
    });
    return out;
  }
  SP.P = function (L, u) { return function (m) { return (L / 2 - m) / u; }; };

  /* ======================= aircraft ======================= */
  SP.plane = function (K, S, sp) {
    var M = K.m, X = H.mil(K); X.u = sp.u || 2;
    var u = X.u, L = sp.L, P = SP.P(L, u), m = function (v) { return v / u; };
    var ac = K.group([0, 0, 0]), pose = K.group([0, 0, 0], { p: ac }), b = K.group([0, 0, 0], { p: pose });
    var skin = paintFor(X, sp), dark = X.paint(sp.dark || '#5b636b', { r: 0.6 }), gl = X.glassDark();
    var bd = sp.body;
    var fus = X.loft(bodyStations(L, u, bd), skin, null, { p: b, seg: 40, n: 60 });
    var rows = fus.loft;
    if (sp.radome) X.loft(bodyStations(L, u, bd).slice(0, 4), X.paint(sp.radome, { r: 0.45 }), null, { p: b, seg: 32, n: 12 });
    /* canopy or cockpit windows */
    var cp = sp.canopy;
    if (cp && cp.bubble) {
      K.ball(1, X.paint(cp.tint || '#9db8c9', { r: 0.05, m: 0.5, cc: 1 }), [P(cp.at + cp.len / 2), m(bd.y + bd.H / 2 * (cp.lift || 0.75)), 0], { p: b, s: [m(cp.len / 2), m(cp.h || 0.6), m(cp.w || bd.W * 0.3)] });
    } else if (cp) {
      var TAU = PI * 2, a0 = cp.a || 0.85;
      X.patch(rows, P(cp.at), P(cp.at + cp.len), PI - a0, PI + a0, gl, { p: b, off: 0.006 });
      X.patch(rows, P(cp.at + cp.len * 0.1), P(cp.at + cp.len * 1.5), 1.75, 2.25, gl, { p: b, off: 0.006 });
      X.patch(rows, P(cp.at + cp.len * 0.1), P(cp.at + cp.len * 1.5), TAU - 2.25, TAU - 1.75, gl, { p: b, off: 0.006 });
    }
    (sp.portholes || []).forEach(function (x) { [1.85, PI * 2 - 1.85].forEach(function (a) { X.patch(rows, P(x - 0.25), P(x + 0.25), a - 0.07, a + 0.07, gl, { p: b, off: 0.006 }); }); });
    /* wings and tail surfaces: {le, c, tle, tc, s, y, dih, t} in metres from the nose */
    function wing(w, mat) {
      if (!w) return null;
      var mesh = X.wings({ le: [P(w.le), m(w.y)], c: m(w.c), t: w.t || 0.1 }, { le: [P(w.tle), m(w.y + (w.dih || 0))], c: m(w.tc), t: (w.t || 0.1) * 0.8 }, m(w.s), mat || skin, { n: w.n || 4, p: b, camber: w.camber || 0 });
      F.planarUV(mesh, 1, 1, 'z');
      return mesh;
    }
    wing(sp.wing); wing(sp.canard); wing(sp.ht); wing(sp.strake);
    if (sp.ellipse) {
      var e = sp.ellipse, secs = [];
      for (var i = -10; i <= 10; i++) { var z = i / 10 * e.s, k = Math.sqrt(Math.max(0, 1 - (z / e.s) * (z / e.s))), c = e.c * k + 0.1; secs.push({ le: [P(e.le + (e.c - c) * 0.3), m(e.y + Math.abs(z) * (e.dih || 0.1)), m(z)], c: m(c), t: 0.12 }); }
      X.foil(secs, skin, null, { p: b });
    }
    (sp.vt || []).forEach(function (v) {
      var g = K.group([0, m(v.y0), m(v.z || 0)], { p: b, rx: v.cant || 0 });
      X.foil([{ le: [P(v.le), 0, 0], c: m(v.c), t: v.t || 0.09 }, { le: [P(v.tle), m(v.h), 0], c: m(v.tc), t: v.t || 0.09 }], skin, null, { p: g, up: 'z' });
    });
    (sp.booms || []).forEach(function (bm) { K.rod([P(bm.from), m(bm.y), m(bm.z)], [P(bm.to), m(bm.y), m(bm.z)], m(bm.r || 0.15), skin, { p: b }); });
    /* intakes */
    var it = sp.intake;
    if (it === 'chin') { X.loft([[P(bd.chinAt || L * 0.3), m(bd.y - bd.H * 0.42), m(bd.W * 0.32), m(bd.H * 0.2), 3.2], [P((bd.chinAt || L * 0.3) + 3), m(bd.y - bd.H * 0.4), m(bd.W * 0.33), m(bd.H * 0.21), 3.2], [P((bd.chinAt || L * 0.3) + 7), m(bd.y - bd.H * 0.3), m(bd.W * 0.12), m(bd.H * 0.08), 2]], skin, null, { p: b, seg: 24, n: 14 }); K.box(0.03, m(bd.H * 0.34), m(bd.W * 0.58), M.black(), [P(bd.chinAt || L * 0.3) + 0.02, m(bd.y - bd.H * 0.42), 0], { p: b, r: 0.02 }); }
    if (it === 'side' || it === 'under2') {
      var ia = bd.sideAt || L * 0.3;
      [-1, 1].forEach(function (s) {
        var zc = it === 'side' ? m(bd.W * 0.5) : m(bd.W * 0.25), yc = it === 'side' ? m(bd.y - bd.H * 0.1) : m(bd.y - bd.H * 0.45);
        X.loft([[P(ia), yc, m(bd.W * 0.17), m(bd.H * 0.3), 3, s * zc], [P(ia + 3), yc, m(bd.W * 0.18), m(bd.H * 0.3), 3, s * zc * 0.95], [P(ia + 7), yc, m(bd.W * 0.06), m(bd.H * 0.1), 2, s * zc * 0.7]], skin, null, { p: b, seg: 24, n: 12 });
        K.box(0.03, m(bd.H * 0.5), m(bd.W * 0.3), M.black(), [P(ia) + 0.02, yc, s * zc], { p: b, r: 0.02 });
      });
    }
    /* jet nozzles at the tail, with afterburner glow */
    var glows = [];
    if (sp.jets) sp.jets.z.forEach(function (z) {
      K.cyl(m(sp.jets.r), m(sp.jets.r * 0.9), m(sp.jets.len || 1.6), M.iron(), [P(L - (sp.jets.len || 1.6) / 2 - (sp.jets.back || 0)), m(sp.jets.y || bd.y), m(z)], { p: b, rz: PI / 2 });
      if (sp.jets.ab) { var g = K.glow([P(L + 0.8), m(sp.jets.y || bd.y), m(z)], '#ffb066', m(sp.jets.r * 5), { p: b }); g.material.opacity = 0; glows.push(g); }
    });
    /* podded jet engines under the wings */
    var puffs = [];
    (sp.pods || []).forEach(function (pd) {
      [-1, 1].forEach(function (s) {
        if (pd.center && s < 0) return;
        var z = pd.center ? 0 : s * pd.z;
        X.loft([[P(pd.at), m(pd.y), m(pd.r * 0.92), m(pd.r * 0.92), 2, m(z)], [P(pd.at + pd.len * 0.15), m(pd.y), m(pd.r), m(pd.r), 2, m(z)], [P(pd.at + pd.len * 0.7), m(pd.y), m(pd.r * 0.9), m(pd.r * 0.9), 2, m(z)], [P(pd.at + pd.len), m(pd.y), m(pd.r * 0.55), m(pd.r * 0.55), 2, m(z)]], skin, null, { p: b, seg: 28, n: 16 });
        K.cyl(m(pd.r * 0.8), m(pd.r * 0.8), 0.02, M.black(), [P(pd.at) + 0.012, m(pd.y), m(z)], { p: b, rz: PI / 2 });
        if (!pd.center) K.box(m(pd.len * 0.5), m(pd.pylon || 1), m(0.25), skin, [P(pd.at + pd.len * 0.45), m(pd.y + pd.r + (pd.pylon || 1) / 2 - 0.2), m(z)], { p: b, r: 0.01 });
        puffs.push([P(pd.at + pd.len + 0.5), m(pd.y), m(z)]);
      });
    });
    /* propellers on nacelles */
    var props = [];
    (sp.props || []).forEach(function (pp) {
      var zs = pp.center ? [0] : [-pp.z, pp.z];
      zs.forEach(function (z) {
        if (!pp.center && !pp.noNacelle) X.loft([[P(pp.at), m(pp.y), m(pp.nr * 0.7), m(pp.nr * 0.7), 2, m(z)], [P(pp.at + 1), m(pp.y), m(pp.nr), m(pp.nr * 1.1), 2.2, m(z)], [P(pp.at + pp.len * 0.7), m(pp.y - 0.1), m(pp.nr), m(pp.nr * 1.15), 2.3, m(z)], [P(pp.at + pp.len), m(pp.y), m(pp.nr * 0.3), m(pp.nr * 0.3), 2, m(z)]], skin, null, { p: b, seg: 28, n: 16 });
        var pr = X.prop(pp.blades || 4, m(pp.r), [P(pp.pusher ? pp.at + pp.len : pp.at) + (pp.pusher ? -0.02 : 0.03), m(pp.y), m(z)], { p: b, paddle: pp.paddle, pitch: pp.pitch || 0.5 });
        if (pp.pusher) pr.rotation.y = PI;
        props.push(pr);
        puffs.push([P(pp.at + pp.len * 0.8), m(pp.y), m(z)]);
      });
    });
    (sp.extra || []).forEach(function (f) { f(K, X, b, P, m, skin, dark); });
    /* landing gear */
    var gr = sp.gear || {}, wheels = [], gears = [];
    var rM = gr.r || 0.4, rN = gr.nr || rM * 0.7;
    var bottom = function (xm) { return bd.y - bd.H / 2; };
    if (gr.none) { gr.fixed = true; }
    if (gr.tail == null && !gr.none) {
      var ng = K.group([0, 0, 0], { p: b });
      K.rod([P(gr.nose), m(rN), 0], [P(gr.nose), m(bottom() + 0.2), 0], m(0.08), M.chrome(), { p: ng });
      (gr.twinNose ? [-1, 1] : [0]).forEach(function (s) { wheels.push(X.wheel(m(rN), m(rN * 0.6), [P(gr.nose), m(rN), m(s * rN * 0.7)], { p: ng })); });
      gears.push({ g: ng, up: m(bd.H * 0.4), hide: true });
    }
    var mg = K.group([0, 0, 0], { p: b }), nT = gr.tandem || 1;
    if (!gr.none) [-1, 1].forEach(function (s) {
      for (var t = 0; t < nT; t++) {
        var x = P(gr.main + t * rM * 2.3);
        wheels.push(X.wheel(m(rM), m(rM * 0.6), [x, m(rM), s * m(gr.track / 2)], { p: mg }));
        if (gr.twin) wheels.push(X.wheel(m(rM), m(rM * 0.6), [x, m(rM), s * m(gr.track / 2 + rM * 0.7)], { p: mg }));
        K.rod([x, m(rM), s * m(gr.track / 2)], [x + (gr.rake || 0), m(gr.legTop || (bottom() + (gr.wingLeg ? bd.H * 0.5 : 0.25))), s * m(gr.track / 2 * (gr.splay || 0.75))], m(0.1), M.chrome(), { p: mg });
      }
    });
    if (gr.pods) [-1, 1].forEach(function (s) { X.loft([[P(gr.main - 3), m(rM * 1.6), 0.02, m(0.2), 2, s * m(gr.track / 2 - 0.1)], [P(gr.main - 1.5), m(rM * 1.7), m(0.55), m(rM * 1.3), 2.6, s * m(gr.track / 2 - 0.1)], [P(gr.main + 3), m(rM * 1.7), m(0.6), m(rM * 1.3), 2.8, s * m(gr.track / 2 - 0.1)], [P(gr.main + 5), m(rM * 1.9), 0.02, m(0.2), 2, s * m(gr.track / 2 - 0.1)]], skin, null, { p: b, seg: 24, n: 16 }); });
    gears.push({ g: mg, up: m(gr.up || rM * 2.2), hide: !gr.pods });
    if (gr.tail != null) X.wheel(m(rM * 0.35), m(rM * 0.25), [P(gr.tail), m(rM * 0.35 + (gr.tailH || 0)), 0], { p: b });
    if (gr.fixed) gears.length = 0;
    /* inside view for transports */
    if (sp.hold) { K.shell(b); SP.hold(K, X, b, sp.hold, P, m); }
    var personAt = sp.person || [P(Math.min(4, L * 0.15)) + m(1.5), m(Math.max(bd.W, 3) / 2 + 1.5)];
    var fl = F.fly(K, X, S, { ac: ac, wheels: wheels, r: m(rM), gear: gears, glow: glows, props: props, propRate: sp.propRate || 32, person: personAt, vr: sp.vr || 8, rotate: sp.rotate || 0.12, bank: sp.bank || 0.3, off: sp.hold ? 1 : 0, ground: sp.ground, puffs: sp.jets || sp.pods ? puffs.slice(0, 4) : [] });
    if (gr.tail != null) {
      var tailUp = Math.atan2(m(bottom() - rM * 0.35 - (gr.tailH || 0)) + 0.0, P(gr.main) - P(gr.tail)) * 0;
      var ang = gr.sit || 0.18;
      pose.position.x = P(gr.main); b.position.x = -P(gr.main);
      K.on(function (S) { var st = S.step - (sp.hold ? 1 : 0); pose.rotation.z = st < 2 ? ang : st === 2 ? ang * (1 - ease(clamp(S.f / 0.45))) : 0; });
    }
    K.label(sp.lab1 || '驾驶舱|Cockpit', [P((cp ? cp.at : 3) + 1), m(bd.y + bd.H / 2 + 0.6), 0], { to: 0 });
    if (props.length) K.label('螺旋桨|Propeller', props[props.length - 1], { from: 1 + (sp.hold ? 1 : 0), to: 1 + (sp.hold ? 1 : 0) });
    return { ac: ac, b: b, X: X, P: P, m: m, rows: rows, skin: skin, props: props };
  };
  /* a generic cargo hold: floor, frames, side seats, pallets and one person (only seen in the inside view) */
  SP.hold = function (K, X, b, h, P, m) {
    var M = K.m, ins = K.group(null, { p: b });
    var x0 = P(h.from), x1 = P(h.to), y = m(h.y), w = m(h.w), hh = m(h.h), len = x0 - x1, cx = (x0 + x1) / 2;
    var floorM = M.metal('#5b6168', { roughness: 0.6 });
    K.box(len, 0.03, w, floorM, [cx, y, 0], { p: ins, r: 0.005 });
    for (var r = 0; r <= 10; r++) K.torus(w / 2, 0.012, M.metal('#8b939b'), [x0 - r * len / 10, y + hh * 0.45, 0], { p: ins, arc: PI }).rotation.set(0, PI / 2, 0);
    var red = M.fabric(h.seat || '#b8342f');
    [-1, 1].forEach(function (s) {
      for (var q = 0; q < 8; q++) { var sx = x0 - 0.1 - q * len * 0.055; K.box(len * 0.045, 0.012, w * 0.14, red, [sx, y + hh * 0.17, s * w * 0.4], { p: ins, r: 0.004 }); K.box(len * 0.045, hh * 0.22, 0.012, red, [sx, y + hh * 0.3, s * w * 0.48], { p: ins, r: 0.003 }); }
    });
    var brown = M.matte('#b98a55'), blue = M.plastic('#3d7fc4');
    var pal = Math.max(1, Math.round(len * 0.45 / (w * 0.9)));
    for (var i = 0; i < pal; i++) {
      var px = x1 + w * 0.6 + i * w * 0.95;
      K.box(w * 0.85, 0.03, w * 0.7, M.metal('#c5cbd1'), [px, y + 0.03, 0], { p: ins, r: 0.008 });
      for (var a = 0; a < 3; a++) for (var c = 0; c < 2; c++) K.box(w * 0.26, hh * 0.25, w * 0.32, (a + c + i) % 3 ? brown : blue, [px - w * 0.27 + a * w * 0.27, y + hh * 0.16, -w * 0.17 + c * w * 0.34], { p: ins, r: 0.01 });
    }
    var X2 = H.mil(K); X2.u = X.u; X2.person([cx, y, 0], { p: ins, kind: 'crew', ry: PI / 2 });
    K.onlyXray(ins);
    K.label('货舱座椅|Cargo hold seats', [x0 - len * 0.2, y + hh * 0.4, w * 0.45], { from: 1, to: 1, xray: true });
    K.label('货盘|Pallets', [x1 + w * 0.6, y + hh * 0.5, 0], { from: 1, to: 1, xray: true });
  };

  /* ======================= helicopters ======================= */
  SP.heli = function (K, S, sp) {
    var M = K.m, X = H.mil(K); X.u = sp.u || 2;
    var u = X.u, L = sp.L, P = SP.P(L, u), m = function (v) { return v / u; };
    var ac = K.group([0, 0, 0]), b = K.group(null, { p: ac });
    var skin = paintFor(X, sp, 3), dark = X.paint('#2b2f2c', { r: 0.6 }), gl = X.glassDark();
    var cab = sp.cab || 0.45, y = sp.y || sp.H / 2 + 0.5;
    var st = [[P(0), m(y - sp.H * 0.1), 0.01, 0.01, 2], [P(0.4), m(y - sp.H * 0.05), m(sp.W * 0.3), m(sp.H * 0.3), 2], [P(1.4), m(y), m(sp.W * 0.47), m(sp.H * 0.45), 2.4], [P(L * cab * 0.5), m(y), m(sp.W / 2), m(sp.H / 2), sp.sq || 3], [P(L * cab), m(y + 0.05), m(sp.W / 2 * 0.97), m(sp.H / 2 * 0.95), sp.sq || 3], [P(L * cab + 1.6), m(y + sp.H * 0.22), m(sp.boom * 1.4), m(sp.boom * 1.5), 2.2], [P(L * 0.85), m(y + sp.H * 0.3), m(sp.boom), m(sp.boom * 1.1), 2], [P(L - 0.2), m(y + sp.H * 0.32), m(sp.boom * 0.8), m(sp.boom * 0.85), 2], [P(L), m(y + sp.H * 0.32), m(sp.boom * 0.3), m(sp.boom * 0.3), 2]];
    if (sp.box) st = [[P(0), m(y), 0.01, 0.01, 2], [P(0.6), m(y), m(sp.W * 0.4), m(sp.H * 0.4), 2.4], [P(2), m(y), m(sp.W / 2), m(sp.H / 2), 3.5], [P(L - 3), m(y + 0.1), m(sp.W / 2), m(sp.H / 2), 3.5], [P(L - 0.8), m(y + 0.5), m(sp.W * 0.4), m(sp.H * 0.3), 3], [P(L), m(y + 0.7), m(sp.W * 0.2), m(sp.H * 0.15), 2]];
    var fus = X.loft(st, skin, null, { p: b, seg: 40, n: 60 }), rows = fus.loft;
    X.patch(rows, P(0.5), P(1.6), PI - 0.95, PI + 0.95, gl, { p: b, off: 0.006 });
    [1, -1].forEach(function (s) { var a0 = s > 0 ? 1.55 : 2 * PI - 2.3, a1 = s > 0 ? 2.3 : 2 * PI - 1.55; X.patch(rows, P(1.5), P(2.6), a0, a1, gl, { p: b, off: 0.006 }); if (!sp.tandemSeat) X.patch(rows, P(3.2), P(4.2), a0 + 0.05, a1 - 0.25, gl, { p: b, off: 0.006 }); });
    if (sp.tandemSeat) K.ball(1, X.paint('#9db8c9', { r: 0.05, m: 0.5, cc: 1 }), [P(2.4), m(y + sp.H * 0.4), 0], { p: b, s: [m(2.2), m(0.6), m(sp.W * 0.38)] });
    /* engine housing on top */
    X.loft([[P(L * cab * 0.35), m(y + sp.H / 2), 0.02, 0.02, 2], [P(L * cab * 0.45), m(y + sp.H / 2 + 0.25), m(sp.W * 0.3), m(0.35), 2.6], [P(L * cab * 1.05), m(y + sp.H / 2 + 0.25), m(sp.W * 0.32), m(0.4), 2.8], [P(L * cab * 1.2), m(y + sp.H / 2), 0.02, 0.02, 2]], skin, null, { p: b, seg: 24, n: 16 });
    var rotors = [], blurs = [], top = y + sp.H / 2 + 0.55;
    var mkRotor = function (x, yy, R, n, dir) { K.cyl(m(0.18), m(0.24), m(yy - top + 0.6), dark, [P(x), m((yy + top) / 2), 0], { p: b }); var r = F.rotor(K, X, n, m(R), m(sp.chord || 0.55), dark, [P(x), m(yy), 0], { p: b }); rotors.push({ g: r, dir: dir }); blurs.push(r.blur); return r; };
    if (sp.tandem) { mkRotor(sp.tandem[0], top + 0.9, sp.R, sp.n || 3, 1); mkRotor(sp.tandem[1], top + 2.0, sp.R, sp.n || 3, -1); K.box(m(3), m(2), m(1.2), skin, [P(sp.tandem[1]), m(top + 0.9), 0], { p: b, r: 0.05 }); }
    else if (sp.coax) { mkRotor(L * cab * 0.75, top + 0.6, sp.R, sp.n || 3, 1); mkRotor(L * cab * 0.75, top + 1.6, sp.R, sp.n || 3, -1); }
    else mkRotor(sp.mast || L * cab * 0.75, top + 0.5, sp.R, sp.n || 4, 1);
    /* tail: fin and tail rotor or fenestron, tailplane */
    if (!sp.tandem) {
      X.foil([{ le: [P(L - 1.6), m(y + sp.H * 0.3), 0], c: m(1.6), t: 0.14 }, { le: [P(L - 0.6), m(y + sp.H * 0.3 + (sp.fin || 2)), 0], c: m(1.0), t: 0.12 }], skin, null, { p: b, up: 'z' });
      if (!sp.coax) {
        if (sp.fenestron) { K.torus(m(0.55), m(0.12), skin, [P(L - 0.9), m(y + sp.H * 0.3 + 0.8), 0], { p: b }); var fr = F.rotor(K, X, 8, m(0.5), m(0.12), dark, [0, 0, 0], { p: K.group([P(L - 0.9), m(y + sp.H * 0.3 + 0.8), 0], { p: b, rx: PI / 2 }) }); fr.blur.visible = false; rotors.push({ g: fr, dir: 3 }); }
        else { var tg = K.group([P(L - 0.4), m(y + sp.H * 0.3 + (sp.fin || 2) * 0.75), m(0.4)], { p: b, rx: PI / 2 }); var tr = F.rotor(K, X, sp.tn || 4, m(sp.tr || 1.4), m(0.25), dark, [0, 0, 0], { p: tg }); tr.blur.visible = false; rotors.push({ g: tr, dir: 3.5 }); }
      }
      X.wings({ le: [P(L - 2.6), m(y + sp.H * 0.3)], c: m(0.8), t: 0.1 }, { le: [P(L - 2.4), m(y + sp.H * 0.3)], c: m(0.6), t: 0.1 }, m(sp.stab || 1.6), skin, { n: 2, p: b });
    }
    if (sp.stubs) X.wings({ le: [P(L * cab * 0.75), m(y - 0.1)], c: m(1.1), t: 0.14 }, { le: [P(L * cab * 0.8), m(y - 0.2)], c: m(0.8), t: 0.12 }, m(sp.W / 2 + 1.4), skin, { n: 2, p: b });
    /* landing gear: wheels or skids */
    if (sp.skids) [-1, 1].forEach(function (s) { K.rod([P(0.8), m(0.08), s * m(sp.W * 0.55)], [P(L * cab + 0.4), m(0.08), s * m(sp.W * 0.55)], m(0.07), M.iron(), { p: b }); [0.35, 0.8].forEach(function (f) { K.rod([P(L * cab * f), m(0.08), s * m(sp.W * 0.55)], [P(L * cab * f), m(y - sp.H / 2 + 0.1), s * m(sp.W * 0.35)], m(0.06), M.iron(), { p: b }); }); });
    else {
      var gw = sp.wheels || [[1.4, 0, 0.35], [L * cab * 0.85, sp.W * 0.55, 0.45]];
      gw.forEach(function (w) { (w[1] ? [-1, 1] : [0]).forEach(function (s) { X.wheel(m(w[2]), m(w[2] * 0.6), [P(w[0]), m(w[2]), s * m(w[1])], { p: b }); K.rod([P(w[0]), m(w[2]), s * m(w[1])], [P(w[0]), m(y - sp.H / 2 + 0.15), s * m(Math.min(w[1], sp.W * 0.35))], m(0.07), M.iron(), { p: b }); }); });
    }
    (sp.extra || []).forEach(function (f) { f(K, X, b, P, m, skin, dark); });
    F.heli(K, X, S, { ac: ac, rotors: rotors, blurs: blurs, person: sp.person || [P(1) + m(1.6), m(sp.W / 2 + 1.6)] });
    K.label('旋翼|Rotor', [P(sp.mast || L * 0.35), m(top + 0.8), m(sp.R * 0.6)], { to: 1 });
    return { b: b, X: X, P: P, m: m };
  };

  /* ======================= ground vehicles ======================= */
  SP.veh = function (K, S, sp) {
    var M = K.m, X = H.mil(K); X.u = 1;
    var root = K.group([0, 0, 0]), body = K.group(null, { p: root });
    var skin = paintFor(X, sp, 2), plain = X.paint(sp.plain || (sp.camo ? sp.camo[0] : sp.color) || '#56613f', { r: 0.8, cc: 0 }), dark = X.paint('#2a2d28', { r: 0.8, cc: 0 });
    var L = sp.L, W = sp.W, Hh = sp.H, c = sp.clear || 0.45, hl = L / 2, fs = sp.front == null ? 1.0 : sp.front, rs = sp.rear == null ? 0.3 : sp.rear;
    var prof = sp.profile || [[hl, c + (Hh - c) * (sp.noseH || 0.45)], [hl - fs, Hh], [-hl + rs, Hh], [-hl, Hh - 0.3], [-hl, c + 0.2], [-hl + 0.3, c], [hl - 0.5, c]];
    if (!sp.noHull) K.extrude(prof, sp.tracked ? W * 0.72 : W, skin, [sp.hullX || 0, 0, 0], { p: body, bevel: 0.05 });
    var wheels = [], tracks = [];
    if (sp.tracked) {
      var tw = W * 0.14, n = sp.n || 6, r = sp.r || 0.33, span = L * (sp.wspan || 0.82);
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < n; i++) { var w = X.wheel(r, tw * 0.8, [span / 2 - i * span / (n - 1), r + 0.05, s * (W / 2 - tw / 2)], { p: body, hub: plain }); w.r = r; wheels.push(w); }
        var rl = span + r * 1.6;
        tracks.push(F.track(K, X, rl, r * 2.3, tw, [0, r + 0.08, s * (W / 2 - tw / 2)], { p: body }));
        if (sp.skirt) K.box(rl * 0.98, r * 1.3, 0.05, skin, [0, r * 2.1, s * (W / 2 + 0.02)], { p: body, r: 0.02 });
        K.box(rl * 0.98, 0.05, tw, plain, [0, r * 2.5, s * (W / 2 - tw / 2)], { p: body, r: 0.01 });
      });
    } else if (sp.wheels) {
      sp.wheels.forEach(function (x) { [-1, 1].forEach(function (s) { var r = sp.r || 0.5, w = X.wheel(r, r * 0.7, [x, r, s * (W / 2 - r * 0.3)], { p: body, hub: plain }); w.r = r; wheels.push(w); }); });
    }
    /* truck cab */
    if (sp.cab) {
      var cb = sp.cab;
      K.box(cb.l, cb.h, W * 0.95, skin, [cb.x, c + cb.h / 2 + 0.15, 0], { p: body, r: 0.1 });
      K.box(0.04, cb.h * 0.35, W * 0.8, X.glassDark(), [cb.x + cb.l / 2 + 0.01, c + cb.h * 0.75 + 0.15, 0], { p: body, r: 0, rz: cb.rake || -0.15 });
      [-1, 1].forEach(function (s) { K.box(cb.l * 0.45, cb.h * 0.3, 0.03, X.glassDark(), [cb.x + cb.l * 0.15, c + cb.h * 0.75 + 0.15, s * W * 0.48], { p: body, r: 0 }); });
      if (cb.hood) K.box(cb.hood, cb.h * 0.55, W * 0.85, skin, [cb.x + cb.l / 2 + cb.hood / 2, c + cb.h * 0.35 + 0.15, 0], { p: body, r: 0.08 });
      K.box(L, 0.25, W * 0.7, plain, [0, c + 0.05, 0], { p: body, r: 0.03 });
    }
    if (sp.bed) {
      var bb = sp.bed;
      K.box(bb.l, 0.15, W, plain, [bb.x, c + 0.35, 0], { p: body, r: 0.03 });
      if (bb.canvas) K.box(bb.l, bb.h, W * 0.98, M.fabric(bb.canvas), [bb.x, c + 0.45 + bb.h / 2, 0], { p: body, r: 0.15 });
      else[-1, 1].forEach(function (s) { K.box(bb.l, 0.5, 0.06, plain, [bb.x, c + 0.65, s * W / 2], { p: body, r: 0.02 }); });
    }
    /* turret with gun (outside only) */
    var tur = null;
    if (sp.turret) {
      var t = sp.turret; tur = K.group([t.x || 0, Hh, 0], { p: body });
      if (t.shape === 'round') { K.lathe([[t.w / 2, 0], [t.w / 2, t.h * 0.5], [t.w * 0.4, t.h], [0.01, t.h]], skin, [0, 0, 0], { p: tur, seg: 28 }).scale.set(t.l / t.w, 1, 1); }
      else if (t.shape === 'wedge') K.extrude([[t.l * 0.35, t.w / 2], [-t.l * 0.5, t.w / 2], [-t.l * 0.6, t.w * 0.38], [-t.l * 0.6, -t.w * 0.38], [-t.l * 0.5, -t.w / 2], [t.l * 0.35, -t.w / 2], [t.l * 0.62, -t.w * 0.1], [t.l * 0.62, t.w * 0.1]], t.h, skin, [0, t.h / 2, 0], { p: tur, rx: -PI / 2, bevel: 0.04 });
      else if (t.shape === 'dome') K.ball(t.w / 2, skin, [0, 0, 0], { p: tur, s: [t.l / t.w, t.h / (t.w / 2), 1] });
      else K.box(t.l, t.h, t.w, skin, [0, t.h / 2, 0], { p: tur, r: Math.min(0.15, t.h * 0.2) });
      if (t.gun) { K.box(0.45, t.h * 0.55, t.gun.mw || 0.6, plain, [t.l * 0.5, t.h * 0.5, 0], { p: tur, r: 0.05 }); K.rod([t.l * 0.5, t.h * 0.5, 0], [t.l * 0.5 + t.gun.len, t.h * 0.5 + (t.gun.up || 0), 0], t.gun.r, plain, { p: tur }); if (t.gun.sleeve) K.cyl(t.gun.r * 1.35, t.gun.r * 1.35, t.gun.len * 0.18, plain, [t.l * 0.5 + t.gun.len * 0.45, t.h * 0.5 + (t.gun.up || 0) * 0.45, 0], { p: tur, rz: PI / 2 - Math.atan2(t.gun.up || 0, t.gun.len) }); }
      K.box(0.35, 0.3, 0.35, plain, [-t.l * 0.15, t.h + 0.15, t.w * 0.22], { p: tur, r: 0.04 });
      if (t.bustle) K.box(t.l * 0.25, t.h * 0.7, t.w * 0.85, plain, [-t.l * 0.65, t.h * 0.4, 0], { p: tur, r: 0.05 });
    }
    var parts = { body: body, root: root, P: function (v) { return v; }, X: X, skin: skin, plain: plain, dark: dark, tur: tur };
    (sp.extra || []).forEach(function (f) { f(K, X, body, parts); });
    [-1, 1].forEach(function (s) { K.led([hl + 0.02, c + (Hh - c) * 0.45, s * W * 0.38], '#fff2c0', 0.06, { p: body }); });
    F.drive(K, X, S, { root: root, body: body, wheels: wheels, track: tracks.length ? function (d) { tracks.forEach(function (tt) { tt.set(d); }); } : null, turret: sp.turretTurn === false ? null : tur, exhaust: [[-hl - 0.05, Hh * 0.75, W * 0.3]], person: sp.person || [hl + 0.8, W / 2 + 1.1], rear: -hl - 0.3, width: W, r: sp.r || 0.5, update: sp.update ? function (S) { sp.update(S, parts); } : null });
    if (tur && sp.turret.gun) K.label(sp.gunLabel || '炮塔（外观）|Turret (outside)', [sp.turret.x || 0, Hh + sp.turret.h + 0.5, 0], { to: 0 });
    K.label(sp.tracked ? '履带|Tracks' : '车轮|Wheels', [0, (sp.r || 0.4) + 0.1, W / 2 + 0.2], { from: 2, to: 2 });
    return parts;
  };

  /* ======================= surface ships ======================= */
  SP.ship = function (K, S, sp) {
    var M = K.m, X = H.mil(K); X.u = sp.u || 10;
    var u = X.u, L = sp.L, P = SP.P(L, u), m = function (v) { return v / u; };
    var root = K.group([0, 0, 0]), ship = K.group(null, { p: root });
    var grey = X.paint('#ffffff', { map: F.panel(sp.color || '#a6adb2', 5, 4), r: 0.6 }), dgrey = X.paint(sp.dark || '#7e868c', { r: 0.6 }), deckM = X.paint(sp.deck || '#6f767b', { r: 0.85, cc: 0 }), hullC = sp.hull ? X.paint(sp.hull, { r: 0.6 }) : grey;
    var B = sp.B / 2, fb = sp.fb || L * 0.075, dr = sp.draft || L * 0.035, dy = fb;
    var hs = [[P(0), m(dy * 0.85), 0.01, m(fb * 0.3), 2], [P(L * 0.05), m(dy * 0.5), m(B * 0.4), m((fb + dr) * 0.5), 2.1], [P(L * 0.18), m(dy * 0.35 - dr * 0.4), m(B * 0.85), m((fb + dr) * 0.6), 2.6], [P(L * 0.4), m(dy * 0.3 - dr * 0.4), m(B), m((fb + dr) * 0.62), sp.sq || 3], [P(L * 0.8), m(dy * 0.35 - dr * 0.4), m(B * 0.98), m((fb + dr) * 0.55), sp.sq || 3.6], [P(L), m(dy * 0.5 - dr * 0.2), m(B * (sp.transom || 0.9)), m((fb + dr) * 0.4), 4]];
    X.loft(hs, hullC, null, { p: ship, seg: 40, n: 50 });
    var deckY = m(fb);
    if (!sp.carrier) X.loft([[P(0), deckY, 0.01, 0.01, 2], [P(L * 0.08), deckY, m(B * 0.5), 0.01, 2.2], [P(L * 0.25), deckY, m(B * 0.92), 0.01, 3], [P(L), deckY, m(B * 0.9), 0.01, 4]], deckM, null, { p: ship, seg: 24, n: 30 });
    if (sp.boot !== false) K.box(m(L * 0.98), m(0.6), 0.02, X.paint(sp.bootC || '#2b2f33'), [0, 0.0, m(B)], { p: ship, r: 0 });
    /* flat-top carriers */
    if (sp.carrier) {
      var cr = sp.carrier;
      K.extrude([[P(0) - 0.1, m(B * 0.3)], [P(L * 0.12), m(cr.w / 2)], [P(L), m(cr.w / 2)], [P(L), -m(cr.w / 2 - (cr.angled ? cr.w * 0.25 : 0))], [P(L * 0.12), -m(cr.w / 2)], [P(0) - 0.1, -m(B * 0.3)]], m(1.2), deckM, [0, deckY + m(0.6), 0], { p: ship, rx: -PI / 2, bevel: 0.01 });
      K.box(m(L * 0.85), 0.012, m(0.6), X.paint('#e8e4d4'), [0, deckY + m(1.25), 0], { p: ship, r: 0 });
      if (cr.ski) K.extrude([[0, 0], [m(25), 0], [0, m(6)]], m(cr.w * 0.4), grey, [P(0) - m(25) + 0.2, deckY + m(1.2), -m(cr.w * 0.15)], { p: ship, ry: 0, bevel: 0.01 });
      (cr.islands || []).forEach(function (is) { K.box(m(is[1] - is[0]), m(is[3]), m(is[2]), grey, [P((is[0] + is[1]) / 2), deckY + m(1.2 + is[3] / 2), m(is[4])], { p: ship, r: 0.02 }); K.box(m(3), m(is[3] * 0.4), m(3), dgrey, [P((is[0] + is[1]) / 2), deckY + m(1.2 + is[3] * 1.15), m(is[4])], { p: ship, r: 0.02 }); });
      (cr.planes || []).forEach(function (pl) { var g = K.group([P(pl[0]), deckY + m(1.6), m(pl[1])], { p: ship, ry: pl[2] || 0 }); K.box(m(14), m(1.6), m(2), dgrey, [0, 0, 0], { p: g, r: 0.02 }); K.box(m(4), m(0.3), m(11), dgrey, [m(1), 0, 0], { p: g, r: 0.01 }); K.box(m(2.5), m(2.5), m(0.3), dgrey, [m(-6), m(1), 0], { p: g, r: 0.01 }); });
    }
    /* superstructure blocks: [from, to (m from bow), width, height, base height above deck] */
    (sp.blocks || []).forEach(function (bk) { K.box(m(bk[1] - bk[0]), m(bk[3]), m(bk[2]), bk[5] ? X.paint(bk[5]) : grey, [P((bk[0] + bk[1]) / 2), deckY + m((bk[4] || 0) + bk[3] / 2), m(bk[6] || 0)], { p: ship, r: 0.02 }); });
    if (sp.bridge) K.box(0.02, m(1.2), m(sp.bridge[1] * 0.9), X.glassDark(), [P(sp.bridge[0]) + 0.012, deckY + m(sp.bridge[2]), 0], { p: ship, r: 0 });
    var radars = [];
    (sp.masts || []).forEach(function (ms) { K.lathe([[m(ms[2]), 0], [m(ms[2] * 0.7), m(ms[1] * 0.6)], [m(ms[2] * 0.3), m(ms[1])], [0.005, m(ms[1] * 1.02)]], dgrey, [P(ms[0]), deckY + m(ms[3] || 0), 0], { p: ship, seg: ms[4] || 8 }); var rd = K.group([P(ms[0]), deckY + m((ms[3] || 0) + ms[1] * 0.8), 0], { p: ship }); K.box(m(0.6), m(1.0), m(4), dgrey, [0, 0, 0], { p: rd, r: 0.01 }); radars.push(rd); });
    (sp.funnels || []).forEach(function (fn) { K.box(m(fn[1]), m(fn[2]), m(fn[3] || fn[1] * 0.8), dgrey, [P(fn[0]), deckY + m((fn[4] || 0) + fn[2] / 2), 0], { p: ship, r: 0.03 }); });
    (sp.guns || []).forEach(function (gn) { var g = K.group([P(gn[0]), deckY + m(gn[2] || 0), 0], { p: ship }); K.ball(m(gn[1]), grey, [0, 0, 0], { p: g, s: [1.2, 0.6, 1] }); K.rod([0, m(gn[1] * 0.4), 0], [m(gn[1] * 3.2), m(gn[1] * 0.55), 0], m(gn[1] * 0.12), dgrey, { p: g }); });
    (sp.vls || []).forEach(function (v) { K.box(m(v[1]), 0.01, m(v[2]), X.paint('#5c6369'), [P(v[0]), deckY + 0.006, 0], { p: ship, r: 0 }); });
    if (sp.helideck) { K.cyl(m(5), m(5), 0.008, X.paint('#f2f0e6', { r: 0.9 }), [P(L - sp.helideck), deckY + 0.004, 0], { p: ship, cast: false }); K.cyl(m(4.5), m(4.5), 0.01, deckM, [P(L - sp.helideck), deckY + 0.006, 0], { p: ship, cast: false }); }
    (sp.boats || []).forEach(function (bt) { [-1, 1].forEach(function (s) { K.box(m(7), m(2), m(2.6), X.paint(bt[2] || '#e8e6df'), [P(bt[0]), deckY + m(bt[1]), s * m(B * 0.85)], { p: ship, r: 0.05 }); }); });
    /* sailing ships: masts with square sails */
    var sails = [];
    (sp.sails || []).forEach(function (sl) {
      K.cyl(m(0.35), m(0.5), m(sl[1]), M.wood('#8a5a2b'), [P(sl[0]), deckY + m(sl[1] / 2), 0], { p: ship });
      for (var k = 0; k < sl[2]; k++) { var w = m(sl[3] * (1 - k * 0.18)), hgt = m(sl[1] / (sl[2] + 1)); var sg = K.group([P(sl[0]) + 0.05, deckY + m(sl[1] * 0.18) + k * hgt * 1.05 + hgt / 2, 0], { p: ship }); var cloth = K.box(0.02, hgt * 0.95, w, M.fabric('#f1ece0'), [0, 0, 0], { p: sg, r: 0 }); K.rod([0, hgt / 2, -w / 2 - 0.03], [0, hgt / 2, w / 2 + 0.03], m(0.15), M.wood('#7a4a20'), { p: sg }); sails.push(sg); }
    });
    if (sp.bowsprit) K.rod([P(0), deckY + m(1), 0], [P(-sp.bowsprit), deckY + m(sp.bowsprit * 0.35), 0], m(0.3), M.wood('#7a4a20'), { p: ship });
    if (sp.ports) for (var q = 0; q < sp.ports[0]; q++) [-1, 1].forEach(function (s) { K.box(m(0.8), m(0.8), 0.02, X.paint('#1a1a1a'), [P(L * 0.15 + q * L * 0.7 / sp.ports[0]), deckY - m(sp.ports[1]), s * m(B * 0.99)], { p: ship, r: 0 }); });
    if (sp.stripe) K.box(m(L * 0.9), m(1.2), 0.02, X.paint(sp.stripe), [0, deckY - m(fb * 0.35), m(B * 1.0)], { p: ship, r: 0 });
    (sp.extra || []).forEach(function (f) { f(K, X, ship, P, m, grey, dgrey, deckY); });
    var hp = F.sail(K, X, S, { root: root, ship: ship, beam: m(sp.B), bow: P(0), stern: P(L), sway: sp.sway || 1, person: [P(L * 0.25), 0], foam: sp.foam || 1.3, update: function (S, spd) { radars.forEach(function (r) { r.rotation.y += S.dt * (S.on ? 2.5 : 0); }); sails.forEach(function (sg, i) { sg.rotation.y = S.on ? 0.25 + Math.sin(S.t * 0.7 + i) * 0.04 : 0.1; }); } });
    K.label(sp.lab || '舰桥|Bridge', [P(sp.bridge ? sp.bridge[0] : L * 0.3), deckY + m(10), 0], { to: 0 });
    return { ship: ship, X: X, P: P, m: m, deckY: deckY };
  };

  /* ======================= submarines ======================= */
  SP.sub = function (K, S, sp) {
    var M = K.m, X = H.mil(K); X.u = sp.u || 8;
    var u = X.u, L = sp.L, P = SP.P(L, u), m = function (v) { return v / u; }, R = sp.D / 2;
    var root = K.group([0, 0, 0]), ship = K.group(null, { p: root }), sub = K.group([0, 0, 0], { p: ship });
    var hullM = X.paint(sp.color || '#2a2e33', { r: 0.75, m: 0.2, cc: 0 }), dark = X.paint('#1d2024', { r: 0.8, cc: 0 });
    var yc = m(R * 0.3);
    X.loft([[P(0), yc, 0.01, 0.01, 2], [P(L * 0.03), yc, m(R * 0.55), m(R * 0.55), 2], [P(L * 0.1), yc, m(R * 0.92), m(R * 0.92), 2], [P(L * 0.2), yc, m(R), m(R), 2], [P(L * 0.68), yc, m(R), m(R), 2], [P(L * 0.85), yc, m(R * 0.7), m(R * 0.7), 2], [P(L * 0.97), yc, m(R * 0.25), m(R * 0.25), 2], [P(L), yc, m(R * 0.08), m(R * 0.08), 2]], hullM, null, { p: sub, seg: 40, n: 50 });
    var sl = sp.sail;
    K.box(m(sl.len), m(sl.h), m(sl.w || R * 0.5), hullM, [P(sl.at + sl.len / 2), yc + m(R + sl.h / 2 - 0.3), 0], { p: sub, r: m(Math.min(sl.len, sl.h) * 0.25) });
    if (sl.planes) X.wings({ le: [P(sl.at + 0.5), yc + m(R + sl.h * 0.65)], c: m(2.2), t: 0.12 }, { le: [P(sl.at + 0.8), yc + m(R + sl.h * 0.65)], c: m(1.6), t: 0.1 }, m(sl.planes), hullM, { n: 2, p: sub });
    if (sp.bowPlanes) X.wings({ le: [P(L * 0.12), yc], c: m(2.2), t: 0.12 }, { le: [P(L * 0.13), yc], c: m(1.6), t: 0.1 }, m(R + 2.5), hullM, { n: 2, p: sub });
    var tx = P(L * 0.9), span = m(R * 0.8 + 2.4);
    if (sp.tail === 'x') [PI / 4, -PI / 4].forEach(function (a) { var g = K.group([tx, yc, 0], { p: sub, rx: a }); X.wings({ le: [0, 0], c: m(3), t: 0.1 }, { le: [-m(0.6), 0], c: m(2), t: 0.1 }, span, hullM, { n: 2, p: g }); });
    else { var g1 = K.group([tx, yc, 0], { p: sub }); X.wings({ le: [0, 0], c: m(3), t: 0.1 }, { le: [-m(0.6), 0], c: m(2), t: 0.1 }, span, hullM, { n: 2, p: g1 }); var g2 = K.group([tx, yc, 0], { p: sub, rx: PI / 2 }); X.wings({ le: [0, 0], c: m(3), t: 0.1 }, { le: [-m(0.6), 0], c: m(2), t: 0.1 }, span, hullM, { n: 2, p: g2 }); }
    var pr = null;
    if (sp.pumpjet) K.cyl(m(R * 0.4), m(R * 0.35), m(2.5), hullM, [P(L) + m(0.5), yc, 0], { p: sub, rz: PI / 2 });
    else { pr = X.prop(7, m(R * 0.55), [P(L) - m(0.2), yc, 0], { p: sub, mat: X.paint('#8c6a3a', { m: 0.8, r: 0.35 }), paddle: true, pitch: 0.9 }); pr.rotation.y = PI; }
    var seaMat = null;
    F.sail(K, X, S, { root: root, ship: ship, beam: m(sp.D), bow: P(0), stern: P(L), sway: 0.5, person: [P(L * 0.3), 0], foam: 0.8, update: function (S) {
      if (!seaMat) K.root.traverse(function (o) { if (!seaMat && o.isMesh && o.material && o.material.map && o.material.roughness === 0.18) seaMat = o.material; });
      var dv = S.step === 3 ? ease(clamp((S.f - 0.1) / 0.6)) : 0;
      sub.position.y = -m(sp.D * 2) * dv; sub.rotation.z = -0.06 * Math.sin(dv * PI);
      if (pr) pr.spin(S.on ? 6 + 2 * S.v : 0, S.dt);
      if (seaMat) { seaMat.transparent = dv > 0.01; seaMat.opacity = 1 - 0.45 * dv; seaMat.depthWrite = dv < 0.01; }
    } });
    K.label('指挥台围壳|Sail', [P(sl.at + sl.len / 2), yc + m(R + sl.h + 1), 0.2], { to: 1 });
    return { sub: sub };
  };

  /* ======================= satellites ======================= */
  SP.sat = function (K, S, sp) {
    var M = K.m, X = H.mil(K); X.u = 1;
    var sat = K.group([0, 0, 0]);
    var bus = sp.foil === 'white' ? X.paint('#e9ecef', { r: 0.5 }) : sp.foil === 'silver' ? new T.MeshPhysicalMaterial({ color: '#cfd5db', roughness: 0.25, metalness: 0.9 }) : new T.MeshPhysicalMaterial({ color: '#d8a845', roughness: 0.32, metalness: 0.9, clearcoat: 0.4 });
    var white = X.paint('#e9ecef', { r: 0.5 });
    var bw = sp.bus[0], bh = sp.bus[1], bd = sp.bus[2];
    if (sp.cyl) K.cyl(bw / 2, bw / 2, bh, bus, [0, bh / 2, 0], { p: sat, seg: 24 });
    else K.box(bw, bh, bd, bus, [0, bh / 2, 0], { p: sat, r: 0.04 });
    var cellTex = (function () { var c = document.createElement('canvas'); c.width = 128; c.height = 128; var g = c.getContext('2d'); g.fillStyle = sp.cell || '#1b2a55'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#7c8fb8'; for (var k = 0; k < 128; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); } var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 3); return t; })();
    var cell = new T.MeshPhysicalMaterial({ map: cellTex, roughness: 0.25, metalness: 0.5, clearcoat: 1 });
    var wings = [];
    if (sp.panels) [-1, 1].forEach(function (s) {
      var pn = sp.panels, arm = K.group([0, bh * 0.55, s * bd / 2], { p: sat }), ps = [];
      K.rod([0, 0, 0], [0, 0, s * 0.5], 0.035, white, { p: arm });
      for (var k = 0; k < pn.n; k++) { var pg = K.group([0, 0, s * 0.5], { p: arm }); K.box(0.04, pn.h, pn.w, cell, [0, 0, s * pn.w / 2], { p: pg, r: 0.01 }); ps.push(pg); }
      wings.push({ s: s, ps: ps, w: pn.w });
    });
    if (sp.sar) K.box(sp.sar[0], 0.08, sp.sar[1], X.paint('#d9dde1'), [0, bh + 0.3, 0], { p: sat, r: 0.02 });
    (sp.dishes || []).forEach(function (d) { var g = K.group([d[1], d[2], d[3]], { p: sat, rz: d[4] || 0 }); K.lathe([[0.01, 0], [d[0] * 0.5, d[0] * 0.1], [d[0], d[0] * 0.35]], white, [0, 0, 0], { p: g, seg: 32 }); K.rod([0, 0, 0], [0, d[0] * 0.8, 0], 0.02, white, { p: g }); });
    (sp.horns || []).forEach(function (h) { K.cyl(0.04, 0.12, 0.3, white, [h[0], h[1], h[2]], { p: sat, rx: PI }); });
    (sp.rods || []).forEach(function (r) { K.rod(r[0], r[1], 0.015, M.chrome(), { p: sat }); });
    (sp.extra || []).forEach(function (f) { f(K, X, sat, bus, white); });
    F.orbit(K, X, S, { sat: sat, standY: sp.standY || 0.5, person: sp.person || [bw / 2 + 1.2, 1.4], update: function (S) {
      var open = S.step === 2 ? ease(clamp(S.f * 1.6)) : S.step >= 3 ? 1 : 0;
      wings.forEach(function (w) { w.ps.forEach(function (p, k) { p.position.z = w.s * (0.5 + (k * w.w) * open + k * 0.06 * (1 - open)); }); });
    } });
    K.waves([0, 0, 0], { n: 5, color: '#59c2ff', r0: 0.4, r1: 2.6, axis: 'y', move: [0, -6, 0], speed: 0.6, when: function (S) { return S.step >= 3; } });
    if (sp.panels) K.label('太阳能板|Solar panels', [0, bh, 2.5], { from: 2 });
    K.label('信号（示意）|Signals (illustration)', [0, -2.5, 0], { from: 3 });
    return { sat: sat };
  };

  /* ======================= standard steps and texts ======================= */
  var C = function (zh, en) { return zh + '|' + en; };
  SP.steps = {
    fly: function (zh, en, size, o) {
      o = o || {}; var D = size, y = o.y || 1.1;
      var st = [
        { c: C('停在跑道边的' + zh + '。旁边的人约 1.75 米高。', 'The ' + en + ' parked by the runway. The person is about 1.75 m tall.'), cam: [0.55 * D, 0.36 * D + 0.6, 0.7 * D], at: [0.04 * D, y, 0.03 * D], d: 6 },
        { c: C(o.jet ? '发动机启动，尾部冒出热气。' : '发动机启动，螺旋桨越转越快。', o.jet ? 'The engines start and hot air shimmers at the back.' : 'The engines start and the propellers spin faster and faster.'), cam: [-0.5 * D, 0.3 * D + 0.6, 0.62 * D], at: [-0.03 * D, y, 0], d: 6 },
        { c: C('起飞滑跑：加速、抬起机头、离开地面。', 'Take-off run: it speeds up, lifts its nose and leaves the ground.'), cam: [0.6 * D, 0.2 * D + 0.5, 0.8 * D], at: [0, y, 0], d: 7 },
        { c: C('收起起落架，爬升到云层之上。', 'The landing gear folds away and it climbs above the clouds.'), cam: [-0.45 * D, 0.42 * D, 0.72 * D], at: [0, y + 0.5, 0], d: 9 },
        { c: C('在高空巡航，轻轻转弯。', 'It cruises high up and banks gently.'), cam: [0.45 * D, 0.48 * D, 0.68 * D], at: [0, y + 0.9, 0], d: 12 }
      ];
      if (o.inside) st.splice(1, 0, { c: C('内部视图：货舱里有折叠座椅和货盘，机尾坡道可以放下装货。', 'Inside view: the hold has folding seats and pallets, and the rear ramp lowers for loading.'), cam: [0.05 * D, 0.12 * D + 0.4, 0.42 * D], at: [0, y * 0.6, 0], xray: true, d: 9 });
      if (o.fixed) st[3].c = C('起落架固定在外面，它慢慢爬升。', 'Its landing gear stays down as it climbs slowly.');
      return st;
    },
    heli: function (zh, en, size) {
      var D = size;
      return [
        { c: C('停在直升机坪上的' + zh + '。旁边的人约 1.75 米高。', 'The ' + en + ' on a helipad. The person is about 1.75 m tall.'), cam: [0.55 * D, 0.2 * D + 0.5, 0.65 * D], at: [0.1 * D, 1.3, 0.05 * D], d: 6 },
        { c: C('发动机启动，旋翼越转越快，吹起尘土。', 'The engines start; the rotors spin up and blow dust off the ground.'), cam: [0.6 * D, 0.3 * D, 0.7 * D], at: [0, 1.8, 0], d: 7 },
        { c: C('直升机垂直升起，在空中悬停。', 'It lifts straight up and hovers.'), cam: [0.65 * D, 0.25 * D, 0.75 * D], at: [0, 3.0, 0], d: 7 },
        { c: C('机头稍微向下，向前飞行。', 'The nose tips down a little and it flies forward.'), cam: [-0.55 * D, 0.4 * D, 0.75 * D], at: [0, 4.5, 0], d: 12 }
      ];
    },
    drive: function (zh, en, size, o) {
      o = o || {}; var D = size;
      return [
        { c: C('停着的' + zh + '。旁边的人约 1.75 米高。', 'The ' + en + ', parked. The person is about 1.75 m tall.'), cam: [0.75 * D, 0.32 * D + 0.6, 0.9 * D], at: [0.08 * D, 1.2, 0], d: 6 },
        { c: C('发动机启动，车尾排出废气。', 'The engine starts and exhaust comes out at the back.'), cam: [-0.75 * D, 0.32 * D + 0.6, 0.75 * D], at: [-0.1 * D, 1.2, 0], d: 6 },
        { c: C(o.tracked ? '履带转动，车辆向前开。' : '车轮转动，车辆向前开。', o.tracked ? 'The tracks turn and it drives forward.' : 'The wheels turn and it drives forward.'), cam: [0.8 * D, 0.26 * D + 0.5, 1.0 * D], at: [0.05 * D, 1.2, 0], d: 7 },
        { c: C('在崎岖的地面上颠簸前进，扬起尘土。', 'It rocks over rough ground and throws up dust.'), cam: [-0.7 * D, 0.32 * D + 0.5, 1.0 * D], at: [0, 1.2, 0], d: 8 },
        { c: C(o.last || '转弯慢行。', o.lastEn || 'It turns and slows down.'), cam: [0.6 * D, 0.5 * D, 0.9 * D], at: [0.05 * D, 1.4, 0], d: 12 }
      ];
    },
    sail: function (zh, en, size, o) {
      o = o || {}; var D = size;
      return [
        { c: C(zh + '停靠在码头。码头上的人约 1.75 米高。', 'The ' + en + ' at the quay. The person on the quay is about 1.75 m tall.'), cam: [0.55 * D, 0.2 * D, 0.85 * D], at: [0.1 * D, 0.1 * D, -0.05 * D], d: 6 },
        { c: C('离开码头，慢慢驶出港口。', 'It leaves the quay and moves slowly out of port.'), cam: [0.85 * D, 0.35 * D, 1.0 * D], at: [0, 0.08 * D, 0], d: 7 },
        { c: C(o.cruise || '在开阔海面上航行，船尾留下白色航迹。', o.cruiseEn || 'It sails on the open sea, leaving a white wake.'), cam: [-0.85 * D, 0.3 * D, 0.9 * D], at: [0, 0.08 * D, 0], d: 9 },
        { c: C(o.last || '转向时船身微微倾斜。', o.lastEn || 'The ship leans a little as it turns.'), cam: [0.75 * D, 0.55 * D, 0.9 * D], at: [0, 0.08 * D, 0], d: 12 }
      ];
    },
    sub: function (zh, en, size) {
      var D = size;
      return [
        { c: C(zh + '停在码头，大部分船身在水下。码头上的人约 1.75 米高。', 'The ' + en + ' at the quay, mostly underwater. The person on the quay is about 1.75 m tall.'), cam: [0.45 * D, 0.2 * D, 0.9 * D], at: [0.1 * D, 0.05 * D, -0.05 * D], d: 6 },
        { c: C('离开码头，在水面上航行。', 'It leaves the quay and sails on the surface.'), cam: [1.0 * D, 0.4 * D, 1.1 * D], at: [0, 0.05 * D, 0], d: 7 },
        { c: C('在水面上航行，船尾留下航迹。', 'It sails on the surface, leaving a wake.'), cam: [-1.0 * D, 0.35 * D, 1.0 * D], at: [0, 0.05 * D, 0], d: 8 },
        { c: C('灌水下潜，安静地潜入水下。', 'It lets water into its tanks and slips quietly under the surface.'), cam: [0.9 * D, 0.15 * D, 1.1 * D], at: [0, -0.08 * D, 0], d: 12 }
      ];
    },
    sat: function (zh, en) {
      return [
        { c: C('洁净室里的' + zh + '模型。旁边穿防尘服的人约 1.75 米高。', 'The ' + en + ' in a clean room. The person in a clean suit is about 1.75 m tall.'), cam: [5.5, 2.5, 6.5], at: [0, 1.6, 0], d: 6 },
        { c: C('进入轨道，下方是地球。', 'In orbit, with the Earth below.'), cam: [6, 4, 8], at: [0, 2.5, 0], d: 7 },
        { c: C('太阳能板展开，转向太阳发电。', 'The solar panels unfold and turn to the Sun to make power.'), cam: [9, 5, 11], at: [0, 3, 0], d: 8 },
        { c: C('天线对准地球，发送和接收信号（示意）。', 'The antennas face the Earth and send and receive signals (illustration).'), cam: [7, 2, 10], at: [0, 1.5, 0], d: 12 }
      ];
    }
  };
  SP.speedCtrl = { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] };
  SP.chains = {
    fly: ['停放|Parked', '启动|Engines', '起飞|Take-off', '爬升|Climb', '巡航|Cruise'],
    flyIn: ['停放|Parked', '货舱|Hold', '启动|Engines', '起飞|Take-off', '爬升|Climb', '巡航|Cruise'],
    heli: ['停放|Parked', '旋翼|Rotors', '悬停|Hover', '前飞|Forward flight'],
    drive: ['停放|Parked', '发动机|Engine', '行驶|Drive', '越野|Rough ground', '转弯|Turn'],
    sail: ['码头|Quay', '出港|Leave port', '航行|Sail', '转向|Turn'],
    sub: ['码头|Quay', '出港|Leave port', '水面|Surface', '下潜|Dive'],
    sat: ['展示|Display', '入轨|Orbit', '太阳能板|Solar panels', '信号|Signals']
  };
  /* make an item from a short record: kind, size (frame size in units), names and the build spec */
  SP.make = function (o) {
    var k = o.kind, nz = o.n.split('|'), zh = nz[0], en = nz[1];
    var it = {
      id: o.id, room: o.room, e: o.e, n: o.n, what: o.what, how: o.how, nums: o.nums, ver: o.ver, users: o.users, year: o.year, place: o.place, hist: o.hist, facts: o.facts, quiz: o.quiz,
      wiki: o.wiki, media: o.media || o.wiki[0], ctrl: SP.speedCtrl, note: o.note, inside: !!o.inside,
      sound: o.sound || { fly: o.jet ? 'jet' : 'prop', heli: 'rotor', drive: 'diesel', sail: 'sea', sub: 'sea', sat: 'space' }[k]
    };
    var D = o.size;
    if (k === 'fly') { it.steps = o.steps || SP.steps.fly(zh, en, D, { jet: o.jet, inside: o.inside, y: o.y, fixed: o.fixed }); it.chain = o.inside ? SP.chains.flyIn : SP.chains.fly; it.powerAt = o.inside ? 2 : 1; it.view = { cam: [0.6 * D, 0.25 * D, 0.75 * D], at: [0, o.y || 1.1, 0] }; }
    if (k === 'heli') { it.steps = SP.steps.heli(zh, en, D); it.chain = SP.chains.heli; it.view = { cam: [0.6 * D, 0.25 * D, 0.7 * D], at: [0, 1.6, 0] }; }
    if (k === 'drive') { it.steps = SP.steps.drive(zh, en, D, { tracked: o.spec.tracked, last: o.last && o.last[0], lastEn: o.last && o.last[1] }); it.chain = o.chain || SP.chains.drive; it.view = { cam: [0.8 * D, 0.35 * D, D], at: [0, 1.2, 0] }; if (o.last) it.chain = it.chain.slice(0, 4).concat([o.last[2] || '展示|Show']); }
    if (k === 'sail') { it.steps = SP.steps.sail(zh, en, D, o.sailText || {}); it.chain = SP.chains.sail; it.powerAt = 1; it.view = { cam: [0.85 * D, 0.35 * D, D], at: [0, 0.08 * D, 0] }; }
    if (k === 'sub') { it.steps = SP.steps.sub(zh, en, D); it.chain = SP.chains.sub; it.powerAt = 1; it.view = { cam: [D, 0.4 * D, 1.1 * D], at: [0, 0.05 * D, 0] }; }
    if (k === 'sat') { it.steps = SP.steps.sat(zh, en); it.chain = SP.chains.sat; it.powerAt = 2; it.view = { cam: [7, 3.5, 9], at: [0, 2, 0] }; }
    if (o.camFix) o.camFix(it.steps);
    var phases = it.chain;
    it.out = function (v, S) { return [['阶段|Phase', phases[S ? Math.min(S.step, phases.length - 1) : 0]]]; };
    it.build = function (K, S) {
      var b = { fly: SP.plane, heli: SP.heli, drive: SP.veh, sail: SP.ship, sub: SP.sub, sat: SP.sat }[k];
      if (o.custom) return o.custom(K, S);
      b(K, S, o.spec);
    };
    H.item(it);
  };
})();
