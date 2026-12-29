/* Trucks, engineering vehicles, air defence and artillery. Exteriors only; launchers and guns are plain outer shapes. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec, PI = Math.PI;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var cl = function (v) { return Math.max(0, Math.min(1, v)); }, ez = function (v) { return v * v * (3 - 2 * v); };
  var green = ['#4d5a3b', '#2f3628', '#6e6a4f'], sand = ['#b9a27a', '#8e7a57', '#cdb98f'], olive = ['#5a6646', '#3a4330', '#7c7553'], grey = ['#6c7068', '#4a4e48', '#858a80'];
  var J = function (a) { return a.join('|'); };
  function mk(o) {
    var it = { kind: 'drive', id: o.id, room: o.room, e: o.e, n: o.n, ver: o.ver, users: o.users, year: o.year, place: o.place, wiki: o.wiki,
      what: J(o.what), how: J(o.how), nums: o.nums, hist: J(o.hist), facts: o.facts.map(J), quiz: o.quiz, spec: o.spec, last: o.last, note: o.note, camFix: o.camFix,
      size: o.size || Math.max(o.spec.L, 5) * 0.95 + 3 };
    SP.make(it);
  }
  /* a box or tube pack on a hinge at its back end that tilts up in the last step */
  function lifter(x, y, l, w, h, ang, opt) {
    opt = opt || {};
    return function (K, X, body, parts) {
      var g = K.group([x - l / 2, y, 0], { p: body });
      var g2 = K.group([0, 0, 0], { p: g }), mat = opt.mat === 'skin' ? parts.skin : parts.plain;
      if (opt.tubes) { for (var i = 0; i < opt.tubes; i++) { var z = (i - (opt.tubes - 1) / 2) * w / opt.tubes; K.rod([0, h / 2, z], [l, h / 2, z], Math.min(h, w / opt.tubes) * 0.45, mat, { p: g2 }); } }
      else K.box(l, h, w, mat, [l / 2, h / 2, 0], { p: g2, r: 0.05 });
      K.box(0.1, h * 1.05, w * 1.02, parts.dark, [l, h / 2, 0], { p: g2, r: 0.02 });
      parts.lift = parts.lift || []; parts.lift.push({ g: g, a: ang });
    };
  }
  function upd(S, parts) {
    var k = S.step === 4 ? ez(cl(S.f * 2.2)) : 0;
    (parts.lift || []).forEach(function (L) { L.g.rotation.z = L.a * k; });
    (parts.spin || []).forEach(function (r) { r.rotation.y += S.dt * (S.on ? 1.6 : 0); });
    if (parts.blade) parts.blade.position.y = (S.step === 4 ? -0.25 * ez(cl(S.f * 2)) : 0);
  }
  function truck(o) {
    return { L: o.L, W: o.W || 2.5, H: o.H || 1.2, clear: o.clear || 0.9, noHull: true, wheels: o.wheels, r: o.r || 0.6, camo: o.camo || green,
      cab: { l: o.cabL || 2.0, h: o.cabH || 1.6, x: o.cabX, hood: o.hood }, bed: o.bed, extra: o.extra || [], update: upd, person: o.person || [o.L / 2 + 1.0, (o.W || 2.5) / 2 + 1.3], turretTurn: false };
  }
  var LIFT = ['发射箱慢慢升起（只展示外观）。', 'The launcher box slowly rises (outside view only).', '展开|Set up'];

  /* ------------------------------- trucks and engineering ------------------------------- */
  mk({ id: 'ural-4320', room: 'truck', e: '🚚', n: '乌拉尔-4320 卡车|Ural-4320', ver: 'Ural-4320', users: ['ru', 'ua', 'in', 'vn', 'la', 'mm', 'eg'], year: 1977, place: ['俄罗斯米阿斯|Miass, Russia', 55.05, 60.1], wiki: ['Ural-4320', '烏拉爾-4320'],
    what: ['一种六轮驱动的越野卡车，车头有长长的发动机罩，后面是帆布车厢。', 'A six-wheel-drive off-road truck with a long bonnet and a canvas-covered back.'],
    how: ['它在泥地、雪地和河滩上运送人员、物资和设备，很多国家也用它救灾。', 'It carries people, supplies and equipment over mud, snow and river banks, and many countries use it in disaster relief.'],
    nums: [['长度|Length', '约 7.4 m|about 7.4 m'], ['载重|Load', '约 5–7 吨|about 5–7 t'], ['公路速度|Road speed', '约 85 km/h|about 85 km/h']],
    hist: ['1977 年开始生产，至今仍在制造。', 'Production began in 1977 and it is still being built.'],
    facts: [['司机可以在行驶中给轮胎充气或放气。', 'The driver can change the tyre pressure while driving.'], ['它能涉过约 1.5 米深的水。', 'It can wade through water about 1.5 m deep.']],
    quiz: [q('乌拉尔-4320 有几个轮子？|How many wheels does a Ural-4320 have?', ['6|6', '4|4', '10|10'], 0, '六轮驱动。|Six-wheel drive.'), q('司机在行驶中可以调整什么？|What can the driver adjust while moving?', ['轮胎气压|Tyre pressure', '车身颜色|Paint colour', '车顶高度|Roof height'], 0, '方便在软地上行驶。|It helps on soft ground.'), q('它常用来做什么？|What is it often used for?', ['运送人员和物资|Carrying people and supplies', '飞行|Flying', '潜水|Diving'], 0, '也用于救灾。|Also in disaster relief.')],
    spec: truck({ L: 7.4, wheels: [2.6, -1.2, -2.6], r: 0.6, cabL: 1.6, cabH: 1.5, cabX: 1.6, hood: 1.4, bed: { l: 4.2, x: -1.4, h: 1.6, canvas: '#59603f' } }) });

  mk({ id: 'hemtt', room: 'truck', e: '🚚', n: 'HEMTT 重型卡车|HEMTT', ver: 'M977 A4', users: ['us', 'sa', 'il'], year: 1982, place: ['美国威斯康星州|Wisconsin, USA', 44.02, -88.54], wiki: ['Heavy Expanded Mobility Tactical Truck', 'HEMTT重型戰術卡車'],
    what: ['一种八轮驱动的大型卡车，驾驶室在最前面。', 'A large eight-wheel-drive truck with its cab right at the front.'],
    how: ['它运送燃料、弹药箱和各种物资，有加油车、吊车和救援车等型号。', 'It carries fuel, supplies and equipment, with tanker, crane and wrecker versions.'],
    nums: [['长度|Length', '约 10 m|about 10 m'], ['载重|Load', '约 10 吨|about 10 t'], ['公路速度|Road speed', '约 100 km/h|about 100 km/h']],
    hist: ['1982 年开始服役，经过多次升级。', 'It entered service in 1982 and has been upgraded several times.'],
    facts: [['有的型号背后装有小吊车。', 'Some versions carry a small crane behind the cab.'], ['它的轮胎几乎和小学生一样高。', 'Its tyres are almost as tall as a primary school child.']],
    quiz: [q('HEMTT 有几个轮子？|How many wheels does a HEMTT have?', ['8|8', '4|4', '18|18'], 0, '八轮驱动。|Eight-wheel drive.'), q('它的驾驶室在哪里？|Where is its cab?', ['最前面|Right at the front', '中间|In the middle', '车顶|On the roof'], 0, '平头设计。|A cab-forward design.'), q('它有哪些型号？|What versions does it have?', ['加油车和救援车等|Tanker, wrecker and more', '只有一种|Only one', '潜艇|A submarine'], 0, '同一底盘多种用途。|One chassis, many uses.')],
    spec: truck({ L: 10, W: 2.45, wheels: [3.6, 2.1, -1.8, -3.3], r: 0.65, cabL: 1.9, cabH: 1.7, cabX: 3.9, bed: { l: 6.6, x: -1.5 }, camo: sand }) });

  mk({ id: 'unimog', room: 'truck', e: '🚚', n: '乌尼莫克越野车|Unimog', ver: 'U4000/U5000', users: ['de', 'my', 'id', 'sg', 'th', 'au', 'nz', 'gb', 'br'], year: 1948, place: ['德国加根瑙|Gaggenau, Germany', 48.8, 8.32], wiki: ['Unimog', '烏尼莫克'],
    what: ['一种短小灵活的四轮越野卡车，离地很高，军队和救援队都喜欢用。', 'A short, nimble four-wheel off-road truck with high ground clearance, popular with armies and rescue teams.'],
    how: ['它在山路、泥地和洪水中运送人员和物资，马来西亚等国也用它救灾。', 'It carries people and supplies on mountain tracks, mud and flood water; Malaysia and others use it for disaster relief.'],
    nums: [['长度|Length', '约 5.4 m|about 5.4 m'], ['载重|Load', '约 4–5 吨|about 4–5 t'], ['涉水深度|Wading depth', '约 0.8–1.2 m|about 0.8–1.2 m']],
    hist: ['1948 年作为农用车出现，后来成为全世界军队和救援队的常用车。', 'It appeared in 1948 as a farm vehicle and became a common truck for armies and rescue teams worldwide.'],
    facts: [['Unimog 是德语“万能发动机设备”的缩写。', 'Unimog is a German short form of "universal motor device".'], ['它的车身扭转很大，四个轮子能同时贴地。', 'Its frame twists a lot so all four wheels stay on the ground.']],
    quiz: [q('乌尼莫克最早是做什么用的？|What was the Unimog first made for?', ['农用车|Farming', '赛车|Racing', '飞机|Flying'], 0, '1948 年的农用车。|A 1948 farm vehicle.'), q('哪个东盟国家使用它？|Which ASEAN country uses it?', ['马来西亚|Malaysia', '无|None', '只有欧洲|Only Europe'], 0, '马来西亚等国。|Malaysia and others.'), q('它有几个轮子？|How many wheels?', ['4|4', '8|8', '3|3'], 0, '四轮驱动。|Four-wheel drive.')],
    spec: truck({ L: 5.4, W: 2.3, wheels: [1.6, -1.6], r: 0.6, cabL: 1.6, cabH: 1.45, cabX: 1.6, bed: { l: 3.0, x: -1.0, h: 1.4, canvas: '#4f5639' }, camo: olive }) });

  mk({ id: 'bridge-layer', room: 'truck', e: '🌉', n: '坦克架桥车|Armoured bridge-layer', ver: '泛指|General type', users: ['de', 'us', 'pl', 'my', 'kr', 'fr', 'gb'], year: 1940, place: ['泛指|General type', 50.0, 10.0], wiki: ['Armoured vehicle-launched bridge', '架橋坦克'],
    what: ['一种背着折叠钢桥的履带车，到了河沟边能把桥架好，让其他车辆通过。', 'A tracked vehicle that carries a folding steel bridge and lays it over a gap so other vehicles can cross.'],
    how: ['工兵用它跨过沟渠和小河。在水灾中，这类桥也可以帮助恢复交通。马来西亚陆军也有这类车。', 'Engineers use it to cross ditches and streams; such bridges can also help reopen roads after floods. The Malaysian Army has this type too.'],
    nums: [['车长（含桥）|Length (with bridge)', '约 11 m|about 11 m'], ['桥长|Bridge length', '约 20–26 m|about 20–26 m'], ['架桥时间|Time to lay', '几分钟|a few minutes']],
    hist: ['第二次世界大战时出现，现代型号多用坦克底盘。这里展示的是通用外形，不代表某一款。', 'It appeared in the Second World War; modern ones use tank chassis. This model shows a general shape, not one exact model.'],
    facts: [['桥在车上时是折起来的，像一本书。', 'On the vehicle the bridge is folded like a book.'], ['驾驶员可以在车里完成架桥。', 'The crew can lay the bridge from inside the vehicle.']],
    quiz: [q('架桥车做什么？|What does a bridge-layer do?', ['架桥让车辆过河沟|Lays a bridge over gaps', '修飞机|Fixes planes', '捕鱼|Catches fish'], 0, '工兵装备。|Engineer equipment.'), q('桥在车上是什么样？|How is the bridge carried?', ['折叠起来|Folded', '拆成沙子|As sand', '吊在天上|Hanging in the sky'], 0, '像一本书。|Like a book.'), q('架桥需要多久？|How long does laying take?', ['几分钟|A few minutes', '一年|A year', '一个月|A month'], 0, '很快。|Quickly.')],
    note: '这是通用外形示意，不对应某一款具体车型。|This is a general illustration, not one exact model.',
    size: 15, last: ['折叠桥慢慢抬起。', 'The folded bridge slowly lifts.', '架桥|Bridge'],
    spec: { L: 8.0, W: 3.5, H: 1.5, tracked: true, n: 6, r: 0.36, front: 1.1, noseH: 0.42, skirt: true, camo: green, update: upd, person: [5, 3],
      extra: [function (K, X, body, parts) { var g = K.group([-4.6, 1.75, 0], { p: body }); var g2 = K.group(null, { p: g }); K.box(11, 0.5, 3.8, parts.plain, [5.6, 0.25, 0], { p: g2, r: 0.05 }); K.box(11, 0.2, 0.25, parts.dark, [5.6, 0.6, 1.6], { p: g2 }); K.box(11, 0.2, 0.25, parts.dark, [5.6, 0.6, -1.6], { p: g2 }); parts.lift = [{ g: g, a: 0.35 }]; }] } });

  mk({ id: 'arv', room: 'truck', e: '🛠️', n: '装甲抢救车|Armoured recovery vehicle', ver: '泛指|General type', users: ['de', 'us', 'my', 'pl', 'kr', 'gb', 'ru', 'in'], year: 1940, place: ['泛指|General type', 50.0, 10.0], wiki: ['Armoured recovery vehicle', '裝甲救濟車'],
    what: ['一种带吊臂、绞盘和推土铲的履带车，用来拖走和修理抛锚的车辆。', 'A tracked vehicle with a crane, winch and dozer blade, used to tow and repair broken-down vehicles.'],
    how: ['它像军队里的“拖车和修车厂”，能吊起发动机、拉出陷在泥里的车辆。', 'It is like a tow truck and garage for heavy vehicles: it lifts engines and pulls stuck vehicles out of mud.'],
    nums: [['长度|Length', '约 7.5–9 m|about 7.5–9 m'], ['吊臂能力|Crane capacity', '约 20–35 吨|about 20–35 t'], ['乘员|Crew', '3 人|3']],
    hist: ['第二次世界大战时开始出现。这里展示的是通用外形。', 'It first appeared in the Second World War. This model shows a general shape.'],
    facts: [['它的绞盘能拉动几十吨重的车。', 'Its winch can pull vehicles weighing tens of tonnes.'], ['前面的铲子在拉车时能撑住地面。', 'The front blade braces against the ground while pulling.']],
    quiz: [q('装甲抢救车主要做什么？|What does a recovery vehicle mainly do?', ['拖走和修理车辆|Tows and repairs vehicles', '运动比赛|Plays sport', '送信|Delivers mail'], 0, '车辆的“救护车”。|An ambulance for vehicles.'), q('它有什么工具？|What tools does it have?', ['吊臂和绞盘|Crane and winch', '网球拍|Tennis rackets', '船帆|Sails'], 0, '还有推土铲。|And a dozer blade.'), q('前面的铲子有什么用？|What is the front blade for?', ['拉车时撑住地面|Bracing while pulling', '切蛋糕|Cutting cake', '装饰|Decoration'], 0, '防止被拖动。|It stops it sliding.')],
    note: '这是通用外形示意，不对应某一款具体车型。|This is a general illustration, not one exact model.',
    last: ['吊臂慢慢抬起。', 'The crane arm slowly lifts.', '吊臂|Crane'],
    spec: { L: 7.6, W: 3.5, H: 1.9, tracked: true, n: 6, r: 0.36, front: 1.2, noseH: 0.5, skirt: true, camo: olive, update: upd, person: [5, 3],
      extra: [function (K, X, body, parts) { K.box(0.25, 0.8, 3.3, parts.plain, [4.0, 0.6, 0], { p: body, r: 0.04 }); K.box(2.2, 0.7, 2.6, parts.skin, [1.6, 2.25, 0], { p: body, r: 0.08 });
        var g = K.group([0.6, 2.2, 1.2], { p: body }); K.rod([0, 0, 0], [5.0, 0.3, 0], 0.16, parts.plain, { p: g }); K.rod([5.0, 0.3, 0], [5.0, -1.2, 0], 0.02, parts.dark, { p: g }); K.box(0.25, 0.3, 0.2, parts.dark, [5.0, -1.3, 0], { p: g }); parts.lift = [{ g: g, a: 0.5 }]; }] } });

  mk({ id: 'armoured-bulldozer', room: 'truck', e: '🛠️', n: '装甲推土机|Armoured bulldozer', ver: 'Caterpillar D9（装甲型）|Caterpillar D9 (armoured)', users: ['us', 'il'], year: 1974, place: ['美国伊利诺伊州|Illinois, USA', 40.69, -89.59], wiki: ['IDF Caterpillar D9', '裝甲推土機'],
    what: ['一种加了装甲板的大型推土机，用来清理道路和修建防护工事。', 'A large bulldozer fitted with armour plates, used to clear roads and build earth banks.'],
    how: ['工兵用它推开土堆、碎石和障碍物；同类推土机在地震和水灾后也用来清理道路。', 'Engineers use it to push away earth, rubble and obstacles; similar bulldozers clear roads after earthquakes and floods.'],
    nums: [['长度|Length', '约 8 m|about 8 m'], ['重量|Weight', '约 50–60 吨|about 50–60 t'], ['速度|Speed', '约 10 km/h|about 10 km/h']],
    hist: ['民用的 D9 推土机在 1950 年代出现，后来有国家给它加上装甲。', 'The civilian D9 appeared in the 1950s; later some armies added armour to it.'],
    facts: [['它的推土铲比小汽车还宽。', 'Its blade is wider than a car.'], ['驾驶室的窗户是厚厚的防弹玻璃。', 'The cab windows are thick protective glass.']],
    quiz: [q('装甲推土机主要做什么？|What does an armoured bulldozer mainly do?', ['清理道路和推土|Clears roads and moves earth', '飞行|Flies', '运送乘客|Carries passengers'], 0, '工兵装备。|Engineer equipment.'), q('它的速度快吗？|Is it fast?', ['很慢，约 10 km/h|Slow, about 10 km/h', '比飞机快|Faster than a plane', '和赛车一样|Like a race car'], 0, '它靠力气，不靠速度。|It relies on strength, not speed.'), q('它前面有什么？|What is at its front?', ['大推土铲|A big blade', '翅膀|Wings', '螺旋桨|A propeller'], 0, '用来推土。|For pushing earth.')],
    size: 12, last: ['推土铲放低，向前推土。', 'The blade lowers to push earth.', '推土|Push'],
    spec: { L: 6.6, W: 3.4, H: 1.3, tracked: true, n: 7, r: 0.38, front: 0.4, noseH: 0.8, clear: 0.5, skirt: false, camo: ['#b39a4a', '#7d6a30', '#c9b46a'], update: upd, person: [5.5, 3.2],
      extra: [function (K, X, body, parts) { K.box(2.0, 1.6, 2.0, parts.skin, [-0.8, 2.1, 0], { p: body, r: 0.06 }); [-1, 1].forEach(function (s) { K.box(1.2, 0.5, 0.03, X.glassDark(), [-0.8, 2.4, s * 1.01], { p: body }); }); K.box(0.03, 0.5, 1.5, X.glassDark(), [0.21, 2.4, 0], { p: body });
        var b = K.group([3.9, 0, 0], { p: body }); K.box(0.35, 1.6, 4.4, parts.plain, [0, 1.0, 0], { p: b, r: 0.05 }); [-1, 1].forEach(function (s) { K.rod([-0.2, 0.9, s * 1.6], [-2.5, 0.8, s * 1.6], 0.1, parts.dark, { p: b }); }); parts.blade = b;
        K.rod([-3.1, 0.6, 0], [-4.0, -0.2, 0], 0.12, parts.dark, { p: body }); }] } });

  /* ------------------------------- air defence ------------------------------- */
  mk({ id: 's-400', room: 'air-def', e: '📡', n: 'S-400 防空系统|S-400', ver: 'S-400', users: ['ru', 'cn', 'in', 'tr'], year: 2007, place: ['俄罗斯|Russia', 55.75, 37.62], wiki: ['S-400 missile system', 'S-400凱旋防空導彈系統'],
    what: ['俄罗斯的远程地对空防空系统，由雷达、指挥车和多辆发射车组成。', 'A Russian long-range surface-to-air defence system made of radars, command vehicles and several launchers.'],
    how: ['发射车由大型卡车拖着或背着移动，到达后把发射筒竖起来。这里只展示外观。', 'Launchers are carried by large trucks; on arrival the canisters are raised upright. Only the outside is shown here.'],
    nums: [['发射车长度|Launcher vehicle length', '约 14 m|about 14 m'], ['公开射程|Published range', '最远约 400 km（视型号）|up to about 400 km (depends on type)'], ['每车发射筒|Canisters per launcher', '4 个|4']],
    hist: ['2007 年开始服役，取代更早的 S-300。', 'It entered service in 2007, replacing the older S-300.'],
    facts: [['发射筒竖起来时比两层楼还高。', 'Raised upright, the canisters are taller than a two-storey house.'], ['一个营通常有多辆发射车，分散部署。', 'A battalion usually has several launchers spread out.']],
    quiz: [q('防空系统的主要任务是什么？|What is an air-defence system for?', ['保护地面上的人和设施|To protect people and places on the ground', '运送货物|To carry cargo', '修路|To build roads'], 0, '它负责防范来自空中的威胁。|It guards against threats from the sky.'), q('S-400 取代了哪种系统？|What did the S-400 replace?', ['S-300|S-300', 'T-72|T-72', '米格-29|MiG-29'], 0, '它是 S-300 的后继者。|It succeeded the S-300.'), q('每辆发射车有几个发射筒？|How many canisters per launcher?', ['4|4', '40|40', '1|1'], 0, '四个。|Four.')],
    size: 18, last: LIFT, spec: truck({ L: 12.5, W: 2.8, wheels: [5.0, 3.6, -1.8, -3.2, -4.6], r: 0.65, cabL: 2.2, cabH: 1.6, cabX: 5.1, bed: { l: 8.5, x: -1.8 }, camo: green, extra: [lifter(-1.8, 1.9, 8.2, 2.4, 0.75, 1.45, { tubes: 2 }), lifter(-1.8, 2.65, 8.2, 2.4, 0.75, 1.45, { tubes: 2 })] }) });

  mk({ id: 'nasams', room: 'air-def', e: '📡', n: 'NASAMS 防空系统|NASAMS', ver: 'NASAMS 2/3', users: ['us', 'nl', 'es', 'id', 'au', 'ua'], year: 1998, place: ['挪威孔斯贝格|Kongsberg, Norway', 59.67, 9.65], wiki: ['NASAMS', '國家先進地對空飛彈系統'],
    what: ['挪威和美国合作开发的中程防空系统，发射架是一个装在拖车或卡车上的方箱。', 'A medium-range air-defence system developed by Norway and the US; the launcher is a box on a trailer or truck.'],
    how: ['它保护城市和重要设施，美国首都周围也部署了这套系统。印度尼西亚是东盟里的使用国。', 'It protects cities and key sites; it guards the US capital area. Indonesia is a user in ASEAN.'],
    nums: [['每个发射箱|Per launcher', '6 个发射筒|6 canisters'], ['公开射程|Published range', '约 30–50 km（视型号）|about 30–50 km (depends on type)'], ['首次服役|First service', '1998|1998']],
    hist: ['1998 年在挪威服役。', 'It entered service in Norway in 1998.'],
    facts: [['NASAMS 的英文全称很长：国家先进地对空导弹系统。', 'Its full name is National Advanced Surface-to-Air Missile System.'], ['它的发射箱可以装在拖车上，用普通卡车拉着走。', 'Its launcher box can sit on a trailer pulled by an ordinary truck.']],
    quiz: [q('NASAMS 由哪两个国家合作开发？|Which two countries developed NASAMS?', ['挪威和美国|Norway and the US', '日本和韩国|Japan and Korea', '巴西和印度|Brazil and India'], 0, '孔斯贝格和雷神公司。|Kongsberg and Raytheon.'), q('哪个东盟国家使用它？|Which ASEAN country uses it?', ['印度尼西亚|Indonesia', '老挝|Laos', '文莱|Brunei'], 0, '印尼。|Indonesia.'), q('每个发射箱有几个筒？|How many canisters per launcher?', ['6|6', '60|60', '1|1'], 0, '六个。|Six.')],
    last: LIFT, spec: truck({ L: 7.5, W: 2.5, wheels: [2.6, -1.2, -2.5], r: 0.55, cabL: 1.8, cabH: 1.5, cabX: 2.6, bed: { l: 5.0, x: -1.0 }, camo: green, extra: [lifter(0.6, 1.9, 3.8, 1.8, 1.1, 0.55)] }) });

  mk({ id: 'iron-dome', room: 'air-def', e: '📡', n: '“铁穹”防空系统|Iron Dome', ver: 'Iron Dome', users: ['il', 'us'], year: 2011, place: ['以色列|Israel', 32.08, 34.78], wiki: ['Iron Dome', '鐵穹防禦系統'],
    what: ['以色列的短程防空系统，用来拦截飞来的火箭弹和炮弹。', 'An Israeli short-range air-defence system designed to stop incoming rockets and shells.'],
    how: ['它由雷达、控制中心和发射箱组成，保护城镇里的居民。', 'It is made of a radar, a control centre and launcher boxes, and protects people in towns.'],
    nums: [['每个发射箱|Per launcher', '20 个发射筒|20 canisters'], ['公开射程|Published range', '约 4–70 km|about 4–70 km'], ['首次服役|First service', '2011|2011']],
    hist: ['2011 年开始服役，美国也购买了两套。', 'It entered service in 2011; the US also bought two batteries.'],
    facts: [['系统会判断火箭弹会不会落在有人的地方，不会就不拦截。', 'It works out whether a rocket will land where people are, and ignores those that won\'t.'], ['发射箱通常放在拖车上。', 'Launchers usually sit on trailers.']],
    quiz: [q('铁穹主要拦截什么？|What does Iron Dome mainly stop?', ['火箭弹和炮弹|Rockets and shells', '鸟|Birds', '云|Clouds'], 0, '短程防空。|Short-range air defence.'), q('它保护谁？|Who does it protect?', ['城镇里的居民|People in towns', '只有士兵|Only soldiers', '没有人|Nobody'], 0, '保护民众。|It protects civilians.'), q('它哪一年服役？|When did it enter service?', ['2011|2011', '1911|1911', '1971|1971'], 0, '2011 年。|In 2011.')],
    last: LIFT, spec: truck({ L: 7.5, W: 2.5, wheels: [2.6, -1.2, -2.5], r: 0.55, cabL: 1.8, cabH: 1.5, cabX: 2.6, bed: { l: 5.0, x: -1.0 }, camo: sand, extra: [lifter(0.6, 1.85, 3.2, 2.0, 1.6, 0.9)] }) });

  mk({ id: 'hq-9', room: 'air-def', e: '📡', n: '红旗-9 防空系统|HQ-9', ver: 'HQ-9', users: ['cn', 'pk'], year: 2001, place: ['中国|China', 39.9, 116.4], wiki: ['HQ-9', '紅旗-9防空導彈'],
    what: ['中国的远程地对空防空系统，发射车上有四个竖起的发射筒。', 'A Chinese long-range surface-to-air system whose launcher truck raises four canisters.'],
    how: ['它保护重要地区，由雷达车、指挥车和发射车组成。', 'It protects important areas and is made of radar, command and launcher vehicles.'],
    nums: [['每车发射筒|Canisters per launcher', '4 个|4'], ['公开射程|Published range', '约 100–200 km（视型号）|about 100–200 km (depends on type)'], ['车轮|Wheels', '8 个|8']],
    hist: ['2000 年代初开始服役，后来有改进型。', 'It entered service in the early 2000s, with improved versions later.'],
    facts: [['它常在阅兵中亮相。', 'It often appears in parades.'], ['发射车是一辆八轮大卡车。', 'The launcher is an eight-wheeled heavy truck.']],
    quiz: [q('红旗-9 来自哪个国家？|Which country makes the HQ-9?', ['中国|China', '法国|France', '加拿大|Canada'], 0, '中国。|China.'), q('每辆发射车有几个发射筒？|How many canisters per launcher?', ['4|4', '12|12', '2|2'], 0, '四个。|Four.'), q('一套系统包括什么？|What makes up a system?', ['雷达、指挥和发射车|Radar, command and launcher vehicles', '一架飞机|One plane', '一艘船|One ship'], 0, '多车协作。|Several vehicles together.')],
    size: 17, last: LIFT, spec: truck({ L: 11.5, W: 2.8, wheels: [4.5, 3.1, -1.8, -3.3], r: 0.65, cabL: 2.2, cabH: 1.6, cabX: 4.6, bed: { l: 8, x: -1.6 }, camo: green, extra: [lifter(-1.6, 1.9, 7.8, 2.4, 0.75, 1.45, { tubes: 2 }), lifter(-1.6, 2.65, 7.8, 2.4, 0.75, 1.45, { tubes: 2 })] }) });

  mk({ id: 'rapier', room: 'air-def', e: '📡', n: '“长剑”（杰纳斯）防空系统|Rapier (Jernas)', ver: 'Rapier FSC / Jernas', users: ['my', 'gb', 'sg', 'id'], year: 1971, place: ['英国斯蒂夫尼奇|Stevenage, UK', 51.9, -0.2], wiki: ['Rapier (missile)', '長劍防空飛彈'],
    what: ['英国的短程防空系统，发射架装在小拖车上。马来西亚皇家空军的型号叫 Jernas。', 'A British short-range air-defence system on a small trailer. The Royal Malaysian Air Force version is called Jernas.'],
    how: ['它保护机场和基地，由越野车拖着到达位置后展开。', 'It protects airfields and bases; an off-road vehicle tows it into place and it is set up there.'],
    nums: [['发射架|Launcher', '拖车式|On a trailer'], ['公开射程|Published range', '约 7–8 km|about 7–8 km'], ['首次服役|First service', '1971|1971']],
    hist: ['1971 年在英国服役，马来西亚在 2000 年代引进 Jernas 型号。', 'It entered British service in 1971; Malaysia bought the Jernas version in the 2000s.'],
    facts: [['Rapier 在英文里是“细长的剑”。', 'A rapier is a thin sword.'], ['马来西亚的型号名 Jernas 是马来语的一种长矛。', 'Jernas, the Malaysian name, is a Malay word for a kind of spear.']],
    quiz: [q('马来西亚的型号叫什么？|What is the Malaysian version called?', ['Jernas|Jernas', 'Pendekar|Pendekar', 'Nuri|Nuri'], 0, 'Jernas。|Jernas.'), q('它保护什么地方？|What does it protect?', ['机场和基地|Airfields and bases', '海底|The seabed', '月球|The Moon'], 0, '短程防空。|Short-range air defence.'), q('它的发射架装在什么上面？|What is its launcher on?', ['小拖车|A small trailer', '潜艇|A submarine', '火车头|A locomotive'], 0, '由越野车拖着。|Towed by an off-road vehicle.')],
    last: ['拖车停下，发射架展开（只展示外观）。', 'The trailer stops and the launcher is set up (outside view only).', '展开|Set up'],
    spec: truck({ L: 9, W: 2.1, wheels: [3.4, 1.4, -3.4], r: 0.45, cabL: 1.7, cabH: 1.4, cabX: 3.0, hood: 0.8, bed: { l: 2.2, x: 1.1, h: 1.2, canvas: '#59603f' }, camo: olive,
      extra: [function (K, X, body, parts) { K.box(2.2, 0.6, 1.9, parts.plain, [-3.2, 1.0, 0], { p: body, r: 0.05 }); K.rod([-1.6, 0.6, 0], [-0.4, 0.6, 0], 0.06, parts.dark, { p: body }); K.cyl(0.45, 0.6, 0.9, parts.skin, [-3.2, 1.75, 0], { p: body }); K.box(0.6, 0.5, 0.5, parts.skin, [-3.2, 2.4, 0], { p: body, r: 0.05 }); }, lifter(-2.8, 2.2, 1.9, 0.2, 0.2, 0.35, { tubes: 1 }), function (K, X, body, parts) { var g = K.group([-3.6, 2.2, 0], { p: body }); [-1, 1].forEach(function (s) { K.rod([0, 0, s * 0.45], [1.9, 0, s * 0.45], 0.08, parts.plain, { p: g }); }); parts.lift.push({ g: g, a: 0.35 }); }] }) });

  mk({ id: 'gepard', room: 'air-def', e: '📡', n: '“猎豹”自行高炮|Gepard', ver: 'Flakpanzer Gepard', users: ['de', 'nl', 'br', 'ua', 'ro'], year: 1976, place: ['德国|Germany', 52.52, 13.4], wiki: ['Flakpanzer Gepard', '獵豹式自走防空砲'],
    what: ['德国的履带式防空车，炮塔两侧各有一门炮，车顶有一个会转的雷达。', 'A German tracked air-defence vehicle with a gun on each side of its turret and a turning radar on top.'],
    how: ['它跟随部队移动，保护他们免受低空飞行器的威胁。', 'It moves with troops and protects them from low-flying aircraft.'],
    nums: [['长度|Length', '约 7.7 m|about 7.7 m'], ['重量|Weight', '约 47 吨|about 47 t'], ['公路速度|Road speed', '约 65 km/h|about 65 km/h']],
    hist: ['1976 年开始服役，车身来自“豹 1”坦克。', 'It entered service in 1976 and uses a Leopard 1 tank hull.'],
    facts: [['Gepard 在德语里是“猎豹”。', 'Gepard is German for cheetah.'], ['它的雷达在行驶时也能转动。', 'Its radar can turn while it drives.']],
    quiz: [q('Gepard 是什么动物？|What animal is a Gepard?', ['猎豹|Cheetah', '大象|Elephant', '老鹰|Eagle'], 0, '德语的猎豹。|German for cheetah.'), q('它的车身来自哪种坦克？|Which tank hull does it use?', ['豹 1|Leopard 1', 'T-72|T-72', 'M1|M1'], 0, '豹 1 底盘。|The Leopard 1 hull.'), q('车顶的圆盘是什么？|What is the dish on top?', ['雷达|A radar', '卫星电视|A TV dish', '风扇|A fan'], 0, '会转的雷达。|A turning radar.')],
    spec: { L: 7.0, W: 3.3, H: 1.6, tracked: true, n: 7, r: 0.34, front: 1.2, noseH: 0.45, skirt: true, camo: green, update: upd, gunLabel: '炮塔（外观）|Turret (outside)', person: [5, 3],
      turret: { shape: 'box', x: 0.3, l: 2.6, w: 2.4, h: 1.1, gun: null },
      extra: [function (K, X, body, parts) { [-1, 1].forEach(function (s) { K.box(1.2, 0.6, 0.35, parts.plain, [0.9, 0.6, s * 1.4], { p: parts.tur, r: 0.04 }); K.rod([1.5, 0.6, s * 1.4], [3.8, 0.6, s * 1.4], 0.045, parts.plain, { p: parts.tur }); });
        var r = K.group([-0.8, 1.15, 0], { p: parts.tur }); K.rod([0, 0, 0], [0, 0.5, 0], 0.08, parts.dark, { p: r }); K.box(0.15, 0.6, 1.6, parts.plain, [0, 0.8, 0], { p: r, r: 0.05 }); parts.spin = [r]; }] } });

  mk({ id: 'gm400', room: 'air-def', e: '📡', n: 'GM400 防空雷达|GM400 radar', ver: 'Ground Master 400', users: ['my', 'fr', 'id', 'th', 'de', 'ca'], year: 2010, place: ['法国|France', 48.85, 2.35], wiki: ['Ground Master 400', '地面主宰400雷達'],
    what: ['法国制造的远程防空雷达，装在卡车上，雷达天线可以竖起并旋转。马来西亚也有这款雷达。', 'A French long-range air-surveillance radar on a truck; its antenna stands up and turns. Malaysia uses it too.'],
    how: ['它在很远的地方就能看到飞机，帮助管理空域和保护领空。', 'It sees aircraft far away and helps watch and manage the airspace.'],
    nums: [['公开探测距离|Published detection range', '约 470–515 km|about 470–515 km'], ['架设时间|Set-up time', '约 15–30 分钟|about 15–30 minutes'], ['首次交付|First delivery', '2010 年前后|around 2010']],
    hist: ['2010 年前后开始交付，已出口到多个国家，包括马来西亚、印尼和泰国。', 'Deliveries began around 2010 and it has been exported to many countries, including Malaysia, Indonesia and Thailand.'],
    facts: [['雷达天线运输时会折起来。', 'The antenna folds down for travel.'], ['雷达用无线电波“看”东西，就像蝙蝠用声音。', 'Radar "sees" with radio waves, a bit like bats use sound.']],
    quiz: [q('雷达靠什么“看”东西？|How does radar "see"?', ['无线电波|Radio waves', '望远镜|A telescope', '声音|Sound only'], 0, '发出电波并接收回波。|It sends radio waves and hears echoes.'), q('哪个东盟国家使用 GM400？|Which ASEAN country uses the GM400?', ['马来西亚|Malaysia', '无|None', '只有法国|Only France'], 0, '还有印尼和泰国。|Also Indonesia and Thailand.'), q('运输时天线怎样？|How is the antenna carried?', ['折起来|Folded down', '拆成纸|As paper', '放在海里|In the sea'], 0, '方便上路。|Ready for the road.')],
    last: ['雷达天线竖起并开始旋转。', 'The radar antenna stands up and begins to turn.', '雷达|Radar'],
    spec: truck({ L: 9, W: 2.5, wheels: [3.0, -1.6, -3.0], r: 0.6, cabL: 1.9, cabH: 1.6, cabX: 3.4, bed: { l: 6.0, x: -1.3 }, camo: grey,
      extra: [function (K, X, body, parts) { K.box(2.4, 1.6, 2.3, parts.skin, [0.8, 2.1, 0], { p: body, r: 0.05 });
        var r = K.group([-2.3, 1.5, 0], { p: body }); var t = K.group([0, 0, 0], { p: r }); K.box(4.6, 0.2, 3.6, parts.plain, [-2.3, 0.1, 0], { p: t, r: 0.05 }); K.box(4.5, 0.05, 3.4, parts.dark, [-2.3, 0.23, 0], { p: t });
        parts.lift = [{ g: t, a: -1.3 }]; parts.radar = r; }],
      }) , note: '雷达只能看见，不能发射任何东西。|A radar only watches; it does not launch anything.' });

  /* ------------------------------- artillery ------------------------------- */
  var ARTQ1 = q('火炮在和平时期常做什么？|What does artillery often do in peacetime?', ['训练和礼炮|Training and ceremonial salutes', '送快递|Delivering parcels', '种田|Farming'], 0, '许多国家用火炮鸣礼炮。|Many countries fire salutes with guns.');
  function sp(o) { return { L: o.L, W: o.W || 3.4, H: o.H || 1.6, tracked: true, n: o.n || 7, r: 0.34, front: 1.2, noseH: 0.45, skirt: true, camo: o.camo || green, person: [o.L / 2 + 1, 3], turret: { shape: 'box', x: o.tx || -0.8, l: o.tl || 3.0, w: o.tw || 3.0, h: o.th || 1.1, gun: { len: o.gl || 7, r: 0.09, up: 0.4, sleeve: true } }, gunLabel: '炮塔（外观）|Turret (outside)' }; }

  mk({ id: 'm777', room: 'artillery', e: '🎯', n: 'M777 牵引榴弹炮|M777 howitzer', ver: 'M777A2', users: ['us', 'gb', 'au', 'ca', 'in', 'sa', 'ua'], year: 2005, place: ['英国巴罗因弗内斯|Barrow-in-Furness, UK', 54.11, -3.23], wiki: ['M777 howitzer', 'M777超輕型榴彈炮'],
    what: ['一种用钛合金制造的轻型牵引火炮，由卡车拖着走，也能用直升机吊运。', 'A light towed gun made largely of titanium; a truck tows it and helicopters can lift it.'],
    how: ['它可以被运到山区等难以到达的地方。这里展示卡车拖着它行驶的样子。', 'It can be moved to hard-to-reach places such as mountains. Here a truck tows it.'],
    nums: [['重量|Weight', '约 4.2 吨|about 4.2 t'], ['长度（行军）|Length (towed)', '约 9.5 m|about 9.5 m'], ['炮组人数|Crew', '约 8 人|about 8']],
    hist: ['2005 年开始服役，由英国设计。', 'It entered service in 2005 and was designed in Britain.'],
    facts: [['它比同类火炮轻很多，是因为用了钛合金。', 'It is much lighter than similar guns because of its titanium.'], ['CH-47 直升机可以吊着它飞。', 'A CH-47 helicopter can carry it underneath.']],
    quiz: [ARTQ1, q('M777 为什么很轻？|Why is the M777 light?', ['用钛合金制造|It is made of titanium', '是纸做的|It is made of paper', '没有轮子|It has no wheels'], 0, '钛合金又轻又结实。|Titanium is light and strong.'), q('什么能吊运它？|What can lift it?', ['直升机|A helicopter', '气球|A balloon', '自行车|A bicycle'], 0, '例如 CH-47。|Such as a CH-47.')],
    camFix: function (st) { st.forEach(function (x) { x.cam[0] -= 3.5; x.at[0] -= 3.5; }); }, size: 15, spec: truck({ L: 7, W: 2.45, wheels: [2.4, -1.0, -2.4], r: 0.6, cabL: 1.9, cabH: 1.6, cabX: 2.5, bed: { l: 4.4, x: -1.0, h: 1.5, canvas: '#59603f' }, camo: sand, person: [5, 3],
      extra: [function (K, X, body, parts) { var g = K.group([-6.2, 0, 0], { p: body }); K.box(1.4, 0.5, 1.6, parts.plain, [0, 0.9, 0], { p: g, r: 0.05 }); [-1, 1].forEach(function (s) { var w = X.wheel(0.45, 0.3, [0, 0.45, s * 1.0], { p: g, hub: parts.plain }); w.r = 0.45; }); K.rod([0.6, 1.1, 0], [-4.4, 0.9, 0], 0.08, parts.plain, { p: g }); K.cyl(0.13, 0.13, 1.4, parts.plain, [-0.3, 1.12, 0], { p: g, rz: PI / 2 }); [-1, 1].forEach(function (s) { K.rod([0, 0.7, s * 0.4], [2.4, 0.8, s * 0.1], 0.07, parts.dark, { p: g }); }); }] }) });

  mk({ id: 'pzh-2000', room: 'artillery', e: '🎯', n: 'PzH 2000 自行榴弹炮|PzH 2000', ver: 'PzH 2000', users: ['de', 'nl', 'it', 'ua'], year: 1998, place: ['德国卡塞尔|Kassel, Germany', 51.31, 9.48], wiki: ['Panzerhaubitze 2000', 'PzH 2000自走砲'],
    what: ['德国的履带式自行火炮，有一个很大的方形炮塔和很长的炮管。', 'A German tracked self-propelled gun with a big boxy turret and a long barrel.'],
    how: ['它和坦克一起行动，在装甲保护下工作。', 'It moves with tanks and its crew works under armour.'],
    nums: [['长度（含炮管）|Length (with gun)', '约 11.7 m|about 11.7 m'], ['重量|Weight', '约 55 吨|about 55 t'], ['乘员|Crew', '5 人|5']], hist: ['1998 年开始服役。', 'It entered service in 1998.'],
    facts: [['它的炮塔大得像一个小房间。', 'Its turret is as big as a small room.'], ['它的底盘有些部件和豹 1 坦克相似。', 'Parts of its chassis are similar to the Leopard 1 tank.']],
    quiz: [ARTQ1, q('PzH 2000 来自哪个国家？|Which country makes the PzH 2000?', ['德国|Germany', '日本|Japan', '巴西|Brazil'], 0, '在卡塞尔生产。|Built in Kassel.'), q('它有几名乘员？|How many crew?', ['5|5', '1|1', '20|20'], 0, '五人。|Five.')],
    spec: sp({ L: 7.9, tl: 3.6, tw: 3.2, th: 1.3, gl: 6.8, camo: green }) });

  mk({ id: 'k9', room: 'artillery', e: '🎯', n: 'K9“雷霆”自行榴弹炮|K9 Thunder', ver: 'K9', users: ['kr', 'pl', 'in', 'au', 'tr', 'eg'], year: 1999, place: ['韩国昌原|Changwon, South Korea', 35.23, 128.68], wiki: ['K9 Thunder', 'K9雷霆自走砲'],
    what: ['韩国的履带式自行火炮，是世界上出口最多的同类车辆之一。', 'A South Korean tracked self-propelled gun, one of the most exported of its kind.'],
    how: ['它在装甲保护下行动，很多国家用它训练和保卫国土。', 'It works under armour; many countries use it for training and home defence.'],
    nums: [['长度（含炮管）|Length (with gun)', '约 12 m|about 12 m'], ['重量|Weight', '约 47 吨|about 47 t'], ['公路速度|Road speed', '约 67 km/h|about 67 km/h']], hist: ['1999 年开始服役。', 'It entered service in 1999.'],
    facts: [['印度和土耳其都在本国生产自己的型号。', 'India and Türkiye build their own versions.'], ['它的名字 Thunder 意思是“雷”。', 'Its name Thunder is about the sound of a storm.']],
    quiz: [ARTQ1, q('K9 来自哪个国家？|Which country makes the K9?', ['韩国|South Korea', '德国|Germany', '法国|France'], 0, '在昌原生产。|Built in Changwon.'), q('它是用什么行走的？|What does it run on?', ['履带|Tracks', '轮子|Wheels', '船体|A hull'], 0, '履带式。|Tracks.')],
    spec: sp({ L: 7.4, tl: 3.4, tw: 3.0, th: 1.15, gl: 6.6, camo: grey }) });

  mk({ id: 'caesar', room: 'artillery', e: '🎯', n: '“凯撒”卡车炮|CAESAR', ver: 'CAESAR 6×6', users: ['fr', 'id', 'th', 'sa', 'be', 'dk', 'ua'], year: 2008, place: ['法国|France', 48.85, 2.35], wiki: ['CAESAR self-propelled howitzer', '凱撒自走砲'],
    what: ['一种把火炮装在卡车后面的自行火炮，比履带车轻，跑得快。印尼和泰国也使用。', 'A gun mounted on the back of a truck; lighter and quicker than tracked guns. Indonesia and Thailand use it.'],
    how: ['它可以在公路上快速移动，到了位置放下后面的支脚。这里只展示外观。', 'It moves quickly on roads and lowers rear legs when it arrives. Only the outside is shown.'],
    nums: [['长度|Length', '约 10 m|about 10 m'], ['重量|Weight', '约 18 吨|about 18 t'], ['公路速度|Road speed', '约 80 km/h|about 80 km/h']], hist: ['2008 年开始在法国服役。', 'It entered French service in 2008.'],
    facts: [['它可以用运输机运走。', 'It can be carried by transport aircraft.'], ['驾驶室有装甲保护。', 'Its cab is armoured.']],
    quiz: [ARTQ1, q('凯撒的火炮装在哪里？|Where is the CAESAR gun mounted?', ['卡车后面|On the back of a truck', '船上|On a ship', '屋顶上|On a roof'], 0, '卡车炮。|A truck-mounted gun.'), q('哪两个东盟国家使用它？|Which two ASEAN countries use it?', ['印尼和泰国|Indonesia and Thailand', '老挝和文莱|Laos and Brunei', '无|None'], 0, '印尼和泰国。|Indonesia and Thailand.')],
    last: ['炮管慢慢抬起（只展示外观）。', 'The barrel slowly lifts (outside view only).', '展开|Set up'],
    spec: truck({ L: 10, W: 2.55, wheels: [3.6, -1.4, -2.9], r: 0.6, cabL: 2.2, cabH: 1.7, cabX: 3.6, bed: { l: 6.4, x: -1.6 }, camo: sand,
      extra: [function (K, X, body, parts) { K.box(1.4, 0.7, 2.0, parts.plain, [-3.8, 1.75, 0], { p: body, r: 0.05 }); var g = K.group([-3.6, 2.1, 0], { p: body }); K.rod([-0.8, 0, 0], [7.0, 0, 0], 0.08, parts.plain, { p: g }); K.cyl(0.14, 0.14, 1.2, parts.plain, [0.2, 0, 0], { p: g, rz: PI / 2 }); parts.lift = [{ g: g, a: 0.6 }]; }] }) });

  mk({ id: 'himars', room: 'artillery', e: '🎯', n: 'HIMARS 火箭炮车|HIMARS', ver: 'M142', users: ['us', 'sg', 'ro', 'pl', 'au', 'ee', 'ua'], year: 2005, place: ['美国得克萨斯州|Texas, USA', 32.75, -97.33], wiki: ['M142 HIMARS', 'M142海馬斯多管火箭系統'],
    what: ['一种装在六轮卡车上的火箭炮系统，后面有一个可以升起和转动的发射箱。新加坡也使用。', 'A rocket artillery system on a six-wheeled truck, with a launcher box that rises and turns. Singapore uses it too.'],
    how: ['它可以用运输机运送，快速部署。这里只展示外观。', 'It can be carried by transport aircraft and deployed quickly. Only the outside is shown.'],
    nums: [['长度|Length', '约 7 m|about 7 m'], ['重量|Weight', '约 16 吨|about 16 t'], ['公路速度|Road speed', '约 85 km/h|about 85 km/h']], hist: ['2005 年开始服役，新加坡是亚洲最早的用户之一。', 'It entered service in 2005; Singapore was one of its first users in Asia.'],
    facts: [['HIMARS 是“高机动性炮兵火箭系统”的缩写。', 'HIMARS stands for High Mobility Artillery Rocket System.'], ['C-130 运输机可以装下它。', 'It fits inside a C-130.']],
    quiz: [ARTQ1, q('哪个东盟国家使用 HIMARS？|Which ASEAN country uses HIMARS?', ['新加坡|Singapore', '老挝|Laos', '柬埔寨|Cambodia'], 0, '新加坡。|Singapore.'), q('它有几个轮子？|How many wheels?', ['6|6', '4|4', '12|12'], 0, '六轮卡车。|A six-wheeled truck.')],
    last: LIFT, spec: truck({ L: 7, W: 2.4, wheels: [2.3, -1.2, -2.5], r: 0.55, cabL: 1.9, cabH: 1.6, cabX: 2.3, bed: { l: 4.5, x: -1.1 }, camo: sand, extra: [lifter(-1.0, 1.9, 4.2, 1.6, 1.0, 0.5)] }) });

  mk({ id: 'astros-ii', room: 'artillery', e: '🎯', n: 'ASTROS II 火箭炮系统|ASTROS II', ver: 'ASTROS II', users: ['br', 'my', 'id', 'sa'], year: 1983, place: ['巴西圣若泽杜斯坎普斯|São José dos Campos, Brazil', -23.18, -45.88], wiki: ['ASTROS II', 'ASTROS II多管火箭系統'],
    what: ['巴西的卡车火箭炮系统，马来西亚陆军和印尼也使用。', 'A Brazilian truck-mounted rocket system used by the Malaysian Army and Indonesia.'],
    how: ['它由发射车、弹药车和指挥车组成，都用同一种六轮卡车。这里只展示外观。', 'It is made of launcher, supply and command trucks on the same six-wheeled truck. Only the outside is shown.'],
    nums: [['长度|Length', '约 7 m|about 7 m'], ['车轮|Wheels', '6 个|6'], ['首次服役|First service', '1983|1983']], hist: ['1983 年开始服役，马来西亚在 2000 年代初引进。', 'It entered service in 1983; Malaysia bought it in the early 2000s.'],
    facts: [['同一套系统里的几辆车用同一种卡车，方便维修。', 'All the trucks in a system share one design, which makes repairs easier.'], ['ASTROS 来自葡萄牙语名字的缩写。', 'ASTROS is a short form of a Portuguese name.']],
    quiz: [ARTQ1, q('ASTROS II 来自哪个国家？|Which country makes ASTROS II?', ['巴西|Brazil', '挪威|Norway', '印度|India'], 0, '巴西。|Brazil.'), q('哪个东盟国家使用它？|Which ASEAN country uses it?', ['马来西亚|Malaysia', '老挝|Laos', '文莱|Brunei'], 0, '还有印尼。|Indonesia too.')],
    last: LIFT, spec: truck({ L: 7.2, W: 2.5, wheels: [2.4, -1.2, -2.6], r: 0.55, cabL: 1.9, cabH: 1.6, cabX: 2.4, bed: { l: 4.6, x: -1.1 }, camo: green, extra: [lifter(-1.0, 1.9, 4.2, 2.1, 1.1, 0.5)] }) });
})();
