/* The eight interactive experiences: time machine, world history globe, human scale, science lab,
   humanitarian missions, archive, be the curator, junior explorer. */
(function () {
  'use strict';
  var MM = window.MM, B = MM.B, tx = MM.tx, esc = MM.esc, part = MM.part, store = MM.store;
  function $(q, el) { return (el || document).querySelector(q); }
  function $$(q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); }
  function D() { return store.get(); }
  function head(title, back) { return '<div class="ah"><a class="back" href="' + (back || '#explore') + '" aria-label="' + esc(tx('back')) + '">' + MM.icon('back') + '</a><h1>' + B(title) + '</h1></div>'; }
  function done(id, v) { store.mark('activities', id, v); }
  var EX = MM.EXHIBITS;

  /* ---------- shared world map drawing (equirectangular) ---------- */
  function drawMap(cv, dots, hl) {
    var g = cv.getContext('2d'), w = cv.width, h = cv.height, X = function (lon) { return (lon + 180) / 360 * w; }, Y = function (lat) { return (90 - lat) / 180 * h; };
    g.fillStyle = '#cfe0ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9cfb8'; g.strokeStyle = '#a99f88';
    (window.LAND || []).forEach(function (r) { g.beginPath(); r.forEach(function (p, k) { if (k) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.closePath(); g.fill(); g.stroke(); });
    (dots || []).forEach(function (d) { g.beginPath(); g.arc(X(d[1]), Y(d[0]), d === hl ? 7 : 4.5, 0, 7); g.fillStyle = d[2] || '#2B998F'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); });
    return { X: X, Y: Y };
  }

  /* ---------- 1 time machine ---------- */
  function timeMachine(view) {
    var eras = MM.ERAS, st = D().activities['exp-time'] || {}, y = st.y || 1909;
    view.innerHTML = head('时光机|Time machine') + '<label class="big">' + B('年份|Year') + ' <output id="yr">' + y + '</output><input id="ys" type="range" min="1700" max="2026" step="1" value="' + y + '" aria-describedby="ern"></label><div class="eras">' + eras.map(function (e) { return '<button type="button" class="chip" data-y="' + Math.round((e.from + e.to) / 2) + '">' + e.from + '–' + e.to + '</button>'; }).join('') + '</div>' +
      '<div class="tm"><div><h2 id="ern"></h2><p id="ert"></p><p class="note">' + B('时期概述是编辑撰写的解释性内容。本馆还没有可以合法展示的真实历史照片，地图上的点来自展品资料。|Period overviews are editorial interpretation. The museum does not yet hold real historical photos it may show; map dots come from the exhibit records.') + '</p></div><canvas id="tmap" width="720" height="360" role="img" aria-label="' + esc(tx('世界地图|World map')) + '"></canvas></div><h2>' + B('这个时期的展品|Exhibits of this period') + '</h2><div class="cards sm" id="tcards"></div>';
    function upd(v) {
      y = +v; $('#yr').textContent = y; var er = MM.eraOf(y);
      $('#ern').innerHTML = B(er.n) + ' <small>' + er.from + '–' + er.to + '</small>'; $('#ert').innerHTML = B(er.text);
      var list = EX.filter(function (e) { return e.year && e.year >= er.from && e.year <= er.to; });
      drawMap($('#tmap'), list.filter(function (e) { return e.place && (e.place[1] || e.place[2]); }).map(function (e) { return [e.place[1], e.place[2], e.year <= y ? '#C8A66A' : '#9aa4ab']; }));
      $('#tcards').innerHTML = list.length ? list.map(MM.card).join('') : '<p class="empty">' + B('这个时期本馆没有展品。|No exhibits from this period.') + '</p>';
      done('exp-time', { y: y });
    }
    $('#ys').oninput = function () { upd(this.value); };
    $$('[data-y]', view).forEach(function (b) { b.onclick = function () { $('#ys').value = b.dataset.y; upd(b.dataset.y); }; });
    upd(y);
  }

  /* ---------- 2 world history globe ---------- */
  function globe(view) {
    var C = window.COUNTRIES || {}, ids = Object.keys(C), year = (D().activities['exp-globe'] || {}).y || 2026;
    view.innerHTML = head('世界历史地球仪|World history globe') + '<div class="globewrap"><div id="gl" class="glob"></div><aside><label>' + B('年份|Year') + ' <output id="gy">' + year + '</output><input type="range" id="gys" min="1700" max="2026" value="' + year + '"></label><label class="sr" for="gq">' + B('search') + '</label><input id="gq" type="search" data-i18n-attr="placeholder:search" placeholder="' + esc(tx('search')) + '"><ul class="clist2" id="gli" role="listbox"></ul><div id="ginfo" aria-live="polite"></div></aside></div>' +
      '<p class="note">' + B('边界说明：国家的边界在历史上多次改变。这里的轮廓只是今天大致的海岸线，不表示任何时期的国界，展品的地点按今天的地名标注。|About borders: national borders have changed many times in history. The outlines here are only approximate present-day coastlines, not the borders of any period, and exhibit places use present-day names.') + '</p>';
    function info(id) {
      var c = C[id]; if (!c) return; var used = EX.filter(function (e) { return e.users.indexOf(id) >= 0 && (!e.year || e.year <= year); });
      $('#ginfo').innerHTML = '<h2>' + c.f + ' ' + B(c.n) + '</h2><p>' + B(MM.CONTINENTS[MM.continentOf(c.lat, c.lon)]) + (c.un && c.un.v ? ' · ' + B('联合国维和人员|UN peacekeepers') + ' ' + c.un.v.toLocaleString('en') : '') + '</p>' + (c.relief ? '<p>' + B(c.relief) + '</p>' : '') + '<p><a class="btn sm" href="#c-' + id + '">' + B('open') + '</a></p><div class="cards sm">' + used.slice(0, 6).map(MM.card).join('') + '</div>';
      if (spin) spin(c.lat, c.lon);
    }
    function list() { var q = MM.norm($('#gq').value); $('#gli').innerHTML = ids.filter(function (k) { return !q || MM.norm(C[k].n).indexOf(q) >= 0; }).map(function (k) { return '<li><button type="button" role="option" data-c="' + k + '">' + C[k].f + ' ' + B(C[k].n) + '</button></li>'; }).join(''); $$('#gli button').forEach(function (b) { b.onclick = function () { info(b.dataset.c); }; }); }
    $('#gq').oninput = list; list();
    var spin = null, host = $('#gl');
    $('#gys').oninput = function () { year = +this.value; $('#gy').textContent = year; done('exp-globe', { y: year }); if (redraw) redraw(); };
    var redraw = null;
    if (!MM.webgl() || !window.THREE) {
      var cv = document.createElement('canvas'); cv.width = 720; cv.height = 360; host.appendChild(cv);
      redraw = function () { var m = drawMap(cv, ids.map(function (k) { return [C[k].lat, C[k].lon, '#2B998F', k]; }).concat(EX.filter(function (e) { return e.year && e.year <= year && e.place && (e.place[1] || e.place[2]); }).map(function (e) { return [e.place[1], e.place[2], '#C8A66A']; }))); cv.onclick = function (ev) { var r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 720, y2 = (ev.clientY - r.top) / r.height * 360; var best = null, bd = 400; ids.forEach(function (k) { var d = Math.pow(m.X(C[k].lon) - x, 2) + Math.pow(m.Y(C[k].lat) - y2, 2); if (d < bd) { bd = d; best = k; } }); if (best) info(best); }; };
      redraw(); return;
    }
    var T = window.THREE, ren; try { ren = new T.WebGLRenderer({ antialias: true }); } catch (e) { host.innerHTML = '<p class="warn">' + B('webglOff') + '</p>'; return; }
    ren.outputEncoding = T.sRGBEncoding; ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); host.appendChild(ren.domElement);
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 50); cam.position.set(0, 0, 6.2);
    sc.add(new T.HemisphereLight('#ffffff', '#445566', 1.1)); var sun = new T.DirectionalLight('#fff', 0.6); sun.position.set(3, 2, 4); sc.add(sun);
    var tc = document.createElement('canvas'); tc.width = 2048; tc.height = 1024; drawMap(tc, []);
    var tex = new T.CanvasTexture(tc); tex.encoding = T.sRGBEncoding;
    var earth = new T.Mesh(new T.SphereGeometry(2, 64, 48), new T.MeshStandardMaterial({ map: tex, roughness: 0.85 })); sc.add(earth);
    function v3(lat, lon, r) { var phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new T.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); }
    var marks = new T.Group(), pins = []; earth.add(marks);
    redraw = function () {
      while (marks.children.length) marks.remove(marks.children[0]); pins = [];
      ids.forEach(function (k) { var m = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), new T.MeshBasicMaterial({ color: C[k].asean ? '#C8A66A' : '#2B998F' })); m.position.copy(v3(C[k].lat, C[k].lon, 2.02)); m.userData.c = k; marks.add(m); pins.push(m); });
      EX.filter(function (e) { return e.year && e.year <= year && e.place && (e.place[1] || e.place[2]); }).forEach(function (e) { var m = new T.Mesh(new T.SphereGeometry(0.025, 8, 6), new T.MeshBasicMaterial({ color: '#c0392b' })); m.position.copy(v3(e.place[1], e.place[2], 2.02)); marks.add(m); });
    };
    redraw();
    var rot = { x: 0.3, y: -1.8 }, drag = null, alive = true;
    spin = function (lat, lon) { rot.x = lat * Math.PI / 180; rot.y = -(lon + 90) * Math.PI / 180; };
    function size() { var w = host.clientWidth || 300, h = Math.min(w, 420); ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); window.addEventListener('resize', size);
    var el = ren.domElement; el.style.touchAction = 'none'; el.tabIndex = 0; el.setAttribute('aria-label', tx('世界历史地球仪：拖动转动，或用旁边的国家列表|World history globe: drag to turn, or use the country list beside it'));
    el.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, m: 0 }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; rot.y += dx * 0.008; rot.x = Math.max(-1.3, Math.min(1.3, rot.x + dy * 0.008)); });
    el.addEventListener('pointerup', function (e) { if (drag && drag.m < 6) { var r = el.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); var h = ray.intersectObjects(pins); if (h.length) info(h[0].object.userData.c); } drag = null; });
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') rot.y -= 0.1; if (e.key === 'ArrowRight') rot.y += 0.1; if (e.key === 'ArrowUp') rot.x -= 0.1; if (e.key === 'ArrowDown') rot.x += 0.1; });
    el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); alive = false; host.innerHTML = '<p class="warn">' + B('webglLost') + '</p>'; });
    (function loop() { if (!alive || !document.body.contains(el)) { ren.dispose(); return; } requestAnimationFrame(loop); if (!document.hidden) { if (!drag && !D().settings.reducedMotion) rot.y += 0.0015; earth.rotation.set(rot.x, rot.y, 0); ren.render(sc, cam); } })();
    info('my');
  }

  /* ---------- 3 human scale ---------- */
  function lengthOf(e) {
    var n = e.nums.filter(function (x) { return /长度|Length|高度|Height|翼展|Wingspan|直径|Diameter|船长|旋翼直径|Rotor/i.test(x[0]); })[0]; if (!n) return null;
    var en = part(n[1], 1), m = en.match(/([\d.,]+)\s*(cm|m|km)\b/); if (!m) return null;
    var v = parseFloat(m[1].replace(/,/g, '')); if (m[2] === 'cm') v /= 100; if (m[2] === 'km') v *= 1000;
    return { v: v, label: n[0], tall: /高度|Height/.test(n[0]) };
  }
  MM.lengthOf = lengthOf;
  function humanScale(view) {
    var opts = EX.map(function (e) { var l = lengthOf(e); return l ? { id: e.id, n: e.n, v: l.v, tall: l.tall } : null; }).filter(Boolean).concat(MM.SCALE.map(function (s) { return { id: s[0], n: s[1], v: s[2], tall: s[3] === 'h', everyday: true }; }));
    var st = D().activities['exp-scale'] || {}, pick = st.p || 'c-130', set = D().settings;
    view.innerHTML = head('人体比例|Human scale') + '<div class="row"><label>' + B('展品或物品|Exhibit or object') + ' <select id="hs">' + opts.map(function (o) { return '<option value="' + o.id + '"' + (o.id === pick ? ' selected' : '') + '>' + esc(tx(o.n)) + (o.everyday ? ' ★' : '') + '</option>'; }).join('') + '</select></label>' +
      '<label>' + B('参照身高|Height reference') + ' <select id="hp"><option value="adult"' + (set.person !== 'child' ? ' selected' : '') + '>' + esc(tx('大人 1.75 m|Adult 1.75 m')) + '</option><option value="child"' + (set.person === 'child' ? ' selected' : '') + '>' + esc(tx('小孩 1.20 m|Child 1.20 m')) + '</option></select></label><label>' + B('units') + ' <select id="hu"><option value="metric">' + esc(tx('公制|Metric')) + '</option><option value="imperial"' + (set.units === 'imperial' ? ' selected' : '') + '>' + esc(tx('英制|Imperial')) + '</option></select></label></div>' +
      '<canvas id="hcv" width="900" height="380" role="img"></canvas><p id="hres" class="lead" aria-live="polite"></p><p class="note">' + B('展品尺寸来自展品资料（多数尚待核实）。|Exhibit sizes come from the exhibit records (most pending verification).') + ' ' + B(MM.SCALE_NOTE) + ' ' + B('★ 表示日常物品。|★ marks everyday objects.') + '</p>';
    function draw() {
      var o = opts.filter(function (x) { return x.id === $('#hs').value; })[0], ph = $('#hp').value === 'child' ? 1.2 : 1.75, im = $('#hu').value === 'imperial';
      var cv = $('#hcv'), g = cv.getContext('2d'), w = cv.width, h = cv.height, ground = h - 40, maxM = Math.max(o.tall ? o.v : 2.2, ph) * 1.15, horizM = Math.max(o.tall ? 3 : o.v, 3) * 1.25;
      var k = Math.min((ground - 30) / maxM, (w - 140) / horizM);
      g.fillStyle = '#F4F2EA'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d3c8'; g.fillRect(0, ground, w, 40);
      /* floor markings every metre (or 5 / 10 m when large) */
      var stepM = horizM > 120 ? 20 : horizM > 40 ? 10 : horizM > 12 ? 5 : 1; g.strokeStyle = '#9b927f'; g.fillStyle = '#202C36'; g.font = '13px sans-serif';
      for (var m = 0; m * k < w - 40; m += stepM) { var x = 40 + m * k; g.beginPath(); g.moveTo(x, ground); g.lineTo(x, ground + 10); g.stroke(); g.fillText(im ? Math.round(m * 3.28084) + ' ft' : m + ' m', x - 8, ground + 26); }
      var px = 40 + 0.2 * k, pw = ph * 0.26 * k, phh = ph * k; g.fillStyle = '#7a8792'; g.fillRect(px, ground - phh * 0.82, pw, phh * 0.82); g.beginPath(); g.arc(px + pw / 2, ground - phh * 0.91, phh * 0.08, 0, 7); g.fill();
      var ox = px + pw + 0.5 * k, ol = o.tall ? Math.max(0.6, o.v * 0.4) * k : o.v * k, oh = o.tall ? o.v * k : Math.min(ground - 30, Math.max(6, o.v * 0.18 * k));
      g.fillStyle = o.everyday ? '#8fc7b9' : '#C8A66A'; g.fillRect(ox, ground - oh, ol, oh); g.strokeStyle = '#202C36'; g.strokeRect(ox, ground - oh, ol, oh);
      var ratio = o.v / ph, val = im ? (o.v * 3.28084).toFixed(o.v < 10 ? 1 : 0) + ' ft' : (o.v < 10 ? o.v.toFixed(2) : Math.round(o.v)) + ' m';
      $('#hres').innerHTML = B(o.n) + ': <b>' + val + '</b> — ' + B('大约是参照人身高的|about') + ' <b>' + (ratio < 1 ? ratio.toFixed(2) : ratio.toFixed(1)) + '×</b> ' + B('倍|the reference height');
      $('#hcv').setAttribute('aria-label', tx(o.n) + ' ' + val);
      store.setting('person', $('#hp').value); store.setting('units', $('#hu').value); done('exp-scale', { p: o.id });
    }
    $$('select', view).forEach(function (s) { s.onchange = draw; }); draw();
  }

  /* ---------- 4 science lab ---------- */
  function lab(view, id) {
    if (!id) { view.innerHTML = head('民用科学实验室|Civilian science lab') + '<p>' + B('每个实验都用真实公式，写明假设和单位。|Each experiment uses a real formula, with its assumptions and units.') + '</p><div class="xgrid">' + MM.LAB.map(function (d) { return '<a class="xcard" href="#exp-lab-' + d.id.slice(4) + '">' + MM.icon('flask') + '<b>' + B(d.n) + '</b><small>' + B(d.f) + '</small>' + (D().activities[d.id] ? '<span class="done">' + MM.icon('check') + '</span>' : '') + '</a>'; }).join('') + '</div>'; return; }
    var d = MM.labById['lab-' + id]; if (!d) return false;
    var saved = (D().activities[d.id] || {}).v || {}, p = {};
    d.p.forEach(function (x) { p[x[0]] = saved[x[0]] != null ? saved[x[0]] : x[5]; });
    view.innerHTML = head(d.n, '#exp-lab') + '<canvas id="lc" width="720" height="320" role="img"></canvas><div class="labout" id="lo" aria-live="polite"></div><div class="sliders">' + d.p.map(function (x) { return '<label>' + B(x[1]) + ' <output id="o-' + x[0] + '"></output><input type="range" id="r-' + x[0] + '" min="' + x[2] + '" max="' + x[3] + '" step="' + x[4] + '" value="' + p[x[0]] + '"></label>'; }).join('') + '</div>' +
      '<section class="formula"><h2>' + B('公式|Formula') + '</h2><p><code>' + B(d.f) + '</code></p><h3>' + B('假设|Assumptions') + '</h3><p>' + B(d.a) + '</p></section>';
    var raf = 0;
    function upd() {
      d.p.forEach(function (x) { p[x[0]] = +$('#r-' + x[0]).value; $('#o-' + x[0]).textContent = p[x[0]] + (x[6] ? ' ' + x[6] : ''); });
      var r = d.calc(p), im = D().settings.units === 'imperial', cv = $('#lc');
      d.draw(cv.getContext('2d'), cv.width, cv.height, p, r);
      $('#lo').innerHTML = d.out(r, p, im).map(function (o) { return '<span><small>' + B(o[0]) + '</small><b>' + B(o[1]) + '</b></span>'; }).join('');
      cv.setAttribute('aria-label', d.out(r, p, im).map(function (o) { return tx(o[0]) + ' ' + tx(o[1]); }).join('; '));
      done(d.id, { v: Object.assign({}, p) });
    }
    $$('.sliders input', view).forEach(function (i) { i.oninput = upd; }); upd();
    if (d.live) (function loop() { if (!document.body.contains($('#lc') || document.createElement('i'))) return; raf = requestAnimationFrame(loop); if (!document.hidden && !D().settings.reducedMotion) { var r = d.calc(p), cv = $('#lc'); if (cv) d.draw(cv.getContext('2d'), cv.width, cv.height, p, r); } })();
    void raf;
  }

  /* ---------- 5 humanitarian missions ---------- */
  function aid(view, id) {
    if (!id) { view.innerHTML = head('人道救援任务|Humanitarian missions') + '<p>' + B('地点和人物都是虚构的。好的决定来自合作、关怀和合理使用物资。|Places and people are fictional. Good decisions come from cooperation, care and careful use of supplies.') + '</p><div class="xgrid">' + MM.AID.map(function (s) { var r = D().missions[s.id]; return '<a class="xcard" href="#exp-aid-' + s.id.slice(4) + '">' + MM.icon('heart') + '<b>' + B(s.n) + '</b><small>' + B(s.place) + '</small>' + (r ? '<span class="done">' + MM.icon('check') + ' ' + r.score + '/' + r.max + '</span>' : '') + '</a>'; }).join('') + '</div>'; return; }
    var s = MM.AID.filter(function (x) { return x.id === 'aid-' + id; })[0]; if (!s) return false;
    var k = 0, score = 0, max = s.steps.reduce(function (a, x) { return a + Math.max.apply(null, x.opts.map(function (o) { return o[1]; })); }, 0), log = [];
    function step() {
      if (k >= s.steps.length) {
        var pct = score / max; store.mark('missions', s.id, { score: score, max: max });
        view.innerHTML = head(s.n, '#exp-aid') + '<p class="lead">' + B(pct >= 0.8 ? '你用合作和关怀帮助了很多人。|You helped many people with cooperation and care.' : pct >= 0.5 ? '不错！有些决定还可以更周到。|Good! Some choices could be more thoughtful.' : '再试一次，想想谁最需要帮助。|Try again and think about who needs help most.') + '</p><p><b>' + score + ' / ' + max + '</b></p><ol>' + log.join('') + '</ol><p><a class="btn" href="#exp-aid-' + id + '">' + B('again') + '</a> <a class="btn ghost" href="#exp-aid">' + B('back') + '</a></p>';
        return;
      }
      var q = s.steps[k];
      view.innerHTML = head(s.n, '#exp-aid') + '<p class="note">' + B(s.place) + ' · ' + (k + 1) + ' / ' + s.steps.length + '</p>' + (k === 0 ? '<p class="lead">' + B(s.intro) + '</p>' : '') + '<fieldset class="quiz"><legend>' + B(q.q) + '</legend>' + MM.shuffle(q.opts.map(function (_, i) { return i; })).map(function (i) { return '<button type="button" data-i="' + i + '">' + B(q.opts[i][0]) + '</button>'; }).join('') + '<p class="why" hidden aria-live="polite"></p></fieldset>';
      $$('fieldset button', view).forEach(function (b) {
        b.onclick = function () {
          var o = q.opts[+b.dataset.i], best = Math.max.apply(null, q.opts.map(function (x) { return x[1]; })); score += o[1]; log.push('<li>' + B(q.q) + ' — ' + B(o[0]) + '<br><small>' + B(o[2]) + '</small></li>');
          $$('fieldset button', view).forEach(function (x) { x.disabled = true; x.classList.toggle('good', q.opts[+x.dataset.i][1] === best); });
          var w = $('.why', view); w.hidden = false; w.innerHTML = B(o[2]) + ' <button type="button" class="btn sm" id="nx">' + B('next') + '</button>'; $('#nx').focus(); $('#nx').onclick = function () { k++; step(); };
        };
      });
    }
    step();
  }

  /* ---------- 6 historical archive ---------- */
  function archive(view) {
    var A = MM.ARCHIVE, pg = (D().activities['exp-archive'] || {}).p || 0;
    view.innerHTML = head('历史档案|Historical archive') + '<p>' + B('每件资料都标明是“历史资料”还是“示意图”。|Each item is marked as a historical record or an illustration.') + '</p><div class="drawers">' + [1, 2, 3].map(function (n) {
      return '<div class="drawer"><button type="button" class="dh" aria-expanded="false" aria-controls="dr' + n + '">' + MM.icon('drawer') + ' ' + B('抽屉|Drawer') + ' ' + n + '</button><div class="dc" id="dr' + n + '" hidden>' + A.filter(function (a) { return a.drawer === n; }).map(function (a) {
        return '<article class="doc ' + a.kind + '"><span class="tag">' + B(a.kind === 'illus' ? 'illus' : 'authentic') + '</span>' + (a.kind === 'record' && !a.src ? ' ' + MM.statusTag('pending') : '') + '<h3>' + B(a.n) + '</h3><p>' + B(a.text) + '</p>' + (a.src ? '<p class="note">' + esc(MM.SOURCES[a.src].publisher) + '</p>' : '') + '<button type="button" class="btn sm ghost" data-z="' + a.id + '">' + MM.icon('zoom') + ' ' + B('放大|Zoom') + '</button></article>';
      }).join('') + '</div></div>';
    }).join('') + '</div><h2>' + B('翻一翻书|Turn the pages') + '</h2><div class="book" id="book" aria-live="polite"></div><div class="row"><button type="button" class="btn" id="bp">' + B('prev') + '</button><button type="button" class="btn" id="bn">' + B('next') + '</button></div><p class="note">' + B(MM.BOOK_NOTE) + '</p>' +
      '<h2>' + B('今昔对比|Then and now') + '</h2><p>' + B('本馆还没有可以合法展示的历史照片，所以这里只提供今天的地图，用来对照展品资料里的地点。|The museum does not yet hold historical photos it may show, so only present-day maps are offered here to compare with places in the exhibit records.') + '</p><div class="list">' + ['wright-flyer', 'hms-victory', 'c-130'].map(function (id) { var e = MM.byId[id]; return '<a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=' + e.place[1] + '&mlon=' + e.place[2] + '#map=10/' + e.place[1] + '/' + e.place[2] + '">' + MM.icon('pin') + ' ' + B(e.place[0]) + ' (' + B(e.n) + ') ↗</a>'; }).join('') + '</div>';
    $$('.dh', view).forEach(function (b) { b.onclick = function () { var c = document.getElementById(b.getAttribute('aria-controls')), open = c.hidden; c.hidden = !open; b.setAttribute('aria-expanded', String(open)); MM.audio.page(); }; });
    $$('[data-z]', view).forEach(function (b) { b.onclick = function () { var a = A.filter(function (x) { return x.id === b.dataset.z; })[0]; var z = 1; MM.openDialog(B(a.n), '<div class="zoomwrap"><div class="doc big ' + a.kind + '" id="zd"><span class="tag">' + B(a.kind === 'illus' ? 'illus' : 'authentic') + '</span><p>' + B(a.text) + '</p></div></div><div class="row"><button type="button" class="btn sm" id="z1">+</button><button type="button" class="btn sm" id="z2">−</button></div>'); $('#z1').onclick = function () { z = Math.min(3, z + 0.25); $('#zd').style.transform = 'scale(' + z + ')'; }; $('#z2').onclick = function () { z = Math.max(1, z - 0.25); $('#zd').style.transform = 'scale(' + z + ')'; }; }; });
    function book() { var p = MM.BOOK[pg]; $('#book').innerHTML = '<div class="page turn"><small>' + (pg + 1) + ' / ' + MM.BOOK.length + '</small><h3>' + B(p[0]) + '</h3><p>' + B(p[1]) + '</p><span class="tag">' + B('illus') + '</span></div>'; $('#bp').disabled = pg === 0; $('#bn').disabled = pg === MM.BOOK.length - 1; done('exp-archive', { p: pg }); }
    $('#bp').onclick = function () { pg--; MM.audio.page(); book(); }; $('#bn').onclick = function () { pg++; MM.audio.page(); book(); };
    book();
  }

  /* ---------- 7 be the curator ---------- */
  function curator(view, arg) {
    var d = D(), idx = arg != null && arg !== '' ? +arg : -1, ex = idx >= 0 && d.exhibitions[idx] ? JSON.parse(JSON.stringify(d.exhibitions[idx])) : { title: '', theme: 'aviation', items: [] };
    var themes = MM.GALLERIES.filter(function (g) { return g.exhibits.length; });
    function render() {
      view.innerHTML = head('我来策展|Be the curator', '#mine') + '<p>' + B('选一个主题，挑最多 6 件展品，写下你的说明，然后保存。图片是本馆的示意图。|Choose a theme, pick up to 6 exhibits, write your captions and save. Pictures are this museum\'s illustrations.') + '</p>' +
        '<label>' + B('展览名称|Exhibition title') + ' <input id="ct" maxlength="60" value="' + esc(ex.title) + '"></label><label>' + B('theme') + ' <select id="cth">' + themes.map(function (g) { return '<option value="' + g.id + '"' + (g.id === ex.theme ? ' selected' : '') + '>' + esc(tx(g.n)) + '</option>'; }).join('') + '</select></label>' +
        '<h2>' + B('挑选展品|Pick exhibits') + ' (' + ex.items.length + '/6)</h2><div class="picks">' + MM.gById[ex.theme].exhibits.map(function (id) { var e = MM.byId[id], on = ex.items.some(function (x) { return x.id === id; }); return '<button type="button" class="pick' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-id="' + id + '"' + (!on && ex.items.length >= 6 ? ' disabled' : '') + '>' + B(e.n) + '</button>'; }).join('') + '</div>' +
        '<h2>' + B('排列和说明|Arrange and caption') + '</h2><ol class="arr">' + ex.items.map(function (x, i) { var e = MM.byId[x.id]; return '<li><span class="pic">' + '<img alt="" src="assets/thumbnails/' + e.id + '.jpg" onerror="this.remove()"></span><div><b>' + B(e.n) + '</b><label class="sr" for="cap' + i + '">' + B('caption') + '</label><textarea id="cap' + i + '" maxlength="240" rows="2" data-i="' + i + '">' + esc(x.cap || '') + '</textarea></div><div class="ud"><button type="button" class="btn sm ghost" data-up="' + i + '" aria-label="' + esc(tx('上移|Move up')) + '">↑</button><button type="button" class="btn sm ghost" data-dn="' + i + '" aria-label="' + esc(tx('下移|Move down')) + '">↓</button></div></li>'; }).join('') + '</ol>' +
        '<div class="row"><button type="button" class="btn" id="csave"' + (ex.items.length ? '' : ' disabled') + '>' + B('save') + '</button>' + (idx >= 0 ? '<button type="button" class="btn danger" id="cdel">' + B('delete') + '</button>' : '') + '</div>';
      $('#ct').oninput = function () { ex.title = this.value; };
      $('#cth').onchange = function () { ex.theme = this.value; render(); };
      $$('.pick', view).forEach(function (b) { b.onclick = function () { var i = ex.items.map(function (x) { return x.id; }).indexOf(b.dataset.id); if (i >= 0) ex.items.splice(i, 1); else if (ex.items.length < 6) ex.items.push({ id: b.dataset.id, cap: '' }); render(); }; });
      $$('textarea', view).forEach(function (t) { t.oninput = function () { ex.items[+t.dataset.i].cap = t.value; }; });
      $$('[data-up]', view).forEach(function (b) { b.onclick = function () { var i = +b.dataset.up; if (i > 0) { var t = ex.items[i]; ex.items[i] = ex.items[i - 1]; ex.items[i - 1] = t; render(); } }; });
      $$('[data-dn]', view).forEach(function (b) { b.onclick = function () { var i = +b.dataset.dn; if (i < ex.items.length - 1) { var t = ex.items[i]; ex.items[i] = ex.items[i + 1]; ex.items[i + 1] = t; render(); } }; });
      $('#csave').onclick = function () { ex.title = ex.title.trim() || tx('myExhibitions'); ex.t = Date.now(); if (idx >= 0) d.exhibitions[idx] = ex; else { d.exhibitions.push(ex); idx = d.exhibitions.length - 1; } store.save(); store.award(); MM.toast(B('saved')); location.hash = '#exp-curator-' + idx; };
      var del = $('#cdel'); if (del) del.onclick = function () { d.exhibitions.splice(idx, 1); store.save(); location.hash = '#mine'; };
    }
    render();
  }

  /* ---------- 8 junior explorer ---------- */
  function junior(view, id) {
    if (!id) { view.innerHTML = head('小小探索家|Junior explorer') + '<div class="xgrid">' + MM.JUNIOR.map(function (m) { return '<a class="xcard kid" href="#exp-junior-' + m.id.slice(3) + '">' + MM.icon('star') + '<b>' + B(m.n) + '</b>' + (D().missions[m.id] ? '<span class="done">' + MM.icon('check') + '</span>' : '') + '</a>'; }).join('') + '</div>'; return; }
    var m = MM.JUNIOR.filter(function (x) { return x.id === 'jr-' + id; })[0]; if (!m) return false;
    var C = window.COUNTRIES || {}, Q = [];
    if (m.kind === 'year') m.ids.forEach(function (i) { var e = MM.byId[i]; Q.push({ q: part(e.n, 0) + '是哪一年的？|' + part(e.n, 1) + ': which year?', a: String(e.year), opts: MM.shuffle([e.year, e.year + 10, e.year - 25].map(String)), hint: '看看这个展品的百科条目。|Look at this exhibit\'s encyclopedia entry.', link: '#a-' + e.id }); });
    if (m.kind === 'continent') m.ids.forEach(function (k) { var c = C[k], a = MM.continentOf(c.lat, c.lon); Q.push({ q: part(c.n, 0) + '在哪个大洲？|' + part(c.n, 1) + ': which continent?', a: a, opts: MM.shuffle([a].concat(MM.shuffle(Object.keys(MM.CONTINENTS).filter(function (x) { return x !== a; })).slice(0, 2))), names: MM.CONTINENTS, hint: '在地球仪上找一找。|Find it on the globe.', link: '#exp-globe' }); });
    if (m.kind === 'science') Q = [{ q: '一块木头放进水里会怎样？|What happens to a block of wood in water?', a: 'f', opts: ['f', 's'], names: { f: '浮起来|It floats', s: '沉下去|It sinks' }, hint: '木头的密度比水小。|Wood is less dense than water.', link: '#exp-lab-float' }, { q: '热气球里的空气为什么要加热？|Why is the air in a hot-air balloon heated?', a: 'l', opts: ['l', 'h'], names: { l: '热空气更轻，能把气球托起来|Hot air is lighter and lifts the balloon', h: '为了让乘客暖和|To keep passengers warm' }, hint: '试试热气球实验。|Try the balloon experiment.', link: '#exp-lab-balloon' }, { q: '机翼飞得越快，升力会？|The faster a wing moves, the lift…', a: 'u', opts: ['u', 'd'], names: { u: '变大|gets bigger', d: '变小|gets smaller' }, hint: '升力和速度的平方有关。|Lift depends on speed squared.', link: '#exp-lab-wing' }];
    if (m.kind === 'museum') Q = [{ q: '船和潜艇在哪个展厅？|Which gallery has ships and submarines?', a: 'maritime', opts: MM.shuffle(['maritime', 'space', 'peace']), names: { maritime: MM.gById.maritime.n, space: MM.gById.space.n, peace: MM.gById.peace.n }, hint: '看看平面图。|Look at the floor plan.', link: '#explore' }, { q: '博物馆有几个展厅？|How many galleries does the museum have?', a: String(MM.GALLERIES.length), opts: MM.shuffle([String(MM.GALLERIES.length), '5', '20']), hint: '数一数平面图上的格子。|Count the squares on the plan.', link: '#explore' }];
    if (m.kind === 'order') { var es = m.ids.map(function (i) { return MM.byId[i]; }), sorted = es.slice().sort(function (a, b) { return a.year - b.year; }); Q = [{ q: '哪一个最早？|Which came first?', a: sorted[0].id, opts: MM.shuffle(es.map(function (e) { return e.id; })), names: es.reduce(function (o, e) { o[e.id] = e.n; return o; }, {}), hint: '看时间线。|Look at the timeline.', link: '#timeline' }, { q: '哪一个最新？|Which is newest?', a: sorted[sorted.length - 1].id, opts: MM.shuffle(es.map(function (e) { return e.id; })), names: es.reduce(function (o, e) { o[e.id] = e.n; return o; }, {}), hint: '看时间线。|Look at the timeline.', link: '#timeline' }]; }
    if (m.kind === 'help') Q = [{ q: '水灾后最先需要什么？|What is needed first after a flood?', a: 'w', opts: MM.shuffle(['w', 't', 'g']), names: { w: '干净的饮用水|Clean drinking water', t: '玩具|Toys', g: '游戏机|Game consoles' }, hint: '人几天不喝水就有危险。|People are in danger after a few days without water.', link: '#exp-aid-flood' }, { q: '分发物资时应该？|When handing out supplies, you should…', a: 'f', opts: MM.shuffle(['f', 'q']), names: { f: '公平排队，先照顾老人和病人|Queue fairly and help older and sick people first', q: '谁跑得快谁先拿|Whoever runs fastest goes first' }, hint: '公平和关怀。|Fairness and care.', link: '#exp-aid' }];
    var k = 0, right = 0;
    function show() {
      if (k >= Q.length) { store.mark('missions', m.id, { score: right, max: Q.length }); view.innerHTML = head(m.n, '#exp-junior') + '<p class="lead big">' + MM.icon('star') + ' ' + B(right === Q.length ? 'wellDone' : 'keepGoing') + ' ' + right + ' / ' + Q.length + '</p><p><a class="btn" href="#exp-junior-' + id + '">' + B('again') + '</a> <a class="btn ghost" href="#exp-junior">' + B('back') + '</a></p>'; MM.audio.chime(); return; }
      var q = Q[k], tries = 0;
      view.innerHTML = head(m.n, '#exp-junior') + '<p class="note">' + (k + 1) + ' / ' + Q.length + '</p><fieldset class="quiz kid"><legend>' + B(q.q) + '</legend>' + q.opts.map(function (o) { return '<button type="button" data-o="' + esc(o) + '">' + B(q.names ? q.names[o] : o) + '</button>'; }).join('') + '<p class="why" aria-live="polite"></p></fieldset><p><button type="button" class="btn ghost" id="hint">' + MM.icon('bulb') + ' ' + B('hint') + '</button></p>';
      $('#hint').onclick = function () { $('.why', view).innerHTML = B(q.hint) + ' <a href="' + q.link + '">' + B('open') + '</a>'; };
      $$('fieldset button', view).forEach(function (b) {
        b.onclick = function () {
          if (b.dataset.o === q.a) { if (!tries) right++; b.classList.add('good'); $$('fieldset button', view).forEach(function (x) { x.disabled = true; }); $('.why', view).innerHTML = B('wellDone') + ' <button type="button" class="btn sm" id="nx">' + B('next') + '</button>'; $('#nx').focus(); $('#nx').onclick = function () { k++; show(); }; }
          else { tries++; b.classList.add('bad'); b.disabled = true; $('.why', view).innerHTML = B('again') + ' — ' + B(q.hint); }
        };
      });
    }
    show();
  }

  MM.experience = function (arg, view) {
    var m = String(arg || '').match(/^([a-z]+)(?:-(.+))?$/); if (!m) return false;
    var id = m[1], sub = m[2];
    if (id === 'time') timeMachine(view); else if (id === 'globe') globe(view); else if (id === 'scale') humanScale(view);
    else if (id === 'lab') return lab(view, sub) !== false; else if (id === 'aid') return aid(view, sub) !== false; else if (id === 'archive') archive(view);
    else if (id === 'curator') curator(view, sub); else if (id === 'junior') return junior(view, sub) !== false; else return false;
    return true;
  };
})();
