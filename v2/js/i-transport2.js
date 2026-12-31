/* More transport aircraft, built from one high-wing transport spec. Each has the inside view. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec;
  function transport(o) {
    var L = o.L, D = o.D, span = o.span, u = o.u || 4, y = D * 0.55 + (o.lift || 0.9), top = y + D / 2;
    var wy = top - 0.1, c = o.chord || span * 0.15, sw = o.sweep || 0.12;
    var sp = {
      L: L, u: u, color: o.color || '#9aa1a6', vr: 8, rotate: 0.12, bank: 0.25, inside: true,
      body: { W: D, H: D * 1.05, y: y, nose: o.nose || 0.1, tail: 0.62, tailR: 0.1, up: D * 0.45, sq: 2.4, np: 0.6, droop: o.droop == null ? -D * 0.12 : o.droop },
      canopy: { at: L * 0.035, len: L * 0.035, a: 0.85 },
      wing: { le: L * (o.wingAt || 0.36), c: c, tle: L * (o.wingAt || 0.36) + span / 2 * sw, tc: c * 0.42, s: span / 2, y: wy, dih: o.dih == null ? -span * 0.012 : o.dih, t: 0.13, n: 6, camber: 0.012 },
      vt: [{ le: L * 0.7, c: L * 0.2, tle: L * 0.84, tc: L * 0.1, h: o.H - top, y0: top - 0.3, z: 0, t: 0.1 }],
      ht: o.ttail === false ? { le: L * 0.84, c: L * 0.1, tle: L * 0.92, tc: L * 0.05, s: span * 0.2, y: top - D * 0.15, t: 0.09 } : { le: L * 0.84, c: L * 0.08, tle: L * 0.9, tc: L * 0.04, s: span * 0.18, y: o.H - 0.4, t: 0.09 },
      gear: { nose: L * 0.08, main: L * 0.45, track: D * 0.95, r: o.wr || 0.75, nr: 0.55, pods: true, tandem: o.tandem || 2, twin: true, twinNose: true, fixed: false, legTop: y - D / 2 + 0.3 },
      hold: { from: L * 0.12, to: L * 0.66, y: y - D * 0.5 + 0.35, w: D * 0.72, h: D * 0.7, seat: o.seat },
      portholes: [L * 0.2, L * 0.3, L * 0.45, L * 0.55]
    };
    var wl = L * (o.wingAt || 0.36);
    if (o.jets) sp.pods = [{ at: wl - 2.5 + (o.podBack || 0), len: o.podLen || 6, r: o.podR || 1.1, z: span * (o.jets === 4 ? 0.17 : 0.2), y: wy - (o.podDrop || 1.8), pylon: 1.3 }].concat(o.jets === 4 ? [{ at: wl - 1.5 + span * 0.12 + (o.podBack || 0), len: o.podLen || 6, r: o.podR || 1.1, z: span * 0.3, y: wy - (o.podDrop || 1.8) + 0.2, pylon: 1.3 }] : []);
    if (o.props) { sp.props = [{ at: wl - 3, len: 7, r: o.propR || 2.6, nr: o.nr || 0.75, z: span * 0.16, y: wy - 0.4, blades: o.blades || 4, paddle: true }]; if (o.props === 4) sp.props.push({ at: wl - 2.5 + span * 0.14 * sw * 2, len: 7, r: o.propR || 2.6, nr: o.nr || 0.75, z: span * 0.31, y: wy - 0.2, blades: o.blades || 4, paddle: true }); sp.propRate = 30; }
    if (o.winglet) sp.extra = [function (K, X, b, P, m, skin) { [-1, 1].forEach(function (s) { X.foil([{ le: [P(sp.wing.tle), m(wy + sp.wing.dih), s * m(span / 2)], c: m(sp.wing.tc), t: 0.08 }, { le: [P(sp.wing.tle + 1.2), m(wy + sp.wing.dih + 2.5), s * m(span / 2 + 0.2)], c: m(sp.wing.tc * 0.6), t: 0.08 }], skin, null, { p: b, up: 'z' }); }); }];
    return sp;
  }
  var mk = function (o) { o.kind = 'fly'; o.room = 'transport'; o.e = '✈️'; o.inside = true; o.jet = !!o.spec.pods; o.size = o.size || o.spec.L / o.spec.u * 1.25 + 4; o.y = o.spec.body.y / o.spec.u; SP.make(o); };
  var q = function (a, b, c, d) { return [a, b, c, d]; };

  mk({ id: 'a400m', n: 'A400M“阿特拉斯”运输机|A400M Atlas',
    what: '欧洲多国合作研制的大型四发涡轮螺旋桨运输机，螺旋桨有八片弯曲的桨叶。马来西亚皇家空军有四架。|A large four-engine turboprop transport built by several European countries, with curved eight-blade propellers. The Royal Malaysian Air Force has four.',
    how: 'A400M 能把重型车辆、直升机或大批救援物资运到短而简陋的跑道，也能为其他飞机空中加油。马来西亚的 A400M 常用来运送救灾物资和人道援助。|The A400M carries heavy vehicles, helicopters or large loads of relief supplies to short, rough runways, and can refuel other aircraft in flight. Malaysia\'s A400Ms often carry disaster relief and humanitarian aid.',
    nums: [['长度|Length', '约 45 m|about 45 m'], ['翼展|Wingspan', '约 42 m|about 42 m'], ['载重|Payload', '约 37 吨|about 37 t'], ['巡航速度|Cruise speed', '约 780 km/h|about 780 km/h']],
    users: ['de', 'fr', 'es', 'gb', 'tr', 'my'], year: 2009, place: ['西班牙塞维利亚|Seville, Spain', 37.39, -5.98],
    hist: '2009 年在西班牙塞维利亚首飞，2013 年起交付。马来西亚在 2015 年前后接收首架。|It first flew in Seville, Spain, in 2009 and deliveries began in 2013. Malaysia received its first around 2015.',
    facts: ['同一侧机翼上的两副螺旋桨朝相反方向转。|The two propellers on each wing turn in opposite directions.', '货舱宽约 4 米，可以装下一架中型直升机。|Its hold is about 4 m wide, enough for a medium helicopter.'],
    quiz: [q('A400M 的螺旋桨各有几片桨叶？|How many blades does each A400M propeller have?', ['4|4', '8|8', '2|2'], 1, '八片弯曲的复合材料桨叶。|Eight curved composite blades.'), q('马来西亚有几架 A400M？|How many A400Ms does Malaysia have?', ['1|1', '4|4', '20|20'], 1, '马来西亚皇家空军有四架。|The RMAF has four.'), q('它除了运货还能做什么？|Besides cargo, what else can it do?', ['空中加油|Refuel other aircraft', '潜水|Dive underwater', '发射卫星|Launch satellites'], 0, '它可以为其他飞机空中加油。|It can refuel others in flight.')],
    wiki: ['Airbus A400M Atlas', 'A400M運輸機'],
    spec: transport({ L: 45.1, span: 42.4, H: 14.7, D: 5.6, props: 4, blades: 8, propR: 2.65, color: '#8f979c' }) });

  mk({ id: 'c-17', n: 'C-17“环球霸王 III”运输机|C-17 Globemaster III',
    what: '美国的大型四发喷气战略运输机，能把坦克或直升机直接运到较短的跑道。|A large US four-jet strategic airlifter that can fly tanks or helicopters straight to fairly short runways.',
    how: 'C-17 把大型货物从一个大陆运到另一个大陆，再降落在较短的跑道上，也常用于国际救灾、撤侨和医疗后送。|The C-17 carries big loads from one continent to another, then lands on fairly short runways. It is often used for international disaster relief, evacuations and flying patients.',
    nums: [['长度|Length', '约 53 m|about 53 m'], ['翼展|Wingspan', '约 52 m|about 52 m'], ['载重|Payload', '约 77 吨|about 77 t'], ['巡航速度|Cruise speed', '约 830 km/h|about 830 km/h']],
    users: ['us', 'gb', 'au', 'ca', 'in'], year: 1991, place: ['美国加州长滩|Long Beach, California, USA', 33.82, -118.15],
    hist: '1991 年在美国加州长滩首飞，1995 年起服役，共生产约 280 架。|It first flew at Long Beach, California, in 1991 and entered service in 1995; about 280 were built.',
    facts: ['翼尖有向上翘起的小翼，用来省油。|Upturned winglets at the wing tips save fuel.', '它可以用发动机的反推力向后倒车。|It can back up on the ground using reverse thrust.'],
    quiz: [q('C-17 有几台发动机？|How many engines does a C-17 have?', ['2|2', '4|4', '6|6'], 1, '四台喷气发动机。|Four jet engines.'), q('翼尖小翼有什么用？|What are the winglets for?', ['省油|Saving fuel', '照明|Lights', '装饰|Decoration'], 0, '减少翼尖的气流损失。|They cut losses at the wing tips.'), q('它的尾翼是什么形状？|What shape is its tail?', ['T 形|A T-tail', '没有尾翼|No tail', 'V 形|A V-tail'], 0, '水平尾翼在垂直尾翼顶端。|The tailplane sits on top of the fin.')],
    wiki: ['Boeing C-17 Globemaster III', 'C-17環球霸王III運輸機'],
    spec: transport({ L: 53, span: 51.8, H: 16.8, D: 6.9, jets: 4, podR: 1.25, podLen: 6.5, color: '#878e94', winglet: true, sweep: 0.5, tandem: 3 }) });

  mk({ id: 'il-76', n: '伊尔-76 运输机|Il-76',
    what: '苏联设计的四发喷气运输机，机头下方有玻璃的领航员舱，能在简陋跑道上起降。|A Soviet-designed four-jet transport with a glazed navigator\'s station under the nose, able to use rough airstrips.',
    how: '伊尔-76 用来运送货物、车辆和人员，也有空中加油、预警和消防的改型，常参加国际救灾。|The Il-76 carries cargo, vehicles and people, and has versions for air refuelling, early warning and firefighting. It often joins international disaster relief.',
    nums: [['长度|Length', '约 46.6 m|about 46.6 m'], ['翼展|Wingspan', '约 50.5 m|about 50.5 m'], ['载重|Payload', '约 40–50 吨|about 40–50 t'], ['巡航速度|Cruise speed', '约 780 km/h|about 780 km/h']],
    users: ['ru', 'in', 'cn', 'ua', 'ir'], year: 1971, place: ['苏联莫斯科|Moscow, USSR', 55.79, 37.53],
    hist: '1971 年首飞，1974 年前后服役，生产了九百多架，军用和民用都有。|It first flew in 1971 and entered service around 1974; over 900 were built for military and civil use.',
    facts: ['机身两侧的起落架有很多个轮子，适合软跑道。|Its landing gear has many wheels to spread weight on soft strips.', '有的型号装上水箱，专门扑灭森林大火。|Some versions carry water tanks to fight forest fires.'],
    quiz: [q('伊尔-76 机头下的玻璃舱给谁坐？|Who sits in the glazed nose of an Il-76?', ['领航员|The navigator', '乘客|Passengers', '货物|Cargo'], 0, '领航员从那里观察地面。|The navigator watches the ground from there.'), q('它有几台发动机？|How many engines?', ['4|4', '2|2', '8|8'], 0, '四台喷气发动机挂在机翼下。|Four jets under the wings.'), q('它的哪种改型用来救火？|Which version fights fires?', ['装水箱的型号|One with water tanks', '潜水型|A diving one', '没有|None'], 0, '可以向火场洒水。|It drops water on fires.')],
    wiki: ['Ilyushin Il-76', '伊爾-76運輸機'],
    spec: transport({ L: 46.6, span: 50.5, H: 14.8, D: 4.8, jets: 4, podR: 1.0, podLen: 5.5, color: '#9ba2a7', sweep: 0.5, tandem: 2 }) });

  mk({ id: 'y-20', n: '运-20“鲲鹏”运输机|Y-20 Kunpeng',
    what: '中国研制的大型四发喷气运输机，外形和 C-17、伊尔-76 有点像。|A large Chinese four-jet transport, somewhat like the C-17 and Il-76 in shape.',
    how: '运-20 用来远程运送重型货物和人员，也参加国际救灾和人道援助，并有空中加油改型。|The Y-20 carries heavy cargo and people over long distances, takes part in international disaster relief and humanitarian aid, and has an air-refuelling version.',
    nums: [['长度|Length', '约 47 m|about 47 m'], ['翼展|Wingspan', '约 45 m|about 45 m'], ['载重|Payload', '约 66 吨|about 66 t'], ['发动机|Engines', '4 台涡扇|4 turbofans']],
    users: ['cn'], year: 2013, place: ['中国陕西阎良|Yanliang, Shaanxi, China', 34.66, 109.23],
    hist: '2013 年在陕西阎良首飞，2016 年开始服役。|It first flew at Yanliang, Shaanxi, in 2013 and entered service in 2016.',
    facts: ['“鲲鹏”是中国古代传说中的巨鸟。|Kunpeng is a giant bird from ancient Chinese legend.', '它曾把救援物资运到海外的灾区。|It has carried relief supplies to disaster areas abroad.'],
    quiz: [q('“鲲鹏”是什么？|What is "Kunpeng"?', ['传说中的巨鸟|A giant bird from legend', '一座山|A mountain', '一条河|A river'], 0, '出自古代传说。|From an ancient legend.'), q('运-20 哪一年首飞？|When did the Y-20 first fly?', ['2013|2013', '1950|1950', '2025|2025'], 0, '2013 年。|In 2013.'), q('它有几台发动机？|How many engines?', ['4|4', '2|2', '1|1'], 0, '四台涡扇发动机。|Four turbofans.')],
    wiki: ['Xian Y-20', '運-20運輸機'],
    spec: transport({ L: 47, span: 45, H: 15, D: 5.8, jets: 4, podR: 1.15, podLen: 6, color: '#a1a8ad', sweep: 0.5, tandem: 3 }) });

  mk({ id: 'c-2', n: '川崎 C-2 运输机|Kawasaki C-2',
    what: '日本研制的双发喷气运输机，速度快、航程远，能装下大型车辆。|A Japanese twin-jet transport that is fast, long-ranged and can carry large vehicles.',
    how: 'C-2 运送物资和人员，也常在地震和台风之后为灾区送去救援物资。|The C-2 carries supplies and people, and often flies relief supplies to areas hit by earthquakes and typhoons.',
    nums: [['长度|Length', '约 44 m|about 44 m'], ['翼展|Wingspan', '约 44 m|about 44 m'], ['载重|Payload', '约 30 吨以上|about 30 t or more'], ['巡航速度|Cruise speed', '约 890 km/h|about 890 km/h']],
    users: ['jp'], year: 2010, place: ['日本岐阜|Gifu, Japan', 35.39, 136.87],
    hist: '2010 年在日本岐阜首飞，2016 年起服役，取代较小的 C-1。|It first flew at Gifu, Japan, in 2010 and entered service in 2016, replacing the smaller C-1.',
    facts: ['它的速度接近民航客机。|It flies nearly as fast as an airliner.', '它可以使用一般的民用机场。|It can use ordinary civil airports.'],
    quiz: [q('C-2 来自哪个国家？|Which country builds the C-2?', ['日本|Japan', '韩国|South Korea', '德国|Germany'], 0, '由日本川崎重工制造。|Kawasaki in Japan.'), q('它有几台发动机？|How many engines?', ['2|2', '4|4', '3|3'], 0, '两台涡扇。|Two turbofans.'), q('C-2 取代了哪种飞机？|What did the C-2 replace?', ['C-1|The C-1', 'F-16|The F-16', '直升机|Helicopters'], 0, '较小的 C-1 运输机。|The smaller C-1 transport.')],
    wiki: ['Kawasaki C-2', 'C-2運輸機'],
    spec: transport({ L: 43.9, span: 44.4, H: 14.2, D: 5.6, jets: 2, podR: 1.4, podLen: 6.5, color: '#a3aaaf', sweep: 0.45 }) });

  mk({ id: 'c-390', n: 'C-390“千禧”运输机|Embraer C-390 Millennium',
    what: '巴西研制的双发喷气运输机，比 C-130 更快，可以空中加油和空投。|A Brazilian twin-jet transport, faster than the C-130, able to refuel others and drop supplies.',
    how: 'C-390 运送货物和人员、空投物资、救火和医疗后送，在巴西也常用于亚马孙地区的救援。|The C-390 carries cargo and people, drops supplies, fights fires and flies patients, and in Brazil often helps with rescues in the Amazon region.',
    nums: [['长度|Length', '约 35 m|about 35 m'], ['翼展|Wingspan', '约 35 m|about 35 m'], ['载重|Payload', '约 26 吨|about 26 t'], ['巡航速度|Cruise speed', '约 870 km/h|about 870 km/h']],
    users: ['br'], year: 2015, place: ['巴西加维昂佩肖托|Gavião Peixoto, Brazil', -21.77, -48.4],
    hist: '2015 年在巴西首飞，2019 年起服役，之后欧洲和亚洲多个国家订购。|It first flew in Brazil in 2015 and entered service in 2019; several European and Asian countries have since ordered it.',
    facts: ['它可以装上水箱扑灭森林火灾。|It can carry a water tank to fight forest fires.', '驾驶舱和民航客机一样用电传操纵。|Like an airliner, it flies by wire.'],
    quiz: [q('C-390 来自哪个国家？|Which country builds the C-390?', ['巴西|Brazil', '西班牙|Spain', '印度|India'], 0, '巴西公司研制。|A Brazilian company.'), q('它比 C-130 怎样？|How does it compare with the C-130?', ['更快|Faster', '更慢|Slower', '一样|The same'], 0, '它用喷气发动机。|It uses jet engines.'), q('它的尾翼是什么形状？|What shape is its tail?', ['T 形|A T-tail', '十字|A cross', '没有|None'], 0, '水平尾翼在顶部。|The tailplane is on top.')],
    wiki: ['Embraer C-390 Millennium', 'C-390運輸機'],
    spec: transport({ L: 35.2, span: 35, H: 11.8, D: 4.5, jets: 2, podR: 1.1, podLen: 5, color: '#a6adb1', sweep: 0.4, u: 3, lift: 0.7 }) });

  mk({ id: 'cn-235', n: 'CN-235 运输机|CN-235',
    what: '西班牙和印度尼西亚合作研制的双发涡轮螺旋桨中型运输机，马来西亚皇家空军也使用。|A twin-turboprop medium transport developed by Spain and Indonesia together, also flown by the Royal Malaysian Air Force.',
    how: 'CN-235 运送人员和货物，也用于海上巡逻、搜救和医疗后送，能在短跑道起降。|The CN-235 carries people and cargo and is used for maritime patrol, search and rescue and flying patients. It can use short runways.',
    nums: [['长度|Length', '约 21.4 m|about 21.4 m'], ['翼展|Wingspan', '约 25.8 m|about 25.8 m'], ['载重|Payload', '约 6 吨|about 6 t'], ['巡航速度|Cruise speed', '约 450 km/h|about 450 km/h']],
    users: ['id', 'my', 'th', 'kr', 'tr', 'sa'], year: 1983, place: ['印度尼西亚万隆|Bandung, Indonesia', -6.9, 107.58],
    hist: '由西班牙和印尼公司合作，1983 年首飞。印尼在万隆生产，出口到多个国家。|Built by Spanish and Indonesian companies together, it first flew in 1983. Indonesia builds it in Bandung and has exported it to several countries.',
    facts: ['海上巡逻型机头装有雷达。|The maritime patrol version carries a radar in its nose.', '它的“兄弟” C-295 机身更长。|Its "big brother", the C-295, has a longer body.'],
    quiz: [q('CN-235 由哪两个国家合作？|Which two countries built the CN-235?', ['西班牙和印尼|Spain and Indonesia', '日本和美国|Japan and USA', '泰国和越南|Thailand and Viet Nam'], 0, '两国公司合作。|Companies from both countries.'), q('它有几台发动机？|How many engines?', ['2|2', '4|4', '1|1'], 0, '两台涡轮螺旋桨。|Two turboprops.'), q('印尼在哪个城市生产它？|Where does Indonesia build it?', ['万隆|Bandung', '雅加达|Jakarta', '巴厘|Bali'], 0, '万隆的飞机工厂。|An aircraft factory in Bandung.')],
    wiki: ['CASA/IPTN CN-235', 'CN-235運輸機'],
    spec: transport({ L: 21.4, span: 25.8, H: 8.2, D: 2.9, props: 2, blades: 4, propR: 1.65, nr: 0.55, color: '#a3abb0', u: 2, lift: 0.5, sweep: 0.08, ttail: false, wr: 0.45, tandem: 1 }) });

  mk({ id: 'c-295', n: 'C-295 运输机|C-295',
    what: '由 CN-235 发展而来、机身更长的双发涡轮螺旋桨运输机，六叶螺旋桨。|A stretched development of the CN-235, a twin-turboprop transport with six-blade propellers.',
    how: 'C-295 运送人员、货物和伞兵，也有海上巡逻和预警的型号，常用于救灾和撤离。|The C-295 carries people, cargo and parachutists, has maritime patrol and early-warning versions, and is often used for disaster relief and evacuations.',
    nums: [['长度|Length', '约 24.5 m|about 24.5 m'], ['翼展|Wingspan', '约 25.8 m|about 25.8 m'], ['载重|Payload', '约 9 吨|about 9 t'], ['巡航速度|Cruise speed', '约 480 km/h|about 480 km/h']],
    users: ['es', 'pl', 'id', 'ph', 'eg', 'br', 'ca'], year: 1997, place: ['西班牙塞维利亚|Seville, Spain', 37.39, -5.98],
    hist: '1997 年首飞，2001 年起交付，已有三十多个国家使用。|It first flew in 1997 and deliveries began in 2001; more than thirty countries use it.',
    facts: ['机身比 CN-235 长约 3 米。|Its body is about 3 m longer than the CN-235\'s.', '印度也在本国组装 C-295。|India also assembles C-295s at home.'],
    quiz: [q('C-295 是从哪种飞机发展来的？|Which aircraft was the C-295 developed from?', ['CN-235|The CN-235', 'C-130|The C-130', 'F-16|The F-16'], 0, '机身加长、发动机更强。|Longer body, stronger engines.'), q('它的螺旋桨有几片桨叶？|How many blades on each propeller?', ['6|6', '2|2', '10|10'], 0, '六叶螺旋桨。|Six blades.'), q('哪个东盟国家使用 C-295？|Which ASEAN countries fly the C-295?', ['印尼和菲律宾|Indonesia and the Philippines', '老挝|Laos', '文莱|Brunei'], 0, '两国都有。|Both do.')],
    wiki: ['EADS CASA C-295', 'C-295運輸機'],
    spec: transport({ L: 24.5, span: 25.8, H: 8.7, D: 2.9, props: 2, blades: 6, propR: 1.95, nr: 0.55, color: '#9ea6ab', u: 2, lift: 0.5, sweep: 0.08, ttail: false, wr: 0.45, tandem: 1 }) });

  mk({ id: 'an-124', n: '安-124“鲁斯兰”运输机|An-124 Ruslan',
    what: '曾经世界上最大的量产运输机之一，机头可以向上打开，货物从前后两端装卸。|One of the largest production cargo aircraft ever built. Its nose swings up so cargo can load from both ends.',
    how: '安-124 运送特别巨大的货物，例如火车头、发电设备和救灾物资，军用和民用公司都有使用。|The An-124 carries outsized loads such as locomotives, power equipment and relief supplies, for both military and civil operators.',
    nums: [['长度|Length', '约 69 m|about 69 m'], ['翼展|Wingspan', '约 73 m|about 73 m'], ['载重|Payload', '约 120–150 吨|about 120–150 t'], ['巡航速度|Cruise speed', '约 800 km/h|about 800 km/h']],
    users: ['ru', 'ua'], year: 1982, place: ['乌克兰基辅|Kyiv, Ukraine', 50.45, 30.52],
    hist: '在基辅的安东诺夫设计局研制，1982 年首飞。民用航空公司也用它运送超大货物。|Designed by the Antonov bureau in Kyiv, it first flew in 1982. Civil cargo airlines also use it for outsized loads.',
    facts: ['它的起落架有 24 个轮子。|Its landing gear has 24 wheels.', '飞机可以“跪下”，让机头降低方便装货。|It can "kneel" to lower its nose for loading.'],
    quiz: [q('安-124 的机头可以怎样？|What can the An-124\'s nose do?', ['向上打开|Swing up open', '拆下|Come off', '变色|Change colour'], 0, '货物可以从前面装进去。|Cargo loads through the front.'), q('它有几台发动机？|How many engines?', ['4|4', '2|2', '6|6'], 0, '四台大型涡扇。|Four big turbofans.'), q('它在哪个城市设计？|Which city designed it?', ['基辅|Kyiv', '东京|Tokyo', '巴黎|Paris'], 0, '安东诺夫设计局。|The Antonov bureau.')],
    wiki: ['Antonov An-124 Ruslan', '安-124運輸機'],
    spec: transport({ L: 69, span: 73.3, H: 21, D: 7.4, jets: 4, podR: 1.5, podLen: 7, color: '#a0a7ac', sweep: 0.5, ttail: false, u: 5, tandem: 4 }) });
})();
