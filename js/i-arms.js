/* Museum display rooms: missiles and rockets, bombs and historic guns.
   Every piece stands still in a museum hall, closed and seen from the outside only, beside a 1.75 m person.
   Nothing here shows how a weapon works, fires or explodes. */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360, PI = Math.PI, ease = H.ease, clamp = H.clamp;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var J = function (a) { return a.join('|'); };
  var C = function (zh, en) { return zh + '|' + en; };
  var NOTE = '这是博物馆里的静态展品，只画外形和大小，是简化的示意图。不展示内部结构、工作原理或使用方法。|This is a still museum display, drawn only for its outside shape and size as a simplified illustration. Its inside, how it works and how it is used are not shown.';
  var CHAIN = ['展示|Display', '转台|Turntable', '比大小|Size', '外形|Shape'];

  /* ---------------- the museum hall ---------------- */
  function hall(K, X, S, p) {
    var scene = K.root.parent;
    scene.background = new T.Color('#eef0ee');
    var floor = new T.Mesh(new T.PlaneGeometry(90, 90, 40, 40), new T.MeshStandardMaterial({ color: '#cfc9bf', roughness: 0.7 }));
    floor.rotation.x = -PI / 2; floor.receiveShadow = true; K.root.add(floor);
    var W = Math.max(14, p.len * 2.4);
    K.box(W * 2, Math.max(8, p.len * 1.2), 0.3, K.m.matte('#e6e2d8'), [0, Math.max(4, p.len * 0.6), -Math.max(4, p.len * 0.9)], {});
    var plW = p.plinth[0], plD = p.plinth[1], plH = p.plinth[2];
    K.box(plW, plH, plD, K.m.matte('#5f6266'), [0, plH / 2, 0], { r: 0.04 });
    var tt = K.group([0, plH, 0]);
    p.item.parent && p.item.parent.remove(p.item); tt.add(p.item);
    /* rope posts in front, so it reads as a museum display */
    var postM = K.m.chrome(), rope = K.m.fabric('#8a2f2f');
    if (p.rope !== false) [-1, 1].forEach(function (s) { var x = s * (plW / 2 + 0.4), z = plD / 2 + 0.9; K.cyl(0.04, 0.04, 0.95, postM, [x, 0.48, z], {}); K.cyl(0.18, 0.2, 0.05, postM, [x, 0.025, z], {}); });
    if (p.rope !== false) K.rod([-(plW / 2 + 0.4), 0.85, plD / 2 + 0.9], [plW / 2 + 0.4, 0.85, plD / 2 + 0.9], 0.025, rope, {});
    if (p.rope !== false) K.box(0.5, 0.35, 0.04, K.m.matte('#2f3a33'), [plW / 2 + 0.2, 0.65, plD / 2 + 1.05], { rx: -0.5, r: 0.01 });
    var person = X.person([p.person[0], 0, p.person[1]], { kind: 'visitor', ry: p.personRy == null ? -2.4 : p.personRy });
    /* a measuring line that shows up for the size step */
    var meas = K.group([0, 0, plD / 2 + 0.35]);
    var bar = K.m.matte('#c0392b');
    var a = p.measure[0], b = p.measure[1];
    K.rod(a, b, 0.02, bar, { p: meas });
    [a, b].forEach(function (e) { K.box(0.04, 0.3, 0.04, bar, e, { p: meas, r: 0 }); });
    var hb = K.group([p.person[0] + 0.45, 0, p.person[1]]);
    K.rod([0, 0, 0], [0, 1.75, 0], 0.015, bar, { p: hb }); K.box(0.25, 0.03, 0.03, bar, [0, 1.75, 0], { p: hb, r: 0 });
    K.label(p.sizeText, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.35, plD / 2 + 0.35], { from: 2, to: 2 });
    K.label('1.75 m', [p.person[0] + 0.45, 1.95, p.person[1]], { from: 2, to: 2 });
    (p.labels || []).forEach(function (l) { K.label(l[0], l[1], { from: 3 }); });
    var ang = 0;
    K.on(function (S) {
      var turn = S.step === 1 ? 0.45 : S.step >= 3 ? 0.12 : 0;
      ang += S.dt * turn * (0.6 + 0.4 * S.v) * (S.on ? 1 : 0);
      if (S.step === 0 || S.step === 2) ang += (0 - ang) * Math.min(1, S.dt * 2);
      tt.rotation.y = ang;
      meas.visible = hb.visible = S.step === 2;
    });
    return { person: person };
  }
  function steps(zh, en, D, hc, o) {
    o = o || {};
    return [
      { c: C(zh + '在博物馆展厅里展出。旁边的参观者约 1.75 米高。', 'The ' + en + ' on display in a museum hall. The visitor beside it is about 1.75 m tall.'), cam: [0.65 * D, hc + 0.3 * D, 1.0 * D], at: [0.05 * D, hc, 0], d: 6 },
      { c: C('展台慢慢转动，可以看到它的每一面。', 'The display stand turns slowly so you can see every side.'), cam: [-0.75 * D, hc + 0.35 * D, 0.95 * D], at: [0, hc, 0], d: 9 },
      { c: C(o.size || '红线标出它的大小，和 1.75 米高的人比一比。', o.sizeEn || 'The red line marks its size, next to a 1.75 m person.'), cam: [0.12 * D, hc + 0.2 * D, 1.3 * D], at: [0.05 * D, Math.max(0.9, hc * 0.8), 0], d: 8 },
      { c: C(o.last || '近看外形：' + zh + '的形状和标出的外部部位。', o.lastEn || 'A closer look at the outside shape of the ' + en + ' and its labelled outer parts.'), cam: [0.5 * D, hc + 0.22 * D, 0.65 * D], at: [0, hc, 0], d: 12 }
    ];
  }
  function mk(o) {
    var nz = o.n.split('|');
    var it = {
      id: o.id, room: o.room, e: o.e, n: o.n, ver: o.ver, what: J(o.what), how: J(o.how), nums: o.nums, users: o.users, year: o.year, place: o.place, hist: J(o.hist), facts: o.facts.map(J), quiz: o.quiz,
      wiki: o.wiki, media: o.wiki[0], ctrl: H.spec.speedCtrl, note: o.note || NOTE, inside: false, sound: 'hall',
      steps: steps(nz[0], nz[1], o.D, o.hc, o.text), chain: CHAIN, powerAt: 1, view: { cam: [0.7 * o.D, o.hc + 0.3 * o.D, o.D], at: [0, o.hc, 0] }
    };
    it.out = function (v, S) { return [['阶段|Phase', CHAIN[S ? Math.min(S.step, 3) : 0]]]; };
    it.build = function (K, S) {
      var X = H.mil(K); X.u = 1;
      var g = K.group([0, 0, 0]);
      var info = o.model(K, X, g) || {};
      hall(K, X, S, { item: g, len: o.D * 0.6, plinth: o.plinth, person: o.person, personRy: o.personRy, rope: o.rope, measure: o.measure, sizeText: o.sizeText, labels: info.labels || o.labels });
    };
    H.item(it);
  }

  /* ---------------- shape helpers (outside only) ---------------- */
  function paint(X, c, r) { return X.paint(c, { r: r == null ? 0.5 : r }); }
  /* a round body along x: profile [[x, radius], ...] from nose (high x) to tail (low x) */
  function body(K, g, prof, mat, o) {
    o = o || {};
    var pts = prof.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { return [Math.max(0.001, p[1]), p[0]]; });
    var m = K.lathe(pts, mat, [0, 0, 0], { p: g, seg: o.seg || 40 });
    m.rotation.z = -PI / 2;
    return m;
  }
  /* n flat fins around the x axis: at = x of the fin root's rear, c = root chord, tc = tip chord, s = span, sweep */
  function fins(K, g, n, at, c, tc, s, r0, mat, o) {
    o = o || {};
    for (var i = 0; i < n; i++) {
      var a = (o.rot || PI / 4) + i * 2 * PI / n;
      var f = K.group([0, 0, 0], { p: g, rx: a });
      var sw = o.sweep == null ? c - tc : o.sweep;
      K.extrude([[at, r0], [at + c, r0], [at + sw + tc, r0 + s], [at + sw, r0 + s]], o.t || 0.02, mat, [0, 0, 0], { p: f, bevel: 0.003 });
    }
  }
  function band(K, g, x, r, w, mat) { K.cyl(r * 1.004, r * 1.004, w, mat, [x, 0, 0], { p: g, rz: PI / 2 }); }
  function cradle(K, g, xs, r, y, mat) { xs.forEach(function (x) { K.box(0.18, y - r * 0.3, r * 1.6, mat, [x, (y - r * 0.3) / 2, 0], { p: g, r: 0.02 }); K.cyl(r * 1.02, r * 1.02, 0.12, mat, [x, y, 0], { p: g, rz: PI / 2, open: true }); }); }

  /* ================= missiles and rockets ================= */
  var MQ = q('博物馆展出导弹是为了什么？|Why do museums display missiles?', ['让人们了解历史和科技|To help people learn history and technology', '为了使用它们|To use them', '为了比赛|For races'], 0, '展品都是不能使用的。|Displays cannot be used.');
  function missile(o) {
    return function (K, X, g) {
      var skin = paint(X, o.color || '#d9dcd6'), dark = paint(X, o.dark || '#3c4146'), stand = K.m.matte('#4a4e52');
      var L = o.L, R = o.Dm / 2, up = o.up;
      var m = K.group([0, 0, 0], { p: g });
      var nose = o.nose || 0.12, nL = L * nose;
      body(K, m, [[L / 2, 0.001], [L / 2 - nL * 0.3, R * 0.55], [L / 2 - nL * 0.7, R * 0.9], [L / 2 - nL, R], [-L / 2 + (o.boat || 0.02) * L, R], [-L / 2, R * (o.tailR || 0.85)]], skin);
      (o.bands || []).forEach(function (b) { band(K, m, b[0] * L / 2, R, b[1], dark); });
      if (o.tailFins) fins(K, m, o.tailFins.n || 4, -L / 2, o.tailFins.c * L, o.tailFins.tc * L, o.tailFins.s * R, R * 0.95, o.finDark ? dark : skin, { rot: o.tailFins.rot });
      if (o.midFins) fins(K, m, o.midFins.n || 4, o.midFins.x * L / 2, o.midFins.c * L, o.midFins.tc * L, o.midFins.s * R, R * 0.95, skin, { rot: o.midFins.rot });
      if (o.canards) fins(K, m, 4, o.canards.x * L / 2, o.canards.c * L, o.canards.c * L * 0.4, o.canards.s * R, R * 0.95, skin, { rot: PI / 4 });
      if (o.wings) [-1, 1].forEach(function (s) { K.extrude([[o.wings.x * L / 2, 0], [o.wings.x * L / 2 + o.wings.c, 0], [o.wings.x * L / 2 + o.wings.c * 0.5, s * o.wings.s], [o.wings.x * L / 2 + 0.05, s * o.wings.s]].map(function (pp) { return [pp[0], pp[1]]; }), 0.03, skin, [0, -R * 0.3, 0], { p: m, rx: PI / 2, bevel: 0.004 }); });
      if (o.intake) K.box(L * 0.14, R * 0.7, R * 0.9, dark, [-L * 0.18, -R * 1.05, 0], { p: m, r: 0.03 });
      if (o.tube) { K.cyl(R * 1.6, R * 1.6, L * 1.08, paint(X, o.tube, 0.8), [0, R * 1.6, -R * 4.5], { p: g, rz: PI / 2 }); K.box(0.5, 0.3, 0.3, dark, [0.05, R * 3.2 + 0.15, -R * 4.5], { p: g, r: 0.04 }); }
      if (up) { m.rotation.z = PI / 2; m.position.y = L / 2 + (o.baseH || 0.3); K.cyl(R * 2.2, R * 2.6, o.baseH || 0.3, stand, [0, (o.baseH || 0.3) / 2, 0], { p: g }); }
      else { m.position.y = o.y || R * 2.2; cradle(K, g, [-L * 0.25, L * 0.25], R, m.position.y, stand); }
      return { labels: o.labels };
    };
  }
  function hor(L, D, y) { return { hc: y + D * 0.5, D: Math.max(4.5, L * 1.15 + 2), plinth: [L + 1.2, Math.max(1.6, D * 4), 0.4], person: [L / 2 + 1.0, -0.3], measure: [[-L / 2, 0.15, 0], [L / 2, 0.15, 0]] }; }
  function ver(L, D) { return { hc: L * 0.45, D: L * 1.05 + 3, plinth: [Math.max(3, D * 4), Math.max(3, D * 4), 0.3], person: [D * 2.2 + 1.2, 1.2], measure: [[-D * 2.4, 0.35, 0], [-D * 2.4, L + 0.6, 0]] }; }
  function room(base, extra) { return Object.assign(base, extra); }

  [
    room({ id: 'v-2', n: 'V-2 火箭（博物馆展品）|V-2 rocket (museum display)', ver: 'A4 / V-2', users: ['de'], year: 1944, place: ['德国佩内明德|Peenemünde, Germany', 54.14, 13.77], wiki: ['V-2 rocket', 'V-2火箭'],
      what: ['第二次世界大战时德国制造的大型火箭，是第一种飞到太空边缘的人造物体。', 'A large rocket built in Germany in the Second World War, the first human-made object to reach the edge of space.'],
      how: ['战后各国研究它，后来发展出太空火箭。今天它只在博物馆里竖着展出，提醒人们战争的代价。', 'After the war many countries studied it, and space rockets grew from that work. Today it stands only in museums, a reminder of the cost of war.'],
      nums: [['高度|Height', '约 14 m|about 14 m'], ['直径|Diameter', '约 1.65 m|about 1.65 m'], ['首次使用|First used', '1944|1944']],
      hist: ['1944 年首次使用。战后，参与研制的工程师后来参与了美苏的太空计划。', 'It was first used in 1944. After the war, engineers who had worked on it joined space programmes in the US and the Soviet Union.'],
      facts: [['它比四层楼还高。', 'It is taller than a four-storey building.'], ['建造它的工厂里有许多被迫劳动的人受苦和死去。', 'Many forced labourers suffered and died in the factories that built it.']],
      quiz: [MQ, q('V-2 后来影响了什么？|What did the V-2 later influence?', ['太空火箭|Space rockets', '自行车|Bicycles', '帆船|Sailing ships'], 0, '战后的火箭研究。|Post-war rocket research.'), q('它大约多高？|About how tall is it?', ['14 m|14 m', '1.4 m|1.4 m', '140 m|140 m'], 0, '比四层楼高。|Taller than four storeys.')],
      sizeText: '约 14 m 高|about 14 m tall', model: missile({ L: 14, Dm: 1.65, nose: 0.25, up: true, color: '#d8d6c8', dark: '#2b2b2b', bands: [[0.25, 0.6], [-0.4, 0.5]], tailFins: { c: 0.16, tc: 0.08, s: 1.6, rot: 0 }, finDark: true, tailR: 0.75, boat: 0.12,
        labels: [['尾翼|Tail fins', [0, 1.5, 1.6]], ['锥形头部|Pointed nose', [0, 13.0, 0.6]]] }) }, ver(14, 1.65)),
    room({ id: 'tomahawk', n: '“战斧”巡航导弹（展品）|Tomahawk (display)', ver: 'BGM-109', users: ['us', 'gb', 'au', 'jp'], year: 1983, place: ['美国亚利桑那州图森|Tucson, Arizona, USA', 32.22, -110.97], wiki: ['Tomahawk (missile)', '戰斧巡航飛彈'],
      what: ['一种美国的远程巡航导弹，外形像一架没有驾驶舱的小飞机，有一对可折叠的小翼。', 'A US long-range cruise missile shaped like a small plane with no cockpit, with a pair of folding wings.'],
      how: ['它从舰船或潜艇上发射。这里只是展厅里的外形模型。', 'It is launched from ships or submarines. Here it is only an outside model in a museum hall.'],
      nums: [['长度|Length', '约 5.6 m（不含助推器）|about 5.6 m (without booster)'], ['直径|Diameter', '约 0.52 m|about 0.52 m'], ['翼展|Wingspan', '约 2.7 m|about 2.7 m']],
      hist: ['1983 年开始服役，后来多次升级。', 'It entered service in 1983 and has been upgraded many times.'],
      facts: [['它的小翼平时折在机身里。', 'Its wings fold away inside the body until needed.'], ['名字来自北美原住民的一种斧头。', 'Its name comes from a Native American axe.']],
      quiz: [MQ, q('战斧导弹的外形像什么？|What does the Tomahawk look like?', ['没有驾驶舱的小飞机|A small plane with no cockpit', '球|A ball', '盒子|A box'], 0, '有小翼和尾翼。|It has wings and tail fins.'), q('它从哪里发射？|Where is it launched from?', ['舰船或潜艇|Ships or submarines', '自行车|Bicycles', '气球|Balloons'], 0, '舰船和潜艇。|Ships and submarines.')],
      sizeText: '约 5.6 m 长|about 5.6 m long', model: missile({ L: 5.6, Dm: 0.52, nose: 0.1, color: '#c9ccc8', dark: '#404548', tailFins: { n: 4, c: 0.05, tc: 0.03, s: 1.3, rot: PI / 4 }, wings: { x: 0.05, c: 0.35, s: 1.35 }, intake: true,
        labels: [['可折叠小翼|Folding wings', [0.2, 1.4, 1.3]], ['尾翼|Tail fins', [-2.7, 1.6, 0.5]]] }) }, hor(5.6, 0.52, 0.9)),
    room({ id: 'exocet', n: '“飞鱼”反舰导弹（展品）|Exocet (display)', ver: 'MM40 / AM39', users: ['fr', 'my', 'id', 'th', 'br', 'gb'], year: 1979, place: ['法国|France', 48.85, 2.35], wiki: ['Exocet', '飛魚反艦飛彈'],
      what: ['法国的反舰导弹，身上有四片小翼和四片尾翼，马来西亚皇家海军也有这类导弹。', 'A French anti-ship missile with four wings and four tail fins; the Royal Malaysian Navy also has this type.'],
      how: ['它装在舰船、飞机或岸上的发射箱里。这里只是展厅里的外形模型。', 'It is carried in launch boxes on ships, aircraft or the shore. Here it is only an outside model in a museum hall.'],
      nums: [['长度|Length', '约 4.7–5.8 m（视型号）|about 4.7–5.8 m (depends on type)'], ['直径|Diameter', '约 0.35 m|about 0.35 m'], ['首次服役|First service', '1979|1979']],
      hist: ['1970 年代研制，出口到三十多个国家。', 'Developed in the 1970s and exported to more than 30 countries.'],
      facts: [['Exocet 在法语里是“飞鱼”。', 'Exocet means "flying fish" in French.'], ['它贴着海面飞行。', 'It flies close to the sea surface.']],
      quiz: [MQ, q('Exocet 是什么意思？|What does Exocet mean?', ['飞鱼|Flying fish', '老鹰|Eagle', '闪电|Lightning'], 0, '法语。|French.'), q('哪个东盟国家有这类导弹？|Which ASEAN country has this type?', ['马来西亚|Malaysia', '老挝|Laos', '文莱|Brunei'], 0, '还有印尼和泰国。|Also Indonesia and Thailand.')],
      sizeText: '约 5.8 m 长（MM40）|about 5.8 m long (MM40)', model: missile({ L: 5.8, Dm: 0.35, nose: 0.1, color: '#e4e4dc', dark: '#566270', bands: [[0.55, 0.12]], midFins: { x: 0.1, c: 0.16, tc: 0.06, s: 2.3, rot: PI / 4 }, tailFins: { c: 0.07, tc: 0.04, s: 1.6, rot: PI / 4 },
        labels: [['中部小翼|Mid wings', [0.4, 1.4, 0.8]], ['尾翼|Tail fins', [-2.8, 1.4, 0.6]]] }) }, hor(5.8, 0.35, 0.9)),
    room({ id: 'harpoon', n: '“鱼叉”反舰导弹（展品）|Harpoon (display)', ver: 'RGM-84', users: ['us', 'kr', 'jp', 'sg', 'my', 'th', 'au', 'tr'], year: 1977, place: ['美国|USA', 38.9, -77.04], wiki: ['Harpoon (missile)', '魚叉反艦飛彈'],
      what: ['美国的反舰导弹，在世界很多国家的海军服役，包括新加坡、马来西亚和泰国。', 'A US anti-ship missile used by many navies, including Singapore, Malaysia and Thailand.'],
      how: ['它装在舰船的发射筒里。这里只是展厅里的外形模型。', 'It is carried in launch canisters on ships. Here it is only an outside model in a museum hall.'],
      nums: [['长度|Length', '约 3.8–4.6 m|about 3.8–4.6 m'], ['直径|Diameter', '约 0.34 m|about 0.34 m'], ['首次服役|First service', '1977|1977']],
      hist: ['1977 年开始服役，三十多个国家使用。', 'It entered service in 1977 and is used by more than 30 countries.'],
      facts: [['Harpoon 是捕鲸用的“鱼叉”。', 'A harpoon is a spear once used in whaling.'], ['东南亚好几个国家的海军都有它。', 'Several Southeast Asian navies have it.']],
      quiz: [MQ, q('Harpoon 是什么意思？|What does Harpoon mean?', ['鱼叉|A harpoon spear', '帽子|A hat', '星星|A star'], 0, '一种长矛。|A kind of spear.'), q('它装在舰船的什么里面？|What is it carried in on ships?', ['发射筒|Launch canisters', '鱼缸|Fish tanks', '冰箱|Fridges'], 0, '密封的筒。|Sealed canisters.')],
      sizeText: '约 4.6 m 长|about 4.6 m long', model: missile({ L: 4.6, Dm: 0.34, nose: 0.08, color: '#d6d8d2', dark: '#3d4247', bands: [[-0.55, 0.5]], midFins: { x: 0.0, c: 0.12, tc: 0.05, s: 2.2, rot: PI / 4 }, tailFins: { c: 0.07, tc: 0.04, s: 1.5, rot: PI / 4 },
        labels: [['小翼|Wings', [0.2, 1.3, 0.8]]] }) }, hor(4.6, 0.34, 0.9)),
    room({ id: 'brahmos', n: '“布拉莫斯”导弹（展品）|BrahMos (display)', ver: 'BrahMos', users: ['in', 'ph', 'ru'], year: 2006, place: ['印度新德里|New Delhi, India', 28.61, 77.21], wiki: ['BrahMos', '布拉莫斯導彈'],
      what: ['印度和俄罗斯合作的巡航导弹，名字来自印度的布拉马普特拉河和俄罗斯的莫斯科河。菲律宾也购买了岸防型。', 'A cruise missile built by India and Russia, named after India\'s Brahmaputra and Russia\'s Moskva rivers. The Philippines bought a coastal version.'],
      how: ['它装在发射筒里。这里只是展厅里的外形模型。', 'It is carried in a launch canister. Here it is only an outside model in a museum hall.'],
      nums: [['长度|Length', '约 8.4 m|about 8.4 m'], ['直径|Diameter', '约 0.6 m|about 0.6 m'], ['首次服役|First service', '2006|2006']],
      hist: ['2006 年起在印度服役，2024 年交付菲律宾。', 'In Indian service from 2006; deliveries to the Philippines began in 2024.'],
      facts: [['它的名字来自两条河。', 'Its name comes from two rivers.'], ['菲律宾是第一个海外买家。', 'The Philippines was its first buyer abroad.']],
      quiz: [MQ, q('BrahMos 的名字来自什么？|Where does the name BrahMos come from?', ['两条河|Two rivers', '两座山|Two mountains', '两个人|Two people'], 0, '布拉马普特拉河和莫斯科河。|The Brahmaputra and Moskva.'), q('哪个东盟国家购买了它？|Which ASEAN country bought it?', ['菲律宾|The Philippines', '老挝|Laos', '柬埔寨|Cambodia'], 0, '岸防型。|A coastal version.')],
      sizeText: '约 8.4 m 长|about 8.4 m long', model: missile({ L: 8.4, Dm: 0.6, nose: 0.12, color: '#e9e9e4', dark: '#4b5560', bands: [[0.6, 0.3]], midFins: { x: 0.0, c: 0.07, tc: 0.03, s: 1.2, rot: PI / 4 }, tailFins: { c: 0.05, tc: 0.03, s: 1.0, rot: PI / 4 },
        labels: [['锥形头部|Pointed nose', [4.0, 1.8, 0]]] }) }, hor(8.4, 0.6, 1.0)),
    room({ id: 'sidewinder', n: 'AIM-9“响尾蛇”空对空导弹（展品）|AIM-9 Sidewinder (display)', ver: 'AIM-9', users: ['us', 'my', 'sg', 'th', 'ph', 'au', 'kr', 'jp', 'de'], year: 1956, place: ['美国加州中国湖|China Lake, California, USA', 35.65, -117.66], wiki: ['AIM-9 Sidewinder', 'AIM-9響尾蛇飛彈'],
      what: ['一种细长的小型空对空导弹，前面和后面各有四片小翼，挂在战斗机的翼尖或翼下。', 'A thin, small air-to-air missile with four small fins at the front and four at the back, carried at a fighter\'s wing tips or under its wings.'],
      how: ['很多国家的战斗机都使用它。这里只是展厅里的外形模型。', 'Fighters in many countries use it. Here it is only an outside model in a museum hall.'],
      nums: [['长度|Length', '约 3 m|about 3 m'], ['直径|Diameter', '约 0.13 m|about 0.13 m'], ['首次服役|First service', '1956|1956']],
      hist: ['1956 年开始服役，至今仍在升级使用，是使用时间最长的导弹之一。', 'In service since 1956 and still being upgraded, one of the longest-serving missiles.'],
      facts: [['它的名字来自一种沙漠里的响尾蛇。', 'It is named after a desert rattlesnake.'], ['它比一个成年人的身高还长，但很细。', 'It is longer than an adult is tall, but very thin.']],
      quiz: [MQ, q('响尾蛇导弹的名字来自什么？|What is the Sidewinder named after?', ['一种蛇|A snake', '一种鸟|A bird', '一种鱼|A fish'], 0, '沙漠里的响尾蛇。|A desert rattlesnake.'), q('它挂在哪里？|Where is it carried?', ['战斗机翼尖或翼下|On a fighter\'s wing tips or wings', '船底|Under ships', '卡车里|Inside trucks'], 0, '空对空导弹。|An air-to-air missile.')],
      sizeText: '约 3 m 长|about 3 m long', model: missile({ L: 3.0, Dm: 0.127, nose: 0.06, color: '#e2e2dc', dark: '#3a3f44', bands: [[0.8, 0.08], [0.2, 0.05]], canards: { x: 0.72, c: 0.06, s: 2.2 }, tailFins: { c: 0.09, tc: 0.07, s: 2.5, rot: PI / 4 },
        labels: [['前小翼|Front fins', [1.1, 1.3, 0.3]], ['尾翼|Tail fins', [-1.3, 1.3, 0.3]]] }) }, hor(3.0, 0.127, 1.0)),
    room({ id: 'javelin', n: '“标枪”便携式导弹（展品）|Javelin (display)', ver: 'FGM-148', users: ['us', 'gb', 'au', 'ua', 'fr', 'ee'], year: 1996, place: ['美国|USA', 38.9, -77.04], wiki: ['FGM-148 Javelin', '標槍飛彈'],
      what: ['一种由步兵携带的小型导弹，装在一根长筒里，筒上有一个观察装置。', 'A small missile carried by infantry inside a long tube, with a viewing unit on top.'],
      how: ['这里展出的是空筒和导弹外形模型，不展示使用方法。', 'Shown here are the empty tube and an outside model of the missile; how it is used is not shown.'],
      nums: [['发射筒长度|Tube length', '约 1.2 m|about 1.2 m'], ['导弹直径|Missile diameter', '约 0.13 m|about 0.13 m'], ['首次服役|First service', '1996|1996']],
      hist: ['1996 年开始服役。', 'It entered service in 1996.'],
      facts: [['一名士兵就能携带。', 'One soldier can carry it.'], ['它的观察装置也能在夜里看东西。', 'Its viewing unit can also see at night.']],
      quiz: [MQ, q('标枪导弹由谁携带？|Who carries a Javelin?', ['步兵|Infantry soldiers', '飞机|Aircraft only', '船|Ships only'], 0, '便携式。|It is portable.'), q('它装在什么里面？|What is it kept in?', ['一根长筒|A long tube', '一个箱子|A crate', '一个球|A ball'], 0, '发射筒。|A launch tube.')],
      sizeText: '约 1.2 m 长|about 1.2 m long', model: missile({ L: 1.1, Dm: 0.127, nose: 0.12, color: '#c9cdbf', dark: '#3b3f35', midFins: { x: -0.1, c: 0.12, tc: 0.08, s: 1.4, rot: PI / 4 }, tailFins: { c: 0.12, tc: 0.08, s: 1.2, rot: 0 }, tube: '#5a6146',
        labels: [['发射筒|Launch tube', [0, 1.5, -0.6]], ['导弹外形|Missile shape', [0.5, 1.2, 0.2]]] }), hc: 0.7, D: 4.2, plinth: [1.9, 1.6, 0.4], person: [1.5, -0.4], measure: [[-0.6, 0.15, 0], [0.6, 0.15, 0]] }),
    room({ id: 'minuteman-iii', n: '“民兵 III”洲际导弹（展品）|Minuteman III (display)', ver: 'LGM-30G', users: ['us'], year: 1970, place: ['美国南达科他州|South Dakota, USA', 44.0, -101.9], wiki: ['LGM-30 Minuteman', '民兵III型洲際彈道飛彈'],
      what: ['美国的陆基洲际弹道导弹，是一枚三级火箭。博物馆里有退役的展品。', 'A US land-based intercontinental ballistic missile, a three-stage rocket. Retired examples are shown in museums.'],
      how: ['它和核武器有关。本馆只介绍它的外形、历史和公开的数量估计，以及限制核武器的条约。', 'It is linked to nuclear weapons. This museum covers only its outside shape, history and published number estimates, and the treaties that limit nuclear weapons.'],
      nums: [['高度|Height', '约 18 m|about 18 m'], ['直径|Diameter', '约 1.7 m|about 1.7 m'], ['部署数量|Deployed', '约 400 枚（公开数字）|about 400 (published figure)']],
      hist: ['1970 年开始部署，原计划使用十年，现在已经用了五十多年。', 'Deployed from 1970 and planned for ten years, it has now served more than 50 years.'],
      facts: [['南达科他州有一个导弹发射井改成了国家历史遗址。', 'A missile silo in South Dakota became a national historic site.'], ['美国和俄罗斯签订过多项限制导弹数量的条约。', 'The US and Russia signed several treaties limiting missile numbers.']],
      quiz: [MQ, q('本馆对核武器只介绍什么？|What does this museum cover about nuclear weapons?', ['公开的数量、条约和历史|Published numbers, treaties and history', '怎样制造|How to make them', '怎样使用|How to use them'], 0, '只有公开资料。|Published information only.'), q('它原计划使用多少年？|How long was it planned to serve?', ['十年|Ten years', '一百年|A hundred years', '一年|One year'], 0, '已经用了五十多年。|It has served over 50.')],
      note: '这是博物馆里的退役导弹外形，是简化的示意图。核武器只介绍公开的数量估计、条约和历史，见“核武器”页。|An outside model of a retired museum missile, simplified. For nuclear weapons this museum gives only published estimates, treaties and history; see the nuclear page.',
      sizeText: '约 18 m 高|about 18 m tall', model: missile({ L: 18.2, Dm: 1.67, nose: 0.14, up: true, color: '#e6e6e0', dark: '#3c4146', bands: [[0.45, 0.25], [-0.1, 0.25]], tailR: 0.98, labels: [['三级火箭|Three stages', [0, 9, 1.4]]] }) }, ver(18.2, 1.67)),
    room({ id: 'scud', n: '“飞毛腿”导弹（展品）|Scud (display)', ver: 'R-17 / Scud-B', users: ['ru', 'eg', 'kp', 'ir'], year: 1964, place: ['苏联|USSR', 55.75, 37.62], wiki: ['Scud missile', '飛毛腿飛彈'],
      what: ['苏联在 1960 年代研制的短程弹道导弹，后来出口到很多国家。', 'A Soviet short-range ballistic missile from the 1960s, later exported to many countries.'],
      how: ['它由一辆大轮卡车运输。这里只是展厅里的外形模型。', 'A large wheeled truck carried it. Here it is only an outside model in a museum hall.'],
      nums: [['长度|Length', '约 11 m|about 11 m'], ['直径|Diameter', '约 0.88 m|about 0.88 m'], ['首次服役|First service', '1964|1964']],
      hist: ['1964 年前后服役。“飞毛腿”是北约给它起的代号。', 'It entered service around 1964. "Scud" was the code name NATO gave it.'],
      facts: [['Scud 是北约的代号，不是它原来的名字。', 'Scud is a NATO code name, not its original name.'], ['很多国家的军事博物馆展出它。', 'Many military museums display one.']],
      quiz: [MQ, q('“飞毛腿”这个名字是谁起的？|Who gave the name "Scud"?', ['北约|NATO', '一位诗人|A poet', '一家餐厅|A restaurant'], 0, '是一个代号。|It is a code name.'), q('它由什么运输？|What carried it?', ['大轮卡车|A large wheeled truck', '自行车|A bicycle', '马|A horse'], 0, '轮式车辆。|A wheeled vehicle.')],
      sizeText: '约 11 m 长|about 11 m long', model: missile({ L: 11.2, Dm: 0.88, nose: 0.16, color: '#6f7a58', dark: '#2f3527', tailFins: { c: 0.07, tc: 0.05, s: 1.0, rot: PI / 4 }, labels: [['尾翼|Tail fins', [-5.2, 2.4, 0.8]]] }) }, hor(11.2, 0.88, 1.2))
  ].forEach(function (o) { o.room = 'missile'; o.e = '🚀'; mk(o); });

  /* ================= bombs on display ================= */
  var BQ = q('博物馆为什么展出这些炸弹外壳？|Why do museums show these bomb casings?', ['记住历史，珍惜和平|To remember history and value peace', '为了使用|To use them', '为了好玩|For fun'], 0, '展品都是空壳或复制品。|Displays are empty casings or replicas.');
  function bombBody(K, X, g, o) {
    var skin = paint(X, o.color, 0.6), dark = paint(X, o.dark || '#3a3d3f', 0.7), stand = K.m.matte('#4a4e52');
    var m = K.group([0, o.y, 0], { p: g });
    if (o.egg) K.ball(1, skin, [0.2, 0, 0], { p: m, s: [o.egg[0], o.egg[1], o.egg[1]] });
    else body(K, m, o.prof, skin);
    if (o.box) { var bx = o.box; [0, PI / 2].forEach(function (a) { K.box(bx[0], bx[1], 0.03, dark, [bx[2], 0, 0], { p: m, rx: a, r: 0.005 }); }); [-1, 1].forEach(function (s) { K.box(bx[0], 0.03, bx[1], dark, [bx[2], s * bx[1] / 2, 0], { p: m, r: 0.005 }); K.box(bx[0], bx[1], 0.03, dark, [bx[2], 0, s * bx[1] / 2], { p: m, r: 0.005 }); }); }
    if (o.fins) fins(K, m, 4, o.fins[0], o.fins[1], o.fins[2], o.fins[3], o.fins[4], dark, { rot: o.fins[5] == null ? PI / 4 : o.fins[5] });
    (o.bands || []).forEach(function (b) { band(K, m, b[0], b[1], b[2], dark); });
    cradle(K, g, o.cr, o.crR, o.y, stand);
    return m;
  }
  function bombRoom(L, Dm) { var y = Dm * 0.5 + 0.45; return { hc: y, D: Math.max(4.5, L * 1.1 + 2.5), plinth: [L + 1.2, Math.max(1.8, Dm * 1.8), 0.35], person: [L / 2 + 1.3, Math.max(1.4, Dm)], measure: [[-L / 2, 0.15, 0], [L / 2, 0.15, 0]], y: y }; }
  var bombs = [
    room({ id: 'little-boy', n: '“小男孩”原子弹外壳（博物馆复制品）|Little Boy casing (museum replica)', ver: '1945 casing replica', users: ['us'], year: 1945, place: ['日本广岛|Hiroshima, Japan', 34.39, 132.45], wiki: ['Little Boy', '小男孩原子彈'],
      what: ['1945 年 8 月 6 日投在日本广岛的原子弹的外壳复制品，今天在博物馆里展出。', 'A replica of the casing of the atomic bomb dropped on Hiroshima, Japan, on 6 August 1945, shown today in museums.'],
      how: ['这里只展示外壳的大小和形状。广岛和平纪念馆记录了它给平民带来的巨大痛苦，提醒世界不要再使用核武器。', 'Only the size and shape of the casing are shown. The Hiroshima Peace Memorial Museum records the great suffering it caused civilians and asks the world never to use nuclear weapons again.'],
      nums: [['长度|Length', '约 3 m|about 3 m'], ['直径|Diameter', '约 0.71 m|about 0.71 m'], ['重量|Weight', '约 4,400 kg|about 4,400 kg']],
      hist: ['1945 年 8 月 6 日投在广岛，估计到 1945 年底约有 14 万人死亡。', 'Dropped on Hiroshima on 6 August 1945; an estimated 140,000 people had died by the end of 1945.'],
      facts: [['广岛的原爆圆顶是联合国教科文组织世界遗产。', 'Hiroshima\'s Atomic Bomb Dome is a UNESCO World Heritage Site.'], ['每年 8 月 6 日，广岛都会举行和平纪念仪式。', 'Every 6 August, Hiroshima holds a peace memorial ceremony.']],
      quiz: [BQ, q('它在哪一年投下？|In which year was it dropped?', ['1945|1945', '1918|1918', '1969|1969'], 0, '8 月 6 日。|On 6 August.'), q('广岛的哪座建筑是世界遗产？|Which Hiroshima building is World Heritage?', ['原爆圆顶|The Atomic Bomb Dome', '机场|The airport', '火车站|The station'], 0, '和平纪念公园里。|In the Peace Memorial Park.')],
      note: '这是博物馆外壳复制品的简化示意，只展示大小和外形，不涉及内部和原理。核武器的数量和条约见“核武器”页。|A simplified illustration of a museum casing replica, showing only size and shape, nothing inside or how it worked. See the nuclear page for numbers and treaties.',
      sizeText: '约 3 m 长|about 3 m long', model: function (K, X, g) { var r = bombRoom(3, 0.71); bombBody(K, X, g, { color: '#5d6a58', y: r.y, prof: [[1.5, 0.05], [1.38, 0.3], [1.2, 0.355], [-0.9, 0.355], [-1.05, 0.3], [-1.2, 0.12]], box: [0.6, 0.72, -1.3], cr: [-0.6, 0.7], crR: 0.355, bands: [[0.4, 0.356, 0.05]] }); return { labels: [['方形尾翼|Box tail', [-1.3, 1.4, 0.4]]] }; } }, bombRoom(3, 0.71)),
    room({ id: 'fat-man', n: '“胖子”原子弹外壳（博物馆复制品）|Fat Man casing (museum replica)', ver: '1945 casing replica', users: ['us'], year: 1945, place: ['日本长崎|Nagasaki, Japan', 32.75, 129.88], wiki: ['Fat Man', '胖子原子彈'],
      what: ['1945 年 8 月 9 日投在日本长崎的原子弹的外壳复制品，形状又圆又胖。', 'A replica of the round, wide casing of the atomic bomb dropped on Nagasaki, Japan, on 9 August 1945.'],
      how: ['这里只展示外壳的大小和形状。长崎原爆资料馆记录了它给城市带来的苦难，呼吁和平。', 'Only the size and shape of the casing are shown. The Nagasaki Atomic Bomb Museum records the suffering it caused and calls for peace.'],
      nums: [['长度|Length', '约 3.25 m|about 3.25 m'], ['直径|Diameter', '约 1.52 m|about 1.52 m'], ['重量|Weight', '约 4,670 kg|about 4,670 kg']],
      hist: ['1945 年 8 月 9 日投在长崎，估计到 1945 年底约有 7 万人死亡。几天后第二次世界大战结束。', 'Dropped on Nagasaki on 9 August 1945; an estimated 70,000 people had died by the end of 1945. The Second World War ended days later.'],
      facts: [['长崎和平公园里有一座高大的和平祈念像。', 'Nagasaki Peace Park has a tall Peace Statue.'], ['它比一个成年人还矮一点，但宽得多。', 'It is a little shorter than an adult is tall, but much wider.']],
      quiz: [BQ, q('胖子外壳是什么形状？|What shape is the Fat Man casing?', ['又圆又胖|Round and wide', '又细又长|Thin and long', '方形|Square'], 0, '像一个大蛋。|Like a big egg.'), q('它投在哪个城市？|Which city was it dropped on?', ['长崎|Nagasaki', '东京|Tokyo', '大阪|Osaka'], 0, '1945 年 8 月 9 日。|On 9 August 1945.')],
      note: '这是博物馆外壳复制品的简化示意，只展示大小和外形，不涉及内部和原理。核武器的数量和条约见“核武器”页。|A simplified illustration of a museum casing replica, showing only size and shape, nothing inside or how it worked. See the nuclear page for numbers and treaties.',
      sizeText: '约 3.25 m 长，1.52 m 宽|about 3.25 m long, 1.52 m wide', model: function (K, X, g) { var r = bombRoom(3.25, 1.52); bombBody(K, X, g, { color: '#c9b55a', y: r.y, egg: [1.15, 0.76], box: [0.75, 1.5, -1.25], cr: [-0.3, 0.6], crR: 0.7 }); return { labels: [['方形尾翼|Box tail', [-1.3, 2.0, 0.8]]] }; } }, bombRoom(3.25, 1.52)),
    room({ id: 'tsar-bomba', n: '“沙皇炸弹”外壳（博物馆模型）|Tsar Bomba casing (museum model)', ver: 'AN602 casing model', users: ['ru'], year: 1961, place: ['俄罗斯萨罗夫（博物馆）|Sarov, Russia (museum)', 54.93, 43.32], wiki: ['Tsar Bomba', '沙皇炸彈'],
      what: ['1961 年苏联试验的一枚巨大核弹的外壳模型，现在在俄罗斯萨罗夫的核武器博物馆展出。', 'A model of the casing of a huge nuclear bomb tested by the Soviet Union in 1961, now shown at the nuclear weapons museum in Sarov, Russia.'],
      how: ['这里只展示外壳的大小。这次试验让世界更担心核试验的影响，两年后多国签署了《部分禁止核试验条约》。', 'Only the size of the casing is shown. The test made the world more worried about nuclear testing, and two years later many countries signed the Partial Test Ban Treaty.'],
      nums: [['长度|Length', '约 8 m|about 8 m'], ['直径|Diameter', '约 2.1 m|about 2.1 m'], ['重量|Weight', '约 27 吨|about 27 t']],
      hist: ['1961 年 10 月 30 日在北极的新地岛上空试验，是历史上最大的一次核试验。', 'Tested over the Arctic island of Novaya Zemlya on 30 October 1961, it was the largest nuclear test in history.'],
      facts: [['它太大了，飞机的炸弹舱门要拆掉才能装下。', 'It was so big that the plane\'s bomb-bay doors had to be removed.'], ['1963 年的条约禁止了在大气层、太空和水下做核试验。', 'The 1963 treaty banned nuclear tests in the air, in space and underwater.']],
      quiz: [BQ, q('这次试验之后两年签署了什么条约？|What treaty was signed two years later?', ['部分禁止核试验条约|The Partial Test Ban Treaty', '奥运条约|An Olympics treaty', '贸易条约|A trade treaty'], 0, '1963 年。|In 1963.'), q('它的外壳模型在哪里展出？|Where is the casing model shown?', ['俄罗斯萨罗夫|Sarov, Russia', '巴黎|Paris', '悉尼|Sydney'], 0, '核武器博物馆。|A nuclear weapons museum.')],
      note: '这是博物馆外壳模型的简化示意，只展示大小和外形，不涉及内部、原理或威力。核武器的数量和条约见“核武器”页。|A simplified illustration of a museum casing model, showing only size and shape, nothing inside, how it worked or its effects. See the nuclear page for numbers and treaties.',
      sizeText: '约 8 m 长，2.1 m 宽|about 8 m long, 2.1 m wide', model: function (K, X, g) { var r = bombRoom(8, 2.1); bombBody(K, X, g, { color: '#9aa1a3', y: r.y, prof: [[4.0, 0.05], [3.6, 0.75], [2.8, 1.05], [-2.4, 1.05], [-3.4, 0.7], [-4.0, 0.45]], fins: [-4.0, 1.4, 0.9, 0.9, 0.55, PI / 4], cr: [-1.6, 1.6], crR: 1.05 }); return { labels: [['尾翼|Tail fins', [-3.6, 3.0, 1.2]]] }; } }, bombRoom(8, 2.1)),
    room({ id: 'grand-slam', n: '“大满贯”炸弹（博物馆展品）|Grand Slam (museum display)', ver: 'Grand Slam (1945)', users: ['gb'], year: 1945, place: ['英国|UK', 51.5, -0.12], wiki: ['Grand Slam (bomb)', '大滿貫炸彈'],
      what: ['第二次世界大战末期英国的一种非常长、非常重的普通炸弹，外形像一条流线型的大鱼，有四片尾翼。', 'A very long and heavy British conventional bomb from the end of the Second World War, shaped like a big streamlined fish with four tail fins.'],
      how: ['今天只有少数空壳在英国的博物馆展出。这里只展示它的大小和外形。', 'Only a few empty casings survive, in British museums. Only its size and shape are shown here.'],
      nums: [['长度|Length', '约 7.7 m|about 7.7 m'], ['直径|Diameter', '约 1.2 m|about 1.2 m'], ['重量|Weight', '约 10 吨|about 10 t']],
      hist: ['1945 年使用，是二战中最重的普通炸弹。', 'Used in 1945, it was the heaviest conventional bomb of the Second World War.'],
      facts: [['它的设计者也设计了“弹跳炸弹”。', 'Its designer also designed the "bouncing bomb".'], ['它的长度和一辆公交车差不多。', 'It is about as long as a bus.']],
      quiz: [BQ, q('大满贯炸弹大约有多长？|About how long is Grand Slam?', ['和公交车差不多|About as long as a bus', '和笔一样|Like a pen', '和足球场一样|Like a football field'], 0, '约 7.7 米。|About 7.7 m.'), q('它是哪一年使用的？|When was it used?', ['1945|1945', '1990|1990', '1900|1900'], 0, '二战末期。|At the end of WWII.')],
      sizeText: '约 7.7 m 长|about 7.7 m long', model: function (K, X, g) { var r = bombRoom(7.7, 1.17); bombBody(K, X, g, { color: '#4f5651', y: r.y, prof: [[3.85, 0.05], [3.4, 0.4], [2.6, 0.585], [0.4, 0.585], [-2.2, 0.36], [-3.85, 0.22]], fins: [-3.85, 1.6, 1.4, 1.0, 0.25, PI / 4], cr: [-1.5, 1.6], crR: 0.585 }); return { labels: [['四片尾翼|Four tail fins', [-3.3, 2.2, 0.6]]] }; } }, bombRoom(7.7, 1.17)),
    room({ id: 'mk-84', n: 'Mk 84 炸弹外壳（展品）|Mk 84 casing (display)', ver: 'Mk 84', users: ['us', 'il', 'au', 'kr', 'sa', 'my', 'sg', 'th'], year: 1950, place: ['美国|USA', 38.9, -77.04], wiki: ['Mark 84 bomb', 'Mk 84炸彈'],
      what: ['一种常见的流线型航空炸弹外壳，尾部有四片尾翼，很多国家的空军都有。', 'A common streamlined aircraft bomb casing with four tail fins, held by many air forces.'],
      how: ['这里只展示空外壳的大小和外形。', 'Only the size and shape of an empty casing are shown here.'],
      nums: [['长度|Length', '约 3.3 m|about 3.3 m'], ['直径|Diameter', '约 0.46 m|about 0.46 m'], ['重量|Weight', '约 900 kg|about 900 kg']],
      hist: ['1950 年代设计，从越南战争时期起大量使用。', 'Designed in the 1950s and widely used from the Vietnam War onward.'],
      facts: [['战争结束后，没有爆炸的炸弹要由专家小心清除。', 'After wars, unexploded bombs must be cleared carefully by experts.'], ['东南亚一些国家今天仍在清理战争遗留的炸弹。', 'Some Southeast Asian countries are still clearing bombs left from past wars.']],
      quiz: [BQ, q('战争结束后，没有爆炸的炸弹应该怎样处理？|What should happen to unexploded bombs after a war?', ['由专家清除|Experts clear them', '捡起来玩|Pick them up', '带回家|Take them home'], 0, '看到可疑物品要远离并报告。|Stay away from anything suspicious and report it.'), q('它有几片尾翼？|How many tail fins does it have?', ['4|4', '2|2', '10|10'], 0, '四片。|Four.')],
      sizeText: '约 3.3 m 长|about 3.3 m long', model: function (K, X, g) { var r = bombRoom(3.3, 0.46); bombBody(K, X, g, { color: '#6a7356', y: r.y, prof: [[1.65, 0.03], [1.3, 0.18], [0.6, 0.23], [-0.4, 0.23], [-1.1, 0.13], [-1.65, 0.08]], fins: [-1.65, 0.6, 0.45, 0.25, 0.08, PI / 4], bands: [[1.0, 0.205, 0.06]], cr: [-0.5, 0.6], crR: 0.23 }); return { labels: [['尾翼|Tail fins', [-1.4, 1.3, 0.3]]] }; } }, bombRoom(3.3, 0.46)),
    room({ id: 'naval-mine', n: '二战水雷（博物馆展品）|WWII naval mine (museum display)', ver: '泛指|General type', users: ['gb', 'de', 'us', 'jp', 'ru'], year: 1940, place: ['泛指|General type', 0, 0], wiki: ['Naval mine', '水雷'],
      what: ['第二次世界大战时常见的球形水雷外壳，表面有几根短短的“角”。今天在许多海事博物馆展出。', 'A round naval mine casing common in the Second World War, with several short "horns" on it. Many maritime museums show one today.'],
      how: ['战后，各国的扫雷舰花了很多年清理海里的水雷，让渔民和船只安全。这里只展示空外壳。', 'After the war, minesweepers spent years clearing mines from the sea so fishermen and ships could be safe. Only an empty casing is shown here.'],
      nums: [['直径|Diameter', '约 1 m|about 1 m'], ['时期|Period', '二战|Second World War'], ['今天|Today', '博物馆展品|Museum displays']],
      hist: ['二战期间各国布下了几十万颗水雷，战后清理工作持续了很多年。这里展示的是通用外形。', 'Hundreds of thousands of mines were laid in the war, and clearing them took many years. This model shows a general shape.'],
      facts: [['有的旧水雷被改成了慈善募捐箱。', 'Some old mines were turned into charity collection boxes.'], ['渔民发现可疑物品时要远离并报告。', 'Fishermen who find anything suspicious should keep away and report it.']],
      quiz: [BQ, q('战后谁负责清理水雷？|Who cleared mines after the war?', ['扫雷舰|Minesweepers', '游客|Tourists', '渔民自己|Fishermen alone'], 0, '专业的扫雷队。|Specialist teams.'), q('它是什么形状？|What shape is it?', ['带短角的球|A ball with short horns', '方块|A cube', '长条|A long bar'], 0, '球形。|Round.')],
      note: '这是通用外形示意，不对应某一种具体型号，只展示空外壳的大小和外形。|A general illustration, not one exact type, showing only the size and shape of an empty casing.',
      sizeText: '直径约 1 m|about 1 m across', model: function (K, X, g) { var skin = paint(X, '#2f3336', 0.6), stand = K.m.matte('#4a4e52'); K.box(0.9, 0.35, 0.9, stand, [0, 0.175, 0], { p: g, r: 0.03 }); K.ball(0.5, skin, [0, 0.85, 0], { p: g }); for (var i = 0; i < 6; i++) { var a = i * PI / 3, v = [Math.cos(a) * 0.38, 1.12, Math.sin(a) * 0.38]; K.rod([v[0] * 0.9, 1.05, v[2] * 0.9], [v[0] * 1.15, 1.22, v[2] * 1.15], 0.04, skin, { p: g }); } K.cyl(0.08, 0.08, 0.12, skin, [0, 1.38, 0], { p: g }); return { labels: [['“角”|Horns', [0, 1.6, 0.4]]] }; },
      hc: 0.85, D: 4.0, plinth: [1.6, 1.6, 0.3], person: [1.5, 0.9], measure: [[-0.5, 0.15, 0], [0.5, 0.15, 0]] })
  ];
  bombs.forEach(function (o) { o.room = 'bomb'; o.e = '💣'; mk(o); });

  /* ================= historic guns (display pieces) ================= */
  var GQ = q('博物馆里的枪炮展品能使用吗？|Can museum gun displays be used?', ['不能，它们只用来展示历史|No, they only show history', '能|Yes', '只能在晚上|Only at night'], 0, '博物馆的展品都已经停用。|Museum displays are made safe and unusable.');
  var GNOTE = '这是博物馆里的静态历史展品，只画外形和大小，是简化的示意图，不展示内部、原理或使用方法。|A still historic museum display, drawn only for its outside shape and size as a simplified illustration; its inside, how it works and how it is used are not shown.';
  /* a long gun laid on a display stand: stock outline (side view) + barrel + a few blocks */
  function longGun(o) {
    return function (K, X, g) {
      var wood = K.m.wood(o.wood || '#7a4b26'), metal = paint(X, o.metal || '#3b3d40', 0.45), stand = K.m.matte('#4a4e52'), cloth = K.m.fabric('#6b2430');
      K.box(o.L + 0.3, 0.06, 0.45, cloth, [0, 0.83, 0], { p: g, r: 0.01 });
      K.box(0.4, 0.8, 0.4, stand, [0, 0.4, 0], { p: g, r: 0.02 });
      var m = K.group([0, 0.9 + o.H * 0.5, 0], { p: g });
      var L = o.L, x0 = -L / 2;
      if (o.stock) K.extrude(o.stock.map(function (p) { return [x0 + p[0] * L, (p[1] - 0.5) * o.H]; }), o.w || 0.05, o.stockMetal ? metal : wood, [0, 0, 0], { p: m, bevel: 0.008 });
      if (o.recv) K.box(o.recv[1] * L, o.recv[2] * o.H, (o.w || 0.05) * 1.1, metal, [x0 + o.recv[0] * L, (o.recv[3] - 0.5) * o.H, 0], { p: m, r: 0.006 });
      K.rod([x0 + o.barrel[0] * L, (o.barrel[2] - 0.5) * o.H, 0], [x0 + L, (o.barrel[2] - 0.5) * o.H, 0], o.barrel[1], metal, { p: m });
      (o.blocks || []).forEach(function (b) { K.box(b[1] * L, b[2] * o.H, (o.w || 0.05) * (b[5] || 1.05), b[4] === 'w' ? wood : metal, [x0 + b[0] * L, (b[3] - 0.5) * o.H, 0], { p: m, r: 0.005, rz: b[6] || 0 }); });
      m.rotation.x = -0.25;
      return { labels: o.labels };
    };
  }
  function gunRoom(L) { return { hc: 1.0, D: Math.max(2.6, L * 1.6 + 1.0), plinth: [0.01, 0.01, 0.001], person: [L / 2 + 0.6, -0.6], measure: [[-L / 2, 1.15, 0.05], [L / 2, 1.15, 0.05]], personRy: -2.2, rope: false }; }
  var guns = [
    room({ id: 'napoleonic-cannon', n: '拿破仑时代野战炮（展品）|Napoleonic field cannon (display)', ver: '12-pounder, c. 1800', users: ['fr', 'gb'], year: 1800, place: ['法国巴黎荣军院|Les Invalides, Paris, France', 48.86, 2.31], wiki: ['Field gun', '拿破崙炮'],
      what: ['十九世纪初的一门青铜野战炮，装在有两个大木轮的炮架上，由马拉着走。', 'An early 19th-century bronze field gun on a carriage with two large wooden wheels, pulled by horses.'],
      how: ['今天很多城堡和博物馆展出这种古炮。这里只展示外形和大小。', 'Many castles and museums display such old guns today. Only its shape and size are shown here.'],
      nums: [['炮管长度|Barrel length', '约 2 m|about 2 m'], ['车轮直径|Wheel diameter', '约 1.4 m|about 1.4 m'], ['时期|Period', '约 1800 年|around 1800']],
      hist: ['拿破仑战争时期大量使用，巴黎荣军院收藏了许多古炮。', 'Widely used in the Napoleonic Wars; Les Invalides in Paris holds many old guns.'],
      facts: [['炮管是用青铜铸造的。', 'The barrel was cast in bronze.'], ['车轮几乎和成年人的肩膀一样高。', 'The wheels are almost as tall as an adult\'s shoulder.']],
      quiz: [GQ, q('古炮的炮管用什么做？|What was the barrel made of?', ['青铜|Bronze', '塑料|Plastic', '纸|Paper'], 0, '铸造而成。|It was cast.'), q('它由什么拉着走？|What pulled it?', ['马|Horses', '汽车|Cars', '飞机|Planes'], 0, '那时还没有汽车。|There were no cars yet.')],
      note: GNOTE, sizeText: '炮管约 2 m 长|barrel about 2 m long',
      model: function (K, X, g) { var wood = K.m.wood('#7a5230'), bronze = K.m.brass(), iron = paint(X, '#2c2c2c', 0.5);
        K.lathe([[0.001, 0], [0.16, 0], [0.17, 0.12], [0.15, 0.2], [0.13, 1.2], [0.1, 1.95], [0.12, 2.0], [0.001, 2.0]], bronze, [0.45, 1.05, 0], { p: g, rz: -PI / 2 - 0.05 });
        [-1, 1].forEach(function (s) { K.extrude([[-1.6, 0.08], [0.8, 0.95], [0.8, 1.15], [-1.6, 0.25]], 0.1, wood, [0, 0, s * 0.22], { p: g, bevel: 0.01 });
          var w = K.group([0.3, 0.7, s * 0.55], { p: g }); K.torus(0.65, 0.05, wood, [0, 0, 0], { p: w }); K.cyl(0.12, 0.12, 0.25, wood, [0, 0, 0], { p: w, rx: PI / 2 }); for (var i = 0; i < 12; i++) { var a = i * PI / 6; K.rod([0, 0, 0], [Math.cos(a) * 0.63, Math.sin(a) * 0.63, 0], 0.025, wood, { p: w }); } K.torus(0.68, 0.02, iron, [0, 0, 0], { p: w }); });
        K.rod([0.3, 0.7, -0.6], [0.3, 0.7, 0.6], 0.05, iron, { p: g });
        return { labels: [['青铜炮管|Bronze barrel', [1.2, 1.5, 0]], ['木车轮|Wooden wheels', [0.3, 1.5, 0.7]]] }; },
      hc: 0.9, D: 5.0, plinth: [3.6, 1.8, 0.05], person: [2.3, -1.3], measure: [[-0.6, 0.15, 0.9], [1.6, 0.15, 0.9]] }),
    room({ id: 'brown-bess', n: '“褐贝丝”燧发枪（展品）|Brown Bess musket (display)', ver: 'Land Pattern Musket', users: ['gb'], year: 1722, place: ['英国伦敦塔|Tower of London, UK', 51.51, -0.08], wiki: ['Brown Bess', '褐貝絲'],
      what: ['十八世纪英国军队使用了一百多年的长枪，枪身是木头的。', 'A long musket with a wooden body that the British Army used for more than a hundred years from the 18th century.'],
      how: ['今天它是历史博物馆里的展品。这里只展示外形和大小。', 'Today it is a history museum display. Only its shape and size are shown here.'],
      nums: [['长度|Length', '约 1.6 m|about 1.6 m'], ['重量|Weight', '约 4.5 kg|about 4.5 kg'], ['使用时期|In use', '约 1722–1838|about 1722–1838']],
      hist: ['从 1722 年前后到 1838 年左右使用，是使用时间最长的军用长枪之一。', 'Used from about 1722 to about 1838, one of the longest-serving military muskets.'],
      facts: [['它几乎和一个成年人一样高。', 'It is almost as tall as an adult.'], ['“褐贝丝”这个昵称的来历至今说法不一。', 'Nobody is sure where the nickname "Brown Bess" came from.']],
      quiz: [GQ, q('褐贝丝的枪身主要用什么做？|What is most of the Brown Bess made of?', ['木头|Wood', '塑料|Plastic', '玻璃|Glass'], 0, '木制枪身。|A wooden body.'), q('它大约有多长？|About how long is it?', ['1.6 m|1.6 m', '16 m|16 m', '16 cm|16 cm'], 0, '和人差不多高。|About as tall as a person.')],
      note: GNOTE, sizeText: '约 1.6 m 长|about 1.6 m long',
      model: longGun({ L: 1.58, H: 0.18, w: 0.045, stock: [[0, 0.05], [0.07, 0.05], [0.3, 0.55], [0.95, 0.6], [0.95, 0.75], [0.3, 0.8], [0.22, 0.75], [0, 0.95]], barrel: [0.25, 0.011, 0.75], recv: [0.3, 0.06, 0.25, 0.72], blocks: [[0.27, 0.05, 0.3, 0.45, 'm']], wood: '#6e4a2a', metal: '#7c7f80', labels: [['木制枪身|Wooden body', [-0.4, 1.4, 0]]] }) }, gunRoom(1.58)),
    room({ id: 'maxim-gun', n: '马克沁机枪（展品）|Maxim gun (display)', ver: 'Maxim (1884)', users: ['gb', 'de', 'ru', 'us'], year: 1884, place: ['英国伦敦|London, UK', 51.5, -0.12], wiki: ['Maxim gun', '馬克沁機槍'],
      what: ['1884 年发明的早期机枪，枪管外面套着一个装水冷却的粗圆筒，架在三脚架上。', 'An early machine gun invented in 1884, with a thick water-filled jacket around its barrel, on a tripod.'],
      how: ['它改变了第一次世界大战的样子，也带来了巨大的伤亡。今天只在博物馆展出。这里只展示外形。', 'It changed what the First World War was like and brought terrible losses. Today it is shown only in museums. Only its outside is shown here.'],
      nums: [['枪身长度|Length', '约 1.1 m|about 1.1 m'], ['重量（不含架）|Weight (without tripod)', '约 27 kg|about 27 kg'], ['发明|Invented', '1884|1884']],
      hist: ['由海勒姆·马克沁在伦敦发明，很多国家仿制。', 'Invented in London by Hiram Maxim and copied by many countries.'],
      facts: [['它外面的粗筒里装着冷却用的水。', 'The thick jacket held water to keep it cool.'], ['发明者马克沁也研究过飞行器。', 'Its inventor, Maxim, also experimented with flying machines.']],
      quiz: [GQ, q('马克沁机枪外面的粗筒里装着什么？|What was in the thick jacket of the Maxim gun?', ['冷却用的水|Water for cooling', '糖|Sugar', '沙子|Sand'], 0, '水冷。|Water cooling.'), q('它是哪一年发明的？|When was it invented?', ['1884|1884', '1984|1984', '1784|1784'], 0, '十九世纪。|In the 19th century.')],
      note: GNOTE, sizeText: '约 1.1 m 长|about 1.1 m long',
      model: function (K, X, g) { var metal = paint(X, '#5a5b4c', 0.5), brass = paint(X, '#a88a4a', 0.4), dark = paint(X, '#2e2f2b', 0.6); var m = K.group([0, 0.75, 0], { p: g });
        K.cyl(0.07, 0.07, 0.65, brass, [0.25, 0, 0], { p: m, rz: PI / 2 }); K.box(0.4, 0.16, 0.15, metal, [-0.25, 0, 0], { p: m, r: 0.01 }); K.rod([0.58, 0, 0], [0.68, 0, 0], 0.025, dark, { p: m }); [-1, 1].forEach(function (s) { K.rod([-0.48, 0.02, s * 0.05], [-0.56, 0.02, s * 0.09], 0.015, dark, { p: m }); });
        K.cyl(0.04, 0.05, 0.25, dark, [-0.1, -0.2, 0], { p: m }); [[0.5, 0.35], [-0.45, 0.4], [-0.45, -0.4]].forEach(function (f) { K.rod([-0.1, 0.43, 0], [f[0], 0, f[1]], 0.025, dark, { p: g }); });
        return { labels: [['水冷套筒|Water jacket', [0.25, 1.1, 0]], ['三脚架|Tripod', [-0.4, 0.4, 0.5]]] }; },
      hc: 0.7, D: 3.4, plinth: [1.8, 1.6, 0.02], person: [1.0, -0.9], rope: false, measure: [[-0.48, 0.15, 0.6], [0.68, 0.15, 0.6]] }),
    room({ id: 'lee-enfield', n: '李-恩菲尔德步枪（展品）|Lee-Enfield rifle (display)', ver: 'SMLE Mk III', users: ['gb', 'au', 'in', 'my', 'ca', 'nz'], year: 1895, place: ['英国恩菲尔德|Enfield, UK', 51.65, -0.08], wiki: ['Lee–Enfield', '李-恩菲爾德步槍'],
      what: ['英国和英联邦国家使用了半个多世纪的木制步枪，马来亚的部队也曾使用。', 'A wooden-stocked rifle used for more than half a century by Britain and Commonwealth countries, including forces in Malaya.'],
      how: ['今天它是历史博物馆里的展品。这里只展示外形和大小。', 'Today it is a history museum display. Only its shape and size are shown here.'],
      nums: [['长度|Length', '约 1.13 m|about 1.13 m'], ['重量|Weight', '约 4 kg|about 4 kg'], ['使用时期|In use', '1895–1950 年代|1895 to the 1950s']],
      hist: ['1895 年开始使用，经历了两次世界大战。', 'In use from 1895, through both World Wars.'],
      facts: [['它的名字来自设计者李和工厂所在地恩菲尔德。', 'It is named after its designer, Lee, and the factory town of Enfield.'], ['有些国家的仪仗队今天仍用它做礼仪。', 'Some ceremonial guards still carry it today.']],
      quiz: [GQ, q('恩菲尔德是什么？|What is Enfield?', ['工厂所在的地方|The factory town', '一种鸟|A bird', '一条河|A river'], 0, '在伦敦北部。|North of London.'), q('哪些国家使用过它？|Which countries used it?', ['英国和英联邦国家|Britain and the Commonwealth', '只有日本|Only Japan', '没有|None'], 0, '包括马来亚的部队。|Including forces in Malaya.')],
      note: GNOTE, sizeText: '约 1.13 m 长|about 1.13 m long',
      model: longGun({ L: 1.13, H: 0.2, stock: [[0, 0.05], [0.08, 0.05], [0.33, 0.5], [0.92, 0.58], [0.92, 0.78], [0.33, 0.82], [0.26, 0.75], [0, 0.95]], barrel: [0.3, 0.01, 0.75], recv: [0.38, 0.12, 0.25, 0.8], blocks: [[0.4, 0.07, 0.35, 0.42, 'm']], wood: '#6a4426', labels: [['木制枪托|Wooden stock', [-0.4, 1.4, 0]]] }) }, gunRoom(1.13)),
    room({ id: 'm1-garand', n: 'M1 加兰德步枪（展品）|M1 Garand (display)', ver: 'M1', users: ['us', 'ph', 'kr', 'jp'], year: 1936, place: ['美国马萨诸塞州斯普林菲尔德|Springfield, Massachusetts, USA', 42.1, -72.59], wiki: ['M1 Garand', 'M1加蘭德步槍'],
      what: ['第二次世界大战时美国军队的标准木制步枪，后来很多国家也用过。', 'The standard wooden-stocked US rifle of the Second World War, later used by many countries.'],
      how: ['今天它是历史博物馆和仪仗队里的展品。这里只展示外形和大小。', 'Today it is a history museum and ceremonial piece. Only its shape and size are shown here.'],
      nums: [['长度|Length', '约 1.1 m|about 1.1 m'], ['重量|Weight', '约 4.3 kg|about 4.3 kg'], ['首次使用|First used', '1936|1936']],
      hist: ['1936 年开始使用，在斯普林菲尔德兵工厂制造，那里现在是一个国家历史遗址。', 'In use from 1936 and made at the Springfield Armory, now a national historic site.'],
      facts: [['名字来自设计者约翰·加兰德。', 'It is named after its designer, John Garand.'], ['斯普林菲尔德兵工厂现在是一座博物馆。', 'The Springfield Armory is now a museum.']],
      quiz: [GQ, q('M1 加兰德的名字来自谁？|Who is the M1 Garand named after?', ['设计者|Its designer', '一位歌手|A singer', '一座城市|A city'], 0, '约翰·加兰德。|John Garand.'), q('它在哪里制造？|Where was it made?', ['斯普林菲尔德兵工厂|The Springfield Armory', '月球|The Moon', '海底|Under the sea'], 0, '现在是博物馆。|Now a museum.')],
      note: GNOTE, sizeText: '约 1.1 m 长|about 1.1 m long',
      model: longGun({ L: 1.1, H: 0.2, stock: [[0, 0.05], [0.08, 0.05], [0.32, 0.48], [0.85, 0.55], [0.85, 0.76], [0.32, 0.8], [0.25, 0.75], [0, 0.95]], barrel: [0.3, 0.011, 0.72], recv: [0.38, 0.14, 0.28, 0.8], wood: '#7a4a24', labels: [['木制枪托|Wooden stock', [-0.4, 1.4, 0]]] }) }, gunRoom(1.1)),
    room({ id: 'ak-47', n: 'AK-47 步枪（展品）|AK-47 (display)', ver: 'AK-47', users: ['ru', 'vn', 'la', 'kp', 'in', 'eg'], year: 1949, place: ['俄罗斯伊热夫斯克|Izhevsk, Russia', 56.85, 53.2], wiki: ['AK-47', 'AK-47突擊步槍'],
      what: ['苏联设计的步枪，有弯曲的弹匣和木制枪托，是世界上生产最多的步枪。', 'A Soviet-designed rifle with a curved magazine and wooden stock, the most produced rifle in the world.'],
      how: ['它出现在很多博物馆，也提醒人们枪支泛滥带来的伤害。这里只展示外形和大小。', 'It appears in many museums, which also remind people of the harm caused when guns spread widely. Only its shape and size are shown here.'],
      nums: [['长度|Length', '约 0.88 m|about 0.88 m'], ['重量|Weight', '约 4.3 kg|about 4.3 kg'], ['首次使用|First used', '1949|1949']],
      hist: ['1949 年开始使用，由米哈伊尔·卡拉什尼科夫设计。伊热夫斯克有一座以他命名的博物馆。', 'In use from 1949, designed by Mikhail Kalashnikov. Izhevsk has a museum named after him.'],
      facts: [['名字里的 47 指的是 1947 年。', 'The 47 in its name refers to 1947.'], ['联合国一直在努力减少非法枪支。', 'The UN works to reduce illegal guns.']],
      quiz: [GQ, q('AK-47 的弹匣是什么形状？|What shape is the AK-47\'s magazine?', ['弯曲的|Curved', '圆形|Round', '方形的盒子|A square box'], 0, '弯弯的弹匣。|A curved magazine.'), q('名字里的 47 指什么？|What does the 47 refer to?', ['1947 年|The year 1947', '47 个人|47 people', '47 公斤|47 kg'], 0, '年份。|A year.')],
      note: GNOTE, sizeText: '约 0.88 m 长|about 0.88 m long',
      model: longGun({ L: 0.88, H: 0.25, stock: [[0, 0.2], [0.05, 0.2], [0.3, 0.55], [0.3, 0.82], [0.18, 0.8], [0, 0.95]], barrel: [0.5, 0.012, 0.72], recv: [0.47, 0.25, 0.22, 0.7], blocks: [[0.67, 0.14, 0.18, 0.64, 'w'], [0.45, 0.08, 0.4, 0.4, 'm', 1.0, -0.35], [0.36, 0.05, 0.32, 0.4, 'w', 1.0, 0.35]], wood: '#8a4b25', labels: [['弯弹匣（外形）|Curved magazine (shape)', [0.05, 1.0, 0.1]]] }) }, gunRoom(0.88)),
    room({ id: 'm16', n: 'M16 步枪（展品）|M16 (display)', ver: 'M16A1', users: ['us', 'ph', 'th', 'id', 'kr', 'sg', 'my'], year: 1964, place: ['美国|USA', 38.9, -77.04], wiki: ['M16 rifle', 'M16突擊步槍'],
      what: ['美国在越南战争时期开始使用的黑色步枪，枪身用塑料和铝合金做成，顶部有一个提把。', 'A black US rifle first used in the Vietnam War era, made of plastic and aluminium, with a carrying handle on top.'],
      how: ['今天老型号是博物馆里的展品。这里只展示外形和大小。', 'Today early versions are museum displays. Only its shape and size are shown here.'],
      nums: [['长度|Length', '约 1 m|about 1 m'], ['重量|Weight', '约 3.3 kg|about 3.3 kg'], ['首次使用|First used', '1964|1964']],
      hist: ['1964 年前后开始使用，很多东南亚国家用过它。', 'In use from around 1964; many Southeast Asian countries have used it.'],
      facts: [['它比很多老式步枪轻。', 'It is lighter than many older rifles.'], ['顶部的提把让它很容易认出来。', 'The handle on top makes it easy to recognise.']],
      quiz: [GQ, q('M16 顶部有什么？|What is on top of the M16?', ['提把|A carrying handle', '一把伞|An umbrella', '一盏灯|A lamp'], 0, '容易认出。|Easy to recognise.'), q('它的枪身用什么做？|What is its body made of?', ['塑料和铝合金|Plastic and aluminium', '木头|Wood only', '石头|Stone'], 0, '比较轻。|Fairly light.')],
      note: GNOTE, sizeText: '约 1 m 长|about 1 m long',
      model: longGun({ L: 1.0, H: 0.27, stockMetal: true, metal: '#2b2d2e', stock: [[0, 0.25], [0.04, 0.25], [0.28, 0.55], [0.28, 0.8], [0.2, 0.8], [0, 0.92]], barrel: [0.55, 0.01, 0.7], recv: [0.42, 0.22, 0.22, 0.7], blocks: [[0.66, 0.2, 0.2, 0.68, 'm', 1.3], [0.42, 0.14, 0.18, 0.92, 'm', 0.5], [0.45, 0.06, 0.38, 0.42, 'm', 1.0, -0.1], [0.34, 0.04, 0.3, 0.45, 'm', 1.0, 0.35]], labels: [['提把|Carrying handle', [-0.05, 1.45, 0]]] }) }, gunRoom(1.0)),
    room({ id: 'steyr-aug', n: '斯泰尔 AUG 步枪（展品）|Steyr AUG (display)', ver: 'AUG', users: ['at', 'my', 'au', 'nz', 'id', 'sa'], year: 1978, place: ['奥地利斯泰尔|Steyr, Austria', 48.04, 14.42], wiki: ['Steyr AUG', '斯泰爾AUG突擊步槍'],
      what: ['奥地利设计的步枪，外形短而紧凑，绿色塑料枪身，顶部有一个瞄准镜。马来西亚军队长期使用它。', 'An Austrian-designed rifle with a short, compact shape, a green plastic body and a sight on top. The Malaysian Armed Forces have used it for a long time.'],
      how: ['这里只展示它的外形和大小，作为博物馆展品。', 'Only its shape and size are shown here, as a museum display.'],
      nums: [['长度|Length', '约 0.79 m|about 0.79 m'], ['重量|Weight', '约 3.6 kg|about 3.6 kg'], ['首次使用|First used', '1978|1978']],
      hist: ['1978 年开始在奥地利使用，马来西亚在 1990 年代引进，并在本国组装。', 'In Austrian use from 1978; Malaysia adopted it in the 1990s and assembled it locally.'],
      facts: [['它的外形很短，比一般步枪紧凑。', 'It is shorter and more compact than most rifles.'], ['它的枪身用坚固的塑料做成。', 'Its body is made of tough plastic.']],
      quiz: [GQ, q('斯泰尔 AUG 来自哪个国家？|Which country designed the Steyr AUG?', ['奥地利|Austria', '澳大利亚|Australia', '阿根廷|Argentina'], 0, '奥地利斯泰尔。|Steyr, Austria.'), q('哪个东盟国家长期使用它？|Which ASEAN country has used it for a long time?', ['马来西亚|Malaysia', '老挝|Laos', '缅甸|Myanmar'], 0, '马来西亚军队。|The Malaysian Armed Forces.')],
      note: GNOTE, sizeText: '约 0.79 m 长|about 0.79 m long',
      model: longGun({ L: 0.79, H: 0.27, stockMetal: true, metal: '#4a5a3a', stock: [[0, 0.2], [0.04, 0.15], [0.6, 0.3], [0.62, 0.7], [0.0, 0.8]], barrel: [0.6, 0.011, 0.6], blocks: [[0.45, 0.35, 0.12, 0.95, 'm', 0.6], [0.55, 0.04, 0.28, 0.12, 'm', 1.0, 0.2], [0.3, 0.06, 0.3, 0.08, 'm', 1.0, -0.1]], labels: [['顶部瞄准镜|Sight on top', [-0.05, 1.45, 0]]] }) }, gunRoom(0.79)),
    room({ id: 'colt-m1911', n: '柯尔特 M1911 手枪（展品）|Colt M1911 pistol (display)', ver: 'M1911', users: ['us', 'ph'], year: 1911, place: ['美国康涅狄格州哈特福德|Hartford, Connecticut, USA', 41.76, -72.69], wiki: ['M1911 pistol', 'M1911手槍'],
      what: ['1911 年开始在美国军队使用的手枪，使用了七十多年。', 'A pistol adopted by the US armed forces in 1911 and used for more than 70 years.'],
      how: ['今天老型号是博物馆里的展品。这里只展示它的外形和大小，它比成年人的手掌长一点。', 'Today old examples are museum displays. Only its shape and size are shown here; it is a little longer than an adult\'s hand.'],
      nums: [['长度|Length', '约 0.22 m|about 0.22 m'], ['重量|Weight', '约 1.1 kg|about 1.1 kg'], ['首次使用|First used', '1911|1911']],
      hist: ['1911 年采用，名字里的数字就是年份。', 'Adopted in 1911; the number in its name is the year.'],
      facts: [['它的名字来自采用的年份。', 'Its name comes from the year it was adopted.'], ['它在展柜里看起来很小。', 'It looks small in its display case.']],
      quiz: [GQ, q('M1911 名字里的数字是什么？|What is the number in the name M1911?', ['采用的年份|The year it was adopted', '重量|Its weight', '价格|Its price'], 0, '1911 年。|1911.'), q('它大约多长？|About how long is it?', ['约 22 cm|About 22 cm', '约 2 m|About 2 m', '约 2 cm|About 2 cm'], 0, '比手掌长一点。|A little longer than a hand.')],
      note: GNOTE, sizeText: '约 22 cm 长|about 22 cm long',
      model: function (K, X, g) { var metal = paint(X, '#3a3c3e', 0.4), grip = K.m.wood('#5b3a22'), stand = K.m.matte('#4a4e52'), cloth = K.m.fabric('#6b2430');
        K.box(0.4, 0.8, 0.4, stand, [0, 0.4, 0], { p: g, r: 0.02 }); K.box(0.42, 0.04, 0.42, cloth, [0, 0.82, 0], { p: g, r: 0.01 });
        var m = K.group([0, 0.86, 0], { p: g, rx: -PI / 2 + 0.25 }); K.box(0.22, 0.035, 0.03, metal, [0, 0.11, 0], { p: m, r: 0.004 }); K.box(0.06, 0.13, 0.028, grip, [-0.075, 0.03, 0], { p: m, r: 0.006, rz: 0.2 }); K.box(0.04, 0.02, 0.022, metal, [-0.02, 0.075, 0], { p: m, r: 0.003 });
        return { labels: [['木制握把|Wooden grip', [-0.05, 1.05, 0.05]]] }; },
      hc: 0.9, D: 2.2, plinth: [0.01, 0.01, 0.001], person: [0.55, -0.6], measure: [[-0.11, 0.95, 0.12], [0.11, 0.95, 0.12]], personRy: -2.2, rope: false })
  ];
  guns.forEach(function (o) { o.room = 'smallarms'; o.e = '🗡️'; mk(o); });
})();
