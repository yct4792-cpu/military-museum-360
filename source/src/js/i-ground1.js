/* Tanks and armoured vehicles, built from H.spec.veh. Exteriors only. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var green = ['#4d5a3b', '#2f3628', '#6e6a4f'], sand = ['#b9a27a', '#8e7a57', '#cdb98f'], olive = ['#5a6646', '#3a4330', '#7c7553'], grey = ['#6c7068', '#4a4e48', '#858a80'];
  var mk = function (o) { o.kind = 'drive'; o.e = o.e || (o.room === 'tank' ? '🛡️' : '🚙'); o.size = o.size || Math.max(o.spec.L + (o.spec.turret && o.spec.turret.gun ? o.spec.turret.gun.len * 0.6 : 0), 5) * 0.95 + 3; SP.make(o); };
  function tank(o) {
    return { L: o.L, W: o.W, H: o.H, clear: 0.45, front: o.front || 1.1, rear: 0.25, noseH: 0.42, tracked: true, n: o.n || 7, r: o.r || 0.34, skirt: o.skirt !== false, camo: o.camo || green,
      turret: { shape: o.ts || 'box', x: o.tx || 0.2, l: o.tl || 3.6, w: o.tw || 3.0, h: o.th || 0.8, bustle: o.bustle, gun: { len: o.gl || 5.0, r: o.gr || 0.085, sleeve: true } }, person: [o.L / 2 + 1, o.W / 2 + 1.2] };
  }
  var tankTxt = function (zh, en) { return { what: zh[0] + '|' + en[0], how: zh[1] + '|' + en[1] }; };

  mk(Object.assign({ id: 'm1-abrams', room: 'tank', n: 'M1“艾布拉姆斯”主战坦克|M1 Abrams', ver: 'M1A2',
    nums: [['长度（含炮管）|Length (with gun)', '约 9.8 m|about 9.8 m'], ['宽度|Width', '约 3.7 m|about 3.7 m'], ['重量|Weight', '约 60–70 吨|about 60–70 t'], ['公路速度|Road speed', '约 65 km/h|about 65 km/h']],
    users: ['us', 'au', 'eg', 'sa', 'pl'], year: 1980, place: ['美国密歇根州|Michigan, USA', 42.5, -83.03],
    hist: '1970 年代研制，1980 年开始服役，之后多次升级。|Developed in the 1970s and in service from 1980, it has been upgraded many times since.',
    facts: ['它用燃气涡轮发动机，声音像喷气机，被叫作“低语的死神”。|It uses a gas turbine engine that sounds like a jet.', '炮塔又宽又扁，有棱有角。|Its turret is wide, flat and angular.'],
    quiz: [q('M1 坦克用什么发动机？|What engine does the M1 use?', ['燃气涡轮|A gas turbine', '蒸汽机|A steam engine', '电池|Batteries only'], 0, '和直升机发动机原理相似。|Similar in principle to a helicopter engine.'), q('它从哪一年开始服役？|When did it enter service?', ['1980|1980', '1940|1940', '2020|2020'], 0, '1980 年。|In 1980.'), q('它的炮塔是什么形状？|What shape is its turret?', ['又宽又扁有棱角|Wide, flat and angular', '圆球|A ball', '三角锥|A pyramid'], 0, '平面装甲组成。|Made of flat armour plates.')],
    wiki: ['M1 Abrams', 'M1艾布蘭主戰坦克'],
    spec: tank({ L: 7.9, W: 3.66, H: 1.6, n: 7, ts: 'wedge', tl: 4.4, tw: 3.5, th: 0.78, gl: 5.0, bustle: true, camo: sand }) }, tankTxt(['美国陆军和海军陆战队的主战坦克，炮塔宽而扁平。', '它用于训练、演习和保卫任务，四名乘员在装甲保护下工作。'], ['The main battle tank of the US Army and Marines, with a wide, flat turret.', 'It is used in training, exercises and defence, with four crew working under armour.'])));

  mk(Object.assign({ id: 't-72', room: 'tank', n: 'T-72 主战坦克|T-72', ver: 'T-72B',
    nums: [['长度（含炮管）|Length (with gun)', '约 9.5 m|about 9.5 m'], ['宽度|Width', '约 3.6 m|about 3.6 m'], ['重量|Weight', '约 41–45 吨|about 41–45 t'], ['乘员|Crew', '3 人|3']],
    users: ['ru', 'in', 'pl', 'ua', 'ir', 'vn', 'mm', 'la'], year: 1973, place: ['苏联下塔吉尔|Nizhny Tagil, USSR', 57.92, 59.97],
    hist: '1973 年开始服役，生产了两万多辆，是世界上最常见的坦克之一，很多国家有自己的改型。|In service from 1973, more than 20,000 were built, making it one of the most common tanks; many countries have their own versions.',
    facts: ['它有自动装弹机，所以只需要三名乘员。|An automatic loader means it needs only three crew.', '马来西亚的 PT-91M 就是从它发展来的。|Malaysia\'s PT-91M was developed from it.'],
    quiz: [q('T-72 有几名乘员？|How many crew does a T-72 have?', ['3|3', '4|4', '6|6'], 0, '自动装弹机代替了装填手。|An autoloader replaces the loader.'), q('它的炮塔是什么形状？|What shape is its turret?', ['圆顶|Rounded dome', '方盒|Square box', '三角|Triangle'], 0, '低矮的圆形炮塔。|A low rounded turret.'), q('马来西亚哪款坦克从它发展而来？|Which Malaysian tank came from it?', ['PT-91M|PT-91M', 'M1|M1', 'K2|K2'], 0, '经波兰改进。|Improved in Poland.')],
    wiki: ['T-72', 'T-72主戰坦克'],
    spec: tank({ L: 6.9, W: 3.6, H: 1.55, n: 6, r: 0.38, ts: 'round', tl: 3.0, tw: 2.9, th: 0.8, gl: 5.3, skirt: false, camo: green }) }, tankTxt(['苏联设计的主战坦克，低矮的圆形炮塔，许多国家使用。', '它用于训练、演习和保卫任务，也是博物馆和阅兵中常见的坦克。'], ['A Soviet-designed main battle tank with a low rounded turret, used by many countries.', 'It is used in training, exercises and defence, and is often seen in museums and parades.'])));

  mk(Object.assign({ id: 't-90', room: 'tank', n: 'T-90 主战坦克|T-90', ver: 'T-90A',
    nums: [['长度（含炮管）|Length (with gun)', '约 9.6 m|about 9.6 m'], ['宽度|Width', '约 3.8 m|about 3.8 m'], ['重量|Weight', '约 46–48 吨|about 46–48 t'], ['乘员|Crew', '3 人|3']],
    users: ['ru', 'in'], year: 1992, place: ['俄罗斯下塔吉尔|Nizhny Tagil, Russia', 57.92, 59.97],
    hist: '由 T-72 发展而来，1992 年服役。印度大量生产自己的型号“毗湿摩”。|Developed from the T-72, it entered service in 1992. India builds a large number of its own version, the Bhishma.',
    facts: ['印度的 T-90 型号叫“毗湿摩”。|India\'s version is called Bhishma.', '它和 T-72 有很多共同部件。|It shares many parts with the T-72.'],
    quiz: [q('T-90 由哪种坦克发展而来？|Which tank was the T-90 developed from?', ['T-72|T-72', 'M1|M1', '豹 2|Leopard 2'], 0, '在 T-72 基础上改进。|Improved from the T-72.'), q('印度的型号叫什么？|What is India\'s version called?', ['毗湿摩|Bhishma', '老虎|Tiger', '狮子|Lion'], 0, 'Bhishma。|Bhishma.'), q('它有几名乘员？|How many crew?', ['3|3', '5|5', '1|1'], 0, '有自动装弹机。|It has an autoloader.')],
    wiki: ['T-90', 'T-90主戰坦克'],
    spec: tank({ L: 6.9, W: 3.78, H: 1.55, n: 6, r: 0.38, ts: 'wedge', tl: 3.1, tw: 3.1, th: 0.8, gl: 5.3, skirt: true, camo: green }) }, tankTxt(['俄罗斯的主战坦克，由 T-72 改进而来，炮塔前面有附加装甲。', '它用于训练、演习和保卫任务，印度是最大的海外使用国。'], ['A Russian main battle tank improved from the T-72, with add-on armour on the turret front.', 'It is used in training, exercises and defence; India is its biggest user abroad.'])));

  mk(Object.assign({ id: 'leclerc', room: 'tank', n: '“勒克莱尔”主战坦克|Leclerc', ver: 'Leclerc',
    nums: [['长度（含炮管）|Length (with gun)', '约 9.9 m|about 9.9 m'], ['宽度|Width', '约 3.7 m|about 3.7 m'], ['重量|Weight', '约 57 吨|about 57 t'], ['乘员|Crew', '3 人|3']],
    users: ['fr'], year: 1992, place: ['法国罗阿讷|Roanne, France', 46.03, 4.07],
    hist: '1992 年开始服役，以第二次世界大战中的一位法国将军命名。|It entered service in 1992 and is named after a French general of the Second World War.',
    facts: ['它是最早装自动装弹机的西方主战坦克之一。|It was one of the first Western tanks with an autoloader.', '炮塔方方正正，装甲是模块化的。|Its turret is boxy with modular armour.'],
    quiz: [q('勒克莱尔来自哪个国家？|Which country builds the Leclerc?', ['法国|France', '德国|Germany', '英国|UK'], 0, '在法国罗阿讷生产。|Built in Roanne.'), q('它有几名乘员？|How many crew?', ['3|3', '4|4', '2|2'], 0, '自动装弹机。|It has an autoloader.'), q('它的名字来自谁？|Who is it named after?', ['一位法国将军|A French general', '一座山|A mountain', '一种花|A flower'], 0, '二战时的法国将军。|A WWII French general.')],
    wiki: ['Leclerc tank', '勒克萊爾主戰坦克'],
    spec: tank({ L: 6.9, W: 3.71, H: 1.65, n: 6, r: 0.36, ts: 'box', tl: 3.8, tw: 3.2, th: 0.85, gl: 5.0, camo: green }) }, tankTxt(['法国的主战坦克，炮塔方正，有自动装弹机。', '它用于训练、演习和保卫任务，也参加国际维和行动。'], ['A French main battle tank with a boxy turret and an autoloader.', 'It is used in training, exercises and defence, and has served in UN peacekeeping missions.'])));

  mk(Object.assign({ id: 'type-99', room: 'tank', n: '99 式主战坦克|Type 99', ver: 'ZTZ-99A',
    nums: [['长度（含炮管）|Length (with gun)', '约 11 m|about 11 m'], ['宽度|Width', '约 3.5 m|about 3.5 m'], ['重量|Weight', '约 54–58 吨|about 54–58 t'], ['乘员|Crew', '3 人|3']],
    users: ['cn'], year: 2001, place: ['中国包头|Baotou, China', 40.66, 109.84],
    hist: '2001 年前后开始服役，改进型 99A 在 2010 年代服役。|It entered service around 2001; the improved 99A followed in the 2010s.',
    facts: ['炮塔前面是楔形装甲。|The turret front has wedge-shaped armour.', '它常出现在阅兵中。|It often appears in parades.'],
    quiz: [q('99 式坦克来自哪个国家？|Which country builds the Type 99?', ['中国|China', '韩国|South Korea', '日本|Japan'], 0, '在包头生产。|Built in Baotou.'), q('它有几名乘员？|How many crew?', ['3|3', '4|4', '5|5'], 0, '有自动装弹机。|It has an autoloader.'), q('炮塔前面是什么形状？|What shape is the turret front?', ['楔形|Wedge', '圆球|Ball', '平板|Flat sheet'], 0, '楔形附加装甲。|Wedge add-on armour.')],
    wiki: ['Type 99 tank', '99式主戰坦克'],
    spec: tank({ L: 7.6, W: 3.5, H: 1.6, n: 6, r: 0.37, ts: 'wedge', tl: 3.4, tw: 3.1, th: 0.8, gl: 5.4, camo: green }) }, tankTxt(['中国的主战坦克，炮塔前方有楔形装甲。', '它用于训练、演习和保卫任务，也常在阅兵中出现。'], ['A Chinese main battle tank with wedge armour on the turret front.', 'It is used in training, exercises and defence, and often appears in parades.'])));

  mk(Object.assign({ id: 'k2', room: 'tank', n: 'K2“黑豹”主战坦克|K2 Black Panther', ver: 'K2',
    nums: [['长度（含炮管）|Length (with gun)', '约 10.8 m|about 10.8 m'], ['宽度|Width', '约 3.6 m|about 3.6 m'], ['重量|Weight', '约 55 吨|about 55 t'], ['公路速度|Road speed', '约 70 km/h|about 70 km/h']],
    users: ['kr', 'pl'], year: 2014, place: ['韩国昌原|Changwon, South Korea', 35.23, 128.68],
    hist: '2014 年开始在韩国服役，2022 年起波兰也大量订购。|It entered South Korean service in 2014; Poland ordered many from 2022.',
    facts: ['它的悬挂可以升降，让车身前后倾斜。|Its suspension can raise and lower to tilt the hull.', '在水深处装上通气管可以涉水。|With a snorkel it can cross deep water.'],
    quiz: [q('K2 来自哪个国家？|Which country builds the K2?', ['韩国|South Korea', '日本|Japan', '泰国|Thailand'], 0, '在昌原生产。|Built in Changwon.'), q('哪个欧洲国家订购了它？|Which European country ordered it?', ['波兰|Poland', '法国|France', '西班牙|Spain'], 0, '2022 年起。|From 2022.'), q('它的悬挂有什么特别？|What is special about its suspension?', ['可以升降倾斜|It can raise and tilt the hull', '会发光|It glows', '会唱歌|It sings'], 0, '液气悬挂。|Hydropneumatic suspension.')],
    wiki: ['K2 Black Panther', 'K2黑豹主戰坦克'],
    spec: tank({ L: 7.5, W: 3.6, H: 1.6, n: 6, r: 0.37, ts: 'wedge', tl: 3.8, tw: 3.3, th: 0.8, gl: 5.0, camo: grey }) }, tankTxt(['韩国的主战坦克，有可升降的悬挂和自动装弹机。', '它用于训练、演习和保卫任务。'], ['A South Korean main battle tank with adjustable suspension and an autoloader.', 'It is used in training, exercises and defence.'])));

  mk(Object.assign({ id: 'pt-91m', room: 'tank', n: 'PT-91M“潘德卡”主战坦克|PT-91M Pendekar', ver: 'PT-91M',
    nums: [['长度（含炮管）|Length (with gun)', '约 9.7 m|about 9.7 m'], ['宽度|Width', '约 3.6 m|about 3.6 m'], ['重量|Weight', '约 48 吨|about 48 t'], ['数量|Number in service', '约 48 辆|about 48']],
    users: ['my'], year: 2010, place: ['波兰格利维采|Gliwice, Poland', 50.29, 18.67],
    hist: '马来西亚向波兰订购，以波兰的 PT-91 为基础改进，2010 年前后交付马来西亚陆军，是马来西亚第一款主战坦克。|Ordered by Malaysia from Poland and based on the Polish PT-91, it was delivered to the Malaysian Army around 2010 as the country\'s first main battle tank.',
    facts: ['“Pendekar”在马来语里是“武士、勇士”的意思。|"Pendekar" means "warrior" in Malay.', '它的祖先是 T-72。|Its ancestor is the T-72.'],
    quiz: [q('PT-91M 是哪个国家的坦克？|Whose tank is the PT-91M?', ['马来西亚陆军|The Malaysian Army', '巴西|Brazil', '加拿大|Canada'], 0, '为马来西亚特别改进。|Improved specially for Malaysia.'), q('它在哪个国家制造？|Where was it built?', ['波兰|Poland', '马来西亚|Malaysia', '日本|Japan'], 0, '在波兰格利维采。|In Gliwice, Poland.'), q('Pendekar 是什么意思？|What does "Pendekar" mean?', ['武士|Warrior', '花朵|Flower', '大海|Sea'], 0, '马来语的武士。|Malay for warrior.')],
    wiki: ['PT-91M Pendekar', 'PT-91坦克'],
    spec: tank({ L: 6.9, W: 3.6, H: 1.55, n: 6, r: 0.38, ts: 'round', tl: 3.2, tw: 3.0, th: 0.85, gl: 5.3, skirt: true, camo: olive }) }, tankTxt(['马来西亚陆军的主战坦克，由波兰的 PT-91 改进而来，炮塔装有爆炸反应装甲块。', '它是马来西亚的第一款主战坦克，用于训练、演习和保卫国土。'], ['The Malaysian Army\'s main battle tank, improved from Poland\'s PT-91, with armour blocks on its turret.', 'It is Malaysia\'s first main battle tank, used in training, exercises and home defence.'])));

  /* ---------- armoured vehicles ---------- */
  function ifv(o) { return { L: o.L, W: o.W, H: o.H, clear: o.clear || 0.45, front: o.front || 1.4, rear: 0.1, noseH: o.noseH || 0.5, tracked: !o.wheels, n: o.n || 6, r: o.r || 0.33, wheels: o.wheels, skirt: o.skirt, camo: o.camo || green, turret: o.tl ? { shape: o.ts || 'box', x: o.tx || 0, l: o.tl, w: o.tw, h: o.th, gun: o.gl ? { len: o.gl, r: o.gr || 0.04 } : null } : null, person: [o.L / 2 + 0.8, o.W / 2 + 1.1], gunLabel: '小炮塔|Small turret' }; }
  var armour = [
    { id: 'm2-bradley', n: 'M2“布拉德利”步兵战车|M2 Bradley', users: ['us', 'ua', 'sa'], year: 1981, place: ['美国加州圣何塞|San Jose, California, USA', 37.34, -121.89], wiki: ['M2 Bradley', 'M2布萊德雷步兵戰車'],
      what: ['美国陆军的履带式步兵战车，能载 6 名步兵和 3 名乘员。', 'A tracked infantry fighting vehicle of the US Army that carries 6 soldiers and a crew of 3.'], how: ['它陪同坦克行动，在装甲保护下运送步兵，后门有坡道方便上下车。', 'It travels with tanks and carries infantry under armour; a rear ramp lets them get in and out.'],
      nums: [['长度|Length', '约 6.5 m|about 6.5 m'], ['重量|Weight', '约 27–30 吨|about 27–30 t'], ['载员|People carried', '3 + 6 人|3 + 6']], hist: ['1981 年开始服役，以一位美国将军命名。', 'It entered service in 1981 and is named after a US general.'],
      facts: [['它还能浮渡，早期型号可以在水中慢慢前进。', 'Early versions could swim slowly across water.'], ['后面的坡道会放下来让士兵上下车。', 'A ramp at the back lowers for soldiers.']], quiz: [q('布拉德利能载几名步兵？|How many soldiers can a Bradley carry?', ['6|6', '20|20', '1|1'], 0, '另外还有 3 名乘员。|Plus a crew of 3.'), q('士兵从哪里上下车？|How do soldiers get in and out?', ['后面的坡道|A rear ramp', '车顶跳下|Jump off the roof', '窗户|Windows'], 0, '坡道放下。|The ramp lowers.'), q('它用什么行走？|What does it run on?', ['履带|Tracks', '轮子|Wheels', '雪橇|Skis'], 0, '履带式。|Tracks.')],
      spec: ifv({ L: 6.5, W: 3.6, H: 2.0, n: 6, tl: 2.0, tw: 1.9, th: 0.75, tx: 0.3, gl: 2.4, camo: sand, skirt: true }) },
    { id: 'bmp-3', n: 'BMP-3 步兵战车|BMP-3', users: ['ru', 'id'], year: 1987, place: ['俄罗斯库尔干|Kurgan, Russia', 55.44, 65.34], wiki: ['BMP-3', 'BMP-3步兵戰車'],
      what: ['俄罗斯的履带式步兵战车，能在水中游泳前进。印度尼西亚海军陆战队也使用。', 'A Russian tracked infantry fighting vehicle that can swim. The Indonesian Marine Corps uses it too.'], how: ['它运送步兵越过泥地和河流，车尾有两扇门。', 'It carries infantry across mud and rivers, with two doors at the back.'],
      nums: [['长度|Length', '约 7.1 m|about 7.1 m'], ['重量|Weight', '约 19 吨|about 19 t'], ['水中速度|Speed in water', '约 10 km/h|about 10 km/h']], hist: ['1987 年开始服役，出口到十多个国家。', 'It entered service in 1987 and was exported to more than ten countries.'],
      facts: [['它靠车尾的喷水推进器在水中前进。', 'Water jets at the back push it through water.'], ['发动机在车尾，士兵要从发动机上方出入。', 'Its engine is at the back, so soldiers exit over it.']], quiz: [q('BMP-3 能在水中做什么？|What can a BMP-3 do in water?', ['游泳前进|Swim along', '潜水|Dive', '沉下|Sink'], 0, '用喷水推进。|Using water jets.'), q('哪个东盟国家使用它？|Which ASEAN country uses it?', ['印度尼西亚|Indonesia', '新加坡|Singapore', '文莱|Brunei'], 0, '印尼海军陆战队。|The Indonesian Marines.'), q('它用什么行走？|What does it run on?', ['履带|Tracks', '轮子|Wheels', '腿|Legs'], 0, '履带式。|Tracks.')],
      spec: ifv({ L: 7.1, W: 3.15, H: 1.9, n: 6, r: 0.34, tl: 2.0, tw: 2.0, th: 0.6, ts: 'round', tx: -0.2, gl: 2.2, gr: 0.06, camo: green }) },
    { id: 'btr-82', n: 'BTR-82 装甲运兵车|BTR-82', users: ['ru'], year: 2013, place: ['俄罗斯阿尔扎马斯|Arzamas, Russia', 55.39, 43.84], wiki: ['BTR-82', 'BTR-82裝甲運兵車'],
      what: ['俄罗斯的八轮装甲运兵车，船形车身可以浮渡。', 'A Russian eight-wheeled armoured personnel carrier with a boat-shaped hull that can float.'], how: ['它运送士兵在公路和野外行驶，车侧有出入门。', 'It carries soldiers on roads and across country, with doors on its sides.'],
      nums: [['长度|Length', '约 7.6 m|about 7.6 m'], ['重量|Weight', '约 15 吨|about 15 t'], ['公路速度|Road speed', '约 80–100 km/h|about 80–100 km/h']], hist: ['由 BTR-80 改进，2010 年代开始服役。', 'Improved from the BTR-80, it entered service in the 2010s.'],
      facts: [['它的家族从 1960 年代的 BTR-60 开始。', 'Its family goes back to the BTR-60 of the 1960s.'], ['在水中用喷水器推进。', 'It swims using a water jet.']], quiz: [q('BTR-82 有几个轮子？|How many wheels does a BTR-82 have?', ['8|8', '4|4', '6|6'], 0, '八轮驱动。|Eight-wheel drive.'), q('它能渡河吗？|Can it cross rivers?', ['能浮渡|Yes, it floats', '不能|No', '只能飞过去|Only by flying'], 0, '船形车身。|Boat-shaped hull.'), q('它由哪种车改进？|Which vehicle was it improved from?', ['BTR-80|BTR-80', 'M1|M1', '吉普|A jeep'], 0, 'BTR 家族。|The BTR family.')],
      spec: ifv({ L: 7.6, W: 2.9, H: 2.1, wheels: [2.4, 1.0, -0.8, -2.2], r: 0.55, front: 1.8, tl: 1.3, tw: 1.3, th: 0.5, ts: 'round', tx: 0.6, gl: 2.0, camo: green, clear: 0.55 }) },
    { id: 'boxer', n: '“拳师犬”装甲车|Boxer', users: ['de', 'nl', 'au', 'gb'], year: 2009, place: ['德国慕尼黑|Munich, Germany', 48.14, 11.58], wiki: ['Boxer (armoured fighting vehicle)', '拳師犬裝甲車'],
      what: ['德国和荷兰合作的八轮装甲车，车身后半部是可以更换的“任务模块”。', 'An eight-wheeled armoured vehicle built by Germany and the Netherlands; the back half is a swappable "mission module".'], how: ['同一辆底盘换上不同模块，就能变成运兵车、救护车或指挥车。', 'With different modules the same chassis becomes a troop carrier, ambulance or command vehicle.'],
      nums: [['长度|Length', '约 7.9 m|about 7.9 m'], ['重量|Weight', '约 33–38 吨|about 33–38 t'], ['公路速度|Road speed', '约 100 km/h|about 100 km/h']], hist: ['2009 年起交付，澳大利亚和英国也在本国制造。', 'Deliveries began in 2009; Australia and the UK also build it.'],
      facts: [['换一个任务模块大约只需一个小时。', 'Swapping a mission module takes about an hour.'], ['它的救护车型可以躺 7 名伤员。', 'Its ambulance version carries up to 7 patients lying down.']], quiz: [q('拳师犬最特别的设计是什么？|What is special about the Boxer?', ['可以更换任务模块|Swappable mission modules', '会飞|It flies', '没有轮子|No wheels'], 0, '同一底盘不同用途。|One chassis, many roles.'), q('它有几个轮子？|How many wheels?', ['8|8', '4|4', '12|12'], 0, '八轮。|Eight.'), q('哪个大洋洲国家使用它？|Which Oceania country uses it?', ['澳大利亚|Australia', '斐济|Fiji', '萨摩亚|Samoa'], 0, '澳大利亚陆军。|The Australian Army.')],
      spec: ifv({ L: 7.9, W: 3.0, H: 2.4, wheels: [2.6, 1.3, -0.9, -2.2], r: 0.6, front: 1.6, tl: 1.4, tw: 1.4, th: 0.5, tx: 0.3, gl: 1.8, camo: green, clear: 0.6 }) },
    { id: 'patria-amv', n: 'Patria AMV 装甲车|Patria AMV', users: ['pl', 'se'], year: 2004, place: ['芬兰海门林纳|Hämeenlinna, Finland', 61.0, 24.46], wiki: ['Patria AMV', '帕特里亞AMV裝甲車'],
      what: ['芬兰设计的模块化八轮装甲车，波兰生产的型号叫“狼獾”。', 'A modular eight-wheeled armoured vehicle designed in Finland; Poland builds a version called Rosomak.'], how: ['它有运兵、救护、指挥和迫击炮等多种型号，可以在雪地和泥地行驶。', 'It comes in troop carrier, ambulance, command and mortar versions, and copes with snow and mud.'],
      nums: [['长度|Length', '约 7.7 m|about 7.7 m'], ['重量|Weight', '约 16–30 吨|about 16–30 t'], ['公路速度|Road speed', '约 100 km/h|about 100 km/h']], hist: ['2004 年起服役，已生产超过 2,000 辆。', 'In service from 2004, with more than 2,000 built.'],
      facts: [['波兰的“狼獾”曾参加国际维和行动。', 'Poland\'s Rosomaks have served in international missions.'], ['有的型号可以浮渡。', 'Some versions can swim.']], quiz: [q('Patria AMV 来自哪个国家？|Which country designed the Patria AMV?', ['芬兰|Finland', '意大利|Italy', '印度|India'], 0, '在海门林纳生产。|Built in Hämeenlinna.'), q('波兰的型号叫什么？|What is Poland\'s version called?', ['狼獾|Rosomak', '老鹰|Eagle', '熊|Bear'], 0, 'Rosomak。|Rosomak.'), q('它适合在哪里行驶？|Where does it drive well?', ['雪地和泥地|Snow and mud', '只在冰上|Only ice', '只在水下|Only underwater'], 0, '北欧的地形。|Nordic terrain.')],
      spec: ifv({ L: 7.7, W: 2.8, H: 2.3, wheels: [2.5, 1.2, -0.8, -2.1], r: 0.55, front: 1.6, tl: 1.5, tw: 1.5, th: 0.5, tx: 0.2, gl: 2.2, camo: grey, clear: 0.55 }) },
    { id: 'm113', n: 'M113 装甲运兵车|M113', users: ['us', 'th', 'ph', 'sg', 'au', 'br', 'eg', 'il', 'kr'], year: 1960, place: ['美国加州圣何塞|San Jose, California, USA', 37.34, -121.89], wiki: ['M113 armored personnel carrier', 'M113裝甲運兵車'],
      what: ['一种像铝盒子一样的履带式装甲运兵车，是世界上使用最广的装甲车之一。', 'A tracked armoured personnel carrier shaped like an aluminium box, one of the most widely used armoured vehicles in the world.'], how: ['它运送约 11 名士兵，也被改成救护车、指挥车和工程车。很多东南亚国家使用过。', 'It carries about 11 soldiers and has been turned into ambulances, command posts and engineer vehicles. Many Southeast Asian countries have used it.'],
      nums: [['长度|Length', '约 4.9 m|about 4.9 m'], ['重量|Weight', '约 12 吨|about 12 t'], ['载员|People carried', '2 + 11 人|2 + 11']], hist: ['1960 年开始服役，生产了八万辆以上。', 'It entered service in 1960 and more than 80,000 were built.'],
      facts: [['它的车身用铝合金制造，比钢轻。', 'Its body is aluminium, lighter than steel.'], ['它可以浮渡，用履带划水。', 'It can float and paddle with its tracks.']], quiz: [q('M113 车身用什么材料？|What is the M113\'s body made of?', ['铝合金|Aluminium', '木头|Wood', '塑料|Plastic'], 0, '比钢轻。|Lighter than steel.'), q('大约生产了多少辆？|About how many were built?', ['8 万辆以上|Over 80,000', '100 辆|100', '10 辆|10'], 0, '用途非常广。|It is very widespread.'), q('它从哪一年服役？|When did it enter service?', ['1960|1960', '2000|2000', '1910|1910'], 0, '1960 年。|In 1960.')],
      spec: ifv({ L: 4.9, W: 2.7, H: 2.2, n: 5, r: 0.31, front: 1.2, noseH: 0.55, camo: olive, skirt: false }) },
    { id: 'humvee', n: '“悍马”军用越野车|Humvee', users: ['us', 'th', 'ph', 'id', 'eg', 'sa', 'br', 'il', 'ua'], year: 1985, place: ['美国印第安纳州|Indiana, USA', 41.66, -86.18], wiki: ['Humvee', '悍馬車'],
      what: ['一种宽大低矮的四轮驱动军用越野车，有救护、通信和运输等多种型号。', 'A wide, low four-wheel-drive military vehicle with ambulance, radio and cargo versions.'], how: ['悍马在各种地形上运送人员和装备，很多国家也用它在水灾和地震后运送救援物资。', 'The Humvee carries people and equipment over all kinds of ground, and many countries use it to deliver relief after floods and earthquakes.'],
      nums: [['长度|Length', '约 4.6 m|about 4.6 m'], ['宽度|Width', '约 2.2 m|about 2.2 m'], ['涉水深度|Wading depth', '约 0.75 m（加装备可更深）|about 0.75 m (more with a kit)']], hist: ['1985 年开始服役，取代了更早的吉普车，生产了二十多万辆。', 'It entered service in 1985, replacing older jeeps; more than 200,000 were built.'],
      facts: [['它的民用版曾经很受欢迎。', 'A civilian version was once popular.'], ['车身很宽，所以不容易翻倒。', 'Its wide body makes it hard to tip over.']], quiz: [q('悍马取代了什么车？|What did the Humvee replace?', ['老式吉普车|Older jeeps', '坦克|Tanks', '马车|Horse carts'], 0, '二战吉普的后代。|A descendant of WWII jeeps.'), q('它有几个轮子？|How many wheels?', ['4|4', '8|8', '6|6'], 0, '四轮驱动。|Four-wheel drive.'), q('为什么它不容易翻倒？|Why is it hard to tip over?', ['车身很宽|Its body is wide', '很重|It is very heavy only', '有翅膀|It has wings'], 0, '宽轮距。|A wide track.')],
      spec: { L: 4.6, W: 2.2, H: 1.85, clear: 0.42, front: 1.5, rear: 0.1, noseH: 0.62, wheels: [1.65, -1.65], r: 0.45, camo: sand, profile: [[2.3, 1.15], [1.0, 1.3], [0.6, 1.85], [-1.8, 1.85], [-2.3, 1.55], [-2.3, 0.6], [2.2, 0.6]], person: [3.0, 2.2], extra: [function (K, X, b) { [-1, 1].forEach(function (s) { K.box(0.04, 0.45, 0.85, X.glassDark(), [0.62, 1.58, s * 0.5], { p: b, rz: -0.25 }); K.box(0.6, 0.35, 0.03, X.glassDark(), [0.0, 1.6, s * 1.1], { p: b }); }); }] } }
  ];
  armour.forEach(function (a) {
    mk({ id: a.id, room: 'armour', n: a.n, users: a.users, year: a.year, place: a.place, wiki: a.wiki, what: a.what.join('|'), how: a.how.join('|'), nums: a.nums, hist: a.hist.join('|'), facts: a.facts.map(function (f) { return f.join('|'); }), quiz: a.quiz, spec: a.spec, size: a.size });
  });
})();
