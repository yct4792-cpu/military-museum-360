/* Transport aircraft. The C-130 is the standard every other item follows. Units: 1 unit = 4 m. */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360, ease = H.ease, clamp = H.clamp;

  /* ---------- C-130 Hercules ---------- */
  var C130_BODY = [
    [3.76, 0.66, 0.01, 0.01, 2], [3.68, 0.68, 0.14, 0.13, 2], [3.55, 0.71, 0.27, 0.27, 2.0], [3.38, 0.74, 0.38, 0.40, 2.1],
    [3.18, 0.78, 0.47, 0.50, 2.2], [2.92, 0.805, 0.53, 0.56, 2.35], [2.50, 0.81, 0.555, 0.565, 2.45], [2.00, 0.80, 0.56, 0.565, 2.5],
    [1.00, 0.80, 0.56, 0.565, 2.5], [0.00, 0.80, 0.56, 0.565, 2.5], [-0.70, 0.80, 0.56, 0.565, 2.5], [-1.15, 0.81, 0.56, 0.555, 2.5],
    [-1.60, 0.87, 0.545, 0.50, 2.4], [-2.10, 0.98, 0.48, 0.385, 2.25], [-2.60, 1.10, 0.37, 0.27, 2.1], [-3.10, 1.21, 0.23, 0.16, 2],
    [-3.45, 1.28, 0.11, 0.08, 2], [-3.66, 1.31, 0.02, 0.02, 2]
  ];
  function c130Skin(H2) {
    var W = 2048, Hc = 1024, c = document.createElement('canvas'); c.width = W; c.height = Hc;
    var g = c.getContext('2d'), x0 = 3.72, L = 7.38, TAU = Math.PI * 2;
    var U = function (x) { return (x0 - x) / L * W; }, Y = function (a) { return (1 - a / TAU) * Hc; };
    var gr = g.createLinearGradient(0, 0, 0, Hc);
    gr.addColorStop(0, '#8c9399'); gr.addColorStop(0.5, '#9aa1a6'); gr.addColorStop(1, '#8c9399');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hc);
    /* radome a little darker */
    g.fillStyle = '#7d848a'; g.fillRect(0, 0, U(3.47), Hc);
    /* weathering streaks */
    for (var i = 0; i < 260; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '40,45,50') + ',' + (0.02 + H.rnd(i) * 0.04) + ')'; g.fillRect(H.rnd(i + 1) * W, H.rnd(i + 2) * Hc, 30 + H.rnd(i + 3) * 160, 2 + H.rnd(i + 4) * 8); }
    /* panel lines: frames and stringers */
    g.strokeStyle = 'rgba(40,44,50,.38)'; g.lineWidth = 1.4;
    for (var x = 3.4; x > -3.5; x -= 0.33) { g.beginPath(); g.moveTo(U(x), 0); g.lineTo(U(x), Hc); g.stroke(); }
    for (var a = 0.3; a < TAU; a += 0.42) { g.beginPath(); g.moveTo(U(3.3), Y(a)); g.lineTo(U(-3.3), Y(a)); g.stroke(); }
    g.fillStyle = 'rgba(40,44,50,.22)';
    for (var r = 0; r < 1800; r++) g.fillRect(U(3.3 - (r % 60) * 0.11), Y(0.3 + Math.floor(r / 60) * 0.21), 1.5, 1.5);
    function quad(xa, xb, a0, a1, fill, mirror, rad) {
      [false, true].forEach(function (m) {
        if (m && !mirror) return;
        var A0 = m ? TAU - a1 : a0, A1 = m ? TAU - a0 : a1;
        g.fillStyle = fill; g.beginPath();
        if (g.roundRect) g.roundRect(U(xa), Y(A1), U(xb) - U(xa), Y(A0) - Y(A1), rad || 4); else g.rect(U(xa), Y(A1), U(xb) - U(xa), Y(A0) - Y(A1));
        g.fill();
      });
    }
    function glass(xa, xb, a0, a1, mirror) {
      quad(xa, xb, a0, a1, '#2a3036', mirror, 6);
      quad(xa - 0.006, xb + 0.006, a0 + 0.02, a1 - 0.02, '#141c24', mirror, 5);
      quad(xa - 0.012, xa - 0.03, a0 + 0.05, a1 - 0.12, 'rgba(190,215,235,.35)', mirror, 3);
    }
    /* windscreen panels across the top front */
    for (var k = -3; k < 3; k++) glass(3.24, 3.06, Math.PI + k * 0.29 + 0.025, Math.PI + (k + 1) * 0.29 - 0.025, false);
    /* side windows, eyebrow windows, chin windows */
    glass(3.03, 2.86, 2.02, 2.32, true); glass(2.84, 2.70, 2.04, 2.30, true);
    glass(2.99, 2.86, 2.50, 2.70, true);
    glass(3.44, 3.30, 0.42, 0.88, true);
    /* paratroop doors near the back, both sides */
    [true].forEach(function () {
      g.strokeStyle = 'rgba(30,34,38,.75)'; g.lineWidth = 3;
      [[-0.82, -1.12, 1.0, 1.95], [-0.82, -1.12, TAU - 1.95, TAU - 1.0]].forEach(function (d) { g.strokeRect(U(d[0]), Y(d[3]), U(d[1]) - U(d[0]), Y(d[2]) - Y(d[3])); });
    });
    glass(-0.90, -1.04, 1.55, 1.75, true);
    /* crew door, port (-z) side, forward */
    g.strokeStyle = 'rgba(30,34,38,.75)'; g.lineWidth = 3;
    g.strokeRect(U(2.62), Y(TAU - 1.55), U(2.36) - U(2.62), Y(TAU - 0.62) - Y(TAU - 1.55));
    /* small round windows along the hold */
    [1.75, 0.95, 0.15, -0.45].forEach(function (px) { [1.82, TAU - 1.82].forEach(function (pa) { g.fillStyle = '#20282f'; g.beginPath(); g.ellipse(U(px), Y(pa), 9, 13, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(190,215,235,.4)'; g.beginPath(); g.ellipse(U(px) - 2, Y(pa) - 3, 3, 4, 0, 0, 7); g.fill(); }); });
    /* loading ramp and upper cargo door seams under the upswept tail */
    g.strokeStyle = 'rgba(25,28,32,.8)'; g.lineWidth = 3;
    [[0, 0.78], [TAU - 0.78, TAU]].forEach(function (b) { g.strokeRect(U(-1.18), Y(b[1]), U(-2.95) - U(-1.18), Y(b[0]) - Y(b[1])); });
    g.beginPath(); g.moveTo(U(-2.1), Y(0)); g.lineTo(U(-2.1), Y(0.78)); g.moveTo(U(-2.1), Y(TAU)); g.lineTo(U(-2.1), Y(TAU - 0.78)); g.stroke();
    /* walkway stripe and a plain museum number (no national markings) */
    g.fillStyle = 'rgba(40,44,48,.5)'; g.fillRect(U(1.4), Y(Math.PI + 0.06), U(-0.2) - U(1.4), 6);
    g.fillStyle = '#2b3036'; g.font = '700 46px system-ui, sans-serif'; g.textAlign = 'center';
    g.save(); g.translate(U(0.55), Y(1.05)); g.scale(1, -1); g.scale(1, -1); g.fillText('M-01', 0, 0); g.restore();
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    return t;
  }
  function panelTex(base, lines, w, h) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 120; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '30,35,40') + ',' + (0.02 + H.rnd(i + 50) * 0.04) + ')'; g.fillRect(H.rnd(i) * 512, H.rnd(i + 9) * 512, 20 + H.rnd(i + 3) * 120, 3 + H.rnd(i + 4) * 10); }
    g.strokeStyle = 'rgba(35,40,46,.35)'; g.lineWidth = 1.5;
    for (var k = 1; k < (lines || 8); k++) { g.beginPath(); g.moveTo(0, k * 512 / (lines || 8)); g.lineTo(512, k * 512 / (lines || 8)); g.stroke(); g.beginPath(); g.moveTo(k * 512 / (lines || 8), 0); g.lineTo(k * 512 / (lines || 8), 512); g.stroke(); }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w || 1, h || 1);
    return t;
  }
  /* planar uv for a foil mesh (x,z) so panel textures show */
  function planarUV(mesh, sx, sz, axis) {
    var p = mesh.geometry.attributes.position, uv = [];
    for (var i = 0; i < p.count; i++) uv.push(p.getX(i) * sx, (axis === 'y' ? p.getY(i) : p.getZ(i)) * sz);
    mesh.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  }

  H.item({
    id: 'c-130', room: 'transport', e: '✈️', n: 'C-130 “大力神”运输机|C-130 Hercules', inside: true,
    what: '一种有四台螺旋桨发动机的军用运输机，能在短而简陋的跑道上起降，运送人员、货物和救灾物资。|A four-engine propeller transport plane that can use short, rough runways to carry people, cargo and disaster-relief supplies.',
    how: 'C-130 的主要任务是空运：把货盘、车辆和人员送到前方机场，也用来空投物资、运送伤病员、搜救和救灾。机尾的坡道可以放下，小型车辆能直接开进货舱。有些国家还有空中加油、气象观测和森林灭火的改装型。|The C-130\'s main job is airlift: carrying pallets, vehicles and people to forward airfields. It also drops supplies by parachute, carries patients, and helps in search and rescue and disaster relief. The rear ramp lowers so small vehicles can drive straight into the hold. Some countries fly versions for air refuelling, weather research and fighting forest fires.',
    nums: [['长度|Length', '约 29.8 m|about 29.8 m'], ['翼展|Wingspan', '约 40.4 m|about 40.4 m'], ['高度|Height', '约 11.6 m|about 11.6 m'], ['巡航速度|Cruise speed', '约 540 km/h|about 540 km/h'], ['航程|Range', '约 3,800 km（视载重）|about 3,800 km (depends on load)'], ['载重|Payload', '约 19 吨，或约 92 名乘员|about 19 t, or about 92 troops']],
    ver: 'C-130H',
    users: ['us', 'my', 'id', 'th', 'ph', 'sg', 'au', 'ca', 'jp', 'in', 'br', 'eg', 'sa', 'kr', 'tr', 'pk'],
    year: 1954, place: ['美国加州伯班克|Burbank, California, USA', 34.18, -118.31],
    hist: '1954 年，原型机 YC-130 在美国加州伯班克首飞。此后一直改进，已生产 2,500 架以上，是生产时间最长的军用飞机之一。马来西亚皇家空军从 1970 年代起使用 C-130H。|In 1954 the YC-130 prototype first flew at Burbank, California. It has been improved ever since and more than 2,500 have been built, making it one of the longest-produced military aircraft. The Royal Malaysian Air Force has flown the C-130H since the 1970s.',
    facts: ['1963 年，一架 KC-130F 在航空母舰上试验起飞和降落，至今仍是在航母上降落过的最大飞机之一。|In 1963 a KC-130F tested landings and take-offs on an aircraft carrier. It is still among the largest aircraft ever to land on one.', '有的型号装上滑橇在南极冰原起降，还有专门飞进飓风里测量天气的型号。|Some versions use skis to land on Antarctic ice, and one version flies into hurricanes to measure the weather.'],
    quiz: [
      ['C-130 的机尾有什么特别设计？|What is special about the back of a C-130?', ['可以放下的装货坡道|A ramp that lowers for loading', '第二个驾驶舱|A second cockpit', '一个大烟囱|A big chimney'], 0, '坡道放下后，车辆和货盘可以直接进入货舱。|With the ramp down, vehicles and pallets can go straight into the hold.'],
      ['C-130 有几台发动机？|How many engines does a C-130 have?', ['2 台|2', '4 台|4', '6 台|6'], 1, '它有四台涡轮螺旋桨发动机，每台带动一副螺旋桨。|It has four turboprop engines, each turning one propeller.'],
      ['为什么很多国家用 C-130 救灾？|Why do many countries use the C-130 for disaster relief?', ['它能在短而简陋的跑道起降|It can use short, rough runways', '它比喷气客机快|It is faster than a jet airliner', '它不需要飞行员|It needs no pilots'], 0, '灾区的机场往往很小或受损，C-130 仍能降落，送去食物、水和药品。|Airfields in disaster areas are often small or damaged, and a C-130 can still land there with food, water and medicine.']
    ],
    wiki: ['Lockheed C-130 Hercules', 'C-130运输机'], media: 'Lockheed C-130 Hercules',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) {
      var st = S ? S.step : 0, f = S ? S.f : 0;
      var ph = ['停放|Parked', '内部|Inside', '发动机启动|Engines on', '起飞滑跑|Take-off run', '巡航|Cruise'][st] || '';
      var sp = st === 3 ? Math.round(ease(f) * 230 / 10) * 10 : st === 4 ? 540 : 0, hgt = st === 4 ? Math.round(ease(clamp(f * 1.4)) * 6000 / 100) * 100 : 0;
      return [['阶段|Phase', ph], ['示意速度|Shown speed', sp ? '≈ ' + sp + ' km/h' : '0'], ['示意高度|Shown height', hgt ? '≈ ' + hgt.toLocaleString('en') + ' m' : '0']];
    },
    chain: ['停放|Parked', '货舱|Cargo hold', '发动机|Engines', '起飞|Take-off', '巡航|Cruise'],
    powerAt: 2,
    steps: [
      { c: '停在停机坪上的 C-130。旁边的人约 1.75 米高，飞机机身长约 30 米。|A C-130 parked on the apron. The person beside it is about 1.75 m tall; the aircraft is about 30 m long.', cam: [7.2, 2.3, 9.6], at: [1.0, 1.05, 0.4], d: 6 },
      { c: '内部视图：货舱长约 12 米、宽约 3 米。两侧和中间是折叠座椅，后面是装着救灾物资的货盘，机尾坡道可以放下装货。|Inside view: the hold is about 12 m long and 3 m wide. Folding seats line the walls and the middle, pallets of relief supplies sit behind them, and the rear ramp lowers for loading.', cam: [0.45, 1.3, 5.9], at: [0.4, 0.62, 0], xray: true, d: 10 },
      { c: '四台涡轮螺旋桨发动机依次启动，四叶螺旋桨越转越快。|The four turboprop engines start and the four-blade propellers spin faster and faster.', cam: [7.6, 2.6, 8.4], at: [0.9, 1.3, 0.6], d: 7 },
      { c: '起飞滑跑：飞机加速，速度够了就抬起机头，离开跑道。|Take-off run: the aircraft speeds up, lifts its nose when it is fast enough, and leaves the runway.', cam: [8.5, 2.0, 12.5], at: [0, 1.3, 0], d: 8 },
      { c: '起落架收进机身两侧的整流罩，飞机爬升到云层之上巡航。|The landing gear folds into the pods on its sides and the aircraft climbs above the clouds to cruise.', cam: [-5.2, 3.4, 9.4], at: [0.3, 1.6, 0], d: 12 }
    ],
    view: { cam: [10, 4.4, 13], at: [0.2, 1.3, 0] },
    sound: 'prop', bg: '#cfe0ef',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 4;
      X.sky({ top: '#6fa3d8', mid: '#b9d4ee', low: '#e6edf2', near: 30, far: 95 });
      var ground = X.ground('apron', { lineZ: 0, lineW: 0.16, rep: 22 });
      var far = X.horizon('hangars', { z: -34 });
      var ac = K.group([0, 0, 0]), body = K.group(null, { p: ac });

      /* ----- materials ----- */
      var skin = X.paint('#ffffff', { map: c130Skin(), r: 0.55, m: 0.15 });
      var grey = X.paint('#ffffff', { map: panelTex('#949ba1', 6, 3, 3), r: 0.58, m: 0.15 });
      var darkGrey = X.paint('#7c838a', { r: 0.6 });

      /* ----- fuselage (a see-through shell in the inside view) ----- */
      var fus = X.loft(C130_BODY, skin, null, { p: body, seg: 56, n: 90, shell: true });
      var rows = fus.loft, gl = X.glassDark(), frame = X.paint('#5d646b', { r: 0.6 }), seam = X.paint('#6a7178', { r: 0.7 }), TAU = Math.PI * 2;
      function win(xa, xb, a0, a1, both) {
        [false, true].forEach(function (m) { if (m && !both) return; var A0 = m ? TAU - a1 : a0, A1 = m ? TAU - a0 : a1;
          X.patch(rows, xa + 0.012, xb - 0.012, A0 - 0.03, A1 + 0.03, frame, { p: body, off: 0.003 });
          X.patch(rows, xa, xb, A0, A1, gl, { p: body, off: 0.007 }); });
      }
      for (var wk = -3; wk < 3; wk++) win(3.26, 3.08, Math.PI + wk * 0.28 + 0.025, Math.PI + (wk + 1) * 0.28 - 0.025, false);
      win(3.04, 2.88, 2.02, 2.36, true); win(2.85, 2.72, 2.04, 2.34, true); win(3.0, 2.87, 2.52, 2.72, true); win(3.47, 3.33, 0.5, 0.95, true);
      [1.75, 0.95, 0.15, -0.45].forEach(function (px) { win(px + 0.045, px - 0.045, 1.74, 1.9, true); });
      function outline(xa, xb, a0, a1, both) {
        [false, true].forEach(function (m) { if (m && !both) return; var A0 = m ? TAU - a1 : a0, A1 = m ? TAU - a0 : a1;
          X.patch(rows, xa, xb, A0, A0 + 0.025, seam, { p: body, na: 1 }); X.patch(rows, xa, xb, A1 - 0.025, A1, seam, { p: body, na: 1 });
          X.patch(rows, xa, xa - 0.012, A0, A1, seam, { p: body, nx: 1 }); X.patch(rows, xb + 0.012, xb, A0, A1, seam, { p: body, nx: 1 }); });
      }
      outline(-0.82, -1.12, 1.0, 1.95, true); win(-0.92, -1.02, 1.55, 1.75, true);
      outline(2.62, 2.36, TAU - 1.55, TAU - 0.62, false);
      outline(-1.18, -2.95, -0.78, 0.78, false); X.patch(rows, -2.09, -2.11, -0.78, 0.78, seam, { p: body, nx: 1 });
      /* wing-to-body fairing and the main gear pods */
      X.loft([[1.05, 1.32, 0.02, 0.02, 2], [0.85, 1.36, 0.36, 0.08, 2.4], [-0.35, 1.37, 0.40, 0.10, 2.6], [-0.75, 1.33, 0.05, 0.03, 2]], grey, null, { p: body, seg: 32, n: 30, shell: true });
      [-1, 1].forEach(function (s) {
        X.loft([[1.0, 0.40, 0.02, 0.05, 2, s * 0.50], [0.78, 0.36, 0.13, 0.21, 2.6, s * 0.53], [-0.55, 0.36, 0.15, 0.22, 2.8, s * 0.54], [-0.98, 0.42, 0.03, 0.06, 2, s * 0.50]], grey, null, { p: body, seg: 32, n: 30, shell: true });
      });

      /* ----- wings: thick root, tapered outer panels, a little dihedral ----- */
      var wing = X.wings({ le: [0.86, 1.47], c: 1.24, t: 0.17 }, { le: [0.70, 1.58], c: 0.62, t: 0.12 }, 5.05, grey, { n: 8, camber: 0.012, taper: function (u) { return u < 0.3 ? u * 0.4 : 0.12 + (u - 0.3) * 1.257; } });
      planarUV(wing, 1.2, 1.2, 'z'); wing.parent.remove(wing); body.add(wing);
      /* flap / aileron hinge lines */
      [-1, 1].forEach(function (s) { K.box(0.02, 0.012, 4.2, darkGrey, [0.86 - 1.24 * 0.76, 1.535, s * 2.85], { p: body, r: 0 }); });
      /* wing-tip lights: red port (-z), green starboard (+z) */
      var navR = K.led([0.38, 1.58, -5.03], '#ff3030', 0.035, { p: body }), navG = K.led([0.38, 1.58, 5.03], '#22e070', 0.035, { p: body });
      var beacon = K.led([0.2, 1.47, 0], '#ff4020', 0.04, { p: body });

      /* ----- engines: four nacelles with four-blade propellers ----- */
      var props = [], exhausts = [];
      [-2.55, -1.30, 1.30, 2.55].forEach(function (z, i) {
        var yc = 1.35 + Math.abs(z) * 0.02;
        X.loft([[1.50, yc + 0.02, 0.10, 0.10, 2, z], [1.40, yc, 0.15, 0.16, 2.1, z], [1.15, yc - 0.03, 0.17, 0.22, 2.3, z], [0.60, yc - 0.04, 0.17, 0.23, 2.4, z], [0.05, yc - 0.03, 0.16, 0.20, 2.3, z], [-0.40, yc, 0.11, 0.13, 2.1, z], [-0.68, yc + 0.03, 0.03, 0.03, 2, z]], grey, null, { p: body, seg: 36, n: 40 });
        K.cyl(0.07, 0.07, 0.06, M.black(), [1.43, yc - 0.19, z], { p: body, rz: Math.PI / 2 }); /* oil cooler intake */
        K.cyl(0.05, 0.06, 0.22, M.iron(), [-0.05, yc - 0.03, z + (z > 0 ? 0.15 : -0.15)], { p: body, rz: Math.PI / 2 - 0.15 }); /* exhaust */
        var pr = X.prop(4, 0.51, [1.56, yc + 0.02, z], { p: body, paddle: true, pitch: 0.42 });
        props.push(pr);
        exhausts.push([-0.2, yc - 0.03, z + (z > 0 ? 0.16 : -0.16)]);
      });

      /* ----- tail: big swept fin and the tailplane ----- */
      var fin = X.foil([{ le: [-1.55, 1.34, 0], c: 2.0, t: 0.10 }, { le: [-2.05, 1.62, 0], c: 1.6, t: 0.11 }, { le: [-2.55, 2.20, 0], c: 1.05, t: 0.11 }, { le: [-2.92, 2.88, 0], c: 0.66, t: 0.1 }, { le: [-2.98, 2.93, 0], c: 0.56, t: 0.08 }], grey, null, { p: body, up: 'z', pts: 16 });
      planarUV(fin, 1, 1, 'y');
      K.box(0.012, 1.5, 0.05, darkGrey, [-3.06, 2.15, 0], { p: body, r: 0, rz: -0.18 }); /* rudder hinge line */
      var tp = X.wings({ le: [-2.42, 1.30], c: 1.0, t: 0.10 }, { le: [-2.78, 1.32], c: 0.46, t: 0.08 }, 2.0, grey, { n: 4 });
      planarUV(tp, 1, 1, 'z'); tp.parent.remove(tp); body.add(tp);
      K.text('01', 0.34, 0.16, [-2.35, 2.25, 0.07], { p: body, color: '#2c3238' });
      /* small aerials on top */
      K.box(0.12, 0.08, 0.012, darkGrey, [1.5, 1.42, 0], { p: body, r: 0.01, rz: -0.4 });
      K.box(0.10, 0.07, 0.012, darkGrey, [-0.95, 1.40, 0], { p: body, r: 0.01, rz: -0.4 });

      /* ----- landing gear: nose pair and tandem main wheels that lift into the pods ----- */
      var gear = K.group(null, { p: body }), mains = [], noseG = K.group([3.0, 0, 0], { p: gear });
      K.rod([0, 0.13, 0], [0, 0.42, 0], 0.035, M.chrome(), { p: noseG });
      K.box(0.05, 0.05, 0.2, M.iron(), [0, 0.13, 0], { p: noseG, r: 0.01 });
      var nw = [X.wheel(0.12, 0.09, [0, 0.12, -0.085], { p: noseG }), X.wheel(0.12, 0.09, [0, 0.12, 0.085], { p: noseG })];
      [-1, 1].forEach(function (s) {
        [0.32, -0.22].forEach(function (x) {
          var w = X.wheel(0.17, 0.13, [x, 0.17, s * 0.62], { p: gear });
          mains.push(w);
          K.rod([x, 0.17, s * 0.56], [x, 0.42, s * 0.56], 0.03, M.chrome(), { p: gear });
        });
      });

      K.shell(body);
      /* ----- inside: hold, seats, pallets, flight deck (only seen in the inside view) ----- */
      var inside = K.group(null, { p: body });
      var floorM = M.metal('#5b6168', { roughness: 0.6 });
      K.box(3.42, 0.03, 0.78, floorM, [0.52, 0.30, 0], { p: inside, r: 0.005 });
      [-0.3, -0.13, 0.13, 0.3].forEach(function (z) { K.box(3.3, 0.012, 0.035, M.chrome(), [0.52, 0.322, z], { p: inside, r: 0 }); });
      var ramp = K.box(1.25, 0.03, 0.76, floorM, [-1.75, 0.5, 0], { p: inside, r: 0.005, rz: 0.35 });
      for (var r = 0; r < 12; r++) { var rx = 2.05 - r * 0.29; K.torus(0.5, 0.012, M.metal('#8b939b'), [rx, 0.81, 0], { p: inside, ry: Math.PI / 2, arc: Math.PI, rz: 0 }).rotation.set(0, Math.PI / 2, 0); }
      /* troop seats: red webbing along the walls and a centre row, forward half */
      var red = M.fabric('#b8342f'), tubeM = M.metal('#aab2ba');
      [-1, 1].forEach(function (s) {
        for (var q = 0; q < 10; q++) {
          var sx = 0.58 + q * 0.148;
          K.box(0.13, 0.012, 0.11, red, [sx, 0.43, s * 0.42], { p: inside, r: 0.004 });
          K.box(0.13, 0.17, 0.012, red, [sx, 0.55, s * 0.49], { p: inside, r: 0.003 });
          K.box(0.13, 0.012, 0.1, red, [sx, 0.43, s * 0.07], { p: inside, r: 0.004 });
          K.box(0.13, 0.15, 0.012, red, [sx, 0.53, s * 0.015], { p: inside, r: 0.003 });
        }
        K.rod([0.5, 0.47, s * 0.47], [2.0, 0.47, s * 0.47], 0.007, tubeM, { p: inside }); K.rod([0.5, 0.47, s * 0.02], [2.0, 0.47, s * 0.02], 0.007, tubeM, { p: inside });
        for (var k = 0; k < 6; k++) { var x = 0.55 + k * 0.28; K.rod([x, 0.31, s * 0.37], [x, 0.43, s * 0.37], 0.006, tubeM, { p: inside }); K.rod([x, 0.31, s * 0.12], [x, 0.43, s * 0.12], 0.006, tubeM, { p: inside }); }
      });
      /* a few people seated, for scale */
      [[1.65, 0.36], [1.3, -0.36], [0.95, 0.36]].forEach(function (p, i) {
        var pg = X.person([p[0], 0.31, p[1]], { p: inside, kind: 'crew', ry: p[1] > 0 ? Math.PI : 0 });
        pg.scale.y = 0.78;
      });
      X.person([-0.98, 0.31, 0.25], { p: inside, kind: 'crew', ry: Math.PI / 2 });
      /* two pallets of disaster-relief supplies */
      var brown = M.matte('#b98a55'), blue = M.plastic('#3d7fc4'), wrap = M.glass('#ffffff', 0.35), netM = M.fabric('#3e5a2e');
      [0.18, -0.52].forEach(function (px, i) {
        K.box(0.68, 0.03, 0.56, M.metal('#c5cbd1'), [px, 0.33, 0], { p: inside, r: 0.008 });
        for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) for (var h = 0; h < 2; h++) {
          var isWater = (a + b + h + i) % 3 === 0;
          K.box(0.2, 0.15, 0.16, isWater ? blue : brown, [px - 0.22 + a * 0.22, 0.43 + h * 0.155, -0.18 + b * 0.18], { p: inside, r: 0.01 });
        }
        K.box(0.7, 0.33, 0.58, wrap, [px, 0.5, 0], { p: inside, r: 0.02 });
        for (var n = 0; n < 4; n++) K.box(0.7, 0.012, 0.012, netM, [px, 0.38 + n * 0.09, 0.295], { p: inside, r: 0 });
        for (var m = 0; m < 5; m++) K.box(0.012, 0.34, 0.012, netM, [px - 0.32 + m * 0.16, 0.5, 0.295], { p: inside, r: 0 });
      });
      /* flight deck up front: floor, two pilot seats, instrument panel, crew seat */
      K.box(0.95, 0.03, 0.7, floorM, [2.72, 0.74, 0], { p: inside, r: 0.005 });
      [-0.17, 0.17].forEach(function (z) {
        K.box(0.14, 0.06, 0.14, M.black(), [2.9, 0.82, z], { p: inside, r: 0.02 });
        K.box(0.05, 0.2, 0.14, M.black(), [2.83, 0.93, z], { p: inside, r: 0.02 });
      });
      K.box(0.12, 0.06, 0.13, M.black(), [2.55, 0.82, 0], { p: inside, r: 0.02 });
      K.box(0.08, 0.14, 0.5, M.matte('#2a2f35'), [3.12, 0.95, 0], { p: inside, r: 0.02, rz: 0.4 });
      K.screen(0.42, 0.1, function (g, W, Hh, S) { g.fillStyle = '#0c1218'; g.fillRect(0, 0, W, Hh); for (var i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1f8f5a' : '#2a6fb0'; g.fillRect(14 + i * 82, 10, 70, Hh - 20); } }, [3.07, 0.99, 0], { p: inside, ry: -Math.PI / 2, rx: 0 }).rotation.set(0, -Math.PI / 2, 0.4);
      K.rod([2.25, 0.32, -0.25], [2.32, 0.74, -0.25], 0.008, tubeM, { p: inside }); K.rod([2.25, 0.32, -0.12], [2.32, 0.74, -0.12], 0.008, tubeM, { p: inside });
      K.onlyXray(inside);

      /* ----- the person beside the nose (outside) ----- */
      var person = X.person([3.05, 0, 1.05], { kind: 'crew', ry: -2.3 });
      var cones = [];
      [[3.95, 0.2], [-1.6, 5.8], [-1.6, -5.8]].forEach(function (p) { cones.push(K.cyl(0.015, 0.06, 0.16, M.plastic('#ff6a1a'), [p[0], 0.08, p[1]])); });

      /* exhaust haze and clouds */
      exhausts.forEach(function (e) { X.puffs(e, function (S) { return S.step >= 2 && S.step <= 3 ? S.k * 0.6 : 0; }, { p: body, len: 1.6, rise: 0.15, w: 0.25, size: 0.35, o: 0.18, color: '#b9bcc0', n: 12 }); });
      var speedNow = 0;
      X.clouds(function (S) { return S.step === 4 ? ease(clamp(S.f * 2.5)) : 0; }, function () { return speedNow * 0.9; }, { y: -9, h: 9, size: 9, n: 30, o: 0.85 });

      K.label('驾驶舱|Flight deck', [3.15, 1.25, 0.3], { to: 0 });
      K.label('四叶螺旋桨|Four-blade propeller', props[3], { from: 2, to: 2 });
      K.label('起落架整流罩|Landing gear pod', [0.1, 0.4, 0.68], { to: 0 });
      K.label('机尾坡道|Rear ramp', [-2.1, 0.75, 0.3], { from: 1, to: 1, xray: true });
      K.label('折叠座椅|Folding seats', [1.3, 0.56, 0.44], { from: 1, to: 1, xray: true });
      K.label('救灾物资货盘|Relief pallets', [-0.17, 0.72, 0.2], { from: 1, to: 1, xray: true });
      K.label('驾驶舱|Flight deck', [2.85, 1.0, 0], { from: 1, to: 1, xray: true });
      K.label('1.75 米的人|1.75 m person', person, { to: 0 });

      /* ----- motion ----- */
      var roll = 0, alt = 0, gearUp = 0;
      K.on(function (S) {
        var vf = 0.6 + 0.4 * S.v, dt = S.dt;
        /* propellers */
        var rate = S.on ? S.k * (16 + 14 * S.v) : 0;
        if (S.step === 2) rate *= clamp(0.25 + S.f * 1.2);
        props.forEach(function (p, i) { p.spin(S.step === 2 && S.f < 0.15 * i ? 0 : rate, dt); });
        navR.set(S.on); navG.set(S.on); beacon.set(S.on && Math.sin(S.t * 6) > 0.2);
        /* ground speed: still, then the take-off run, then cruise */
        var target = S.step === 3 ? ease(S.f) * 7.5 : S.step === 4 ? 7.5 : 0;
        speedNow = target;
        var dist = speedNow * vf * dt;
        ground.move(dist); far.move(dist * 0.25);
        roll -= dist / 0.17;
        mains.forEach(function (w) { w.roll(roll); }); nw.forEach(function (w) { w.roll(roll * 1.4); });
        /* things on the ground stay behind */
        if (S.step < 3) { person.position.x = 3.05; person.visible = true; cones.forEach(function (c, i) { c.position.x = [3.95, -1.6, -1.6][i]; c.visible = true; }); }
        else { person.position.x -= dist; cones.forEach(function (c) { c.position.x -= dist; c.visible = c.position.x > -40; }); person.visible = person.position.x > -40; }
        /* pitch, climb and gear */
        var pitch = 0, climb = 0;
        if (S.step === 3) { pitch = 0.11 * ease(clamp((S.f - 0.72) / 0.2)); climb = 0.5 * ease(clamp((S.f - 0.86) / 0.14)); }
        if (S.step === 4) {
          pitch = 0.11 - 0.07 * ease(clamp(S.f * 1.6)); climb = 0.5 + 0.5 * ease(clamp(S.f * 2));
          alt = 26 * ease(clamp(S.f * 1.5));
        } else alt = 0;
        gearUp = S.step === 4 ? ease(clamp((S.f - 0.03) / 0.22)) : 0;
        ac.rotation.z = pitch;
        ac.rotation.x = S.step === 4 ? Math.sin(S.t * 0.5) * 0.03 : 0;
        ac.position.y = climb;
        ground.drop(alt); far.g.position.y = -alt; far.g.visible = alt < 2;
        mains.forEach(function (w) { w.position.y = 0.17 + gearUp * 0.2; });
        noseG.position.y = gearUp * 0.3; noseG.visible = gearUp < 0.95;
      });
    }
  });
})();
