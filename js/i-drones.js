/* Drones (uncrewed aircraft), built from H.spec.plane. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var mk = function (o) { o.kind = 'fly'; o.room = 'drone'; o.e = '🛸'; o.size = o.size || Math.max(o.spec.L, o.spec.span || 0) / o.spec.u * 0.75 + 3; o.y = o.spec.body.y / o.spec.u; SP.make(o); };
  function drone(o) {
    var L = o.L, u = o.u || 2, y = o.y || 1.4, D = o.D || L * 0.09;
    var sp = { L: L, u: u, color: o.color || '#bfc4c8', span: o.span, vr: 5, rotate: 0.1, bank: 0.3,
      body: { W: D, H: D * 1.05, y: y, nose: 0.2, tail: 0.6, tailR: 0.25, sq: 2.2, np: 0.5 },
      wing: { le: L * (o.wingAt || 0.4), c: o.chord || o.span * 0.07, tle: L * (o.wingAt || 0.4) + 0.2, tc: (o.chord || o.span * 0.07) * 0.55, s: o.span / 2, y: y + D * (o.wingY || 0.3), t: 0.13, n: 6, camber: 0.02 },
      gear: { nose: L * 0.15, main: L * 0.45, track: o.track || o.span * 0.15, r: o.wr || 0.25, nr: (o.wr || 0.25) * 0.8, fixed: o.fixed, splay: 0.6 } };
    if (o.vtail) sp.vt = [-1, 1].map(function (s) { return { le: L * 0.82, c: L * 0.14, tle: L * 0.92, tc: L * 0.07, h: o.vh || 1.6, y0: y + D * 0.2, z: s * D * 0.2, cant: -s * o.vtail, t: 0.09 }; });
    if (o.ventral) sp.vt = (sp.vt || []).concat([{ le: L * 0.84, c: L * 0.12, tle: L * 0.9, tc: L * 0.06, h: -o.ventral, y0: y - D * 0.2, z: 0, t: 0.09 }]);
    if (o.prop) sp.props = [{ at: L - 0.3, len: 0.3, r: o.prop, nr: 0.1, z: 0, y: y, blades: o.blades || 3, center: true, pusher: true, noNacelle: true }];
    return sp;
  }

  mk({ id: 'mq-9', n: 'MQ-9“死神”无人机|MQ-9 Reaper',
    what: '一种大型中空长航时无人机，机尾有推进螺旋桨和 V 形尾翼，能在空中停留超过一天。|A large medium-altitude, long-endurance drone with a pusher propeller and a V-shaped tail, able to stay airborne for more than a day.',
    how: 'MQ-9 由地面站的机组遥控，主要用于侦察、监视、边境和海上巡逻，也被用来观察山火和灾区。有些国家的型号可以携带武器。|Crews at a ground station fly the MQ-9. It is mainly used for reconnaissance, surveillance and border and sea patrols, and has helped watch wildfires and disaster zones. Some countries\' versions can carry weapons.',
    nums: [['翼展|Wingspan', '约 20 m|about 20 m'], ['长度|Length', '约 11 m|about 11 m'], ['续航|Endurance', '约 24–27 小时|about 24–27 h'], ['巡航速度|Cruise speed', '约 310 km/h|about 310 km/h']],
    users: ['us', 'gb', 'fr', 'it', 'nl', 'es'], year: 2001, place: ['美国加利福尼亚州|California, USA', 32.9, -117.1],
    hist: '由更小的“捕食者”发展而来，2001 年首飞，2007 年前后服役。|Developed from the smaller Predator, it first flew in 2001 and entered service around 2007.',
    facts: ['机头鼓起的部分里面是卫星通信天线。|The bulge in its nose holds a satellite antenna.', '它的翼展和一架小型客机差不多。|Its wingspan is about that of a small airliner.'],
    quiz: [q('MQ-9 的尾翼是什么形状？|What shape is the MQ-9\'s tail?', ['V 形|A V', 'T 形|A T', '没有|None'], 0, 'V 形尾翼下面还有一片垂直小翼。|A V-tail plus a small fin underneath.'), q('机头鼓包里是什么？|What is inside the nose bulge?', ['卫星天线|A satellite antenna', '油箱|A fuel tank', '乘客|Passengers'], 0, '用来和远方的地面站联系。|For talking to far-away ground stations.'), q('它在空中可以停留多久？|How long can it stay up?', ['一天左右|About a day', '10 分钟|10 minutes', '一年|A year'], 0, '约 24 小时以上。|About 24 hours or more.')],
    wiki: ['General Atomics MQ-9 Reaper', 'MQ-9死神無人機'],
    spec: (function () { var s = drone({ L: 11, span: 20, D: 1.1, vtail: 0.7, ventral: 1.0, vh: 1.6, prop: 1.0, color: '#b9bec2', y: 1.6, wr: 0.3, track: 3.2 }); s.body.nose = 0.25; s.body.np = 0.45; return s; })() });

  mk({ id: 'rq-4', n: 'RQ-4“全球鹰”无人机|RQ-4 Global Hawk',
    what: '一种在很高的高空长时间飞行的大型侦察无人机，喷气发动机装在机背后部。|A large reconnaissance drone that flies very high for a very long time, with its jet engine on top of its back.',
    how: '全球鹰在约 18 公里的高空飞行，用雷达和摄像机观察大片地区，也曾在地震和山火后帮助拍摄灾区。它不携带武器。|The Global Hawk flies about 18 km up and watches wide areas with radar and cameras. It has photographed areas hit by earthquakes and wildfires. It carries no weapons.',
    nums: [['翼展|Wingspan', '约 40 m|about 40 m'], ['长度|Length', '约 14.5 m|about 14.5 m'], ['飞行高度|Flight height', '约 18 km|about 18 km'], ['续航|Endurance', '超过 30 小时|over 30 h']],
    users: ['us', 'kr', 'jp'], year: 1998, place: ['美国加州爱德华兹|Edwards, California, USA', 34.9, -117.88],
    hist: '1998 年首飞，2000 年代开始服役。一些国家和北约也使用它的型号。|It first flew in 1998 and entered service in the 2000s. Some countries and NATO also fly versions of it.',
    facts: ['它的翼展比一些大型客机还宽。|Its wings are wider than those of some big airliners.', '它曾不着陆从美国飞到澳大利亚。|It once flew non-stop from the USA to Australia.'],
    quiz: [q('全球鹰的发动机装在哪里？|Where is the Global Hawk\'s engine?', ['机背后部|On top at the back', '机鼻|In the nose', '翼尖|On the wing tips'], 0, '一台喷气发动机。|One jet engine.'), q('它大约飞多高？|About how high does it fly?', ['18 公里|18 km', '1 公里|1 km', '100 公里|100 km'], 0, '比客机高得多。|Much higher than airliners.'), q('它带武器吗？|Does it carry weapons?', ['不带|No', '带很多|Lots', '只带水|Only water'], 0, '它是侦察无人机。|It is a reconnaissance drone.')],
    wiki: ['Northrop Grumman RQ-4 Global Hawk', 'RQ-4全球鷹無人機'],
    spec: (function () { var s = drone({ L: 14.5, span: 39.9, D: 1.5, vtail: 0.55, vh: 2.0, color: '#c4c8cb', y: 1.7, wr: 0.35, track: 3.0, chord: 2.0, wingY: 0.35 }); s.body.nose = 0.22; s.pods = [{ at: 9.0, len: 4.5, r: 0.55, z: 0, y: 2.9, center: true }]; s.vr = 7; return s; })() });

  mk({ id: 'heron', n: '“苍鹭”无人机|IAI Heron',
    what: '以色列研制的中空长航时无人机，有两根尾撑和两片垂直尾翼。新加坡空军也使用。|An Israeli medium-altitude, long-endurance drone with twin tail booms and two fins. The Republic of Singapore Air Force flies it too.',
    how: '“苍鹭”用于侦察、监视和海上巡逻，能连续飞行一整天以上，可以自动起飞和降落。|The Heron is used for reconnaissance, surveillance and maritime patrol. It can fly for over a day and take off and land by itself.',
    nums: [['翼展|Wingspan', '约 16.6 m|about 16.6 m'], ['长度|Length', '约 8.5 m|about 8.5 m'], ['续航|Endurance', '约 40 小时以上|about 40 h or more'], ['飞行高度|Flight height', '约 9 km|about 9 km']],
    users: ['il', 'in', 'de', 'sg'], year: 1994, place: ['以色列|Israel', 32.0, 34.88],
    hist: '1994 年首飞，之后出口到二十多个国家，也有更大的“苍鹭 TP”。|It first flew in 1994 and was exported to more than twenty countries; there is also a larger Heron TP.',
    facts: ['它能自动起飞和降落，不需要人手操纵。|It can take off and land automatically.', '两根尾撑之间是推进螺旋桨。|The pusher propeller sits between the two tail booms.'],
    quiz: [q('“苍鹭”有几根尾撑？|How many tail booms does the Heron have?', ['2|2', '1|1', '4|4'], 0, '双尾撑和双垂尾。|Twin booms and twin fins.'), q('它能连续飞多久？|How long can it fly?', ['一天以上|More than a day', '1 小时|1 hour', '一个月|A month'], 0, '约 40 小时以上。|About 40 hours or more.'), q('哪个东盟国家使用它？|Which ASEAN country flies it?', ['新加坡|Singapore', '老挝|Laos', '柬埔寨|Cambodia'], 0, '新加坡空军。|The Singapore Air Force.')],
    wiki: ['IAI Heron', '蒼鷺無人機'],
    spec: (function () { var s = drone({ L: 8.5, span: 16.6, D: 1.1, prop: 0.9, color: '#c1c6c9', y: 1.3, wr: 0.25, track: 2.4, wingAt: 0.45, wingY: 0.4 }); s.booms = [{ from: 4.2, to: 8.6, y: 1.6, z: 1.3, r: 0.1 }, { from: 4.2, to: 8.6, y: 1.6, z: -1.3, r: 0.1 }]; s.vt = [-1, 1].map(function (z) { return { le: 7.6, c: 1.1, tle: 8.2, tc: 0.6, h: 1.2, y0: 1.6, z: z * 1.3, t: 0.09 }; }); s.ht = { le: 7.9, c: 0.8, tle: 7.9, tc: 0.8, s: 1.3, y: 2.6, t: 0.09 }; s.props[0].at = 5.6; s.body.tail = 0.5; s.L = 8.5; return s; })() });

  mk({ id: 'wing-loong-2', n: '“翼龙 II”无人机|Wing Loong II',
    what: '中国研制的中空长航时无人机，有 V 形尾翼和推进螺旋桨，外形和 MQ-9 有些相似。|A Chinese medium-altitude, long-endurance drone with a V-tail and pusher propeller, somewhat similar in shape to the MQ-9.',
    how: '“翼龙 II”用于侦察和监视，也有型号用于气象观测和应急通信，在洪水时为灾区架起临时通信。有些型号可以携带武器。|The Wing Loong II is used for reconnaissance and surveillance. Some versions do weather observation or emergency communications, giving flood areas temporary phone links. Some versions can carry weapons.',
    nums: [['翼展|Wingspan', '约 20.5 m|about 20.5 m'], ['长度|Length', '约 11 m|about 11 m'], ['续航|Endurance', '约 20 小时|about 20 h'], ['巡航速度|Cruise speed', '约 370 km/h|about 370 km/h']],
    users: ['cn', 'pk', 'eg', 'sa'], year: 2017, place: ['中国成都|Chengdu, China', 30.57, 104.07],
    hist: '2017 年首飞，之后出口到多个国家。|It first flew in 2017 and was later exported to several countries.',
    facts: ['2021 年河南水灾时，一架翼龙无人机在空中为灾区提供临时手机信号。|In the 2021 Henan floods, a Wing Loong drone gave the area temporary mobile phone signal from the sky.', '它的尾翼像 V 字。|Its tail looks like a letter V.'],
    quiz: [q('翼龙无人机在 2021 年河南水灾中帮了什么忙？|How did a Wing Loong help in the 2021 Henan floods?', ['提供临时手机信号|It gave temporary phone signal', '送披萨|It delivered pizza', '修房子|It fixed houses'], 0, '在空中当作通信中继。|It acted as a relay in the sky.'), q('它的螺旋桨在哪里？|Where is its propeller?', ['机尾|At the back', '机头|At the nose', '翼尖|At the wing tips'], 0, '推进式螺旋桨。|A pusher propeller.'), q('它来自哪个国家？|Which country builds it?', ['中国|China', '法国|France', '韩国|South Korea'], 0, '在成都研制。|Developed in Chengdu.')],
    wiki: ['CAIG Wing Loong II', '翼龍-2無人機'],
    spec: (function () { var s = drone({ L: 11, span: 20.5, D: 1.15, vtail: 0.7, ventral: 0.9, vh: 1.5, prop: 1.0, color: '#bcc1c4', y: 1.6, wr: 0.3, track: 3.0 }); s.body.nose = 0.22; return s; })() });

  mk({ id: 'scaneagle', n: '“扫描鹰”小型无人机|ScanEagle',
    what: '一种小型侦察无人机，用弹射架发射，回收时用翼尖钩住一根垂直的绳子。马来西亚皇家海军也使用。|A small reconnaissance drone launched from a catapult and caught by hooking its wing tip on a hanging rope. The Royal Malaysian Navy uses it too.',
    how: '扫描鹰不需要跑道，可以在军舰甲板或小空地上使用，常用于海上巡逻、搜救和观察。|The ScanEagle needs no runway, so it can work from a ship\'s deck or a small clearing. It is often used for sea patrol, search and rescue and observation.',
    nums: [['翼展|Wingspan', '约 3.1 m|about 3.1 m'], ['长度|Length', '约 1.6 m|about 1.6 m'], ['续航|Endurance', '约 20 小时|about 20 h'], ['重量|Weight', '约 20 kg|about 20 kg']],
    users: ['us', 'my', 'id', 'ph', 'au', 'ca', 'nl', 'jp'], year: 2002, place: ['美国华盛顿州宾根|Bingen, Washington, USA', 45.72, -121.46],
    hist: '在一种用来观察鱼群的无人机基础上发展，2002 年前后开始使用。|Developed from a drone first made to spot schools of fish, it came into use around 2002.',
    facts: ['它最早的祖先是用来帮渔船找金枪鱼的。|Its earliest ancestor helped fishing boats find tuna.', '它比一个成年人还轻。|It weighs less than an adult.'],
    quiz: [q('扫描鹰怎样起飞？|How does the ScanEagle take off?', ['用弹射架|From a catapult', '跑道滑跑|From a runway', '从气球上|From a balloon'], 0, '弹射架把它抛到空中。|A catapult throws it into the air.'), q('它怎样回收？|How is it recovered?', ['翼尖钩住绳子|Its wing tip hooks a rope', '降落伞|By parachute', '落在水里|In the water'], 0, '一根垂直的绳子把它接住。|A hanging rope catches it.'), q('它最早是为了什么设计的？|What was its ancestor first made for?', ['帮渔船找鱼|Helping boats find fish', '送信|Delivering letters', '拍电影|Making films'], 0, '找金枪鱼群。|Spotting tuna.')],
    wiki: ['Boeing Insitu ScanEagle', '掃描鷹無人機'],
    steps: [
      { c: '放在弹射架上的扫描鹰。旁边的人约 1.75 米高，它只有约 1.6 米长。|A ScanEagle on its catapult. The person is about 1.75 m tall; the drone is only about 1.6 m long.', cam: [8.5, 6.1, 11.4], at: [0, 2.0, 0], d: 6 },
      { c: '发动机启动，机尾的螺旋桨转起来。|The engine starts and the propeller at the back spins.', cam: [-7.6, 5.7, 9.5], at: [0, 2.0, 0], d: 6 },
      { c: '弹射架把它抛向空中。|The catapult throws it into the air.', cam: [9.5, 4.8, 13.3], at: [0, 2.0, 0], d: 6 },
      { c: '它爬升并开始巡逻。|It climbs and starts its patrol.', cam: [-7.6, 7.6, 11.4], at: [0, 2.6, 0], d: 9 },
      { c: '在海面和陆地上空长时间巡航。|It cruises for hours over sea and land.', cam: [7.6, 7.6, 11.4], at: [0, 3, 0], d: 12 }
    ],
    spec: (function () { var s = drone({ L: 1.6, span: 3.1, D: 0.2, prop: 0.25, blades: 2, color: '#c9ccc6', u: 0.5, y: 1.0, wingAt: 0.45, wingY: 0 }); s.gear = { none: true }; s.vt = [-1, 1].map(function (z) { return { le: 0.9, c: 0.3, tle: 1.05, tc: 0.18, h: 0.35, y0: 1.0, z: z * 1.55, t: 0.08 }; }); s.extra = [function (K, X, b, P, m) { /* catapult rail stays on the ground */ var r = K.group([0, 0, 0]); K.box(m(4), m(0.15), m(0.4), K.m.metal('#6d7378'), [0.3, m(0.95), 0], { p: r, r: 0.01 }); [-1.2, 1.4].forEach(function (x) { K.rod([m(x), 0, 0], [m(x), m(0.9), 0], m(0.05), K.m.iron(), { p: r }); }); K.on(function (S) { r.visible = S.step < 3; }); }]; s.person = [3.0, -2.6]; s.vr = 4; s.rotate = 0.08; return s; })() });
})();
