/* Historic museum pieces. Exteriors only, no real insignia. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec, F = H.fam, PI = Math.PI;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var J = function (a) { return a.join('|'); };
  var musQ = q('博物馆为什么保存旧装备？|Why do museums keep old equipment?', ['帮助人们了解历史|To help people learn history', '为了再次使用|To use it again', '为了卖掉|To sell it'], 0, '让后人记住过去。|So people remember the past.');
  function mk(o) {
    SP.make({ kind: o.kind, id: o.id, room: 'historic', e: o.e || '🏛️', n: o.n, ver: o.ver, users: o.users, year: o.year, place: o.place, wiki: o.wiki, note: o.note,
      what: J(o.what), how: J(o.how), nums: o.nums, hist: J(o.hist), facts: o.facts.map(J), quiz: o.quiz, spec: o.spec, custom: o.custom, size: o.size, y: o.y, fixed: o.fixed, jet: false, camFix: o.camFix, last: o.last, sailText: o.sailText });
  }

  /* 1909 Wright Military Flyer: drawn directly (wood, fabric, wires) */
  function wright(K, S) {
    var M = K.m, X = H.mil(K); X.u = 1;
    var ac = K.group([0, 0, 0]), pose = K.group(null, { p: ac }), b = K.group(null, { p: pose });
    var cloth = M.fabric('#ece3cc'), wood = M.wood('#9b6b3a'), dark = X.paint('#3a3a3a', { r: 0.7 });
    var span = 11.1, chord = 1.9, gap = 1.75, y0 = 0.75;
    [y0, y0 + gap].forEach(function (y) { K.box(chord, 0.05, span, cloth, [0, y, 0], { p: b, r: 0.02 }); });
    for (var i = 0; i <= 8; i++) { var z = -span / 2 + i * span / 8; [0.8, -0.8].forEach(function (x) { K.rod([x, y0, z], [x, y0 + gap, z], 0.025, wood, { p: b }); }); }
    for (var j = 0; j < 8; j++) { var z0 = -span / 2 + j * span / 8, z1 = z0 + span / 8; K.rod([0.8, y0, z0], [0.8, y0 + gap, z1], 0.006, dark, { p: b }); K.rod([0.8, y0 + gap, z0], [0.8, y0, z1], 0.006, dark, { p: b }); }
    /* front elevator on outriggers, rear rudder */
    [-0.5, 0.5].forEach(function (z) { K.rod([0.8, y0, z], [3.4, 0.9, z], 0.03, wood, { p: b }); K.rod([0.8, y0 + gap, z], [3.4, 1.3, z], 0.03, wood, { p: b }); K.rod([-0.8, y0, z], [-4.0, 1.3, z], 0.03, wood, { p: b }); K.rod([-0.8, y0 + gap, z], [-4.0, 1.9, z], 0.03, wood, { p: b }); });
    [0.95, 1.35].forEach(function (y) { K.box(0.75, 0.04, 4.5, cloth, [3.5, y, 0], { p: b, r: 0.01 }); });
    K.box(0.8, 1.3, 0.04, cloth, [-4.2, 1.55, 0], { p: b, r: 0.01 });
    /* skids, engine, seats and two pusher propellers driven by chains */
    [-0.5, 0.5].forEach(function (z) { K.rod([3.8, 0.12, z], [-1.4, 0.12, z], 0.04, wood, { p: b }); K.rod([2.6, 0.12, z], [1.0, y0, z], 0.03, wood, { p: b }); });
    K.box(0.6, 0.45, 0.5, M.iron(), [-0.2, y0 + 0.3, 0.5], { p: b, r: 0.05 });
    K.box(0.35, 0.05, 0.35, wood, [0.55, y0 + 0.25, -0.15], { p: b });
    var X2 = H.mil(K); X2.u = 1; X2.person([0.45, y0 + 0.05, -0.25], { p: b, kind: 'crew', ry: PI / 2 });
    var props = [-1.6, 1.6].map(function (z) { var pr = X.prop(2, 1.3, [-1.15, y0 + gap * 0.5, z], { p: b, mat: wood, pitch: 0.4 }); pr.rotation.y = PI; return pr; });
    F.fly(K, X, S, { ac: ac, wheels: [], gear: [], props: props, propRate: 18, person: [3.6, 4.2], vr: 4, rotate: 0.06, bank: 0.15, ground: 'field' });
    K.label('双层机翼|Two wings', [0, y0 + gap + 0.4, 4], { to: 1 });
  }

  /* Sputnik 1: a polished ball with four swept-back antennas */
  function sputnik(K, S) {
    SP.sat(K, S, { bus: [0.02, 0.02, 0.02], cyl: true, foil: 'silver', standY: 0.9, person: [0.6, -1.5],
      extra: [function (K2, X, sat) { var y = 0.3; K.ball(0.29, K.m.chrome(), [0, y, 0], { p: sat }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) { K.rod([-0.2, y + s[0] * 0.12, s[1] * 0.12], [-2.6, y + s[0] * 0.55, s[1] * 0.55], 0.01, K.m.chrome(), { p: sat }); }); }] });
  }

  mk({ id: 'wright-flyer', kind: 'fly', n: '莱特军用飞行器|Wright Military Flyer', ver: '1909 Wright Military Flyer', users: ['us'], year: 1909, place: ['美国弗吉尼亚州迈尔堡|Fort Myer, Virginia, USA', 38.88, -77.08], wiki: ['Wright Military Flyer', '萊特飛行器'],
    what: ['世界上第一架被军队购买的飞机，由莱特兄弟制造，用木头、布和钢丝做成。', 'The first aeroplane ever bought by an army, built by the Wright brothers from wood, cloth and wire.'],
    how: ['它用来试验飞机能不能用于侦察和送信。原机现在在美国的博物馆展出。', 'It was used to test whether aeroplanes could help with scouting and carrying messages. The original is now in a US museum.'],
    nums: [['翼展|Wingspan', '约 11 m|about 11 m'], ['速度|Speed', '约 68 km/h|about 68 km/h'], ['座位|Seats', '2 个|2']],
    hist: ['1909 年在迈尔堡完成验收飞行，成为美国陆军的第一架飞机。', 'It passed its trials at Fort Myer in 1909 and became the US Army\'s first aeroplane.'],
    facts: [['一台发动机通过链条带动两副螺旋桨。', 'One engine turns two propellers using bicycle-style chains.'], ['它没有轮子，用滑橇起降。', 'It had no wheels and used skids instead.']],
    quiz: [musQ, q('它用什么材料制造？|What was it made of?', ['木头、布和钢丝|Wood, cloth and wire', '塑料|Plastic', '玻璃|Glass'], 0, '很轻。|Very light.'), q('它用什么起降？|What did it land on?', ['滑橇|Skids', '轮子|Wheels', '浮筒|Floats'], 0, '没有轮子。|No wheels.')],
    note: '模型按照照片简化，钢丝和布的细节没有全部画出。|The model is simplified from photos; not every wire and fabric detail is drawn.',
    custom: wright, size: 16, y: 1.5, fixed: true });

  mk({ id: 'mark-iv', kind: 'drive', e: '🏛️', n: 'Mark IV 坦克|Mark IV tank', ver: 'Mark IV (1917)', users: ['gb'], year: 1917, place: ['英国林肯|Lincoln, UK', 53.23, -0.54], wiki: ['Mark IV tank', '馬克IV型坦克'],
    what: ['第一次世界大战时的英国坦克，菱形车身外面绕着履带，两侧有突出的“耳朵”。', 'A British First World War tank with a rhomboid body wrapped in tracks and side bulges called sponsons.'],
    how: ['它的设计是为了跨过宽沟和泥地。今天只能在博物馆里看到。', 'It was designed to cross wide trenches and mud. Today it can only be seen in museums.'],
    nums: [['长度|Length', '约 8 m|about 8 m'], ['速度|Speed', '约 6 km/h（步行速度）|about 6 km/h (walking pace)'], ['乘员|Crew', '8 人|8']],
    hist: ['1917 年投入使用，生产了一千多辆。', 'It entered use in 1917 and more than a thousand were built.'],
    facts: [['“坦克”这个名字来自当时为了保密说它是“水箱”。', 'The name "tank" came from pretending, for secrecy, that it was a water tank.'], ['车里非常热、非常吵。', 'Inside it was very hot and very noisy.']],
    quiz: [musQ, q('“坦克”这个名字从哪里来？|Where does the name "tank" come from?', ['保密时说它是水箱|A secret code for water tank', '一种动物|An animal', '一位发明家|An inventor'], 0, '为了保密。|For secrecy.'), q('它大约多快？|About how fast was it?', ['和走路差不多|Walking pace', '和飞机一样|Like a plane', '和火车一样|Like a train'], 0, '约 6 km/h。|About 6 km/h.')],
    spec: { L: 8.0, W: 4.0, H: 2.5, tracked: true, n: 8, r: 0.25, wspan: 0.7, camo: ['#6b5d3e', '#4f4530', '#857552'], person: [5.2, 3.2], turretTurn: false,
      profile: [[4.0, 1.4], [2.6, 2.5], [-2.8, 2.5], [-4.0, 1.6], [-3.6, 0.3], [2.8, 0.3]],
      extra: [function (K, X, body, parts) { [-1, 1].forEach(function (s) { var p = [[4.0, 1.4], [2.6, 2.5], [-2.8, 2.5], [-4.0, 1.6], [-3.6, 0.3], [2.8, 0.3]]; K.extrude(p, 0.6, parts.dark, [0, 0, s * 1.75 - 0.3], { p: body, bevel: 0.03 }); K.box(1.8, 1.0, 0.6, parts.skin, [0.2, 1.3, s * 2.25], { p: body, r: 0.08 }); });
        K.box(1.2, 0.5, 1.3, parts.skin, [1.6, 2.7, 0], { p: body, r: 0.04 }); }] }, size: 12 });

  mk({ id: 'c-47', kind: 'fly', n: 'C-47“达科他”运输机|C-47 Dakota', ver: 'C-47 Skytrain / Dakota', users: ['us', 'gb', 'my', 'id', 'th', 'ph', 'au', 'in'], year: 1941, place: ['美国加州长滩|Long Beach, California, USA', 33.77, -118.19], wiki: ['Douglas C-47 Skytrain', 'C-47運輸機'],
    what: ['二战时期的双发螺旋桨运输机，后来在世界各地运送人员和货物几十年。马来西亚皇家空军也曾使用。', 'A twin-propeller transport from the Second World War that carried people and cargo around the world for decades. The Royal Malaysian Air Force once flew it too.'],
    how: ['它停放时机头朝上，尾部有一个小尾轮。很多航空博物馆都展出它。', 'It sits nose-up on the ground with a small tail wheel. Many aviation museums display one.'],
    nums: [['翼展|Wingspan', '约 29 m|about 29 m'], ['长度|Length', '约 19.4 m|about 19.4 m'], ['巡航速度|Cruise speed', '约 260 km/h|about 260 km/h']],
    hist: ['由民航 DC-3 客机发展而来，1941 年起生产，一万多架。', 'Developed from the DC-3 airliner, it was built from 1941; more than 10,000 were made.'],
    facts: [['有些 C-47 到今天还在飞。', 'Some C-47s are still flying today.'], ['英国人叫它“达科他”。', 'The British called it the Dakota.']],
    quiz: [musQ, q('C-47 由哪种客机发展而来？|Which airliner did the C-47 come from?', ['DC-3|DC-3', '波音 747|Boeing 747', '协和|Concorde'], 0, '道格拉斯 DC-3。|The Douglas DC-3.'), q('它尾部有什么？|What does it have at the tail?', ['一个小尾轮|A small tail wheel', '螺旋桨|A propeller', '喷气发动机|A jet engine'], 0, '后三点式起落架。|A tail-dragger layout.')],
    spec: { L: 19.4, u: 2, color: '#a3a9a8', vr: 6, rotate: 0.1, bank: 0.25,
      body: { W: 2.5, H: 2.7, y: 2.5, nose: 0.14, tail: 0.5, tailR: 0.1, up: 0.6, sq: 2.3, np: 0.6, droop: -0.1 },
      canopy: { at: 0.9, len: 1.1, a: 0.85 },
      wing: { le: 5.6, c: 4.2, tle: 8.6, tc: 1.6, s: 14.5, y: 1.7, dih: 0.9, t: 0.15, n: 6, camber: 0.015 },
      vt: [{ le: 15.4, c: 3.4, tle: 17.4, tc: 1.3, h: 3.2, y0: 3.0, z: 0, t: 0.1 }],
      ht: { le: 16.2, c: 2.6, tle: 17.4, tc: 1.2, s: 4.2, y: 3.0, t: 0.09 },
      props: [{ at: 4.2, len: 4.5, r: 1.75, nr: 0.75, z: 2.9, y: 1.9, blades: 3 }],
      gear: { main: 6.2, track: 5.8, r: 0.65, tail: 16.8, tailH: 0.4, legTop: 1.6, fixed: false },
      portholes: [5, 7, 9, 11] }, size: 19, y: 1.2 });

  mk({ id: 'willys-jeep', kind: 'drive', n: '威利斯吉普车|Willys jeep', ver: 'Willys MB', users: ['us', 'gb', 'my', 'ph', 'in', 'fr'], year: 1941, place: ['美国俄亥俄州托莱多|Toledo, Ohio, USA', 41.66, -83.56], wiki: ['Willys MB', '威利斯MB吉普車'],
    what: ['二战时期的小型四驱车，挡风玻璃可以向前放倒，是今天很多越野车的祖先。', 'A small Second World War four-wheel-drive car with a fold-down windscreen, ancestor of many of today\'s off-road vehicles.'],
    how: ['它运送人员、拉小拖车，也当救护车用。战后很多吉普车在农场和城镇继续工作。', 'It carried people, towed small trailers and served as an ambulance. After the war many kept working on farms and in towns.'],
    nums: [['长度|Length', '约 3.4 m|about 3.4 m'], ['重量|Weight', '约 1.1 吨|about 1.1 t'], ['速度|Speed', '约 100 km/h|about 100 km/h']],
    hist: ['1941 年开始生产，到 1945 年造了六十多万辆。', 'Production began in 1941 and more than 600,000 were built by 1945.'],
    facts: [['菲律宾的“吉普尼”公交车就是从它发展来的。', 'The Philippines\' famous jeepney buses grew out of it.'], ['它的散热器格栅有七条竖缝。', 'Its grille has seven vertical slots.']],
    quiz: [musQ, q('菲律宾的哪种车从吉普车发展而来？|Which Philippine vehicle grew out of the jeep?', ['吉普尼|The jeepney', '三轮车|Tricycle', '火车|Train'], 0, '常见的公共交通。|Common public transport.'), q('它的挡风玻璃可以怎样？|What can its windscreen do?', ['向前放倒|Fold down forward', '变色|Change colour', '飞走|Fly away'], 0, '方便运输。|For easier shipping.')],
    spec: { L: 3.4, W: 1.6, H: 1.0, clear: 0.4, front: 1.0, rear: 0.1, noseH: 0.85, wheels: [1.0, -1.0], r: 0.38, camo: ['#566040', '#3d4530', '#6c7352'], person: [2.6, 1.8], turretTurn: false,
      profile: [[1.7, 0.95], [0.6, 1.0], [0.5, 0.95], [-1.7, 0.95], [-1.7, 0.45], [1.7, 0.45]],
      extra: [function (K, X, body, parts) { K.box(0.04, 0.45, 1.3, X.glassDark(), [0.45, 1.22, 0], { p: body, r: 0.01, rz: -0.08 }); K.box(0.05, 0.5, 0.05, parts.plain, [0.45, 1.22, 0.66], { p: body }); K.box(0.05, 0.5, 0.05, parts.plain, [0.45, 1.22, -0.66], { p: body }); [-1, 1].forEach(function (s) { K.box(0.5, 0.25, 0.4, parts.dark, [-0.3 * s - 0.3, 1.05, s * 0.4], { p: body, r: 0.05 }); }); K.cyl(0.32, 0.32, 0.18, parts.dark, [-1.78, 0.85, 0.4], { p: body, rz: PI / 2 }); }] }, size: 6.5 });

  mk({ id: 't-34', kind: 'drive', n: 'T-34 坦克|T-34', ver: 'T-34-85', users: ['ru', 'vn', 'kp', 'eg', 'la'], year: 1940, place: ['苏联哈尔科夫|Kharkiv, USSR', 49.99, 36.23], wiki: ['T-34', 'T-34坦克'],
    what: ['第二次世界大战时期的苏联坦克，车身前后有倾斜的装甲，履带宽大。', 'A Soviet Second World War tank with sloped armour and wide tracks.'],
    how: ['它的宽履带适合在泥地和雪地行驶。今天很多博物馆和纪念地都有展出。', 'Its wide tracks suited mud and snow. Many museums and memorials display one today.'],
    nums: [['长度（含炮管）|Length (with gun)', '约 8.1 m|about 8.1 m'], ['重量|Weight', '约 32 吨|about 32 t'], ['乘员|Crew', '5 人|5']],
    hist: ['1940 年开始生产，到 1950 年代共生产了五万多辆。', 'Production began in 1940; more than 50,000 were built by the 1950s.'],
    facts: [['它的倾斜装甲影响了后来很多坦克的设计。', 'Its sloped armour influenced many later tank designs.'], ['有些国家到 21 世纪还保留着 T-34。', 'Some countries still kept T-34s into the 21st century.']],
    quiz: [musQ, q('T-34 的装甲有什么特点？|What is special about the T-34\'s armour?', ['倾斜的|It is sloped', '透明的|It is clear', '木制的|It is wooden'], 0, '影响后来的设计。|It influenced later designs.'), q('它的宽履带适合哪里？|Where did its wide tracks help?', ['泥地和雪地|Mud and snow', '冰箱里|Inside a fridge', '屋顶|Roofs'], 0, '压强小，不容易陷。|Less likely to sink.')],
    spec: { L: 6.1, W: 3.0, H: 1.55, clear: 0.4, front: 1.4, rear: 0.7, noseH: 0.3, tracked: true, n: 5, r: 0.42, camo: ['#4b5a33', '#34401f', '#64703f'], person: [4.0, 2.6],
      turret: { shape: 'round', x: 0.5, l: 2.6, w: 2.2, h: 0.75, gun: { len: 3.2, r: 0.06, sleeve: true } } }, size: 9 });

  mk({ id: 'hms-victory', kind: 'sail', e: '⛵', n: '“胜利”号战列舰|HMS Victory', ver: 'HMS Victory (1765)', users: ['gb'], year: 1778, place: ['英国朴茨茅斯|Portsmouth, UK', 50.8, -1.11], wiki: ['HMS Victory', '勝利號戰列艦'],
    what: ['一艘 18 世纪的木制三桅帆船，现在停在英国朴茨茅斯的干船坞里作为博物馆船。', 'An 18th-century three-masted wooden sailing warship, now a museum ship in a dry dock in Portsmouth, UK.'],
    how: ['游客可以登船参观，了解两百多年前船员的生活。', 'Visitors can go aboard and learn how sailors lived more than 200 years ago.'],
    nums: [['船长（含船首斜桅）|Length (with bowsprit)', '约 69 m|about 69 m'], ['桅杆|Masts', '3 根|3'], ['船员（当年）|Crew (then)', '约 820 人|about 820']],
    hist: ['1765 年下水，1778 年服役，今天仍是英国皇家海军名义上的现役舰。', 'Launched in 1765 and commissioned in 1778, it is still formally a commissioned ship of the Royal Navy.'],
    facts: [['它是世界上仍在服役的最古老军舰。', 'It is the oldest naval ship still in commission.'], ['造船用了大约六千棵树的木材。', 'Building it used the wood of about 6,000 trees.']],
    quiz: [musQ, q('胜利号是用什么建造的？|What is HMS Victory made of?', ['木头|Wood', '钢铁|Steel', '塑料|Plastic'], 0, '约六千棵树。|About 6,000 trees.'), q('它现在在哪里？|Where is it now?', ['朴茨茅斯的干船坞|A dry dock in Portsmouth', '月球|The Moon', '太平洋海底|The Pacific seabed'], 0, '博物馆船。|A museum ship.')],
    note: '博物馆里的胜利号停在干船坞中，这里的航行画面是示意。|The real ship rests in a dry dock; the sailing scenes here are an illustration.',
    sailText: { cruise: '风帆张开，乘风航行（示意）。', cruiseEn: 'Its sails fill with wind (illustration).' },
    spec: { u: 4, L: 57, B: 15.8, fb: 6, draft: 6, hull: '#3b2b1f', color: '#8a6a45', deck: '#a77d4e', stripe: '#c9a24a', boot: false, ports: [14, 2.2], sails: [[12, 42, 3, 18], [27, 50, 3, 21], [44, 38, 3, 14]], bowsprit: 14, blocks: [[46, 57, 13, 2.6, 0, '#5a3e28']], sway: 1.3, lab: '帆|Sails' }, size: 27 });

  mk({ id: 's-61-nuri', kind: 'heli', n: 'S-61“努里”直升机|S-61 Nuri', ver: 'Sikorsky S-61A-4', users: ['my', 'us', 'gb', 'ca', 'jp', 'it'], year: 1968, place: ['马来西亚|Malaysia', 3.14, 101.69], wiki: ['Sikorsky S-61', '西科斯基S-61'],
    what: ['马来西亚皇家空军用了五十多年的大型直升机，船形机身可以在水上降落。', 'A large helicopter flown by the Royal Malaysian Air Force for more than 50 years; its boat-shaped body can land on water.'],
    how: ['“努里”在马来西亚运送人员、救灾和搜救，2020 年退役，现在在博物馆展出。', 'The Nuri carried people, helped in floods and searched for the missing across Malaysia; it retired in 2020 and is now shown in museums.'],
    nums: [['旋翼直径|Rotor diameter', '约 18.9 m|about 18.9 m'], ['机身长度|Body length', '约 16.7 m|about 16.7 m'], ['速度|Speed', '约 220 km/h|about 220 km/h']],
    hist: ['马来西亚从 1968 年起使用，2020 年退役。', 'Malaysia used it from 1968 and retired it in 2020.'],
    facts: [['Nuri 是马来语里一种鹦鹉的名字。', 'Nuri is the Malay name for a kind of parrot.'], ['机身两侧的浮筒帮助它在水上漂浮。', 'Floats on each side help it sit on water.']],
    quiz: [musQ, q('“努里”是什么动物？|What animal is a Nuri?', ['一种鹦鹉|A kind of parrot', '一种鱼|A fish', '一种猫|A cat'], 0, '马来语。|A Malay word.'), q('马来西亚何时让它退役？|When did Malaysia retire it?', ['2020|2020', '1920|1920', '2000|2000'], 0, '服役五十多年。|After more than 50 years.')],
    spec: { L: 16.7, u: 2, color: '#6d7a6a', W: 2.6, H: 2.6, y: 1.9, cab: 0.5, boom: 0.35, R: 9.45, n: 5, chord: 0.5, tr: 1.6, fin: 2.4, wheels: [[2.2, 0, 0.3], [6.9, 1.9, 0.38]],
      extra: [function (K, X, b, P, m, skin) { [-1, 1].forEach(function (s) { K.box(m(3.2), m(0.9), m(0.9), skin, [P(7.0), m(1.2), s * m(1.6)], { p: b, r: 0.03 }); }); }] }, size: 13 });

  mk({ id: 'ferret', kind: 'drive', n: '“雪貂”侦察车|Ferret scout car', ver: 'Ferret Mk 2', users: ['gb', 'my', 'au', 'ca', 'id', 'za'], year: 1952, place: ['英国考文垂|Coventry, UK', 52.41, -1.51], wiki: ['Ferret armoured car', '雪貂裝甲車'],
    what: ['英国的小型四轮装甲侦察车，有一个小小的炮塔。马来西亚军队曾长期使用。', 'A small British four-wheeled armoured scout car with a tiny turret. The Malaysian Army used it for many years.'],
    how: ['它体积小、速度快，用来巡逻和侦察道路。今天多在博物馆里。', 'Small and quick, it was used for patrols and road scouting. Today most are in museums.'],
    nums: [['长度|Length', '约 3.8 m|about 3.8 m'], ['重量|Weight', '约 4.4 吨|about 4.4 t'], ['速度|Speed', '约 93 km/h|about 93 km/h']],
    hist: ['1952 年开始生产，到 1971 年共造了四千多辆。', 'Built from 1952 to 1971; more than 4,000 were made.'],
    facts: [['车里只坐得下两个人。', 'Only two people fit inside.'], ['Ferret 是“雪貂”，一种小巧灵活的动物。', 'A ferret is a small, nimble animal.']],
    quiz: [musQ, q('雪貂侦察车有几个轮子？|How many wheels does a Ferret have?', ['4|4', '8|8', '6|6'], 0, '四轮。|Four.'), q('它主要做什么？|What did it mainly do?', ['巡逻和侦察|Patrol and scout', '运货|Carry cargo', '修路|Build roads'], 0, '小而快。|Small and quick.')],
    spec: { L: 3.8, W: 1.9, H: 1.65, clear: 0.45, front: 0.9, rear: 0.3, noseH: 0.55, wheels: [1.1, -1.1], r: 0.47, camo: olive2(), person: [2.8, 2.0],
      turret: { shape: 'round', x: -0.1, l: 1.0, w: 1.0, h: 0.45, gun: { len: 0.7, r: 0.035 } }, gunLabel: '小炮塔|Small turret' }, size: 7 });

  mk({ id: 'sputnik-1', kind: 'sat', n: '斯普特尼克 1 号|Sputnik 1', ver: 'Sputnik 1 (1957)', users: ['ru'], year: 1957, place: ['拜科努尔（发射）|Baikonur (launch)', 45.92, 63.34], wiki: ['Sputnik 1', '史普尼克1號'],
    what: ['人类发射的第一颗人造地球卫星，是一个带四根天线的金属球。', 'The first artificial satellite, a metal ball with four antennas.'],
    how: ['它在轨道上发出“哔哔”的无线电声，世界各地的人都能收听。它开启了太空时代。', 'It sent "beep-beep" radio signals that people around the world could hear, starting the space age.'],
    nums: [['球体直径|Ball diameter', '58 cm|58 cm'], ['重量|Mass', '约 83.6 kg|about 83.6 kg'], ['在轨时间|Time in orbit', '约 3 个月|about 3 months']],
    hist: ['1957 年 10 月 4 日由苏联发射，1958 年 1 月重返大气层烧毁。', 'Launched by the Soviet Union on 4 October 1957, it burned up re-entering the atmosphere in January 1958.'],
    facts: [['它大约 96 分钟绕地球一圈。', 'It went round the Earth about every 96 minutes.'], ['博物馆里展出的是复制品。', 'Museums show replicas.']],
    quiz: [musQ, q('斯普特尼克 1 号是什么形状？|What shape was Sputnik 1?', ['带天线的金属球|A metal ball with antennas', '方盒|A box', '飞机|A plane'], 0, '四根天线。|Four antennas.'), q('它哪一年发射？|When was it launched?', ['1957|1957', '1907|1907', '2007|2007'], 0, '开启太空时代。|It began the space age.')],
    note: '博物馆展出的是复制品；这里的模型按照照片简化。|Museums show replicas; this model is simplified from photos.',
    custom: sputnik, camFix: function (st) { st.forEach(function (s, i) { s.cam = i === 0 ? [3.0, 1.9, 4.6] : s.cam.map(function (v) { return v * 0.5; }); s.at = [-0.5, i === 0 ? 1.1 : s.at[1] * 0.5, 0]; }); } });

  function olive2() { return ['#55603f', '#3a4230', '#707656']; }
})();
