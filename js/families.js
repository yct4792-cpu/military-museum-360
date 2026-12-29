/* Shared scene runners and builders for each family. Items call these from build(K, S).
   Every runner adds a backdrop, a 1.75 m person for scale on step 0, and motion that follows S.step, S.f, S.k and S.v. */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360, ease = H.ease, clamp = H.clamp, rnd = H.rnd;
  var F = (H.fam = {});

  F.planarUV = function (mesh, sx, sz, axis) {
    var p = mesh.geometry.attributes.position, uv = [];
    for (var i = 0; i < p.count; i++) uv.push(p.getX(i) * sx, (axis === 'y' ? p.getY(i) : p.getZ(i)) * sz);
    mesh.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  };
  /* grey panel texture shared by many skins */
  F.panel = function (base, lines, rep) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 80; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '30,35,40') + ',' + (0.02 + rnd(i + 50) * 0.05) + ')'; g.fillRect(rnd(i) * 256, rnd(i + 9) * 256, 10 + rnd(i + 3) * 60, 2 + rnd(i + 4) * 6); }
    g.strokeStyle = 'rgba(35,40,46,.32)'; g.lineWidth = 1;
    var n = lines || 6; for (var k = 1; k < n; k++) { g.beginPath(); g.moveTo(0, k * 256 / n); g.lineTo(256, k * 256 / n); g.stroke(); g.beginPath(); g.moveTo(k * 256 / n, 0); g.lineTo(k * 256 / n, 256); g.stroke(); }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep || 2, rep || 2);
    return t;
  };
  /* camouflage texture (blotches) */
  F.camo = function (cols, rep) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d'); g.fillStyle = cols[0]; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 40; i++) { g.fillStyle = cols[1 + (i % (cols.length - 1))]; g.beginPath(); var x = rnd(i) * 256, y = rnd(i + 7) * 256; g.ellipse(x, y, 14 + rnd(i + 2) * 30, 8 + rnd(i + 3) * 18, rnd(i + 4) * 3, 0, 7); g.fill(); }
    for (var k = 0; k < 400; k++) { g.fillStyle = 'rgba(0,0,0,' + rnd(k + 90) * 0.06 + ')'; g.fillRect(rnd(k) * 256, rnd(k + 1) * 256, 3, 3); }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep || 1, rep || 1);
    return t;
  };

  /* ---------------- aircraft on a runway: parked → start → take-off → climb → cruise ----------------
     p = {ac (group), wheels [groups], r (wheel radius), gear [{g, up:dy, hide}], props [prop groups], glow [sprites], person [x,z],
          rotate: liftoff pitch, vr (take-off speed units/s), propRate, jet:true, puffs:[[x,y,z]]} */
  F.fly = function (K, X, S, p) {
    X.sky({ top: '#6fa3d8', mid: '#b9d4ee', low: '#e6edf2', near: 30, far: 95 });
    var ground = X.ground(p.ground || 'runway', { lineZ: p.lineZ || 0, lineW: 0.25, rep: 24 });
    var far = X.horizon('hangars', { z: -34 });
    var person = X.person([p.person[0], 0, p.person[1]], { kind: 'crew', ry: p.personRy || -2.3 });
    var speedNow = 0, roll = 0;
    X.clouds(function (S) { return S.step - (p.off || 0) >= 3 ? ease(clamp(S.f * 2.5)) : 0; }, function () { return speedNow * 0.9; }, { y: -9, h: 9, size: p.cloud || 9, n: 30, o: 0.85 });
    (p.puffs || []).forEach(function (e) { X.puffs(e, function (S) { var st = S.step - (p.off || 0); return st >= 1 && st <= 2 ? S.k * 0.5 : 0; }, { p: p.ac, len: 1.6, rise: 0.12, w: 0.25, size: 0.4, o: 0.16, color: '#b9bcc0', n: 12 }); });
    var vr = p.vr || 8;
    var off = p.off || 0;
    K.on(function (S0) {
      var S = { step: S0.step <= off ? 0 : S0.step - off, f: S0.f, t: S0.t, dt: S0.dt, v: S0.v, on: S0.on, k: S0.k };
      var vf = 0.6 + 0.4 * S.v, dt = S.dt;
      var rate = S.on ? S.k * (p.propRate || 30) * (0.7 + 0.15 * S.v) : 0;
      if (S.step === 1) rate *= clamp(0.2 + S.f * 1.2);
      (p.props || []).forEach(function (pr) { pr.spin(rate, dt); });
      (p.glow || []).forEach(function (g) { g.material.opacity = S.step === 2 ? 0.9 * ease(S.f) : S.step === 3 ? 0.9 * (1 - ease(S.f)) + 0.15 : S.step >= 1 ? 0.12 * S.k : 0; });
      speedNow = S.step === 2 ? ease(S.f) * vr : S.step >= 3 ? vr : 0;
      var dist = speedNow * vf * dt;
      ground.move(dist); far.move(dist * 0.25);
      roll -= dist / (p.r || 0.2);
      (p.wheels || []).forEach(function (w) { w.roll(roll); });
      if (S.step < 2) { person.position.x = p.person[0]; person.visible = true; } else { person.position.x -= dist; person.visible = person.position.x > -40; }
      var pitch = 0, climb = 0, alt = 0, bank = 0;
      if (S.step === 2) { pitch = (p.rotate || 0.12) * ease(clamp((S.f - 0.7) / 0.2)); climb = 0.6 * ease(clamp((S.f - 0.85) / 0.15)); }
      if (S.step === 3) { pitch = (p.rotate || 0.12) * (1 - 0.5 * ease(S.f)); climb = 0.6 + 0.6 * ease(S.f); alt = 24 * ease(S.f); }
      if (S.step >= 4) { pitch = 0.03; climb = 1.2; alt = 26; bank = Math.sin(S.t * 0.6) * (p.bank || 0.35) * ease(clamp(S.f * 3)); }
      var gu = S.step >= 3 ? ease(clamp(S.f / 0.25)) : 0; if (S.step >= 4) gu = 1;
      (p.gear || []).forEach(function (g) { g.g.position.y = (g.y0 || 0) + gu * (g.up || 0.2); if (g.hide) g.g.visible = gu < 0.95; });
      p.ac.rotation.z = pitch; p.ac.rotation.x = bank + (S.step >= 3 ? Math.sin(S.t * 0.5) * 0.02 : 0); p.ac.position.y = climb;
      ground.drop(alt); far.g.position.y = -alt; far.g.visible = alt < 2;
    });
    return { person: person, ground: ground };
  };

  /* ---------------- helicopter: parked → rotors start → lift and hover → forward flight ---------------- */
  F.heli = function (K, X, S, p) {
    X.sky({ top: '#6fa3d8', mid: '#b9d4ee', low: '#e6edf2', near: 30, far: 95 });
    var ground = X.ground(p.ground || 'apron', { lineZ: 0, lineW: 0.18, rep: 22 });
    var pad = K.cyl(2.2, 2.2, 0.02, K.m.matte('#8c8f8c'), [0, 0.01, 0], { cast: false });
    var hl = K.text('H', 1.6, 1.6, [0, 0.025, 0], { rx: -Math.PI / 2, color: '#f2f2ea' });
    var far = X.horizon('hills', { z: -36 });
    var person = X.person([p.person[0], 0, p.person[1]], { kind: 'crew', ry: p.personRy || -2.3 });
    var mrA = 0, trA = 0, spd = 0;
    var dust = K.particles(40, '#c9b58f', 0.9, function (i, v, S) {
      if (!(S.on && S.step >= 1 && S.step <= 2)) return false;
      var u = H.frac(S.t * 0.6 + rnd(i)), a = rnd(i + 3) * 6.283, r = 1 + u * 4;
      v.set(Math.cos(a) * r, 0.1 + u * 0.4 - p.ac.position.y * 0, Math.sin(a) * r);
      if (p.ac.position.y > 4) return false;
    }, { o: 0.25 });
    K.on(function (S) {
      var dt = S.dt, k = S.on ? S.k : 0;
      if (S.step === 1) k *= clamp(0.15 + S.f * 1.1);
      mrA += dt * k * (10 + 3 * S.v); trA += dt * k * (40 + 10 * S.v);
      if (p.mainRotor) p.mainRotor.rotation.y = mrA; if (p.tailRotor) p.tailRotor.rotation[p.tailAxis || 'z'] = trA;
      (p.rotors || []).forEach(function (r) { r.g.rotation.y = mrA * (r.dir || 1); });
      (p.blurs || (p.blur ? [p.blur] : [])).forEach(function (bl) { bl.material.opacity = clamp((k - 0.5) * 2) * 0.25; });
      var h = 0, pitch = 0;
      if (S.step === 2) h = 2.5 * ease(clamp((S.f - 0.15) / 0.7));
      if (S.step >= 3) { h = 2.5 + 2 * ease(S.f); pitch = -0.12 * ease(clamp(S.f * 3)); }
      spd = S.step >= 3 ? ease(clamp(S.f * 2)) * 7 : 0;
      var dist = spd * (0.6 + 0.4 * S.v) * dt;
      ground.move(dist); far.move(dist * 0.3);
      [pad, hl].forEach(function (o) { if (S.step < 3) o.position.x = 0; else o.position.x -= dist; });
      if (S.step < 3) { person.position.x = p.person[0]; person.visible = true; } else { person.position.x -= dist; person.visible = person.position.x > -40; }
      p.ac.position.y = h + (S.step >= 2 ? Math.sin(S.t * 1.3) * 0.04 : 0);
      p.ac.rotation.z = pitch; p.ac.rotation.x = S.step >= 3 ? Math.sin(S.t * 0.5) * 0.04 : 0;
      dust.visible = h < 4;
    });
    return { person: person };
  };
  /* rotor blades around y: n blades, radius R, chord c */
  F.rotor = function (K, X, n, R, c, mat, pos, o) {
    o = o || {};
    var g = K.group(pos, { p: o.p });
    K.cyl(R * 0.06, R * 0.07, R * 0.06, mat, [0, 0, 0], { p: g });
    for (var i = 0; i < n; i++) {
      var b = K.group(null, { p: g }); b.rotation.y = (i / n) * Math.PI * 2;
      K.box(R * 0.94, c * 0.12, c, mat, [R * 0.53, 0, 0], { p: b, r: c * 0.05, rx: o.twist || 0.06 });
      K.box(R * 0.06, c * 0.13, c * 1.02, K.m.plastic('#d9c23a'), [R * 0.98, 0, 0], { p: b, r: 0.005 });
    }
    var disc = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: '#5b626a', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; (o.p || K.root).add(disc); disc.position.set(pos[0], pos[1] + 0.01, pos[2]);
    g.blur = disc;
    return g;
  };

  /* ---------------- ground vehicle: parked → engine → drive → rough ground → turn ---------------- */
  F.drive = function (K, X, S, p) {
    X.sky({ top: '#86b3dd', mid: '#c4dbee', low: '#e8ede6', near: 26, far: 80 });
    var ground = X.ground(p.ground || 'field', { rep: 26 });
    var far = X.horizon('hills', { z: -32 });
    var person = X.person([p.person[0], 0, p.person[1]], { kind: p.kind || 'crew', ry: p.personRy || -2.2 });
    var roll = 0, spd = 0, turn = 0;
    (p.exhaust || []).forEach(function (e) { X.puffs(e, function (S) { return S.on ? S.k * (0.3 + 0.15 * S.v) : 0; }, { p: p.body, len: 1.4, rise: 0.8, w: 0.4, size: 0.5, o: 0.2, color: '#8e9092', n: 14 }); });
    var dust = K.particles(46, '#b9a37c', 1.0, function (i, v, S) {
      if (S.step < 2 || spd < 0.5) return false;
      var u = H.frac(S.t * 0.9 + rnd(i));
      v.set(p.rear - u * 4, 0.15 + u * 1.0, (rnd(i + 2) - 0.5) * (p.width || 3) * (1 + u));
    }, { o: 0.28 });
    K.on(function (S) {
      var dt = S.dt;
      spd = S.step === 2 ? ease(clamp(S.f * 2)) * 3 : S.step >= 3 ? 3 : 0;
      var dist = spd * (0.5 + 0.5 * S.v) * dt;
      ground.move(dist); far.move(dist * 0.2);
      roll -= dist;
      (p.wheels || []).forEach(function (w) { w.roll(roll / (w.r || p.r || 0.45)); });
      if (p.track) p.track(roll);
      if (S.step < 2) { person.position.x = p.person[0]; person.visible = true; } else { person.position.x -= dist; person.visible = person.position.x > -40; }
      /* gentle bumps on rough ground */
      var b = S.step === 3 ? 1 : 0.3 * (S.step === 2 ? 1 : 0);
      p.body.position.y = (p.y0 || 0) + (S.step >= 2 ? Math.abs(Math.sin(roll * 0.8)) * 0.04 * b : 0) + (S.on && S.step < 2 ? Math.sin(S.t * 30) * 0.004 : 0);
      p.body.rotation.z = S.step === 3 ? Math.sin(roll * 0.35) * 0.05 : 0;
      turn = S.step === 4 ? Math.sin(S.t * 0.4) * 0.25 * ease(clamp(S.f * 3)) : 0;
      p.root.rotation.y = turn;
      if (p.turret) p.turret.rotation.y = S.step === 4 ? Math.sin(S.t * 0.35) * 0.6 * ease(clamp(S.f * 2)) : 0;
      if (p.update) p.update(S);
    });
    return { person: person };
  };
  /* a track run (box loop) with link texture that scrolls. returns {set(dist)} */
  F.track = function (K, X, len, h, w, pos, o) {
    o = o || {};
    var c = document.createElement('canvas'); c.width = 64; c.height = 16; var g = c.getContext('2d');
    g.fillStyle = '#2a2b2c'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#4a4c4e'; for (var i = 0; i < 4; i++) g.fillRect(i * 16 + 2, 1, 11, 14); g.fillStyle = '#6b6d70'; for (var j = 0; j < 4; j++) g.fillRect(j * 16 + 5, 6, 5, 4);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(len / 0.6, 1);
    var mat = new T.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0.4 });
    var grp = K.group(pos, { p: o.p });
    K.box(len, 0.08, w, mat, [0, -h / 2 + 0.04, 0], { p: grp, r: 0.02 });
    K.box(len * 0.92, 0.08, w, mat, [0, h / 2 - 0.04, 0], { p: grp, r: 0.02 });
    [-1, 1].forEach(function (s) { K.cyl(h / 2, h / 2, w, mat, [s * len / 2, 0, 0], { p: grp, rx: Math.PI / 2, seg: 20 }); });
    return { g: grp, set: function (d) { t.offset.x = -d / 0.6; } };
  };

  /* ---------------- ships: at the quay → sail out → cruise → turn ---------------- */
  F.sail = function (K, X, S, p) {
    X.sky({ top: '#6aa2d6', mid: '#b5d2ec', low: '#e3ecf3', near: 40, far: 130 });
    var sea = X.ground('sea', { rep: 30, size: 220 });
    var quay = K.group([0, 0, 0]);
    K.box(60, 0.9, 3, K.m.matte('#b7b2a6'), [0, 0.2, -(p.beam / 2 + 1.6)], { p: quay, r: 0.05 });
    for (var b = 0; b < 8; b++) K.cyl(0.12, 0.15, 0.3, K.m.iron(), [-14 + b * 4, 0.8, -(p.beam / 2 + 0.35)], { p: quay });
    var person = X.person([p.person[0], 0.65, -(p.beam / 2 + 0.9)], { kind: 'crew', ry: Math.PI / 2, p: quay });
    var far = X.horizon('hills', { z: -60 });
    var spd = 0, dist0 = 0;
    var wake = K.particles(70, '#ffffff', p.foam || 1.2, function (i, v, S) {
      if (S.step < 1 || spd < 0.3) return false;
      var u = H.frac(S.t * 0.5 + rnd(i)), side = i % 2 ? 1 : -1;
      if (i < 20) v.set(p.bow - u * 1.5, 0.05, side * (p.beam * 0.45 + u * 1.5));
      else v.set(p.stern - u * 12, 0.05, side * (p.beam * 0.3 + u * u * 4) * rnd(i + 5));
    }, { o: 0.6 });
    K.on(function (S) {
      var dt = S.dt;
      spd = S.step === 1 ? ease(S.f) * 2.5 : S.step >= 2 ? 4 : 0;
      var dist = spd * (0.5 + 0.5 * S.v) * dt;
      sea.move(dist + dt * 0.3); far.move(dist * 0.2);
      if (S.step < 1) quay.position.x = 0; else quay.position.x -= dist;
      quay.visible = quay.position.x > -80;
      var t = S.t;
      p.ship.position.y = Math.sin(t * 0.8) * 0.06 * p.sway;
      p.ship.rotation.x = Math.sin(t * 0.6) * 0.025 * p.sway + (S.step === 3 ? -0.05 * Math.sin(S.f * 3.14) : 0);
      p.ship.rotation.z = Math.sin(t * 0.45) * 0.012 * p.sway;
      p.root.rotation.y = S.step === 3 ? 0.4 * Math.sin(S.f * Math.PI) : 0;
      if (p.update) p.update(S, spd);
    });
    return { person: person };
  };

  /* ---------------- satellite: on display stand (person) → in orbit → panels unfold → working ---------------- */
  F.orbit = function (K, X, S, p) {
    var scene = K.root.parent;
    var room = K.group([0, 0, 0]);
    var floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
    K.box(30, 10, 0.2, K.m.matte('#eef1f3'), [0, 5, -6], { p: room });
    K.cyl(0.9, 1.1, 0.5, K.m.metal('#9aa2aa'), [0, 0.25, 0], { p: room });
    var person = X.person([p.person[0], 0, p.person[1]], { kind: 'visitor', p: room, ry: -2.2, shirt: '#f2f2f2', trousers: '#f2f2f2', cap: true, capc: '#f2f2f2' });
    var space = K.group([0, 0, 0]);
    var earth = K.ball(30, new T.MeshStandardMaterial({ color: '#2f6fb3', roughness: 0.7, map: earthTex() }), [0, -40, -18], { p: space, cast: false });
    var atm = K.ball(30.8, new T.MeshBasicMaterial({ color: '#8fc4ff', transparent: true, opacity: 0.18, side: T.BackSide, depthWrite: false }), [0, -40, -18], { p: space, cast: false });
    var stars = K.particles(160, '#ffffff', 0.25, function (i, v) { var a = rnd(i) * 6.283, b = rnd(i + 1) * 1.4 - 0.2; v.set(Math.cos(a) * 70 * Math.cos(b), 10 + Math.sin(b) * 60, Math.sin(a) * 70 * Math.cos(b)); if (!space.visible) return false; }, { o: 0.9, tex: 'spark' });
    var dark = new T.Color('#05070d'), light = new T.Color('#e8eef6');
    K.on(function (S) {
      var inSpace = S.step >= 1;
      room.visible = !inSpace; space.visible = inSpace;
      scene.background = inSpace ? dark : light;
      p.sat.position.y = inSpace ? 3 : p.standY;
      p.sat.rotation.y = inSpace ? S.t * 0.08 : 0.3;
      earth.rotation.y += S.dt * 0.02 * (0.5 + 0.5 * S.v);
      if (p.update) p.update(S);
    });
    return { person: person };
  };
  function earthTex() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256; var g = c.getContext('2d');
    g.fillStyle = '#2a63a8'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#5d8f4a';
    (window.LAND || []).forEach(function (r) { g.beginPath(); r.forEach(function (pt, k) { var x = (pt[0] + 180) / 360 * 512, y = (90 - pt[1]) / 180 * 256; if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.35)'; for (var i = 0; i < 90; i++) { g.beginPath(); g.ellipse(rnd(i) * 512, 30 + rnd(i + 1) * 200, 20 + rnd(i + 2) * 40, 4 + rnd(i + 3) * 8, 0, 0, 7); g.fill(); }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
})();
