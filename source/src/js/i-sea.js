/* Ships, submarines and satellites, built from H.spec.ship / sub / sat. Exteriors only, no real insignia. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var J = function (a) { return a.join('|'); };
  function mk(o) {
    var u = o.spec.u || 10;
    SP.make({ kind: o.kind || 'sail', id: o.id, room: o.room, e: o.e, n: o.n, ver: o.ver, users: o.users, year: o.year, place: o.place, wiki: o.wiki, note: o.note,
      what: J(o.what), how: J(o.how), nums: o.nums, hist: J(o.hist), facts: o.facts.map(J), quiz: o.quiz, spec: o.spec, camFix: o.camFix, sailText: o.sailText,
      size: o.size || (o.kind === 'sat' ? 8 : (o.spec.L / u) * (o.kind === 'sub' ? 1.3 : 1.6)) });
  }
  var shipQ = q('军舰在和平时期常做什么？|What do navy ships often do in peacetime?', ['巡逻、救援和训练|Patrols, rescue and training', '种树|Planting trees', '比赛跑步|Running races'], 0, '它们也参加救灾和搜救。|They also help in disasters and search and rescue.');

  /* ------------------------------- surface ships ------------------------------- */
  mk({ id: 'nimitz', room: 'ship', e: '🚢', n: '“尼米兹”级航空母舰|Nimitz-class carrier', ver: 'Nimitz class', users: ['us'], year: 1975, place: ['美国弗吉尼亚州纽波特纽斯|Newport News, Virginia, USA', 36.98, -76.43], wiki: ['Nimitz-class aircraft carrier', '尼米茲級航空母艦'],
    what: ['美国海军的大型核动力航空母舰，甲板像一个漂浮的机场。', 'A large nuclear-powered aircraft carrier of the US Navy; its deck is like a floating airport.'],
    how: ['飞机在甲板上起飞和降落，舰上住着约五千人。它也曾参加海啸和地震后的救援。', 'Aircraft take off and land on its deck, and about 5,000 people live aboard. Carriers have also helped after tsunamis and earthquakes.'],
    nums: [['长度|Length', '约 333 m|about 333 m'], ['飞行甲板宽|Flight deck width', '约 77 m|about 77 m'], ['速度|Speed', '30 节以上（约 56 km/h）|over 30 knots (about 56 km/h)']],
    hist: ['首舰 1975 年服役，一共建造了 10 艘。', 'The first ship entered service in 1975; ten were built.'],
    facts: [['舰上有自己的医院、邮局和理发店。', 'It has its own hospital, post office and barber shop.'], ['甲板面积大约有三个足球场那么大。', 'Its deck is about the size of three football fields.']],
    quiz: [shipQ, q('舰上大约住多少人？|About how many people live aboard?', ['约 5,000|About 5,000', '约 50|About 50', '约 50 万|About 500,000'], 0, '像一座小城镇。|Like a small town.'), q('一共建造了几艘？|How many were built?', ['10|10', '1|1', '100|100'], 0, '十艘。|Ten.')],
    spec: { u: 20, L: 333, B: 41, fb: 18, draft: 11, carrier: { w: 76, angled: true, islands: [[195, 222, 16, 18, 30]], planes: [[60, -18, 0.3], [80, -20, 0.3], [250, 22, -0.4], [270, 20, -0.4], [290, 18, -0.4]] }, masts: [[208, 12, 1.5, 38]], lab: '飞行甲板|Flight deck', foam: 1.5 }, size: 26 });

  mk({ id: 'queen-elizabeth', room: 'ship', e: '🚢', n: '“伊丽莎白女王”级航空母舰|Queen Elizabeth-class carrier', ver: 'HMS Queen Elizabeth', users: ['gb'], year: 2017, place: ['英国罗赛斯|Rosyth, UK', 56.02, -3.44], wiki: ['Queen Elizabeth-class aircraft carrier', '伊莉莎白女王級航空母艦'],
    what: ['英国皇家海军的航空母舰，有两个舰岛，前端有向上翘的滑跃甲板。', 'A Royal Navy aircraft carrier with two islands and an upward-curving ski-jump at the bow.'],
    how: ['飞机从滑跃甲板起飞，舰上也能停直升机。', 'Aircraft take off from the ski-jump; helicopters also operate from its deck.'],
    nums: [['长度|Length', '约 284 m|about 284 m'], ['满载排水量|Full-load displacement', '约 65,000 吨|about 65,000 t'], ['船员|Crew', '约 1,600 人（不含航空人员）|about 1,600 (plus air group)']],
    hist: ['首舰 2017 年服役，姊妹舰“威尔士亲王”号 2019 年服役。', 'The first ship entered service in 2017; its sister, HMS Prince of Wales, followed in 2019.'],
    facts: [['两个舰岛一个管航行，一个管飞行。', 'One island runs the ship, the other runs flying.'], ['前面的滑跃甲板帮飞机向上起飞。', 'The ski-jump helps aircraft launch upward.']],
    quiz: [shipQ, q('它有几个舰岛？|How many islands does it have?', ['2|2', '1|1', '5|5'], 0, '航行和飞行各一个。|One for sailing, one for flying.'), q('前面翘起的甲板叫什么？|What is the upturned deck at the bow?', ['滑跃甲板|A ski-jump', '滑梯|A playground slide', '鱼钩|A fish hook'], 0, '帮助起飞。|It helps take-off.')],
    spec: { u: 20, L: 284, B: 39, fb: 16, draft: 11, carrier: { w: 72, ski: true, islands: [[105, 125, 14, 20, 25], [165, 185, 14, 20, 25]], planes: [[60, -15, 0.2], [80, -16, 0.2], [220, 18, -0.3], [240, 16, -0.3]] }, lab: '飞行甲板|Flight deck', foam: 1.5 }, size: 23 });

  mk({ id: 'arleigh-burke', room: 'ship', e: '🚢', n: '“阿利·伯克”级驱逐舰|Arleigh Burke-class destroyer', ver: 'DDG-51 class', users: ['us'], year: 1991, place: ['美国缅因州巴斯|Bath, Maine, USA', 43.91, -69.81], wiki: ['Arleigh Burke-class destroyer', '阿利·伯克級驅逐艦'],
    what: ['美国海军的主力驱逐舰，舰桥四周有平平的八角形雷达面板。', 'The US Navy\'s main destroyer, with flat eight-sided radar panels around its bridge.'],
    how: ['它保护航空母舰和其他舰船，也参加巡逻和救援。', 'It protects carriers and other ships, and also patrols and helps in rescues.'],
    nums: [['长度|Length', '约 155 m|about 155 m'], ['宽度|Beam', '约 20 m|about 20 m'], ['速度|Speed', '30 节以上|over 30 knots']],
    hist: ['首舰 1991 年服役，已建造七十多艘，是建造数量最多的现代驱逐舰之一。', 'The first ship entered service in 1991; more than 70 have been built.'],
    facts: [['它的名字来自一位美国海军上将。', 'It is named after a US admiral.'], ['舰身的倾斜面让它在雷达上显得更小。', 'Its sloped sides make it look smaller on radar.']],
    quiz: [shipQ, q('舰桥四周平平的面板是什么？|What are the flat panels around its bridge?', ['雷达|Radar', '窗帘|Curtains', '太阳能板|Solar panels'], 0, '固定的雷达阵列。|Fixed radar arrays.'), q('大约建造了多少艘？|About how many were built?', ['七十多艘|More than 70', '2 艘|2', '1,000 艘|1,000'], 0, '数量很多。|Many.')],
    spec: { u: 10, L: 155, B: 20, fb: 8, draft: 6, blocks: [[38, 66, 16, 11, 0], [44, 60, 12, 6, 11], [72, 100, 13, 6, 0], [105, 122, 14, 7, 0]], bridge: [38, 16, 9], masts: [[56, 18, 1.4, 17]], funnels: [[78, 5, 7, 4, 6], [98, 5, 7, 4, 6]], guns: [[10, 2.2, 0]], vls: [[24, 8, 9], [128, 8, 9]], helideck: 14, boats: [[90, 7]] } });

  mk({ id: 'type-055', room: 'ship', e: '🚢', n: '055 型驱逐舰|Type 055 destroyer', ver: 'Type 055', users: ['cn'], year: 2020, place: ['中国上海|Shanghai, China', 31.23, 121.47], wiki: ['Type 055 destroyer', '055型驅逐艦'],
    what: ['中国海军的大型驱逐舰，舰桥上方是一体化的塔形桅杆。', 'A large Chinese Navy destroyer with a single tower-shaped mast above its bridge.'],
    how: ['它保护舰队，参加远洋巡航和联合演习。', 'It protects the fleet and takes part in long voyages and exercises.'],
    nums: [['长度|Length', '约 180 m|about 180 m'], ['满载排水量|Full-load displacement', '约 12,000–13,000 吨|about 12,000–13,000 t'], ['首舰服役|First in service', '2020|2020']],
    hist: ['首舰“南昌”号 2020 年服役。', 'The first ship, Nanchang, entered service in 2020.'],
    facts: [['它是世界上最大的驱逐舰之一。', 'It is one of the largest destroyers in the world.'], ['平滑的舰身设计让外形很简洁。', 'Its smooth hull gives it a clean shape.']],
    quiz: [shipQ, q('首舰叫什么？|What is the first ship called?', ['南昌|Nanchang', '北京|Beijing', '上海|Shanghai'], 0, '南昌号。|Nanchang.'), q('它大约有多长？|About how long is it?', ['180 m|180 m', '18 m|18 m', '1,800 m|1,800 m'], 0, '约 180 米。|About 180 m.')],
    spec: { u: 10, L: 180, B: 20, fb: 9, draft: 6.5, blocks: [[42, 78, 17, 10, 0], [50, 66, 12, 16, 10], [84, 112, 15, 8, 0], [118, 140, 16, 8, 0]], bridge: [42, 16, 9], funnels: [[96, 8, 7, 6, 8]], guns: [[12, 2.4, 0]], vls: [[26, 12, 10], [146, 10, 10]], helideck: 16, boats: [[100, 7]] } });

  mk({ id: 'fremm', room: 'ship', e: '🚢', n: 'FREMM 护卫舰|FREMM frigate', ver: 'FREMM', users: ['fr', 'it', 'eg'], year: 2012, place: ['法国洛里昂|Lorient, France', 47.75, -3.37], wiki: ['FREMM multipurpose frigate', 'FREMM多用途巡防艦'],
    what: ['法国和意大利合作设计的多用途护卫舰，舰桥上方有一个高高的塔形桅杆。', 'A multi-purpose frigate designed by France and Italy, with a tall tower mast above its bridge.'],
    how: ['它负责反潜、护航和巡逻，也参加地中海的救援。', 'It protects shipping, hunts submarines and patrols, and has taken part in rescues in the Mediterranean.'],
    nums: [['长度|Length', '约 142–144 m|about 142–144 m'], ['速度|Speed', '约 27 节|about 27 knots'], ['船员|Crew', '约 110–150 人|about 110–150']],
    hist: ['首舰 2012 年服役。', 'The first ship entered service in 2012.'],
    facts: [['FREMM 是法语和意大利语“欧洲多用途护卫舰”的缩写。', 'FREMM stands for European multi-mission frigate.'], ['它的船员比同大小的老式舰少很多。', 'It needs far fewer crew than older ships of its size.']],
    quiz: [shipQ, q('FREMM 由哪两国合作？|Which two countries designed FREMM?', ['法国和意大利|France and Italy', '日本和韩国|Japan and Korea', '巴西和阿根廷|Brazil and Argentina'], 0, '欧洲合作。|A European project.'), q('它的长度大约是？|About how long is it?', ['142 m|142 m', '14 m|14 m', '1,420 m|1,420 m'], 0, '约 142 米。|About 142 m.')],
    spec: { u: 10, L: 142, B: 20, fb: 8, draft: 5, blocks: [[34, 62, 15, 9, 0], [42, 56, 9, 14, 9], [66, 104, 14, 7, 0]], bridge: [34, 14, 8], funnels: [[80, 6, 6, 4, 7]], guns: [[11, 2.2, 0]], vls: [[22, 8, 8]], helideck: 15, boats: [[78, 6]] } });

  mk({ id: 'kedah-class', room: 'ship', e: '🚢', n: '“吉打”级近海巡逻舰|Kedah-class patrol vessel', ver: 'KD Kedah (MEKO A-100)', users: ['my'], year: 2006, place: ['马来西亚霹雳州卢穆特|Lumut, Perak, Malaysia', 4.23, 100.63], wiki: ['Kedah-class offshore patrol vessel', '吉打級巡邏艦'],
    what: ['马来西亚皇家海军的近海巡逻舰，以马来西亚各州命名，一共 6 艘。', 'An offshore patrol vessel of the Royal Malaysian Navy; six ships are named after Malaysian states.'],
    how: ['它在马来西亚海域巡逻，保护渔民和航运，也参加搜救和救灾。', 'It patrols Malaysian waters, looks after fishermen and shipping, and takes part in search and rescue and disaster relief.'],
    nums: [['长度|Length', '约 91 m|about 91 m'], ['速度|Speed', '约 22 节|about 22 knots'], ['数量|Number built', '6 艘|6']],
    hist: ['以德国 MEKO A-100 设计为基础，首舰“吉打”号 2006 年服役，其余在马来西亚卢穆特建造。', 'Based on the German MEKO A-100 design; the first ship, KD Kedah, entered service in 2006, and most were completed at Lumut, Malaysia.'],
    facts: [['六艘舰分别以吉打、彭亨、霹雳、登嘉楼、吉兰丹和雪兰莪命名。', 'The six ships are named Kedah, Pahang, Perak, Terengganu, Kelantan and Selangor.'], ['舰尾有直升机甲板。', 'It has a helicopter deck at the back.']],
    quiz: [shipQ, q('吉打级舰以什么命名？|What are Kedah-class ships named after?', ['马来西亚的州|Malaysian states', '水果|Fruits', '星星|Stars'], 0, '例如吉打和彭亨。|Such as Kedah and Pahang.'), q('一共有几艘？|How many are there?', ['6|6', '60|60', '1|1'], 0, '六艘。|Six.')],
    spec: { u: 6, L: 91, B: 12.8, fb: 6, draft: 3.4, blocks: [[22, 46, 10, 7, 0], [28, 40, 7, 5, 7], [48, 66, 9, 5, 0]], bridge: [22, 9, 6], masts: [[36, 9, 1, 12]], funnels: [[56, 4, 4.5, 3, 5]], guns: [[9, 1.6, 0]], helideck: 12, boats: [[52, 5]] } });

  mk({ id: 'mistral', room: 'ship', e: '🚢', n: '“西北风”级两栖攻击舰|Mistral-class amphibious ship', ver: 'Mistral class', users: ['fr', 'eg'], year: 2006, place: ['法国圣纳泽尔|Saint-Nazaire, France', 47.27, -2.21], wiki: ['Mistral-class amphibious assault ship', '西北風級兩棲攻擊艦'],
    what: ['法国的两栖舰，有平直的直升机甲板，船尾有可以注水的坞舱放小艇。', 'A French amphibious ship with a flat helicopter deck and a floodable dock at the back for landing craft.'],
    how: ['它运送人员、车辆和直升机，也有一间医院，常参加人道救援。', 'It carries people, vehicles and helicopters, has a hospital aboard, and often helps in humanitarian relief.'],
    nums: [['长度|Length', '约 199 m|about 199 m'], ['直升机位|Helicopter spots', '6 个|6'], ['医院床位|Hospital beds', '约 69 张|about 69']],
    hist: ['首舰 2006 年服役。', 'The first ship entered service in 2006.'],
    facts: [['舰上的医院有两间手术室。', 'Its hospital has two operating rooms.'], ['船尾的坞舱可以灌水，让登陆艇开进开出。', 'The stern dock floods so landing craft can float in and out.']],
    quiz: [shipQ, q('西北风级常参加什么任务？|What missions does it often help with?', ['人道救援|Humanitarian relief', '赛艇|Rowing races', '捕鲸|Whaling'], 0, '舰上有医院。|It has a hospital.'), q('船尾的坞舱是做什么的？|What is the stern dock for?', ['让登陆艇进出|Letting landing craft in and out', '游泳|Swimming', '种菜|Growing vegetables'], 0, '可以灌水。|It can be flooded.')],
    spec: { u: 12, L: 199, B: 32, fb: 14, draft: 6, carrier: { w: 32, islands: [[60, 90, 10, 16, 12]], planes: [] }, masts: [[75, 10, 1.2, 30]], lab: '直升机甲板|Helicopter deck',
      extra: [function (K, X, ship, P, m, grey, dgrey, deckY) { [40, 110, 150].forEach(function (x, i) { var g = K.group([P(x), deckY + m(2), m(-6 + i * 3)], { p: ship }); K.box(m(14), m(3), m(3), dgrey, [0, 0, 0], { p: g, r: 0.01 }); K.box(m(1), m(0.3), m(15), dgrey, [0, m(2), 0], { p: g, r: 0 }); }); }] } });

  mk({ id: 'usns-mercy', room: 'ship', e: '🏥', n: '“仁慈”号医院船|USNS Mercy', ver: 'T-AH-19', users: ['us'], year: 1986, place: ['美国加州圣迭戈|San Diego, California, USA', 32.7, -117.16], wiki: ['USNS Mercy', '仁慈號醫院船'],
    what: ['一艘白色的大型医院船，舰上有约一千张病床和十二间手术室。', 'A large white hospital ship with about 1,000 beds and 12 operating rooms.'],
    how: ['它前往灾区和偏远地区提供医疗服务，曾在 2004 年印度洋海啸后到印尼帮助。这里不画红十字标志。', 'It brings medical care to disaster zones and remote places; it went to Indonesia after the 2004 Indian Ocean tsunami. The red cross emblem is not drawn here.'],
    nums: [['长度|Length', '约 272 m|about 272 m'], ['病床|Beds', '约 1,000 张|about 1,000'], ['手术室|Operating rooms', '12 间|12']],
    hist: ['原本是一艘油轮，改装后在 1986 年成为医院船。', 'It was built as an oil tanker and converted into a hospital ship in 1986.'],
    facts: [['船身漆成白色，方便被认出是医院船。', 'It is painted white so people can tell it is a hospital ship.'], ['它也参加“太平洋伙伴”等医疗援助活动。', 'It takes part in medical aid missions such as Pacific Partnership.']],
    quiz: [q('医院船的主要任务是什么？|What is a hospital ship for?', ['提供医疗救治|Giving medical care', '运煤|Carrying coal', '捕鱼|Fishing'], 0, '它是一座漂浮的医院。|It is a floating hospital.'), q('它原来是什么船？|What was it before?', ['油轮|An oil tanker', '游轮|A cruise ship', '帆船|A sailing ship'], 0, '改装而成。|It was converted.'), q('它有多少病床？|How many beds?', ['约 1,000|About 1,000', '约 10|About 10', '约 10 万|About 100,000'], 0, '约一千张。|About a thousand.')],
    note: '医院船上真实的红十字标志没有画出来，船身只用白色表示。|The real red cross emblem is not drawn; the hull is shown plain white.',
    spec: { u: 16, L: 272, B: 32, fb: 12, draft: 10, color: '#eef0ef', dark: '#c9ccca', hull: '#f2f3f2', bootC: '#55606a', blocks: [[10, 40, 26, 12, 0], [190, 250, 28, 14, 0], [200, 238, 22, 6, 14]], bridge: [10, 24, 8], funnels: [[235, 8, 10, 6, 20]], masts: [[20, 10, 1, 12]], helideck: 165, stripe: '#2c4f80' } });

  mk({ id: 'replenishment', room: 'ship', e: '⛽', n: '补给舰|Replenishment ship', ver: '泛指|General type', users: ['us', 'gb', 'cn', 'jp', 'kr', 'au', 'my', 'in', 'fr'], year: 1950, place: ['泛指|General type', 0, 0], wiki: ['Replenishment oiler', '補給艦'],
    what: ['一种为其他舰船运送燃料、淡水和食物的“海上加油站”。', 'A "floating petrol station" that brings fuel, fresh water and food to other ships.'],
    how: ['它和别的船并排航行，用长长的管子和绳索把物资送过去。', 'It sails side by side with another ship and passes supplies over on long hoses and lines.'],
    nums: [['长度|Length', '约 150–200 m|about 150–200 m'], ['并排距离|Distance apart', '约 40–60 m|about 40–60 m'], ['速度|Speed while supplying', '约 12–15 节|about 12–15 knots']],
    hist: ['二十世纪中期，海上航行补给成为各国海军的常用方法。这里展示的是通用外形。', 'Supplying ships while under way became common in navies in the mid-20th century. This model shows a general shape.'],
    facts: [['补给时两艘船要保持同样的速度和方向。', 'During supply both ships keep the same speed and course.'], ['甲板上的高架子叫补给门架。', 'The tall frames on deck are supply rigs.']],
    quiz: [shipQ, q('补给舰运送什么？|What does a replenishment ship carry?', ['燃料、淡水和食物|Fuel, water and food', '乘客|Tourists', '沙子|Sand only'], 0, '海上加油站。|A floating petrol station.'), q('补给时两艘船怎样？|How do two ships supply at sea?', ['并排航行|Sail side by side', '一上一下|One on top', '停在岸上|On land'], 0, '用管子和绳索连接。|Linked by hoses and lines.')],
    note: '这是通用外形示意，不对应某一艘具体的舰。|This is a general illustration, not one exact ship.',
    spec: { u: 12, L: 175, B: 25, fb: 10, draft: 8, blocks: [[132, 160, 22, 14, 0], [138, 156, 16, 5, 14]], bridge: [132, 20, 10], funnels: [[155, 6, 8, 5, 18]], masts: [[140, 8, 1, 19]], helideck: 10,
      extra: [function (K, X, ship, P, m, grey, dgrey, deckY) { [40, 70, 100].forEach(function (x) { K.box(m(2), m(16), m(1.5), dgrey, [P(x), deckY + m(8), m(9)], { p: ship, r: 0.01 }); K.box(m(2), m(16), m(1.5), dgrey, [P(x), deckY + m(8), m(-9)], { p: ship, r: 0.01 }); K.box(m(2), m(1.2), m(20), dgrey, [P(x), deckY + m(16), 0], { p: ship, r: 0.01 }); });
        for (var i = 0; i < 4; i++) K.cyl(m(3), m(3), m(16), X.paint('#9da4a9'), [P(30 + i * 24), deckY + m(1.8), 0], { p: ship, rx: Math.PI / 2 }); }] } });

  mk({ id: 'tunas-samudera', room: 'ship', e: '⛵', n: '“图纳斯·萨姆德拉”号训练帆船|KLD Tunas Samudera', ver: 'Brigantine', users: ['my'], year: 1989, place: ['英国南安普敦（建造）|Southampton, UK (built)', 50.9, -1.4], wiki: ['KLD Tunas Samudera', '圖納斯·薩姆德拉號'],
    what: ['马来西亚皇家海军的双桅训练帆船，用来培养年轻人的航海技能。', 'A two-masted sail training ship of the Royal Malaysian Navy, used to teach young people to sail.'],
    how: ['学员在船上学习升帆、掌舵和团队合作。它也参加国际帆船节。', 'Trainees learn to set sails, steer and work as a team. It also visits international tall-ship festivals.'],
    nums: [['长度|Length', '约 44 m|about 44 m'], ['桅杆|Masts', '2 根|2'], ['服役|In service', '1989 年起|since 1989']],
    hist: ['1989 年在英国建造，交给马来西亚，至今仍在训练学员。', 'Built in Britain in 1989 for Malaysia, it still trains young sailors.'],
    facts: [['Tunas Samudera 在马来语里是“海洋的嫩芽”。', 'Tunas Samudera means "shoot of the ocean" in Malay.'], ['它主要靠风帆航行，也有一台发动机。', 'It mostly sails by wind but also has an engine.']],
    quiz: [q('训练帆船主要做什么？|What is a sail training ship for?', ['教年轻人航海|Teaching young people to sail', '运货|Carrying cargo', '捕鱼|Fishing'], 0, '学习团队合作。|Learning teamwork too.'), q('它有几根桅杆？|How many masts?', ['2|2', '5|5', '0|0'], 0, '两根。|Two.'), q('它属于哪个国家？|Which country is it from?', ['马来西亚|Malaysia', '挪威|Norway', '智利|Chile'], 0, '马来西亚皇家海军。|The Royal Malaysian Navy.')],
    sailText: { cruise: '风帆张开，乘风航行。', cruiseEn: 'The sails fill and it sails with the wind.' },
    spec: { u: 3, L: 44, B: 7.8, fb: 2.6, draft: 3.6, hull: '#f3f2ee', color: '#e7e3d8', deck: '#b58a59', stripe: '#1f3d6b', blocks: [[24, 34, 4.5, 2.2, 0, '#c9a06a']], sails: [[13, 26, 3, 9], [25, 28, 3, 10]], bowsprit: 7, boot: true, sway: 1.6, lab: '帆|Sails' } });

  /* ------------------------------- submarines ------------------------------- */
  var subQ = q('潜艇怎样下潜？|How does a submarine dive?', ['把水灌进压载舱|It lets water into ballast tanks', '用锚拉下去|An anchor pulls it', '关掉灯|It turns off the lights'], 0, '排出水就会上浮。|Blowing the water out makes it rise.');
  mk({ id: 'virginia', kind: 'sub', room: 'sub', e: '⚓', n: '“弗吉尼亚”级潜艇|Virginia-class submarine', ver: 'Virginia class', users: ['us'], year: 2004, place: ['美国康涅狄格州格罗顿|Groton, Connecticut, USA', 41.35, -72.08], wiki: ['Virginia-class submarine', '維吉尼亞級核潛艇'],
    what: ['美国海军的核动力潜艇，船尾用泵喷推进器代替螺旋桨，十分安静。', 'A nuclear-powered US Navy submarine that uses a pump-jet instead of a propeller, making it very quiet.'],
    how: ['它能在水下停留几个月，只受食物多少限制。', 'It can stay underwater for months, limited mainly by food.'],
    nums: [['长度|Length', '约 115–140 m|about 115–140 m'], ['直径|Diameter', '约 10 m|about 10 m'], ['船员|Crew', '约 135 人|about 135']],
    hist: ['首艇 2004 年服役，仍在继续建造。', 'The first boat entered service in 2004 and more are being built.'],
    facts: [['它用光电桅杆代替传统潜望镜。', 'It uses camera masts instead of a traditional periscope.'], ['核动力让它不用经常加油。', 'Nuclear power means it rarely needs refuelling.']],
    quiz: [subQ, q('它用什么推进？|What drives it?', ['泵喷推进器|A pump-jet', '船帆|Sails', '桨|Oars'], 0, '比螺旋桨更安静。|Quieter than a propeller.'), q('它用什么代替潜望镜？|What replaces the periscope?', ['光电桅杆|Camera masts', '望远镜|A telescope', '镜子|A mirror'], 0, '摄像机传送画面。|Cameras send pictures.')],
    spec: { u: 8, L: 115, D: 10.4, sail: { at: 25, len: 14, h: 7, w: 3.5, planes: false }, bowPlanes: true, pumpjet: true } });

  mk({ id: 'kilo', kind: 'sub', room: 'sub', e: '⚓', n: '“基洛”级潜艇|Kilo-class submarine', ver: 'Project 636', users: ['ru', 'cn', 'in', 'vn', 'ir', 'dz'], year: 1980, place: ['俄罗斯圣彼得堡|St Petersburg, Russia', 59.93, 30.36], wiki: ['Kilo-class submarine', '基洛級潛艇'],
    what: ['苏联设计的柴电潜艇，越南海军也有六艘。', 'A Soviet-designed diesel-electric submarine; the Vietnam People\'s Navy has six.'],
    how: ['它在水下用电池安静航行，在水面或用通气管给电池充电。', 'It runs quietly underwater on batteries and recharges them on the surface or with a snorkel.'],
    nums: [['长度|Length', '约 73 m|about 73 m'], ['船员|Crew', '约 52 人|about 52'], ['水下速度|Underwater speed', '约 17–20 节|about 17–20 knots']],
    hist: ['1980 年开始服役，出口到很多国家。', 'It entered service in 1980 and was exported to many countries.'],
    facts: [['因为很安静，它有个外号叫“黑洞”。', 'Because it is so quiet it was nicknamed "the black hole".'], ['越南的六艘潜艇以城市命名，例如河内号。', 'Vietnam\'s six boats are named after cities, such as Hanoi.']],
    quiz: [subQ, q('哪个东盟国家有基洛级潜艇？|Which ASEAN country has Kilo-class submarines?', ['越南|Vietnam', '老挝|Laos', '文莱|Brunei'], 0, '六艘。|Six.'), q('它在水下用什么动力？|What powers it underwater?', ['电池|Batteries', '风|Wind', '人力|Muscle'], 0, '柴电潜艇。|Diesel-electric.')],
    spec: { u: 6, L: 73, D: 9.9, sail: { at: 26, len: 13, h: 5.5, w: 3.5, planes: false }, bowPlanes: true } });

  mk({ id: 'type-214', kind: 'sub', room: 'sub', e: '⚓', n: '214 型潜艇|Type 214 submarine', ver: 'Type 214', users: ['kr', 'gr', 'pt', 'tr'], year: 2007, place: ['德国基尔|Kiel, Germany', 54.32, 10.13], wiki: ['Type 214 submarine', '214型潛艇'],
    what: ['德国设计的出口型柴电潜艇，有不依赖空气推进系统，可以在水下停留更久。', 'A German-designed export diesel-electric submarine with air-independent power, so it can stay down longer.'],
    how: ['它用燃料电池在水下安静地发电，适合在近海巡逻。', 'Fuel cells make electricity quietly underwater, which suits coastal patrols.'],
    nums: [['长度|Length', '约 65 m|about 65 m'], ['船员|Crew', '约 27 人|about 27'], ['水下停留|Time underwater', '约 2–3 周|about 2–3 weeks']],
    hist: ['2000 年代开始交付，韩国在本国建造了九艘。', 'Deliveries began in the 2000s; South Korea built nine of its own.'],
    facts: [['燃料电池工作时几乎没有声音。', 'Fuel cells make almost no noise.'], ['它的船员人数比很多潜艇少。', 'It needs a smaller crew than many submarines.']],
    quiz: [subQ, q('214 型用什么在水下发电？|What makes power underwater on a Type 214?', ['燃料电池|Fuel cells', '风车|A windmill', '太阳能|Solar panels'], 0, '不依赖空气推进。|Air-independent power.'), q('它在哪个国家设计？|Where was it designed?', ['德国|Germany', '巴西|Brazil', '泰国|Thailand'], 0, '在基尔建造。|Built in Kiel.')],
    spec: { u: 6, L: 65, D: 6.3, sail: { at: 22, len: 11, h: 4.5, w: 2.5, planes: true } } });

  mk({ id: 'soryu', kind: 'sub', room: 'sub', e: '⚓', n: '“苍龙”级潜艇|Sōryū-class submarine', ver: 'Sōryū class', users: ['jp'], year: 2009, place: ['日本神户|Kobe, Japan', 34.69, 135.2], wiki: ['Sōryū-class submarine', '蒼龍級潛艇'],
    what: ['日本海上自卫队的柴电潜艇，尾部的舵面呈 X 形。', 'A diesel-electric submarine of the Japan Maritime Self-Defense Force with X-shaped rudders at the tail.'],
    how: ['它在日本周边海域巡逻，后期艇用锂电池。', 'It patrols the seas around Japan; later boats use lithium-ion batteries.'],
    nums: [['长度|Length', '约 84 m|about 84 m'], ['船员|Crew', '约 65 人|about 65'], ['首艇服役|First in service', '2009|2009']],
    hist: ['首艇 2009 年服役，共建造 12 艘。', 'The first boat entered service in 2009; 12 were built.'],
    facts: [['Sōryū 在日语里是“苍龙”。', 'Sōryū means "blue dragon" in Japanese.'], ['X 形尾舵让它在浅水中更灵活。', 'The X-shaped tail makes it nimble in shallow water.']],
    quiz: [subQ, q('苍龙级的尾舵是什么形状？|What shape is the Sōryū\'s tail?', ['X 形|X-shaped', '圆形|Round', 'T 形|T-shaped'], 0, 'X 形尾舵。|X-shaped rudders.'), q('后期艇用什么电池？|What batteries do later boats use?', ['锂电池|Lithium-ion', '干电池|AA batteries', '没有电池|None'], 0, '储电更多。|They store more power.')],
    spec: { u: 6, L: 84, D: 9.1, sail: { at: 24, len: 12, h: 5.5, w: 3, planes: true }, tail: 'x' } });

  /* ------------------------------- satellites ------------------------------- */
  var satQ = q('卫星为什么不会掉下来？|Why doesn\'t a satellite fall down?', ['它高速绕地球转|It moves fast around the Earth', '用绳子挂着|It hangs on a rope', '有翅膀|It has wings'], 0, '速度让它一直绕着地球“落”。|Its speed keeps it falling around the Earth.');
  mk({ id: 'glonass-k', kind: 'sat', room: 'sat', e: '🛰️', n: '格洛纳斯-K 导航卫星|GLONASS-K', ver: 'GLONASS-K', users: ['ru'], year: 2011, place: ['俄罗斯热列兹诺戈尔斯克|Zheleznogorsk, Russia', 56.25, 93.53], wiki: ['GLONASS-K', '格洛納斯-K'],
    what: ['俄罗斯格洛纳斯卫星导航系统的新一代卫星。', 'A newer satellite of Russia\'s GLONASS navigation system.'],
    how: ['它在约 19,100 千米高的轨道上发送时间信号，手机和汽车导航都能用。', 'From about 19,100 km up it sends timing signals that phones and car navigation can use.'],
    nums: [['轨道高度|Orbit height', '约 19,100 km|about 19,100 km'], ['重量|Mass', '约 935 kg|about 935 kg'], ['设计寿命|Design life', '约 10 年|about 10 years']],
    hist: ['第一颗 2011 年发射。', 'The first one launched in 2011.'],
    facts: [['很多手机同时接收 GPS、格洛纳斯和北斗信号。', 'Many phones use GPS, GLONASS and BeiDou together.'], ['卫星上有非常精确的原子钟。', 'It carries very precise atomic clocks.']],
    quiz: [satQ, q('导航卫星发送什么？|What do navigation satellites send?', ['时间信号|Timing signals', '电视节目|TV shows', '电子邮件|Emails'], 0, '接收机用时间差算位置。|Receivers use the time differences to find position.'), q('卫星上有什么钟？|What clocks does it carry?', ['原子钟|Atomic clocks', '闹钟|Alarm clocks', '沙漏|Hourglasses'], 0, '非常精确。|Very precise.')],
    spec: { bus: [1.3, 1.8, 1.3], foil: 'gold', panels: { n: 2, w: 1.5, h: 1.4 }, horns: [[0.3, -0.05, 0.3], [-0.3, -0.05, -0.3]], dishes: [[0.4, 0, -0.05, 0, Math.PI]] } });

  mk({ id: 'beidou-3', kind: 'sat', room: 'sat', e: '🛰️', n: '北斗三号导航卫星|BeiDou-3', ver: 'BDS-3', users: ['cn', 'pk', 'th', 'la'], year: 2020, place: ['中国西昌（发射）|Xichang, China (launch)', 27.9, 102.26], wiki: ['BeiDou', '北斗衛星導航系統'],
    what: ['中国北斗卫星导航系统的第三代卫星，2020 年完成全球组网。', 'Third-generation satellites of China\'s BeiDou navigation system, which reached global coverage in 2020.'],
    how: ['它提供定位、导航和授时服务，还能发送短信息，帮助渔民和救援人员。', 'It gives positioning, navigation and timing, and can send short messages that help fishermen and rescuers.'],
    nums: [['卫星数量|Number of satellites', '30 颗（北斗三号）|30 (BDS-3)'], ['中圆轨道高度|Medium orbit height', '约 21,500 km|about 21,500 km'], ['完成组网|Global system complete', '2020|2020']],
    hist: ['北斗系统从 2000 年开始建设，2020 年北斗三号全球系统完成。', 'BeiDou building began in 2000; the global BDS-3 system was completed in 2020.'],
    facts: [['北斗是中文里的北斗七星。', 'BeiDou is the Chinese name for the Big Dipper stars.'], ['它的短信功能在没有手机信号的地方也能用。', 'Its short-message service works where there is no mobile signal.']],
    quiz: [satQ, q('北斗这个名字来自什么？|Where does the name BeiDou come from?', ['北斗七星|The Big Dipper stars', '一条河|A river', '一座山|A mountain'], 0, '星座名。|A star pattern.'), q('北斗有什么特别功能？|What special service does BeiDou offer?', ['发送短信息|Short messages', '播放音乐|Playing music', '天气控制|Weather control'], 0, '帮助渔民和救援。|It helps fishermen and rescuers.')],
    spec: { bus: [1.4, 1.7, 1.4], foil: 'gold', panels: { n: 2, w: 1.6, h: 1.5 }, horns: [[0, -0.05, 0]], dishes: [[0.35, 0.4, -0.05, 0.3, Math.PI]] } });

  mk({ id: 'wgs', kind: 'sat', room: 'sat', e: '🛰️', n: 'WGS 宽带通信卫星|WGS communications satellite', ver: 'Wideband Global SATCOM', users: ['us', 'au', 'ca', 'nl', 'nz'], year: 2007, place: ['美国加州埃尔塞贡多|El Segundo, California, USA', 33.92, -118.42], wiki: ['Wideband Global SATCOM', '寬頻全球衛星通信'],
    what: ['一种大型通信卫星，在约 36,000 千米高的轨道上和地球同步转动。', 'A large communications satellite in geostationary orbit about 36,000 km up.'],
    how: ['它传送电话、视频和数据。澳大利亚等国家出资参与，可共同使用。', 'It relays calls, video and data; Australia and other partners helped pay for it and share it.'],
    nums: [['轨道高度|Orbit height', '约 35,786 km|about 35,786 km'], ['重量|Mass', '约 5.9 吨|about 5.9 t'], ['首颗发射|First launch', '2007|2007']],
    hist: ['首颗 2007 年发射，至今已有十颗以上。', 'The first launched in 2007; more than ten have been launched.'],
    facts: [['地球同步卫星从地面看好像一直停在天上同一个位置。', 'From the ground, a geostationary satellite seems to stay in one place in the sky.'], ['它的太阳能板展开后像校车一样长。', 'Its unfolded solar panels are as long as a school bus.']],
    quiz: [satQ, q('地球同步卫星看起来怎样？|How does a geostationary satellite look from the ground?', ['好像停在同一个位置|It seems to stay still', '一直在跳|It jumps around', '每天消失|It vanishes daily'], 0, '和地球一起转。|It turns with the Earth.'), q('WGS 主要做什么？|What is WGS mainly for?', ['通信|Communications', '拍照|Taking photos', '导航|Navigation'], 0, '传送电话和数据。|Relaying calls and data.')],
    spec: { bus: [1.8, 2.4, 1.6], foil: 'gold', panels: { n: 3, w: 1.6, h: 1.8 }, dishes: [[0.6, 1.0, 0.6, 0.9, Math.PI * 0.8], [0.6, -1.0, 0.6, 0.9, -Math.PI * 0.8], [0.35, 0, 2.5, 0, 0]] } });

  mk({ id: 'sentinel-1', kind: 'sat', room: 'sat', e: '🛰️', n: '哨兵-1 雷达卫星|Sentinel-1', ver: 'Sentinel-1', users: ['fr', 'de', 'it', 'es', 'nl', 'se', 'pl'], year: 2014, place: ['意大利罗马|Rome, Italy', 41.9, 12.5], wiki: ['Sentinel-1', '哨兵-1號'],
    what: ['欧洲“哥白尼”计划的民用雷达卫星，能在白天黑夜和云下观察地球。', 'A civilian radar satellite of Europe\'s Copernicus programme that can see the Earth day and night and through cloud.'],
    how: ['它帮助监测洪水、地震造成的地面变化和海冰，免费提供数据，包括东南亚的洪灾地图。', 'It helps map floods, ground movement after earthquakes and sea ice, and its data is free, including flood maps for Southeast Asia.'],
    nums: [['轨道高度|Orbit height', '约 693 km|about 693 km'], ['雷达天线长|Radar antenna length', '约 12 m|about 12 m'], ['首颗发射|First launch', '2014|2014']],
    hist: ['哨兵-1A 2014 年发射，后来又发射了 1B 和 1C。', 'Sentinel-1A launched in 2014, followed by 1B and 1C.'],
    facts: [['雷达自己发出信号，所以晚上也能“看”。', 'Radar sends its own signal, so it can "see" at night.'], ['它是民用卫星，数据所有人都能免费使用。', 'It is civilian and its data is free for everyone.']],
    quiz: [satQ, q('哨兵-1 为什么晚上也能观察？|Why can Sentinel-1 observe at night?', ['雷达自己发出信号|Its radar sends its own signal', '有很大的灯|A big lamp', '月光|Moonlight'], 0, '不需要阳光。|It doesn\'t need sunlight.'), q('它常帮助监测什么？|What does it often help monitor?', ['洪水和地面变化|Floods and ground movement', '交通灯|Traffic lights', '体育比赛|Sports'], 0, '包括东南亚洪灾。|Including Southeast Asian floods.')],
    note: '哨兵-1 是欧洲的民用卫星，放在这里是为了说明卫星如何帮助救灾。|Sentinel-1 is a European civilian satellite, shown here because satellites help in disaster relief.',
    spec: { bus: [1.3, 1.6, 1.3], foil: 'silver', panels: { n: 2, w: 1.5, h: 1.2 }, sar: [5.5, 0.9], dishes: [[0.3, 0, -0.05, 0, Math.PI]] } });
})();
