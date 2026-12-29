/* Fighters and trainers. Shapes come from H.spec.plane; facts are general public knowledge in "about" figures. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec;
  /* a fighter-shaped spec from a few numbers (metres) */
  function fighter(o) {
    var L = o.L, W = (o.W || L * 0.1) * 1.15, Hb = o.Hb || L * 0.11, y = o.y || 2.0, span = o.span;
    var delta = o.delta, sp = {
      L: L, u: 2, color: o.color || '#9aa3ab', camo: o.camo, radome: o.radome || '#7f878e', vr: 11, rotate: 0.15, bank: 0.45,
      body: { W: W, H: Hb, y: y, nose: o.nose || 0.22, tail: 0.84, tailR: o.tailR || 0.6, sq: 2.8, np: 0.55, chinAt: L * 0.24, sideAt: L * (o.intakeAt || 0.27) },
      canopy: { bubble: true, at: L * (o.cpAt || 0.13), len: L * (o.seats === 2 ? 0.2 : 0.14), h: 0.65, w: W * 0.32, tint: o.tint || '#9db8c9', lift: 0.8 },
      wing: o.wing || (delta ? { le: L * 0.36, c: L * 0.5, tle: L * 0.74, tc: L * 0.08, s: span / 2, y: y - 0.15, t: 0.04 } : { le: L * 0.42, c: L * 0.32, tle: L * 0.6, tc: L * 0.1, s: span / 2, y: y - 0.1, t: 0.045 }),
      intake: o.intake || 'side',
      jets: { r: o.jr || 0.5, z: o.engines === 2 ? [-(o.jz || 0.6), o.jz || 0.6] : [0], len: 2.2, ab: true, y: y },
      gear: { nose: L * 0.24, main: L * 0.56, track: o.track || 3.0, r: 0.42, nr: 0.3, splay: 0.4, legTop: y - Hb * 0.3 }
    };
    if (o.canard) sp.canard = { le: L * 0.25, c: L * 0.1, tle: L * 0.3, tc: L * 0.04, s: o.canard, y: y + 0.05, t: 0.04 };
    if (!delta) sp.ht = { le: L * 0.79, c: L * 0.13, tle: L * 0.9, tc: L * 0.05, s: span * 0.27, y: y - 0.05, dih: o.htDih || -0.15, t: 0.04 };
    if (o.lerx) sp.strake = { le: L * 0.2, c: L * 0.38, tle: L * 0.4, tc: L * 0.22, s: W * 0.85, y: y + 0.02, t: 0.03 };
    var fh = o.H - (y + Hb * 0.3);
    sp.vt = o.fins === 2 ? [-1, 1].map(function (s) { return { le: L * 0.68, c: L * 0.2, tle: L * 0.86, tc: L * 0.07, h: fh / Math.cos(o.cant || 0.35), y0: y + Hb * 0.3, z: s * W * 0.3, cant: -s * (o.cant || 0.35), t: 0.05 }; })
      : [{ le: L * (o.finAt || 0.66), c: L * 0.22, tle: L * 0.86, tc: L * 0.08, h: fh, y0: y + Hb * 0.3, z: 0, t: 0.05 }];
    if (o.extra) sp.extra = o.extra;
    return sp;
  }
  var mk = function (o) { o.kind = 'fly'; o.jet = true; o.room = o.room || 'fighter'; o.e = o.e || '🛩️'; o.size = o.size || o.spec.L / 2 * 1.5 + 3; SP.make(o); };

  mk({ id: 'fa-18', n: 'F/A-18“大黄蜂”战斗机|F/A-18 Hornet',
    what: '一种双发动机多用途战斗机，原本为航空母舰设计，机翼可以折叠。马来西亚皇家空军也使用双座的 F/A-18D。|A twin-engine multirole fighter first designed for aircraft carriers, with wings that fold. The Royal Malaysian Air Force also flies the two-seat F/A-18D.',
    how: '大黄蜂能从航空母舰和陆地机场起降，担任空中巡逻、拦截、侦察和训练等任务。坚固的起落架和尾钩让它能在航母甲板上降落。|The Hornet flies from aircraft carriers and land bases on patrol, interception, reconnaissance and training. Strong landing gear and a tail hook let it land on a carrier deck.',
    nums: [['长度|Length', '约 17 m|about 17 m'], ['翼展|Wingspan', '约 12 m|about 12 m'], ['最大速度|Top speed', '约 1.8 倍音速|about Mach 1.8'], ['发动机|Engines', '2 台涡扇|2 turbofans']],
    ver: 'F/A-18C/D', users: ['us', 'ca', 'es', 'my'], year: 1978, place: ['美国密苏里州圣路易斯|St. Louis, Missouri, USA', 38.75, -90.37],
    hist: '1978 年首飞，1983 年前后开始服役。后来又发展出更大的“超级大黄蜂”。|It first flew in 1978 and entered service around 1983. A larger "Super Hornet" was developed later.',
    facts: ['两片垂直尾翼向外倾斜。|Its two tail fins lean outwards.', '机翼前缘伸向座舱的长条叫“边条”，帮助它在大角度飞行。|The long strips running forward to the cockpit are called LEX and help it fly at high angles.'],
    quiz: [['大黄蜂最初为哪里设计？|Where was the Hornet first designed to fly from?', ['航空母舰|Aircraft carriers', '沙漠|Deserts', '雪地|Snowfields'], 0, '它有尾钩和坚固的起落架。|It has a tail hook and strong landing gear.'], ['它有几片垂直尾翼？|How many tail fins does it have?', ['1|1', '2|2', '3|3'], 1, '两片尾翼向外斜。|Two fins leaning outwards.'], ['它的机翼能做什么，方便停在航母上？|What can its wings do to save space on a carrier?', ['折叠|Fold', '拆下|Come off', '缩小|Shrink'], 0, '翼尖部分向上折。|The outer wings fold up.']],
    wiki: ['McDonnell Douglas F/A-18 Hornet', 'F/A-18黃蜂式戰鬥攻擊機'],
    spec: fighter({ L: 17.1, span: 12.3, H: 4.7, engines: 2, fins: 2, lerx: true, color: '#9aa2a9', W: 1.8, seats: 2, cant: 0.35 }) });

  mk({ id: 'f-35', n: 'F-35“闪电 II”战斗机|F-35 Lightning II',
    what: '一种单发动机的隐身多用途战斗机，外形平滑以减少雷达反射，由多个国家合作研制。|A single-engine stealthy multirole fighter whose smooth shape reflects less radar. Several countries helped develop it.',
    how: 'F-35 有三种型号：常规跑道型、短距起飞和垂直降落型、以及航母型。它用强大的传感器收集信息并分享给其他飞机和舰船。|The F-35 comes in three versions: a normal runway version, one that takes off short and lands vertically, and a carrier version. Its powerful sensors gather information and share it with other aircraft and ships.',
    nums: [['长度|Length', '约 15.7 m|about 15.7 m'], ['翼展|Wingspan', '约 10.7 m|about 10.7 m'], ['最大速度|Top speed', '约 1.6 倍音速|about Mach 1.6'], ['发动机|Engines', '1 台涡扇|1 turbofan']],
    ver: 'F-35A', users: ['us', 'gb', 'it', 'nl', 'au', 'jp', 'kr', 'il', 'pl'], year: 2006, place: ['美国得克萨斯州沃斯堡|Fort Worth, Texas, USA', 32.77, -97.44],
    hist: '2006 年首飞，2015 年起陆续服役，已交付一千架以上。|It first flew in 2006 and entered service from 2015; more than a thousand have been delivered.',
    facts: ['武器放在机身内部的弹舱里，让外形保持平滑。|It carries stores inside its body so its shape stays smooth.', 'B 型可以像直升机一样垂直降落。|The B version can land straight down like a helicopter.'],
    quiz: [['“隐身”外形的目的是什么？|What is a stealthy shape for?', ['减少雷达反射|To reflect less radar', '更好看|To look nicer', '更便宜|To be cheaper'], 0, '平滑倾斜的表面把雷达波反射到别处。|Smooth angled surfaces bounce radar away.'], ['F-35 有几种主要型号？|How many main versions are there?', ['1|1', '3|3', '10|10'], 1, 'A、B、C 三种。|A, B and C.'], ['哪一型能垂直降落？|Which version can land vertically?', ['B 型|The B', 'A 型|The A', '都不能|None'], 0, 'B 型有升力风扇。|The B has a lift fan.']],
    wiki: ['Lockheed Martin F-35 Lightning II', 'F-35閃電II戰鬥機'],
    spec: fighter({ L: 15.7, span: 10.7, H: 4.4, engines: 1, fins: 2, color: '#8e959b', W: 2.2, Hb: 1.5, cant: 0.45, jr: 0.6, tint: '#b39a54', intakeAt: 0.3 }) });

  mk({ id: 'su-30', n: '苏-30 战斗机|Su-30',
    what: '一种大型双座双发动机战斗机，以灵活的机动著称。马来西亚皇家空军使用 Su-30MKM 型。|A large two-seat, twin-engine fighter known for agile manoeuvres. The Royal Malaysian Air Force flies the Su-30MKM.',
    how: '苏-30 航程远、载重大，担任远程巡逻、拦截和多用途任务。部分型号装有前翼（鸭翼）和可转向的尾喷口，能做出特技般的动作。|The Su-30 has long range and carries a lot, for long patrols, interception and many other roles. Some versions have small front wings (canards) and nozzles that can tilt, letting it fly airshow-style moves.',
    nums: [['长度|Length', '约 21.9 m|about 21.9 m'], ['翼展|Wingspan', '约 14.7 m|about 14.7 m'], ['最大速度|Top speed', '约 2 倍音速|about Mach 2'], ['乘员|Crew', '2 人|2']],
    ver: 'Su-30MKM', users: ['ru', 'in', 'my', 'id', 'vn', 'cn'], year: 1989, place: ['俄罗斯茹科夫斯基|Zhukovsky, Russia', 55.6, 38.12],
    hist: '在苏-27 的基础上发展，双座型于 1989 年前后首飞。马来西亚在 2007 年前后接收 Su-30MKM。|Developed from the Su-27, the two-seat version first flew around 1989. Malaysia received its Su-30MKMs around 2007.',
    facts: ['两台发动机之间有一条长长的“尾刺”。|A long "sting" sticks out between its two engines.', '它的翼展比一辆大巴的长度还长。|Its wingspan is longer than a big bus.'],
    quiz: [['苏-30 有几名乘员？|How many crew does a Su-30 have?', ['1|1', '2|2', '4|4'], 1, '前座飞行员，后座武器系统官。|A pilot in front and a systems officer behind.'], ['鸭翼在哪里？|Where are the canards?', ['机翼前面|In front of the wings', '机尾|At the tail', '机腹下|Under the belly'], 0, '小小的前翼在座舱后方。|Small front wings behind the cockpit.'], ['马来西亚的型号叫什么？|What is Malaysia\'s version called?', ['Su-30MKM|Su-30MKM', 'Su-30X|Su-30X', 'MKM-1|MKM-1'], 0, 'M 代表马来西亚。|The M stands for Malaysia.']],
    wiki: ['Sukhoi Su-30', '蘇-30戰鬥機'],
    spec: fighter({ L: 21.9, span: 14.7, H: 6.4, engines: 2, fins: 2, lerx: true, canard: 3.2, color: '#7f8d84', W: 2.2, seats: 2, cant: 0.05, jz: 0.95, jr: 0.6, nose: 0.26, y: 2.4, track: 4.3 }) });

  mk({ id: 'mig-29', n: '米格-29 战斗机|MiG-29',
    what: '一种双发动机的轻型战斗机，进气口在机翼下方，可以在简陋的跑道起降。马来西亚曾在 1995–2017 年间使用。|A light twin-engine fighter with its air intakes under the wings, able to use rough runways. Malaysia flew it from 1995 to 2017.',
    how: '米格-29 主要用于保卫领空和拦截。在粗糙跑道上起飞时，进气口可以关闭，改从机身上方的百叶窗吸气，避免吸进碎石。|The MiG-29 is mainly used to guard airspace and intercept. On rough runways its intakes can close and draw air through louvres on top instead, so it does not swallow stones.',
    nums: [['长度|Length', '约 17.4 m|about 17.4 m'], ['翼展|Wingspan', '约 11.4 m|about 11.4 m'], ['最大速度|Top speed', '约 2.2 倍音速|about Mach 2.2'], ['发动机|Engines', '2 台涡扇|2 turbofans']],
    ver: 'MiG-29', users: ['ru', 'in', 'pl', 'ua', 'kp', 'bd', 'ir', 'eg', 'mm'], year: 1977, place: ['苏联茹科夫斯基|Zhukovsky, USSR', 55.6, 38.12],
    hist: '1977 年首飞，1980 年代初服役，出口到三十多个国家。马来西亚的米格-29N 于 2017 年退役。|First flown in 1977 and in service from the early 1980s, it was exported to more than thirty countries. Malaysia retired its MiG-29Ns in 2017.',
    facts: ['北约给它起的代号是“支点”。|NATO\'s nickname for it is "Fulcrum".', '它常在航展上表演“眼镜蛇”机动。|It often shows off the "Cobra" move at airshows.'],
    quiz: [['米格-29 的进气口在哪里？|Where are the MiG-29\'s intakes?', ['机翼下方|Under the wings', '机鼻|In the nose', '机背|On its back'], 0, '两个进气口在机翼根部下方。|Two intakes sit under the wing roots.'], ['马来西亚使用到哪一年？|Until when did Malaysia fly it?', ['2017|2017', '1990|1990', '至今|Still today'], 0, '2017 年退役。|Retired in 2017.'], ['它有几台发动机？|How many engines?', ['1|1', '2|2', '3|3'], 1, '两台涡扇发动机。|Two turbofans.']],
    wiki: ['Mikoyan MiG-29', '米格-29戰鬥機'],
    spec: fighter({ L: 17.4, span: 11.4, H: 4.7, engines: 2, fins: 2, lerx: true, intake: 'under2', color: '#9aa4ad', W: 2.0, cant: 0.12, jz: 0.85, track: 3.1 }) });

  mk({ id: 'j-10', n: '歼-10 战斗机|J-10',
    what: '中国研制的单发动机多用途战斗机，采用三角翼加前翼（鸭翼）的布局。|A Chinese single-engine multirole fighter with a delta wing and small front wings (canards).',
    how: '歼-10 担任领空巡逻、拦截和多用途任务，也是中国空军“八一”飞行表演队的表演机。|The J-10 flies airspace patrols, interception and many roles, and is the display aircraft of China\'s August 1st aerobatic team.',
    nums: [['长度|Length', '约 16.9 m|about 16.9 m'], ['翼展|Wingspan', '约 9.8 m|about 9.8 m'], ['最大速度|Top speed', '约 1.8 倍音速|about Mach 1.8'], ['发动机|Engines', '1 台涡扇|1 turbofan']],
    ver: 'J-10C', users: ['cn', 'pk'], year: 1998, place: ['中国成都|Chengdu, China', 30.57, 104.07],
    hist: '在成都研制，1998 年首飞，2000 年代初服役。2022 年起巴基斯坦也开始使用。|Developed in Chengdu, it first flew in 1998 and entered service in the early 2000s. Pakistan began flying it in 2022.',
    facts: ['较新的型号用无隔道进气口，外形更平滑。|Newer versions use a bump-shaped intake with no splitter plate.', '三角翼加鸭翼让它很灵活。|The delta wing and canards make it very agile.'],
    quiz: [['歼-10 的机翼是什么形状？|What shape is the J-10\'s wing?', ['三角形|Delta (triangle)', '直的|Straight', '椭圆|Elliptical'], 0, '大三角翼加上小鸭翼。|A big delta with small canards.'], ['它在哪个城市研制？|Which city developed it?', ['成都|Chengdu', '上海|Shanghai', '广州|Guangzhou'], 0, '成都的飞机设计所研制。|An aircraft institute in Chengdu.'], ['哪个国家也使用它？|Which other country flies it?', ['巴基斯坦|Pakistan', '巴西|Brazil', '加拿大|Canada'], 0, '2022 年起服役。|Since 2022.']],
    wiki: ['Chengdu J-10', '殲-10戰鬥機'],
    spec: fighter({ L: 16.9, span: 9.8, H: 5.4, engines: 1, fins: 1, delta: true, canard: 2.0, intake: 'chin', color: '#a3abb2', W: 1.6, Hb: 1.5, jr: 0.55 }) });

  mk({ id: 'rafale', n: '“阵风”战斗机|Rafale',
    what: '法国的双发动机多用途战斗机，三角翼加上靠得很近的前翼，可以在陆地和航母上使用。|A French twin-engine multirole fighter with a delta wing and close-coupled canards, flown from land bases and aircraft carriers.',
    how: '“阵风”被设计成一种飞机完成多种任务：空中巡逻、侦察、对地任务和核威慑。海军型可以在航母上起降。|The Rafale was designed so one aircraft could do many jobs: air patrol, reconnaissance, ground missions and nuclear deterrence. The navy version uses aircraft carriers.',
    nums: [['长度|Length', '约 15.3 m|about 15.3 m'], ['翼展|Wingspan', '约 10.9 m|about 10.9 m'], ['最大速度|Top speed', '约 1.8 倍音速|about Mach 1.8'], ['发动机|Engines', '2 台涡扇|2 turbofans']],
    ver: 'Rafale C', users: ['fr', 'in', 'eg'], year: 1986, place: ['法国伊斯特尔|Istres, France', 43.52, 4.92],
    hist: '验证机于 1986 年首飞，2001 年起在法国海军、2006 年起在空军服役，后来出口到多个国家。|A demonstrator first flew in 1986. It entered French navy service in 2001 and air force service in 2006, and was later exported.',
    facts: ['“Rafale”在法语里是“一阵狂风”的意思。|"Rafale" means "gust of wind" in French.', '印度尼西亚也订购了阵风。|Indonesia has also ordered the Rafale.'],
    quiz: [['“阵风”是哪个国家的飞机？|Which country makes the Rafale?', ['法国|France', '意大利|Italy', '瑞典|Sweden'], 0, '由法国公司研制。|A French company makes it.'], ['它的名字是什么意思？|What does its name mean?', ['一阵狂风|A gust of wind', '老鹰|An eagle', '闪电|Lightning'], 0, '法语 rafale。|French rafale.'], ['它能在哪里起降？|Where can it operate from?', ['陆地和航母|Land and aircraft carriers', '只能水面|Only water', '只能雪地|Only snow'], 0, '海军型在航母上使用。|The navy version flies from carriers.']],
    wiki: ['Dassault Rafale', '飆風戰鬥機'],
    spec: fighter({ L: 15.3, span: 10.9, H: 5.3, engines: 2, fins: 1, delta: true, canard: 2.4, color: '#7d878f', W: 1.9, jz: 0.5, jr: 0.48 }) });

  mk({ id: 'typhoon', n: '“台风”战斗机|Eurofighter Typhoon',
    what: '英国、德国、意大利和西班牙合作研制的双发动机三角翼战斗机，机头前方有鸭翼。|A twin-engine delta-wing fighter built together by the UK, Germany, Italy and Spain, with canards near the nose.',
    how: '台风主要用于防空和多用途任务，常在欧洲执行空中巡逻，也参加国际联合演习和航展。|The Typhoon is mainly used for air defence and many other roles, often flying air patrols in Europe and joining international exercises and airshows.',
    nums: [['长度|Length', '约 16 m|about 16 m'], ['翼展|Wingspan', '约 11 m|about 11 m'], ['最大速度|Top speed', '约 2 倍音速|about Mach 2'], ['发动机|Engines', '2 台涡扇|2 turbofans']],
    ver: 'Typhoon', users: ['gb', 'de', 'it', 'es', 'sa'], year: 1994, place: ['德国曼兴|Manching, Germany', 48.72, 11.53],
    hist: '1994 年在德国首飞，2003 年起服役，由四个国家共同生产。|It first flew in Germany in 1994 and entered service from 2003, built jointly by four countries.',
    facts: ['进气口在机身下方，像一个笑脸。|Its intake sits under the body, a bit like a smile.', '它不用加力燃烧也能保持超音速一段时间。|It can stay supersonic for a while without afterburner.'],
    quiz: [['台风由几个国家合作？|How many countries built the Typhoon together?', ['2|2', '4|4', '10|10'], 1, '英国、德国、意大利、西班牙。|UK, Germany, Italy and Spain.'], ['鸭翼在哪里？|Where are its canards?', ['座舱附近|Near the cockpit', '机尾|At the tail', '翼尖|On the wing tips'], 0, '机头后面的小翼。|Small wings behind the nose.'], ['它的进气口在哪？|Where is its intake?', ['机身下方|Under the body', '机背|On top', '机翼上|On the wings'], 0, '在机身下方。|Under the fuselage.']],
    wiki: ['Eurofighter Typhoon', '颱風戰鬥機'],
    spec: fighter({ L: 16, span: 11, H: 5.3, engines: 2, fins: 1, delta: true, canard: 2.2, intake: 'chin', color: '#98a1a8', W: 1.8, jz: 0.5 }) });

  mk({ id: 'gripen', n: '“鹰狮”战斗机|JAS 39 Gripen',
    what: '瑞典研制的单发动机轻型战斗机，三角翼加鸭翼，可以在普通公路上起降。|A light single-engine Swedish fighter with a delta wing and canards, able to use ordinary roads as runways.',
    how: '鹰狮设计得容易维护：少数技术人员就能在路边为它加油和检查。它担任防空、侦察和多用途任务。泰国皇家空军也使用它。|The Gripen is easy to look after: a small team can refuel and check it at the roadside. It flies air defence, reconnaissance and many other roles. The Royal Thai Air Force flies it too.',
    nums: [['长度|Length', '约 14.1 m|about 14.1 m'], ['翼展|Wingspan', '约 8.4 m|about 8.4 m'], ['最大速度|Top speed', '约 2 倍音速|about Mach 2'], ['起降距离|Runway needed', '约 500 m|about 500 m']],
    ver: 'Gripen C', users: ['se', 'th', 'br'], year: 1988, place: ['瑞典林雪平|Linköping, Sweden', 58.41, 15.62],
    hist: '1988 年在瑞典林雪平首飞，1997 年前后服役。新一代 E 型也由巴西使用。|It first flew at Linköping, Sweden, in 1988 and entered service around 1997. The newer E version is also flown by Brazil.',
    facts: ['名字 Gripen 指的是传说中的狮鹫。|Gripen means griffin, a creature from legends.', '瑞典把公路当作备用跑道。|Sweden uses roads as spare runways.'],
    quiz: [['鹰狮可以在哪里起降？|Where can a Gripen take off from?', ['普通公路|Ordinary roads', '只能航母|Only carriers', '水面|Water'], 0, '只需要大约 500 米。|It needs about 500 m.'], ['哪个东盟国家使用它？|Which ASEAN country flies it?', ['泰国|Thailand', '越南|Viet Nam', '老挝|Laos'], 0, '泰国皇家空军。|The Royal Thai Air Force.'], ['它有几台发动机？|How many engines?', ['1|1', '2|2', '4|4'], 0, '一台涡扇。|One turbofan.']],
    wiki: ['Saab JAS 39 Gripen', 'JAS 39獅鷲戰鬥機'],
    spec: fighter({ L: 14.1, span: 8.4, H: 4.5, engines: 1, fins: 1, delta: true, canard: 1.9, color: '#9ba4ab', W: 1.5, jr: 0.45 }) });

  mk({ id: 'fa-50', n: 'FA-50 轻型战斗机|FA-50',
    what: '韩国研制的轻型战斗机，由 T-50 超音速教练机发展而来。菲律宾、泰国、印尼和波兰都使用这一家族，马来西亚也已订购。|A South Korean light fighter developed from the T-50 supersonic trainer. The Philippines, Thailand, Indonesia and Poland fly the family, and Malaysia has ordered it.',
    how: '这一家族先用来训练飞行员驾驶喷气战斗机，FA-50 型再加上雷达，能担任巡逻和轻型战斗机任务。|The family first trains pilots to fly jet fighters, and the FA-50 adds a radar so it can fly patrols and light fighter missions.',
    nums: [['长度|Length', '约 13.1 m|about 13.1 m'], ['翼展|Wingspan', '约 9.5 m|about 9.5 m'], ['最大速度|Top speed', '约 1.5 倍音速|about Mach 1.5'], ['乘员|Crew', '1–2 人|1–2']],
    ver: 'FA-50', users: ['kr', 'ph', 'th', 'id', 'pl'], year: 2002, place: ['韩国泗川|Sacheon, South Korea', 35.09, 128.07],
    hist: 'T-50 于 2002 年首飞，FA-50 于 2011 年前后首飞。马来西亚在 2023 年订购了 FA-50。|The T-50 first flew in 2002 and the FA-50 around 2011. Malaysia ordered FA-50s in 2023.',
    facts: ['韩国空军“黑鹰”飞行表演队使用 T-50 的表演型。|South Korea\'s Black Eagles aerobatic team flies a display version of the T-50.', '它和 F-16 外形有点像，因为有美国公司参与设计。|It looks a bit like an F-16, as a US company helped design it.'],
    quiz: [['FA-50 是从什么飞机发展来的？|What was the FA-50 developed from?', ['T-50 教练机|The T-50 trainer', '直升机|A helicopter', '客机|An airliner'], 0, '先有教练机，再有战斗型。|The trainer came first.'], ['它来自哪个国家？|Which country builds it?', ['韩国|South Korea', '日本|Japan', '印度|India'], 0, '在韩国泗川制造。|Built at Sacheon.'], ['哪个国家在 2023 年订购？|Which country ordered it in 2023?', ['马来西亚|Malaysia', '新西兰|New Zealand', '加拿大|Canada'], 0, '马来西亚订购了 FA-50。|Malaysia ordered FA-50s.']],
    wiki: ['KAI T-50 Golden Eagle', 'T-50金鷹教練機'],
    spec: fighter({ L: 13.1, span: 9.5, H: 4.8, engines: 1, fins: 1, lerx: true, color: '#a2aab1', W: 1.4, seats: 2, jr: 0.42, track: 2.3 }) });

  mk({ id: 'tejas', n: '“光辉”战斗机|HAL Tejas',
    what: '印度研制的轻型单发动机战斗机，采用无尾的复合三角翼，是世界上最小的超音速战斗机之一。|A light single-engine Indian fighter with a tailless compound-delta wing, one of the smallest supersonic fighters.',
    how: '光辉主要用于防空和近距离支援，也有海军和双座教练的型号。机体大量使用复合材料，比较轻。|The Tejas is mainly used for air defence and close support, with navy and two-seat trainer versions. Much of its structure is light composite material.',
    nums: [['长度|Length', '约 13.2 m|about 13.2 m'], ['翼展|Wingspan', '约 8.2 m|about 8.2 m'], ['最大速度|Top speed', '约 1.6 倍音速|about Mach 1.6'], ['发动机|Engines', '1 台涡扇|1 turbofan']],
    ver: 'Tejas Mk1', users: ['in'], year: 2001, place: ['印度班加罗尔|Bengaluru, India', 12.95, 77.67],
    hist: '2001 年在班加罗尔首飞，2015 年前后正式服役。|It first flew at Bengaluru in 2001 and entered service around 2015.',
    facts: ['“Tejas”在梵语里是“光辉”的意思。|"Tejas" means "radiance" in Sanskrit.', '它没有水平尾翼，只有大三角翼。|It has no tailplane, only a big delta wing.'],
    quiz: [['光辉有水平尾翼吗？|Does the Tejas have a tailplane?', ['没有|No', '有两个|Two', '有四个|Four'], 0, '无尾三角翼。|A tailless delta.'], ['它在哪个国家研制？|Which country built it?', ['印度|India', '泰国|Thailand', '埃及|Egypt'], 0, '在班加罗尔研制。|Developed in Bengaluru.'], ['复合材料让飞机怎样？|What do composites do for it?', ['更轻|Make it lighter', '更重|Make it heavier', '更吵|Make it louder'], 0, '复合材料又轻又坚固。|They are light and strong.']],
    wiki: ['HAL Tejas', '光輝戰鬥機'],
    spec: fighter({ L: 13.2, span: 8.2, H: 4.4, engines: 1, fins: 1, delta: true, color: '#a9b0b6', W: 1.4, jr: 0.45 }) });

  mk({ id: 'hawk', n: '“鹰”式教练机|BAE Hawk', room: 'fighter', e: '🛩️',
    what: '英国的单发动机喷气教练机，前后两个座位，很多国家用它训练飞行员。马来西亚皇家空军也使用。|A British single-engine jet trainer with two seats, one behind the other, used by many countries to train pilots. The Royal Malaysian Air Force flies it too.',
    how: '学员坐在前座，教官坐在后座。鹰式飞机速度低于音速，适合学习喷气机飞行、编队和特技。英国皇家空军“红箭”飞行表演队也用它。|The student sits in front and the instructor behind. The Hawk flies below the speed of sound and is used to learn jet flying, formation and aerobatics. The UK\'s Red Arrows display team flies it.',
    nums: [['长度|Length', '约 12 m|about 12 m'], ['翼展|Wingspan', '约 9.4 m|about 9.4 m'], ['最大速度|Top speed', '约 1,000 km/h|about 1,000 km/h'], ['乘员|Crew', '2 人|2']],
    ver: 'Hawk 100', users: ['gb', 'my', 'in', 'au', 'sa', 'id'], year: 1974, place: ['英国邓斯福尔德|Dunsfold, UK', 51.12, -0.54],
    hist: '1974 年首飞，1976 年起在英国服役，已出口到近二十个国家。|It first flew in 1974 and entered UK service in 1976, and has been exported to nearly twenty countries.',
    facts: ['“红箭”表演队用它拉出彩色烟雾。|The Red Arrows trail coloured smoke from Hawks.', '它已经训练了好几代喷气机飞行员。|It has trained several generations of jet pilots.'],
    quiz: [['鹰式主要用来做什么？|What is the Hawk mainly for?', ['训练飞行员|Training pilots', '运货|Carrying cargo', '救火|Fighting fires'], 0, '它是喷气教练机。|It is a jet trainer.'], ['教官坐在哪里？|Where does the instructor sit?', ['后座|In the back seat', '机翼上|On the wing', '地面|On the ground'], 0, '前后串列座位。|Seats are one behind the other.'], ['哪个表演队用鹰式？|Which display team flies the Hawk?', ['红箭|Red Arrows', '蓝天使|Blue Angels', '八一|August 1st'], 0, '英国皇家空军红箭。|The RAF Red Arrows.']],
    wiki: ['BAE Systems Hawk', '鷹式教練機'],
    spec: (function () { var s = fighter({ L: 12, span: 9.4, H: 4.0, engines: 1, fins: 1, color: '#c8ccd0', W: 1.3, seats: 2, nose: 0.2, jr: 0.35, track: 3.3, y: 1.8 }); s.jets.ab = false; s.wing = { le: 4.8, c: 3.2, tle: 6.4, tc: 1.3, s: 4.7, y: 1.4, t: 0.1, dih: 0.3 }; s.body.sideAt = 3.4; s.vr = 8; return s; })() });
})();
