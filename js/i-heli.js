/* Helicopters, built from H.spec.heli. */
(function () {
  'use strict';
  var H = window.H360, SP = H.spec;
  var q = function (a, b, c, d) { return [a, b, c, d]; };
  var mk = function (o) { o.kind = 'heli'; o.room = 'heli'; o.e = '🚁'; o.size = o.size || Math.max(o.spec.L, o.spec.R * 2) / 2 * 1.4 + 3; SP.make(o); };

  mk({ id: 'ch-47', n: 'CH-47“支奴干”直升机|CH-47 Chinook',
    what: '一种有前后两副旋翼的重型运输直升机，能吊运车辆和大炮，也能运送三十多名乘员。|A heavy transport helicopter with two rotors, one at each end. It can lift vehicles under it and carry more than thirty people.',
    how: '两副旋翼朝相反方向转，所以不需要尾桨。它常用来运送物资、吊运重物、在洪水和地震后救援，也能把货物运到山上。新加坡和多个国家都在使用。|The two rotors turn in opposite directions, so no tail rotor is needed. It carries supplies, lifts heavy loads under it, rescues people after floods and earthquakes, and takes cargo up mountains. Singapore and many other countries fly it.',
    nums: [['机身长度|Body length', '约 16 m|about 16 m'], ['旋翼直径|Rotor diameter', '约 18.3 m|about 18.3 m'], ['最大速度|Top speed', '约 300 km/h|about 300 km/h'], ['载重|Payload', '约 10 吨|about 10 t']],
    ver: 'CH-47F', users: ['us', 'gb', 'au', 'jp', 'kr', 'in', 'it', 'es', 'nl', 'ca', 'sg', 'eg'], year: 1961, place: ['美国宾夕法尼亚州|Pennsylvania, USA', 39.87, -75.3],
    hist: '1961 年首飞，1962 年起服役，经过多次改进，至今仍在生产。|It first flew in 1961 and entered service in 1962. Improved many times, it is still in production.',
    facts: ['两副旋翼的桨叶会交错经过，但设计好了不会相碰。|The blades of the two rotors pass between each other, timed so they never touch.', '机腹下有三个吊钩，可以吊运重物。|It has three hooks under its belly for lifting loads.'],
    quiz: [q('支奴干为什么不需要尾桨？|Why doesn\'t the Chinook need a tail rotor?', ['两副旋翼反向转动|Its two rotors turn opposite ways', '它太重|It is too heavy', '它不会转|It cannot turn'], 0, '两副旋翼的扭力互相抵消。|The turning forces cancel out.'), q('它有几副主旋翼？|How many main rotors does it have?', ['1|1', '2|2', '4|4'], 1, '前后各一副。|One at each end.'), q('机腹下的吊钩有什么用？|What are the hooks under the belly for?', ['吊运重物|Lifting heavy loads', '挂衣服|Hanging clothes', '钓鱼|Fishing'], 0, '可以吊起车辆或物资。|They lift vehicles or supplies.')],
    wiki: ['Boeing CH-47 Chinook', 'CH-47契努克直升機'],
    spec: { L: 15.9, u: 2, color: '#5a6346', W: 3.8, H: 3.6, y: 2.4, box: true, tandem: [2.2, 14.0], R: 9.15, n: 3, chord: 0.8, wheels: [[3.2, 1.6, 0.45], [11.5, 1.7, 0.5]], person: null } });

  mk({ id: 'ah-64', n: 'AH-64“阿帕奇”直升机|AH-64 Apache',
    what: '一种双座攻击直升机，两名乘员前后坐，机鼻装有传感器，两侧有短翼。|A two-seat attack helicopter. The crew sit one behind the other, with sensors in the nose and short wings on the sides.',
    how: '攻击直升机用来支援地面部队、侦察和护送其他直升机。它的传感器在夜间和恶劣天气下也能观察。印度尼西亚陆军也使用它。|Attack helicopters support ground forces, scout ahead and escort other helicopters. Its sensors can see at night and in bad weather. The Indonesian Army flies it too.',
    nums: [['机身长度|Body length', '约 15.5 m|about 15.5 m'], ['旋翼直径|Rotor diameter', '约 14.6 m|about 14.6 m'], ['最大速度|Top speed', '约 290 km/h|about 290 km/h'], ['乘员|Crew', '2 人|2']],
    ver: 'AH-64E', users: ['us', 'gb', 'nl', 'il', 'eg', 'sa', 'jp', 'kr', 'in', 'id'], year: 1975, place: ['美国加利福尼亚州|California, USA', 33.1, -117.28],
    hist: '原型机于 1975 年首飞，1986 年前后服役，新的 E 型称为“守护者”。|The prototype first flew in 1975 and it entered service around 1986. The newer E version is called the "Guardian".',
    facts: ['前座是副驾驶兼射手，后座是飞行员，后座比较高。|The front seat is the co-pilot and the pilot sits behind, higher up.', '有的型号在旋翼顶上装了一个圆形雷达。|Some have a round radar on top of the rotor.'],
    quiz: [q('阿帕奇的两名乘员怎样坐？|How do the Apache\'s two crew sit?', ['一前一后|One behind the other', '并排|Side by side', '背靠背|Back to back'], 0, '串列座位让机身很窄。|Tandem seats keep it narrow.'), q('哪个东盟国家使用阿帕奇？|Which ASEAN country flies the Apache?', ['印度尼西亚|Indonesia', '老挝|Laos', '文莱|Brunei'], 0, '印尼陆军。|The Indonesian Army.'), q('机鼻里的传感器有什么好处？|What do the nose sensors help with?', ['夜间和恶劣天气下观察|Seeing at night and in bad weather', '煮饭|Cooking', '唱歌|Singing'], 0, '包括热像摄像机。|They include heat cameras.')],
    wiki: ['Boeing AH-64 Apache', 'AH-64阿帕契直升機'],
    spec: { L: 15.5, u: 2, color: '#4b5440', W: 1.6, H: 2.4, y: 1.8, cab: 0.42, boom: 0.42, R: 7.3, n: 4, chord: 0.53, tandemSeat: true, stubs: true, tr: 1.4, fin: 2.2, wheels: [[3.8, 1.0, 0.4]], extra: [function (K, X, b, P, m) { X.wheel(m(0.25), m(0.15), [P(14.4), m(0.25), 0], { p: b }); }] } });

  mk({ id: 'mi-17', n: '米-17 直升机|Mi-17',
    what: '俄罗斯设计的中型运输直升机，是世界上生产最多的直升机家族之一，五叶主旋翼。|A Russian-designed medium transport helicopter, part of one of the most-built helicopter families, with a five-blade main rotor.',
    how: '米-17 运送人员和货物，也用于搜救、消防和医疗后送，很多国家用它在山区和偏远地区救援。泰国、越南和印尼都使用它。|The Mi-17 carries people and cargo and is used for search and rescue, firefighting and flying patients. Many countries use it for rescues in mountains and remote areas, including Thailand, Viet Nam and Indonesia.',
    nums: [['机身长度|Body length', '约 18.4 m|about 18.4 m'], ['旋翼直径|Rotor diameter', '约 21.3 m|about 21.3 m'], ['最大速度|Top speed', '约 250 km/h|about 250 km/h'], ['乘员|People carried', '约 24–30 人|about 24–30']],
    ver: 'Mi-17', users: ['ru', 'in', 'cn', 'id', 'th', 'vn', 'mm', 'pk', 'eg'], year: 1961, place: ['苏联莫斯科|Moscow, USSR', 55.75, 37.62],
    hist: '米-8 于 1961 年首飞，改进的米-17 于 1975 年首飞。整个家族生产了一万七千架以上。|The Mi-8 first flew in 1961 and the improved Mi-17 in 1975. More than 17,000 of the family have been built.',
    facts: ['米-17 的尾桨在机尾左侧，米-8 的在右侧。|The Mi-17\'s tail rotor is on the left side; the Mi-8\'s is on the right.', '机尾有一对蚌壳式舱门，方便装货。|Clamshell doors at the back make loading easy.'],
    quiz: [q('米-17 主旋翼有几片桨叶？|How many main rotor blades does a Mi-17 have?', ['5|5', '2|2', '8|8'], 0, '五叶主旋翼。|Five blades.'), q('米-8 家族大约生产了多少架？|About how many of the Mi-8 family were built?', ['1 万 7 千架以上|Over 17,000', '100 架|100', '10 架|10'], 0, '是生产最多的直升机之一。|One of the most-built helicopters.'), q('它常用来做什么？|What is it often used for?', ['运输和救援|Transport and rescue', '潜水|Diving', '发射卫星|Launching satellites'], 0, '能在偏远地区降落。|It can land in remote places.')],
    wiki: ['Mil Mi-17', '米-17直升機'],
    spec: { L: 18.4, u: 2, color: '#6a7357', W: 2.5, H: 3.0, y: 2.3, cab: 0.55, boom: 0.4, R: 10.65, n: 5, chord: 0.52, tr: 1.9, tn: 3, fin: 2.4, stab: 1.4, wheels: [[2.4, 0.9, 0.35], [8.0, 1.9, 0.45]] } });

  mk({ id: 'ka-52', n: '卡-52“短吻鳄”直升机|Ka-52 Alligator',
    what: '一种有上下两副同轴旋翼的双座攻击侦察直升机，两名乘员并排坐。|A two-seat attack and reconnaissance helicopter with two rotors stacked on one mast. The crew sit side by side.',
    how: '两副旋翼一上一下，朝相反方向转，所以不需要尾桨，机尾可以更短。它用于侦察和支援地面部队。|The two stacked rotors turn opposite ways, so it needs no tail rotor and has a short tail. It is used for scouting and supporting ground forces.',
    nums: [['机身长度|Body length', '约 13.5 m|about 13.5 m'], ['旋翼直径|Rotor diameter', '约 14.5 m|about 14.5 m'], ['最大速度|Top speed', '约 300 km/h|about 300 km/h'], ['乘员|Crew', '2 人|2']],
    users: ['ru', 'eg'], year: 1997, place: ['俄罗斯莫斯科州|Moscow region, Russia', 55.75, 37.9],
    hist: '在单座的卡-50 基础上改为双座，1997 年首飞，2011 年前后服役。|Developed from the single-seat Ka-50 as a two-seater, it first flew in 1997 and entered service around 2011.',
    facts: ['同轴旋翼是卡莫夫设计局的特色。|Coaxial rotors are a hallmark of the Kamov design bureau.', '它装有弹射座椅，弹射前会先抛掉旋翼桨叶。|It has ejection seats; the rotor blades are thrown off first.'],
    quiz: [q('卡-52 有几副主旋翼？|How many main rotors does the Ka-52 have?', ['2 副，上下叠在一起|2, stacked', '1|1', '4|4'], 0, '同轴反转旋翼。|Coaxial rotors.'), q('它需要尾桨吗？|Does it need a tail rotor?', ['不需要|No', '需要两个|Two', '需要一个|One'], 0, '两副旋翼的扭力互相抵消。|The rotors cancel each other\'s turning force.'), q('两名乘员怎样坐？|How do its two crew sit?', ['并排|Side by side', '一前一后|One behind the other', '一上一下|One above the other'], 0, '并排座椅。|Side-by-side seats.')],
    wiki: ['Kamov Ka-52', '卡-52直升機'],
    spec: { L: 13.5, u: 2, color: '#5a6152', W: 2.0, H: 2.6, y: 1.9, cab: 0.4, boom: 0.45, R: 7.25, n: 3, chord: 0.5, coax: true, stubs: true, fin: 2.0, wheels: [[2.4, 0.8, 0.35], [5.4, 1.4, 0.4]] } });

  mk({ id: 'tiger', n: '“虎”式直升机|Eurocopter Tiger',
    what: '法国和德国合作研制的双座攻击侦察直升机，机身很窄，两名乘员前后坐。|A two-seat attack and reconnaissance helicopter built by France and Germany together, with a narrow body and the crew one behind the other.',
    how: '“虎”式用于侦察、护航和支援地面部队，大量使用复合材料，比较轻巧。|The Tiger is used for scouting, escort and supporting ground forces. Much of it is made of light composites.',
    nums: [['机身长度|Body length', '约 14 m|about 14 m'], ['旋翼直径|Rotor diameter', '约 13 m|about 13 m'], ['最大速度|Top speed', '约 290 km/h|about 290 km/h'], ['乘员|Crew', '2 人|2']],
    users: ['fr', 'de', 'es'], year: 1991, place: ['法国马里尼亚讷|Marignane, France', 43.44, 5.21],
    hist: '1991 年首飞，2000 年代中期服役。|It first flew in 1991 and entered service in the mid-2000s.',
    facts: ['它的机身 80% 左右由复合材料制成。|Around 80% of its structure is composite.', '它出现在一部法国电影的飞行镜头里。|It has starred in flying scenes of a French film.'],
    quiz: [q('“虎”式由哪两个国家合作？|Which two countries built the Tiger?', ['法国和德国|France and Germany', '日本和韩国|Japan and Korea', '巴西和智利|Brazil and Chile'], 0, '两国合作研制。|A joint project.'), q('复合材料让它怎样？|What do composites do for it?', ['更轻|Lighter', '更重|Heavier', '会漂浮|Float'], 0, '又轻又坚固。|Light and strong.'), q('乘员怎样坐？|How do the crew sit?', ['一前一后|One behind the other', '并排|Side by side', '只有一人|Only one'], 0, '串列座位。|Tandem seats.')],
    wiki: ['Eurocopter Tiger', '虎式直升機'],
    spec: { L: 14.1, u: 2, color: '#4f5a4a', W: 1.3, H: 2.1, y: 1.6, cab: 0.4, boom: 0.38, R: 6.5, n: 4, chord: 0.5, tandemSeat: true, stubs: true, tr: 1.35, fin: 1.9, wheels: [[3.0, 0.9, 0.33], [12.4, 0, 0.22]] } });

  mk({ id: 'nh90', n: 'NH90 直升机|NH90',
    what: '欧洲多国合作研制的中型多用途直升机，有陆军运输型和海军型两大类。|A medium multi-role helicopter built by several European countries, in army transport and navy versions.',
    how: 'NH90 运送约 20 名人员，也用于搜救、医疗后送和海上巡逻。海军型可以在军舰上起降。|The NH90 carries about 20 people and is used for search and rescue, flying patients and maritime patrol. The navy version operates from ships.',
    nums: [['机身长度|Body length', '约 16 m|about 16 m'], ['旋翼直径|Rotor diameter', '约 16.3 m|about 16.3 m'], ['最大速度|Top speed', '约 300 km/h|about 300 km/h'], ['乘员|People carried', '约 20 人|about 20']],
    users: ['fr', 'de', 'it', 'nl', 'es', 'se', 'nz'], year: 1995, place: ['法国马里尼亚讷|Marignane, France', 43.44, 5.21],
    hist: '1995 年首飞，2006 年前后开始交付。|It first flew in 1995 and deliveries began around 2006.',
    facts: ['它是最早使用电传操纵的直升机之一。|It was one of the first helicopters to fly by wire.', '机尾后面有一个可以放下的坡道。|It has a ramp at the back that lowers.'],
    quiz: [q('NH90 有哪两大类型？|What are NH90\'s two main types?', ['陆军和海军|Army and navy', '红和蓝|Red and blue', '大和小|Big and small'], 0, '运输型和海军型。|Transport and naval versions.'), q('它大约能载多少人？|About how many people can it carry?', ['20|20', '2|2', '200|200'], 0, '约 20 人。|About 20.'), q('海军型可以在哪里起降？|Where can the navy version land?', ['军舰上|On ships', '树上|In trees', '水下|Underwater'], 0, '舰尾的直升机甲板。|On a ship\'s helicopter deck.')],
    wiki: ['NHIndustries NH90', 'NH90直升機'],
    spec: { L: 16.1, u: 2, color: '#5d6650', W: 2.6, H: 2.8, y: 2.2, cab: 0.55, boom: 0.42, R: 8.15, n: 4, chord: 0.6, tr: 1.6, fin: 2.4, wheels: [[2.6, 0.8, 0.35], [8.5, 1.6, 0.42]] } });

  mk({ id: 'h225m', n: 'H225M“狞猫”直升机|H225M Caracal',
    what: '欧洲的双发中型运输直升机，五叶主旋翼。马来西亚皇家空军使用的 EC725 就是这一型号。|A European twin-engine medium transport helicopter with a five-blade main rotor. The Royal Malaysian Air Force flies it as the EC725.',
    how: 'H225M 主要用于搜索救援、运输人员和医疗后送，能在恶劣天气和夜间飞行，可以空中加油。马来西亚常用它在水灾中救援。|The H225M is mainly used for search and rescue, carrying people and flying patients. It can fly at night and in bad weather and can be refuelled in flight. Malaysia often uses it for flood rescues.',
    nums: [['机身长度|Body length', '约 16.8 m|about 16.8 m'], ['旋翼直径|Rotor diameter', '约 16.2 m|about 16.2 m'], ['最大速度|Top speed', '约 320 km/h|about 320 km/h'], ['乘员|People carried', '约 28 人|about 28']],
    ver: 'H225M / EC725', users: ['fr', 'br', 'id', 'my', 'th', 'sg'], year: 2000, place: ['法国马里尼亚讷|Marignane, France', 43.44, 5.21],
    hist: 'EC725 于 2000 年首飞，在“超级美洲豹”家族基础上发展。马来西亚在 2012 年前后接收。|The EC725 first flew in 2000, developed from the Super Puma family. Malaysia received its aircraft around 2012.',
    facts: ['它的名字 Caracal 是一种非洲野猫。|Caracal is the name of an African wild cat.', '起落架可以收起，减少阻力。|Its landing gear retracts to cut drag.'],
    quiz: [q('H225M 主旋翼有几片桨叶？|How many main rotor blades?', ['5|5', '3|3', '7|7'], 0, '五叶主旋翼。|Five blades.'), q('马来西亚用它做什么？|What does Malaysia use it for?', ['搜救，例如水灾救援|Search and rescue, such as in floods', '耕田|Farming', '送信|Delivering mail'], 0, '水灾时常出动。|It often flies in floods.'), q('Caracal 是什么动物？|What animal is a caracal?', ['野猫|A wild cat', '鸟|A bird', '鱼|A fish'], 0, '一种非洲和亚洲的野猫。|A wild cat of Africa and Asia.')],
    wiki: ['Eurocopter EC725', 'EC725直升機'],
    spec: { L: 16.8, u: 2, color: '#5c6a52', W: 2.4, H: 2.7, y: 2.2, cab: 0.55, boom: 0.42, R: 8.1, n: 5, chord: 0.6, tr: 1.6, fin: 2.4, wheels: [[2.2, 0.7, 0.33], [8.2, 1.5, 0.42]] } });

  mk({ id: 'aw139', n: 'AW139 直升机|AW139',
    what: '意大利设计的双发中型直升机，军方、警察、海上执法和救援机构都广泛使用。马来西亚皇家空军也有。|An Italian-designed twin-engine medium helicopter widely used by armed forces, police, coast guards and rescue services. The Royal Malaysian Air Force has it too.',
    how: 'AW139 常用于搜救、医疗后送、海上巡逻和要员运输。它速度快、座舱宽敞，可以载约 15 人。|The AW139 is often used for search and rescue, flying patients, maritime patrol and carrying officials. It is fast and roomy, seating about 15.',
    nums: [['机身长度|Body length', '约 13.8 m|about 13.8 m'], ['旋翼直径|Rotor diameter', '约 13.8 m|about 13.8 m'], ['最大速度|Top speed', '约 310 km/h|about 310 km/h'], ['乘员|People carried', '约 15 人|about 15']],
    users: ['my', 'th', 'ph', 'it'], year: 2001, place: ['意大利韦尔贾泰|Vergiate, Italy', 45.72, 8.7],
    hist: '2001 年首飞，2003 年起交付，已生产一千多架。|It first flew in 2001 and deliveries began in 2003; more than a thousand have been built.',
    facts: ['它有五叶主旋翼和四叶尾桨。|It has a five-blade main rotor and a four-blade tail rotor.', '很多国家的海岸警卫队用它救援海上遇险的人。|Many coast guards use it to rescue people at sea.'],
    quiz: [q('AW139 的设计来自哪个国家？|Where was the AW139 designed?', ['意大利|Italy', '巴西|Brazil', '日本|Japan'], 0, '意大利公司设计。|An Italian company.'), q('它大约能载多少人？|About how many people can it carry?', ['15|15', '150|150', '1|1'], 0, '约 15 人。|About 15.'), q('除了军方，谁也使用它？|Besides armed forces, who uses it?', ['警察和救援机构|Police and rescue services', '只有学校|Only schools', '没有人|Nobody'], 0, '用途很广。|It has many users.')],
    wiki: ['AgustaWestland AW139', 'AW139直升機'],
    spec: { L: 13.8, u: 2, color: '#59646b', W: 2.2, H: 2.3, y: 1.9, cab: 0.55, boom: 0.38, R: 6.9, n: 5, chord: 0.5, tr: 1.3, fin: 2.0, wheels: [[2.0, 0, 0.3], [7.2, 1.3, 0.36]] } });

  mk({ id: 'aw101', n: 'AW101“灰背隼”直升机|AW101 Merlin',
    what: '英国和意大利合作研制的大型三发动机直升机，五叶主旋翼，用于运输、搜救和海上巡逻。|A large three-engine helicopter built by the UK and Italy, with a five-blade main rotor, used for transport, search and rescue and maritime patrol.',
    how: '三台发动机让它即使一台失效也能继续飞行。海军型能在军舰上起降，旋翼和尾部可以折叠节省空间。|Three engines mean it can keep flying if one fails. The navy version operates from ships, and its rotor and tail fold to save space.',
    nums: [['机身长度|Body length', '约 19.5 m|about 19.5 m'], ['旋翼直径|Rotor diameter', '约 18.6 m|about 18.6 m'], ['最大速度|Top speed', '约 300 km/h|about 300 km/h'], ['发动机|Engines', '3 台|3']],
    users: ['gb', 'it', 'ca', 'jp', 'pl'], year: 1987, place: ['英国约维尔|Yeovil, UK', 50.94, -2.66],
    hist: '1987 年首飞，1999 年前后服役，加拿大和日本也有自己的型号。|It first flew in 1987 and entered service around 1999. Canada and Japan have their own versions.',
    facts: ['日本有一个型号专门在南极考察中运送物资。|Japan has a version that carries supplies for its Antarctic research.', '它的桨叶尖端有特别的形状，减少噪音。|Its blade tips have a special shape that reduces noise.'],
    quiz: [q('AW101 有几台发动机？|How many engines does the AW101 have?', ['3|3', '1|1', '6|6'], 0, '一台失效还能飞。|It can fly on if one fails.'), q('海军型的旋翼可以怎样？|What can the navy version\'s rotor do?', ['折叠|Fold', '拆下当伞|Become an umbrella', '变长|Grow longer'], 0, '节省舰上空间。|To save space on ships.'), q('它由哪两个国家合作？|Which two countries built it?', ['英国和意大利|UK and Italy', '美国和加拿大|USA and Canada', '中国和俄罗斯|China and Russia'], 0, '英意合作。|A British-Italian project.')],
    wiki: ['AgustaWestland AW101', 'AW101灰背隼直升機'],
    spec: { L: 19.5, u: 2, color: '#5f676d', W: 2.8, H: 3.0, y: 2.3, cab: 0.55, boom: 0.5, R: 9.3, n: 5, chord: 0.65, tr: 2.0, fin: 2.6, wheels: [[3.0, 0.8, 0.38], [10.0, 1.8, 0.45]] } });
})();
