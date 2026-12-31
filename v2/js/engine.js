/* Military Museum 360 — the simulator: renderer, camera, timeline, X-ray, labels and sound. */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360;
  T.ColorManagement.legacyMode = false;

  var renderer = null, envTex = null;
  function getRenderer() {
    if (renderer) return renderer;
    renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setClearColor('#e8eef6', 1);
    /* a small "photo studio" rendered into an environment map, for true-looking reflections */
    var es = new T.Scene();
    es.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#8a929e', side: T.BackSide })));
    function panel(w, h, c, x, y, z, k) {
      var m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); m.color.multiplyScalar(k);
      var p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.lookAt(0, 0, 0); es.add(p);
    }
    panel(8, 8, '#ffffff', 0, 5.8, 0, 2.6);
    panel(5, 7, '#fff1dc', 9.8, 1, 3, 2.2);
    panel(5, 7, '#dbe8ff', -9.8, 1, -2, 1.5);
    panel(8, 4, '#ffffff', 0, 1, 9.8, 1.2);
    var fl = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshBasicMaterial({ color: '#8d8274' })); fl.rotation.x = -Math.PI / 2; fl.position.y = -5.9; es.add(fl);
    var pm = new T.PMREMGenerator(renderer);
    envTex = pm.fromScene(es, 0.04).texture;
    pm.dispose();
    return renderer;
  }
  H.webgl = function () { try { getRenderer(); return true; } catch (e) { return false; } };

  function makeWorld(item, S) {
    var scene = new T.Scene();
    scene.environment = envTex;
    scene.background = new T.Color(item.bg || '#e8eef6');
    var hemi = new T.HemisphereLight('#ffffff', '#8c7b68', 0.3);
    var sun = new T.DirectionalLight('#fff0d8', 1.5);
    sun.position.set(4.5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    var c = sun.shadow.camera;
    c.left = -8; c.right = 8; c.top = 9; c.bottom = -7; c.near = 1; c.far = 30;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    var fill = new T.DirectionalLight('#cfe0ff', 0.35);
    fill.position.set(-6, 3, 2);
    scene.add(hemi, sun, fill);
    var K = new H.Kit();
    K.dim = 0; /* a scene may set K.dim 0..1 to darken the room (lamps) */
    scene.add(K.root);
    item.build(K, S);
    return { scene: scene, K: K, hemi: hemi, sun: sun, fill: fill, xray: false };
  }
  function disposeWorld(w) {
    w.scene.traverse(function (o) {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
        if (m.map && !m.map.userData.shared) m.map.dispose();
        m.dispose();
      });
    });
  }
  var ghostFill, ghostLine;
  function setXray(w, on) {
    if (w.xray === on) return;
    w.xray = on;
    if (!ghostFill) {
      ghostFill = new T.MeshBasicMaterial({ color: '#4f9fe0', transparent: true, opacity: 0.085, depthWrite: false, side: T.DoubleSide, toneMapped: false });
      ghostLine = new T.LineBasicMaterial({ color: '#1765b5', transparent: true, opacity: 0.55, toneMapped: false });
    }
    w.K.shells.forEach(function (o) {
      if (on) {
        o.userData.solid = o.material; o.userData.cast = o.castShadow;
        o.material = ghostFill; o.castShadow = false;
        if (!o.userData.edges) { o.userData.edges = new T.LineSegments(new T.EdgesGeometry(o.geometry, 28), ghostLine); o.add(o.userData.edges); }
        o.userData.edges.visible = true;
      } else if (o.userData.solid) {
        o.material = o.userData.solid; o.castShadow = o.userData.cast;
        if (o.userData.edges) o.userData.edges.visible = false;
      }
    });
    w.K.xrayOnly.forEach(function (o) { o.visible = on; });
  }

  /* ---------- sound, made in the browser (no files) ---------- */
  var snd = (H.sound = (function () {
    var ac = null, master, noiseBuf, nodes = [], preset = null, on = false, clock = 0, next = 0, note = 0;
    function ctx() {
      if (ac) return ac;
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C(); master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      var d = noiseBuf.getChannelData(0), last = 0;
      for (var i = 0; i < d.length; i++) { last = last * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = last * 3.2; }
      return ac;
    }
    function gain(v) { var g = ac.createGain(); g.gain.value = v; g.connect(master); nodes.push(g); return g; }
    function noise(type, freq, q) {
      var s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      var f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
      var g = gain(0); s.connect(f); f.connect(g); s.start(); nodes.push(s, f);
      return { g: g, f: f };
    }
    function osc(type, freq, lp) {
      var o = ac.createOscillator(); o.type = type; o.frequency.value = freq;
      var g = gain(0), out = g;
      if (lp) { var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); nodes.push(f); } else o.connect(out);
      o.start(); nodes.push(o);
      return { g: g, o: o };
    }
    function blip(f0, f1, dur, vol, type) {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
    }
    function burst(freq, dur, vol) {
      var s = ac.createBufferSource(); s.buffer = noiseBuf;
      var f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = freq;
      var g = ac.createGain(), t = ac.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
    }
    function clear() { nodes.forEach(function (n) { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) {} }); nodes = []; }
    var ramp = function (p, v) { p.setTargetAtTime(v, ac.currentTime, 0.08); };
    var make = {
      prop: function () { var a = osc('sawtooth', 70, 420), b = osc('sine', 140), n = noise('lowpass', 900); return function (k) { ramp(a.g.gain, k * 0.08); ramp(a.o.frequency, 45 + k * 55); ramp(b.g.gain, k * 0.05); ramp(n.g.gain, k * 0.5); ramp(n.f.frequency, 400 + k * 900); }; },
      jet: function () { var n = noise('bandpass', 1800, 0.6), m = noise('lowpass', 300), a = osc('sine', 60); return function (k) { ramp(n.g.gain, k * 0.55); ramp(n.f.frequency, 900 + k * 2600); ramp(m.g.gain, k * 0.6); ramp(a.g.gain, k * 0.05); }; },
      rotor: function () { var n = noise('lowpass', 500), a = osc('sawtooth', 60, 300); return function (k) { ramp(a.g.gain, k * 0.06); var th = 0.35 + 0.65 * Math.max(0, Math.sin(clock * 25)); ramp(n.g.gain, k * 0.7 * th); }; },
      diesel: function () { var a = osc('sawtooth', 45, 260), b = osc('square', 90, 220), n = noise('lowpass', 600); return function (k) { ramp(a.g.gain, k * 0.12); ramp(a.o.frequency, 35 + k * 25); ramp(b.g.gain, k * 0.03); ramp(n.g.gain, k * 0.35); }; },
      sea: function () { var n = noise('lowpass', 420), a = osc('sine', 55); return function (k) { ramp(n.g.gain, 0.25 + k * 0.4 + 0.2 * Math.sin(clock * 0.8)); ramp(a.g.gain, k * 0.06); }; },
      space: function () { var a = osc('sine', 220), b = osc('sine', 331); return function (k) { ramp(a.g.gain, 0.02 + k * 0.02); ramp(b.g.gain, 0.012); if (k > 0.05 && clock > next) { next = clock + 4; blip(1320, 1320, 0.12, 0.05); } }; },
      fan: function () { var n = noise('lowpass', 700), h = osc('sine', 100); return function (k) { ramp(n.g.gain, k * 0.75); ramp(n.f.frequency, 300 + k * 1100); ramp(h.g.gain, k * 0.04); }; },
      air: function () { var n = noise('bandpass', 1400, 0.5); return function (k) { ramp(n.g.gain, k * 0.8); ramp(n.f.frequency, 800 + k * 1400); }; },
      motor: function () { var a = osc('sawtooth', 90, 700), n = noise('bandpass', 1200, 0.8); return function (k) { ramp(a.g.gain, k * 0.09); ramp(a.o.frequency, 60 + k * 190); ramp(n.g.gain, k * 0.25); }; },
      hall: function () { var n = noise('lowpass', 260), a = osc('sine', 110); return function (k) { ramp(n.g.gain, 0.05 + k * 0.08); ramp(a.g.gain, k * 0.012); }; },
      hum: function () { var a = osc('sine', 100), b = osc('sine', 200), c = osc('sine', 300); return function (k) { ramp(a.g.gain, k * 0.13); ramp(b.g.gain, k * 0.05); ramp(c.g.gain, k * 0.02); }; },
      water: function () { var n = noise('bandpass', 600, 0.6); return function (k) { ramp(n.g.gain, k * 0.7); if (Math.random() < k * 0.18) blip(300 + Math.random() * 500, 900, 0.06, 0.05); }; },
      boil: function () { var n = noise('lowpass', 500); return function (k) { ramp(n.g.gain, k * 0.55); if (Math.random() < k * 0.55) blip(140 + Math.random() * 260, 520, 0.05, 0.09 * k); }; },
      heat: function () { var a = osc('sine', 100); return function (k) { ramp(a.g.gain, k * 0.07); if (Math.random() < k * 0.03) burst(3000, 0.03, 0.09); }; },
      sizzle: function () { var n = noise('highpass', 3000); return function (k) { ramp(n.g.gain, k * 0.3); if (Math.random() < k * 0.3) burst(2500, 0.04, 0.12 * k); }; },
      zap: function () { var a = osc('sawtooth', 100, 900); return function (k) { ramp(a.g.gain, k * 0.035); if (Math.random() < k * 0.04) { burst(1500, 0.12, 0.4); blip(1800, 80, 0.1, 0.12, 'square'); } }; },
      beep: function () { return function (k) { if (k > 0.05 && clock > next) { next = clock + 1.8; blip(2000, 2000, 0.16, 0.12); setTimeout(function () { if (on && preset) blip(2000, 2000, 0.16, 0.12); }, 240); } }; },
      tick: function () { return function (k) { if (k > 0.05 && clock > next) { next = clock + 1; burst(2500, 0.025, 0.35); } }; },
      click: function () { var a = osc('sine', 100); return function (k) { ramp(a.g.gain, k * 0.03); if (k > 0.05 && clock > next) { next = clock + 2.4; burst(1200, 0.04, 0.45); } }; },
      bell: function () { return function (k) { if (k > 0.05 && clock > next) { next = clock + 3; blip(660, 650, 0.9, 0.2); setTimeout(function () { if (on && preset) blip(523, 515, 1.1, 0.2); }, 550); } }; },
      music: function () { var seq = [523, 587, 659, 784, 880, 784, 659, 587]; return function (k) { if (k > 0.05 && clock > next) { next = clock + 0.32; var f = seq[note++ % seq.length]; blip(f, f, 0.3, 0.12 * k, 'triangle'); if (note % 4 === 1) blip(f / 4, f / 4, 0.5, 0.14 * k); } }; }
    };
    var run = null;
    function start() { clear(); run = null; if (on && preset && ctx() && make[preset]) run = make[preset](); }
    return {
      get on() { return on; },
      toggle: function () { on = !on; if (on && ctx()) { ac.resume(); start(); } else { clear(); run = null; } return on; },
      use: function (p) { preset = p; next = 0; note = 0; start(); },
      stop: function () { preset = null; clear(); run = null; },
      update: function (level, dt) { clock += dt; if (on && run && ac) run(H.clamp(level)); }
    };
  })());
  document.addEventListener('visibilitychange', function () { if (document.hidden && snd.on) snd.toggle(); });

  /* ---------- the simulator ---------- */
  H.Sim = function (host, item, hooks) {
    var R = getRenderer();
    var ctrl = item.ctrl || { n: '速度|Speed', min: 0, max: 3, step: 1, val: 2 };
    var steps = item.steps, powerAt = item.powerAt == null ? 1 : item.powerAt;
    var S = { t: 0, dt: 0, step: 0, f: 0, n: steps.length, v: ctrl.val, on: false, k: 0, xray: false, force: true };
    var st = { playing: true, speed: 1, view: 'auto', labels: true };
    var world = makeWorld(item, S);
    var camera = new T.PerspectiveCamera(36, 1, 0.1, 260);
    var cam = { th: 0, ph: 1.2, r: 9, at: new T.Vector3() };
    var want = { th: 0, ph: 1.2, r: 9, at: new T.Vector3() };
    var range = { min: 3, max: 18 }, fitK = 1;

    var el = R.domElement;
    host.prepend(el);
    el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    var tags = document.createElement('div'); tags.className = 'tags'; host.append(tags);
    var labelEls = world.K.labels.map(function (l) {
      var d = document.createElement('span'); d.className = 'tag'; d.textContent = hooks.text(l.text); d.style.display = 'none'; tags.append(d);
      return { l: l, el: d, w: 0, h: 0 };
    });

    function fit() { return Math.pow(Math.max(1, 1.1 / (camera.aspect || 1)), 0.8); }
    function aim(i, snap) {
      var stp = steps[i] || {}, base = item.view || { cam: [3, 3, 8], at: [0, 1.4, 0] };
      var p = H.V(stp.cam || base.cam), a = H.V(stp.at || base.at), d = p.sub(a), r = d.length();
      fitK = fit();
      want.r = r * fitK; want.th = Math.atan2(d.x, d.z); want.ph = Math.acos(H.clamp(d.y / r, -1, 1)); want.at.copy(a);
      range.min = Math.max(1.2, want.r * 0.28); range.max = want.r * 2.2;
      if (snap) { cam.th = want.th; cam.ph = want.ph; cam.r = want.r * 1.12; cam.at.copy(want.at); }
    }
    function applyView() {
      var x = st.view === 'xray' || (st.view === 'auto' && !!steps[S.step].xray);
      S.xray = x; setXray(world, x);
      hooks.view(st.view, x);
    }
    function go(i, f) {
      i = Math.max(0, Math.min(steps.length - 1, i));
      var changed = i !== S.step;
      S.step = i; S.f = f || 0; S.on = i >= powerAt; S.force = true;
      if (changed) { aim(i); applyView(); hooks.step(i); }
    }

    /* touch and mouse */
    var pts = new Map(), pinch = 0, mid = null;
    el.onpointerdown = function (e) { pts.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (x) {} pinch = 0; mid = null; };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = function (e) { pts.delete(e.pointerId); pinch = 0; mid = null; };
    el.onpointermove = function (e) {
      var p = pts.get(e.pointerId);
      if (!p) return;
      var dx = e.clientX - p[0], dy = e.clientY - p[1];
      p[0] = e.clientX; p[1] = e.clientY;
      if (pts.size === 1) { want.th -= dx * 0.009; want.ph = H.clamp(want.ph - dy * 0.006, 0.15, 1.7); }
      else if (pts.size === 2) {
        var a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
        if (pinch) zoom(pinch / Math.max(1, d));
        if (mid) pan(m[0] - mid[0], m[1] - mid[1]);
        pinch = d; mid = m;
      }
    };
    el.onwheel = function (e) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); };
    function zoom(k) { want.r = H.clamp(want.r * k, range.min, range.max); }
    var right = new T.Vector3(), up = new T.Vector3();
    function pan(dx, dy) {
      var k = cam.r / Math.max(200, el.clientHeight);
      right.setFromMatrixColumn(camera.matrix, 0); up.setFromMatrixColumn(camera.matrix, 1);
      want.at.addScaledVector(right, -dx * k * 0.7).addScaledVector(up, dy * k * 0.7);
    }

    var w = 0, h = 0, raf = 0, last = performance.now(), tickAt = 0;
    function size() {
      var nw = host.clientWidth, nh = host.clientHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw; h = nh;
      R.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      var k = fit() / fitK; want.r *= k; cam.r *= k; range.min *= k; range.max *= k; fitK *= k;
      labelEls.forEach(function (L) { L.w = 0; });
    }
    var v = new T.Vector3();
    function placeLabels() {
      var used = [];
      labelEls.forEach(function (L) {
        var o = L.l.o, on = st.labels && (o.from == null || S.step >= o.from) && (o.to == null || S.step <= o.to) && (!o.xray || S.xray);
        if (on) {
          if (L.l.pos.isObject3D) { L.l.pos.getWorldPosition(v); var q = L.l.pos; while (q) { if (!q.visible) { on = false; break; } q = q.parent; } }
          else v.copy(L.l.pos);
          v.project(camera);
          if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) on = false;
        }
        if (on) {
          L.el.style.display = '';
          if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
          var x = H.clamp((v.x + 1) / 2 * w, L.w / 2 + 3, w - L.w / 2 - 3), y = (1 - v.y) / 2 * h, ok = false;
          var tries = [0, -1, 1, -2, 2, -3, 3];
          for (var i = 0; i < tries.length && !ok; i++) {
            var yy = H.clamp(y + tries[i] * (L.h + 2), L.h / 2 + 3, h - L.h / 2 - 3);
            ok = !used.some(function (u) { return Math.abs(u[0] - x) < (u[2] + L.w) / 2 && Math.abs(u[1] - yy) < L.h + 1; });
            if (ok) { used.push([x, yy, L.w]); L.el.style.transform = 'translate(' + Math.round(x - L.w / 2) + 'px,' + Math.round(yy - L.h / 2) + 'px)'; }
          }
          if (!ok) L.el.style.display = 'none';
        } else L.el.style.display = 'none';
      });
    }
    function level() {
      if (item.loud) return item.loud(S);
      return S.k * (0.25 + 0.75 * (ctrl.max > ctrl.min ? (S.v - ctrl.min) / (ctrl.max - ctrl.min) : 1));
    }
    function render(dtReal, dt) {
      S.dt = dt; S.t += dt;
      S.on = S.step >= powerAt;
      var goal = S.on ? 1 : 0;
      S.k += (goal - S.k) * Math.min(1, dt * 1.8);
      if (Math.abs(goal - S.k) < 0.002) S.k = goal;
      var ups = world.K.updates;
      for (var i = 0; i < ups.length; i++) ups[i](S);
      S.force = false;
      var dim = world.K.dim || 0;
      world.hemi.intensity = 0.3 * (1 - dim * 0.7);
      world.sun.intensity = 1.5 * (1 - dim * 0.85);
      world.fill.intensity = 0.35 * (1 - dim * 0.8);
      R.toneMappingExposure = 0.92 - dim * 0.33;
      var e = Math.min(1, dtReal * 4.5), dth = want.th - cam.th;
      dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      cam.th += dth * e; cam.ph += (want.ph - cam.ph) * e; cam.r += (want.r - cam.r) * e; cam.at.lerp(want.at, e);
      camera.position.set(cam.at.x + cam.r * Math.sin(cam.ph) * Math.sin(cam.th), cam.at.y + cam.r * Math.cos(cam.ph), cam.at.z + cam.r * Math.sin(cam.ph) * Math.cos(cam.th));
      camera.lookAt(cam.at); camera.updateMatrixWorld();
      R.render(world.scene, camera);
      placeLabels();
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dtr = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden) return;
      size();
      if (!w) return;
      var dt = 0;
      if (st.playing) {
        dt = dtr * st.speed;
        S.f += dt / (steps[S.step].d || 7);
        if (S.f >= 1) {
          if (S.step < steps.length - 1) go(S.step + 1, 0);
          else S.f = 1; /* the last step keeps running */
        }
      }
      render(dtr, dt);
      snd.update(st.playing ? level() : 0, dtr);
      if (now - tickAt > 150) { tickAt = now; hooks.tick(S); }
    }

    size();
    aim(0, true); applyView();
    snd.use(item.sound || 'hum');
    hooks.step(0);
    raf = requestAnimationFrame(frame);

    return {
      S: S, st: st, ctrl: ctrl, zoom: zoom, go: go,
      play: function (p) { st.playing = p; hooks.play(p); },
      replay: function () { S.t = 0; S.k = 0; st.view = 'auto'; S.step = -1; go(0, 0); st.playing = true; hooks.play(true); },
      speed: function (s) { st.speed = s; },
      value: function (x) { S.v = x; S.force = true; hooks.tick(S); },
      view: function (m) { st.view = m; applyView(); S.force = true; },
      reset: function () { aim(S.step); },
      labels: function (on) { st.labels = on; },
      /* used by the screenshot tests: jump to a step, run `secs` of simulation, then draw once */
      seek: function (i, secs, view) {
        cancelAnimationFrame(raf); raf = 0; size();
        S.step = -1; go(i, 0.8); if (view) { st.view = view; applyView(); }
        S.k = S.on ? 1 : 0;
        for (var n = 0; n < 12; n++) { S.dt = secs / 12; S.t += S.dt; S.force = true; for (var u = 0; u < world.K.updates.length; u++) world.K.updates[u](S); }
        cam.th = want.th; cam.ph = want.ph; cam.r = want.r; cam.at.copy(want.at);
        S.force = true; render(1, 0); hooks.tick(S);
      },
      stop: function () {
        cancelAnimationFrame(raf); snd.stop(); disposeWorld(world); el.remove(); tags.remove();
        el.onpointerdown = el.onpointerup = el.onpointermove = el.onpointercancel = el.onlostpointercapture = el.onwheel = null;
      }
    };
  };
})();
