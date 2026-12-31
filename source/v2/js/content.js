/* V2 learning database: galleries, eras, thematic articles, glossary, missions, aid scenarios, archive,
   and the article model built from the exhibit records with claim-level verification status. */
(function () {
  'use strict';
  var MM = (window.MM = window.MM || {});
  var EX = MM.EXHIBITS || [], byId = {};
  EX.forEach(function (e) { byId[e.id] = e; });
  MM.byId = byId;

  /* ---------- corrections from checked sources (applied on top of the V1 text, which stays unchanged) ---------- */
  var claims = {};
  EX.forEach(function (e) {
    var list = [{ key: 'hist', text: e.hist, kind: 'history' }];
    e.nums.forEach(function (n, i) { list.push({ key: 'num' + i, text: n[0] + '：' + MM.part(n[1], 0) + '|' + MM.part(n[0], 1) + ': ' + MM.part(n[1], 1), label: n[0], value: n[1], kind: 'number' }); });
    e.facts.forEach(function (f, i) { list.push({ key: 'fact' + i, text: f, kind: 'fact' }); });
    list.forEach(function (c) { c.status = 'pending'; c.src = null; });
    (MM.VERIFIED[e.id] || []).forEach(function (v) {
      var c = list.filter(function (x) { return x.key === v[0]; })[0]; if (!c) return;
      c.status = v[1]; c.src = v[2];
      if (v[3]) {
        if (c.kind === 'number' && Array.isArray(v[3])) { c.label = v[3][0]; c.value = v[3][1]; e.nums[+c.key.slice(3)] = v[3]; c.text = v[3][0] + ': ' + v[3][1]; c.corrected = true; }
        else if (typeof v[3] === 'string') { c.text = v[3]; c.corrected = true; if (c.key === 'hist') e.hist = v[3]; else if (c.kind === 'fact') e.facts[+c.key.slice(4)] = v[3]; }
      }
    });
    if (/泛指|General type/.test(e.ver) || /通用外形/.test(e.note)) list.push({ key: 'model', text: '3D 外形是通用示意，不对应某一款具体型号。|The 3D shape is a general illustration, not one exact model.', kind: 'model', status: 'illustrative', src: null });
    else list.push({ key: 'model', text: '3D 模型是参照照片的简化示意。|The 3D model is a simplified illustration based on photos.', kind: 'model', status: 'illustrative', src: null });
    claims[e.id] = list;
  });
  MM.claims = claims;

  /* ---------- the twelve galleries ---------- */
  var G = (MM.GALLERIES = [
    { id: 'atrium', n: '入口大厅|Grand entrance atrium', c: [1, 0], style: 'atrium', floor: 'concrete', accent: '#C8A66A',
      intro: '欢迎来到军事博物馆 360。这座博物馆从历史、工程、人道救援和战争的代价来看世界各国的军事装备。|Welcome to Military Museum 360. This museum looks at the world\'s military equipment through history, engineering, humanitarian work and the cost of conflict.',
      ex: ['wright-flyer', 'spitfire'] },
    { id: 'aviation', n: '航空历史展厅|Aviation history gallery', c: [0, 0], style: 'hangar', floor: 'concrete', accent: '#2B998F', rooms: ['transport', 'fighter', 'heli', 'drone'], ex: ['c-47'],
      intro: '从 1909 年的莱特军用飞行器到今天的运输机和无人机，看飞行技术怎样一步步发展。|From the 1909 Wright Military Flyer to today\'s transports and drones, see how flight developed step by step.' },
    { id: 'maritime', n: '海事遗产展厅|Maritime heritage gallery', c: [2, 0], style: 'maritime', floor: 'wood', accent: '#3d6f9e', rooms: ['ship', 'sub'], ex: ['hms-victory'],
      intro: '从木制帆船到航空母舰和潜艇，船只怎样在海上航行、巡逻和救援。|From wooden sailing ships to carriers and submarines: how ships sail, patrol and rescue at sea.' },
    { id: 'transport', n: '人道运输展厅|Humanitarian transportation gallery', c: [3, 0], style: 'warehouse', floor: 'concrete', accent: '#d98a3a', rooms: ['truck'], ex: ['c-130', 'a400m', 'ch-47', 'unimog'],
      intro: '运输机、卡车和直升机怎样把食物、水和药品送到灾区。|How transport aircraft, trucks and helicopters carry food, water and medicine to disaster areas.' },
    { id: 'space', n: '太空与地球科学展厅|Space and Earth science gallery', c: [0, 1], style: 'space', floor: 'dark', accent: '#6c8fd6', rooms: ['sat'], ex: ['sputnik-1'],
      intro: '卫星帮助导航、通信、天气预报和灾害监测。|Satellites help with navigation, communication, weather forecasts and disaster monitoring.' },
    { id: 'lab', n: '民用工程实验室|Civilian engineering laboratory', c: [1, 1], style: 'lab', floor: 'lab', accent: '#2B998F', ex: ['bridge-layer', 'arv', 'armoured-bulldozer', 'gm400'], lab: true,
      intro: '用纸飞机、热气球、轮船和桥梁做实验，学习升力、浮力和材料强度。|Experiment with paper planes, balloons, ships and bridges to learn about lift, buoyancy and material strength.' },
    { id: 'archive', n: '历史影像档案馆|Historical photography archive', c: [2, 1], style: 'archive', floor: 'wood', accent: '#9b7b4b', archive: true, ex: ['willys-jeep', 'ferret'],
      intro: '打开抽屉，看文件和书页。每一件都标明是历史资料还是示意图。|Open drawers and look at documents and book pages. Each one is marked as a historical record or an illustration.' },
    { id: 'history', n: '国际历史展厅|International history gallery', c: [3, 1], style: 'history', floor: 'concrete', accent: '#8a6f4e', rooms: ['tank', 'armour', 'air-def', 'artillery', 'smallarms'], ex: ['mark-iv', 't-34'], globe: true,
      intro: '各国装备的历史，以及它们对普通人生活的影响。旁边有可以转动的世界历史地球仪。|The history of equipment from many countries and how it affected ordinary lives, with a world history globe you can turn.' },
    { id: 'rescue', n: '人道与救援馆|Humanitarian and rescue pavilion', c: [0, 2], style: 'pavilion', floor: 'concrete', accent: '#c0392b', ex: ['uh-60', 'aw139', 'h225m', 's-61-nuri', 'usns-mercy', 'mistral', 'replenishment'], aid: true,
      intro: '搜救、医疗后送和救灾任务。在这里试试组织一次救援。|Search and rescue, medical evacuation and disaster relief. Try organising a relief mission here.' },
    { id: 'peace', n: '和平与纪念馆|Peace and remembrance pavilion', c: [1, 2], style: 'memorial', floor: 'stone', accent: '#7f8c8d', rooms: ['bomb', 'missile'], peace: true,
      intro: '记住战争给平民带来的苦难，了解限制核武器的条约和联合国维和。|Remember the suffering war brings to civilians, and learn about treaties limiting nuclear weapons and UN peacekeeping.' },
    { id: 'junior', n: '少年发现实验室|Junior discovery laboratory', c: [2, 2], style: 'junior', floor: 'soft', accent: '#e8a33d', junior: true, ex: ['tunas-samudera'],
      intro: '给小探索家的任务：找年份、认大洲、比大小。|Missions for young explorers: find dates, discover continents and compare sizes.' },
    { id: 'hall', n: '参观者成就厅|Visitor achievement hall', c: [3, 2], style: 'hall', floor: 'stone', accent: '#C8A66A', achievements: true,
      intro: '你的学习护照、徽章和自己策划的展览都在这里。|Your learning passport, badges and your own exhibitions are shown here.' }
  ]);
  var gById = (MM.gById = {});
  /* each exhibit is shown in exactly one gallery: named picks first (in gallery order), then whole categories */
  MM.galleryOf = {};
  G.forEach(function (g, i) { g.no = i + 1; gById[g.id] = g; g.exhibits = []; });
  function claim(g, id) { if (byId[id] && !MM.galleryOf[id]) { MM.galleryOf[id] = g.id; g.exhibits.push(id); } }
  G.forEach(function (g) { (g.ex || []).forEach(function (id) { claim(g, id); }); });
  G.forEach(function (g) { EX.forEach(function (e) { if ((g.rooms || []).indexOf(e.room) >= 0) claim(g, e.id); }); });
  /* anything left (the build check reports these) goes to the international history gallery */
  EX.forEach(function (e) { claim(gById.history, e.id); });

  /* ---------- eras for the time machine and timeline ---------- */
  MM.ERAS = [
    { id: 'sail', from: 1700, to: 1849, n: '帆船与火枪时代|Age of sail and muskets',
      text: '木制帆船靠风航行，一次远航要几个月。大多数士兵和水手来自普通家庭，生活艰苦。|Wooden ships sailed by wind and a long voyage took months. Most soldiers and sailors came from ordinary families and lived hard lives.' },
    { id: 'industry', from: 1850, to: 1913, n: '工业时代|Industrial age',
      text: '蒸汽、钢铁和铁路改变了工厂和城市，也改变了军队。1909 年，军队买下了第一架飞机。|Steam, steel and railways changed factories and cities, and armies too. In 1909 an army bought its first aeroplane.' },
    { id: 'ww1', from: 1914, to: 1918, n: '第一次世界大战|First World War',
      text: '这场战争造成数以百万计的人死亡。坦克和飞机第一次大量出现。很多家庭失去了亲人。|This war killed millions of people. Tanks and aircraft appeared in large numbers for the first time. Many families lost loved ones.' },
    { id: 'ww2', from: 1919, to: 1945, n: '两次大战之间与第二次世界大战|Interwar years and Second World War',
      text: '第二次世界大战是历史上死亡人数最多的战争，平民受害尤其严重。1945 年广岛和长崎遭受原子弹轰炸。战后成立了联合国。|The Second World War was the deadliest war in history, and civilians suffered terribly. Hiroshima and Nagasaki were struck by atomic bombs in 1945. The United Nations was founded after the war.' },
    { id: 'cold', from: 1946, to: 1991, n: '冷战与太空时代|Cold War and space age',
      text: '大国之间长期对立。1957 年第一颗人造卫星升空，太空科技也带来了天气卫星和卫星导航。各国签订了限制核试验的条约。|Major powers stayed rivals for decades. The first satellite flew in 1957, and space technology also brought weather satellites and satellite navigation. Countries signed treaties limiting nuclear tests.' },
    { id: 'today', from: 1992, to: 2026, n: '今天|Today',
      text: '今天各国军队也大量参与救灾、搜救和联合国维和。卫星和无人机帮助监测洪水和地震。|Today armed forces also do much disaster relief, search and rescue and UN peacekeeping. Satellites and drones help monitor floods and earthquakes.' }
  ];
  MM.eraOf = function (y) { for (var i = 0; i < MM.ERAS.length; i++) if (y >= MM.ERAS[i].from && y <= MM.ERAS[i].to) return MM.ERAS[i]; return MM.ERAS[MM.ERAS.length - 1]; };

  /* ---------- glossary ---------- */
  MM.GLOSSARY = [
    ['lift', '升力|Lift', '空气流过机翼时产生的向上的力。|The upward force made when air flows over a wing.'],
    ['buoyancy', '浮力|Buoyancy', '液体或气体向上托住物体的力，等于物体排开的流体重量。|The upward push of a liquid or gas, equal to the weight of fluid pushed aside.'],
    ['displacement', '排水量|Displacement', '船排开的水的重量，等于船的重量。|The weight of water a ship pushes aside, equal to the ship\'s weight.'],
    ['orbit', '轨道|Orbit', '卫星绕地球运行的路径。|The path a satellite follows around the Earth.'],
    ['satellite', '卫星|Satellite', '绕着行星运行的物体，人造卫星由人发射。|An object that circles a planet; artificial ones are launched by people.'],
    ['radar', '雷达|Radar', '发出无线电波并接收回波来发现远处物体的设备。|A device that sends radio waves and listens for echoes to find distant objects.'],
    ['peacekeeping', '维和|Peacekeeping', '联合国派人员帮助冲突后的地区保持和平。|The UN sending people to help keep peace after a conflict.'],
    ['humanitarian', '人道援助|Humanitarian aid', '为受灾或受困的人提供食物、水、住所和医疗。|Food, water, shelter and medical care for people hit by disaster or crisis.'],
    ['treaty', '条约|Treaty', '国家之间签订、共同遵守的书面协议。|A written agreement that countries sign and agree to keep.'],
    ['ptbt', '部分禁止核试验条约|Partial Test Ban Treaty', '1963 年签订，禁止在大气层、太空和水下进行核试验。|Signed in 1963; bans nuclear tests in the atmosphere, in space and underwater.'],
    ['airlift', '空运|Airlift', '用飞机运送人员和物资。|Carrying people and supplies by air.'],
    ['medevac', '医疗后送|Medical evacuation', '把伤病人员送到医院。|Moving sick or injured people to hospital.'],
    ['estimate', '估计数|Estimate', '没有精确统计时，根据资料推算出的大约数字。|An approximate number worked out from the information available when no exact count exists.'],
    ['scale', '比例|Scale', '物体大小和参照物大小之间的关系。|How the size of an object compares with a reference.'],
    ['density', '密度|Density', '单位体积的质量。比水密度小的物体会浮起来。|Mass per unit volume. Things less dense than water float.'],
    ['stress', '应力|Stress', '材料每单位面积承受的力。|The force a material carries per unit area.'],
    ['museum', '复制品|Replica', '按原物外形制作的副本，用于展示。|A copy made to look like the original, used for display.'],
    ['civilian', '平民|Civilian', '不属于军队的普通人。|A person who is not a member of the armed forces.']
  ];

  /* ---------- thematic articles (editorial; sources noted where checked) ---------- */
  MM.TOPICS = [
    { id: 't-first-flight', n: '世界上第一架军用飞机|The first military airplane', era: 'industry', gallery: 'aviation', related: ['wright-flyer', 'c-47', 'spitfire'],
      summary: '1909 年，莱特兄弟的飞机通过美国陆军的验收试飞，成为世界上第一架军用飞机。|In 1909 the Wright brothers\' aircraft passed the US Army\'s trials and became the world\'s first military airplane.',
      body: [['secBackground', '飞机在 1903 年才第一次成功飞行，几年后军队开始试验它能不能用来侦察。|Aircraft had first flown successfully only in 1903; a few years later armies began testing whether they could help with scouting.'],
        ['secScience', '机翼产生升力，飞机才能离开地面。早期飞机速度慢，只要静止空气中达到 64 km/h 就符合要求。|Wings make lift so a plane can leave the ground. Early aircraft were slow: the requirement was 64 km/h in still air.'],
        ['secHuman', '早期飞行员冒着很大的危险试飞，许多人在试验中受伤。|Early pilots took great risks in test flights, and many were injured.']],
      sources: [['nasmWright', 'verified']], glossary: ['lift', 'scale'] },
    { id: 't-space-age', n: '太空时代的开始|The start of the space age', era: 'cold', gallery: 'space', related: ['sputnik-1', 'gps-iii', 'sentinel-1'],
      summary: '1957 年 10 月 4 日，第一颗人造卫星斯普特尼克 1 号升空，大约 98 分钟绕地球一圈。|On 4 October 1957 the first artificial satellite, Sputnik 1, was launched and went round the Earth about every 98 minutes.',
      body: [['secScience', '卫星以很快的速度绕地球运行，地球的引力让它一直沿着弯曲的路径“落”向地球却总是错过。|A satellite moves so fast that gravity keeps bending its path around the Earth: it keeps falling but keeps missing.'],
        ['secCivil', '太空科技后来带来了天气卫星、卫星电视和手机导航。|Space technology later brought weather satellites, satellite TV and phone navigation.'],
        ['secSocial', '世界各地的人都能用收音机收听到它的信号，这让很多人开始关注科学教育。|People around the world could hear its signal on radios, and many became interested in science education.']],
      sources: [['nasaSputnik', 'verified']], glossary: ['orbit', 'satellite'] },
    { id: 't-remembrance', n: '广岛与长崎：记住平民的苦难|Hiroshima and Nagasaki: remembering civilians', era: 'ww2', gallery: 'peace', related: ['little-boy', 'fat-man'],
      summary: '1945 年 8 月 6 日和 9 日，广岛和长崎遭受原子弹轰炸。到 1945 年底，广岛约有 14 万人死亡，长崎的估计数为 7.4 万人（各方估计不同）。|On 6 and 9 August 1945 Hiroshima and Nagasaki were struck by atomic bombs. By the end of 1945 about 140,000 people had died in Hiroshima, and an estimated 74,000 in Nagasaki (estimates differ).',
      body: [['secHuman', '幸存者被称为“被爆者”，他们用一生讲述自己的经历，呼吁世界不再使用核武器。|Survivors, called hibakusha, have spent their lives telling their stories and asking the world never to use nuclear weapons again.'],
        ['secSocial', '两座城市今天都有和平纪念公园和博物馆，每年都举行纪念仪式。|Both cities have peace memorial parks and museums today, and hold memorial ceremonies every year.'],
        ['secMyths', '误解：确切死亡人数是已知的。事实上，两座城市都说准确人数至今无法确定，所以只能给出估计数。|Misconception: the exact death toll is known. In fact both cities say the exact number is still unknown, so only estimates can be given.']],
      sources: [['hiroshimaCity', 'estimate'], ['ahfSurvivors', 'estimate']], glossary: ['civilian', 'estimate', 'museum'] },
    { id: 't-test-ban', n: '限制核试验的条约|Treaties that limit nuclear tests', era: 'cold', gallery: 'peace', related: ['tsar-bomba', 'minuteman-iii'],
      summary: '1961 年 10 月 30 日，苏联在北极的新地岛上空进行了历史上最大的核试验。两年后，1963 年《部分禁止核试验条约》签订。|On 30 October 1961 the Soviet Union carried out the largest nuclear test in history over Novaya Zemlya in the Arctic. Two years later, in 1963, the Partial Test Ban Treaty was signed.',
      body: [['secBackground', '核试验让放射性物质散布到空气中，引起世界各地的担忧。|Nuclear tests spread radioactive material into the air, worrying people around the world.'],
        ['secMilestones', '1963 年部分禁止核试验条约；1968 年《不扩散核武器条约》；1996 年《全面禁止核试验条约》开放签署。|1963 Partial Test Ban Treaty; 1968 Treaty on the Non-Proliferation of Nuclear Weapons; 1996 Comprehensive Nuclear-Test-Ban Treaty opened for signature.']],
      sources: [['ww2Tsar', 'verified']], glossary: ['treaty', 'ptbt'] },
    { id: 't-age-of-sail', n: '帆船时代的海军|Navies in the age of sail', era: 'sail', gallery: 'maritime', related: ['hms-victory', 'tunas-samudera'],
      summary: '“胜利”号 1765 年建成，用了大约 6,000 棵树，今天是世界上服役中最古老的军舰。|HMS Victory was completed in 1765 using about 6,000 trees, and today is the oldest commissioned warship in the world.',
      body: [['secHuman', '1805 年特拉法加海战时，船上有 821 人，生活空间非常拥挤。|At the Battle of Trafalgar in 1805 she carried 821 men, living in very crowded spaces.'],
        ['secScience', '帆船靠调整风帆的角度借风航行，甚至可以斜着逆风前进。|Sailing ships used the angle of their sails to move with the wind, and could even zigzag into it.']],
      sources: [['nmrnVictory', 'verified']], glossary: ['displacement'] },
    { id: 't-peacekeeping', n: '联合国维和|UN peacekeeping', era: 'today', gallery: 'peace', related: [],
      summary: '联合国维和人员来自许多国家，帮助冲突后的地区恢复安全，保护平民。各国派出的人数每月公布。|UN peacekeepers come from many countries to help areas recover after conflict and to protect civilians. The number each country sends is published every month.',
      body: [['secSocial', '马来西亚、印度尼西亚等东盟国家长期派人参加联合国维和。人数见各国页面，并注明日期。|ASEAN countries such as Malaysia and Indonesia have long sent people to UN peacekeeping. The numbers are on each country page, with their date.']],
      sources: [['un26', 'pending']], glossary: ['peacekeeping'] },
    { id: 't-relief', n: '空运救灾|Disaster relief by air', era: 'today', gallery: 'transport', related: ['c-130', 'a400m', 'ch-47', 'unimog'],
      summary: '地震、海啸和水灾之后，道路常常中断，运输机和直升机就成了送去食物、水和药品的重要方式。|After earthquakes, tsunamis and floods roads are often cut, so transport aircraft and helicopters become an important way to deliver food, water and medicine.',
      body: [['secCivil', '同样的飞机也运送医疗队、帐篷和净水设备。|The same aircraft also carry medical teams, tents and water purifiers.']],
      sources: [], glossary: ['airlift', 'humanitarian', 'medevac'] },
    { id: 't-mines', n: '战后清理：水雷和未爆弹|After war: clearing mines and unexploded bombs', era: 'today', gallery: 'peace', related: ['naval-mine', 'mk-84'],
      summary: '战争结束后很多年，地下和海里仍可能留下危险的未爆炸物，需要专家小心清理。发现可疑物品时要远离并报告。|For many years after a war, dangerous unexploded items can remain in the ground and the sea, and experts must clear them carefully. If you see anything suspicious, keep away and report it.',
      body: [['secHuman', '东南亚一些地区至今仍在清理战争遗留的炸弹，这影响着农民和孩子的安全。|Some areas of Southeast Asia are still clearing bombs left from past wars, which affects the safety of farmers and children.']],
      sources: [], glossary: ['civilian'] }
  ];
  MM.topicById = {}; MM.TOPICS.forEach(function (t) { MM.topicById[t.id] = t; });

  /* ---------- the archive: every item says what it is ---------- */
  MM.ARCHIVE = [
    { id: 'd1', drawer: 1, kind: 'illus', n: '1909 年试飞记录（示意）|1909 trial notes (illustration)', text: '一页手写风格的示意记录，概括史密森尼博物馆介绍的 1909 年迈尔堡试飞：飞行器需要在静止空气中达到至少 64 km/h。|An illustrated handwritten-style page summarising the 1909 Fort Myer trials described by the Smithsonian: the flyer had to reach at least 64 km/h in still air.', src: 'nasmWright' },
    { id: 'd2', drawer: 1, kind: 'illus', n: '航海日志（示意）|Ship\'s log (illustration)', text: '仿照十八世纪航海日志格式绘制的示意页：日期、风向、航速。不是真实日志。|An illustrated page in the style of an 18th-century log: date, wind and speed. It is not a real log.', src: null },
    { id: 'd3', drawer: 2, kind: 'illus', n: '救援物资清单（示意）|Relief supply list (illustration)', text: '一份虚构的救灾物资清单：饮用水、大米、帐篷、净水片、急救包。|A fictional relief list: drinking water, rice, tents, water purification tablets and first-aid kits.', src: null },
    { id: 'd4', drawer: 2, kind: 'record', n: '1963 年条约摘要|1963 treaty summary', text: '《部分禁止核试验条约》禁止在大气层、太空和水下进行核试验。这是公开条约内容的简要概括。|The Partial Test Ban Treaty bans nuclear tests in the atmosphere, in space and underwater. This is a short summary of the public treaty text.', src: null },
    { id: 'd5', drawer: 3, kind: 'record', n: '斯普特尼克 1 号资料卡|Sputnik 1 fact card', text: '1957 年 10 月 4 日发射，直径 58 厘米，重 83.6 千克，约 98 分钟绕地球一圈（美国国家航空航天局资料）。|Launched 4 October 1957, 58 cm across, 83.6 kg, about 98 minutes per orbit (NASA).', src: 'nasaSputnik' },
    { id: 'd6', drawer: 3, kind: 'record', n: '“胜利”号资料卡|HMS Victory fact card', text: '1765 年建成，约 6,000 棵树，特拉法加海战时 821 人（英国皇家海军博物馆资料）。|Completed 1765, about 6,000 trees, 821 crew at Trafalgar (National Museum of the Royal Navy).', src: 'nmrnVictory' }
  ];
  MM.BOOK = [
    ['飞行的故事|The story of flight', '人类一直梦想飞上天空。|People always dreamed of flying.'],
    ['1903|1903', '莱特兄弟第一次成功进行了有动力的飞行。|The Wright brothers made the first successful powered flight.'],
    ['1909|1909', '莱特军用飞行器通过了军方试飞，成为第一架军用飞机。|The Wright Military Flyer passed the Army trials and became the first military airplane.'],
    ['1957|1957', '第一颗人造卫星斯普特尼克 1 号升空。|Sputnik 1, the first artificial satellite, was launched.'],
    ['今天|Today', '飞机和直升机也帮助救灾和搜救。|Aircraft and helicopters also help with disaster relief and rescue.'],
    ['你的一页|Your page', '在“我来策展”里写下你最喜欢的展品故事吧。|Write the story of your favourite exhibit in Be the Curator.']
  ];
  MM.BOOK_NOTE = '1903 年这一页根据一般历史知识，尚未在本馆核实。|The 1903 page is from general history knowledge and has not yet been checked by this museum.';

  /* ---------- humanitarian mission scenarios (fictional) ---------- */
  MM.AID = [
    { id: 'aid-flood', n: '水灾后送食物|Food after a flood', place: '虚构的河湾镇|The fictional town of Riverbend',
      intro: '大雨后河湾镇被水淹，道路中断。你有一架运输直升机和一辆高底盘卡车。|Heavy rain has flooded Riverbend and the road is cut. You have a transport helicopter and a high-clearance truck.',
      steps: [
        { q: '先送什么？|What goes first?', opts: [['饮用水和净水片|Drinking water and purification tablets', 3, '人没有干净的水，几天内就会有危险，所以水最先送。|Without clean water people are in danger within days, so water goes first.'], ['电视机|Television sets', 0, '电视机现在帮不了人。|TV sets do not help people right now.'], ['只送大米|Only rice', 1, '食物很重要，但没有水，煮饭和喝水都成问题。|Food matters, but without water cooking and drinking are hard.']] },
        { q: '怎样决定先帮哪里？|How do you decide where to help first?', opts: [['问当地救援队，先去老人和病人多的地方|Ask the local rescue team and go first where there are older and sick people', 3, '当地人最了解情况，先帮最需要的人。|Local people know the situation best; help those who need it most first.'], ['去离基地最近的地方|Go to the nearest place', 1, '近的地方容易到，但不一定最需要。|Near places are easy, but may not need it most.'], ['随便选|Pick at random', 0, '随便选可能会错过最需要帮助的人。|Picking at random may miss those who need help most.']] },
        { q: '物资到了以后？|When the supplies arrive?', opts: [['和村长一起排队公平发放|Share them fairly in a queue with the village head', 3, '公平有序，人人都能拿到。|Fair and orderly, so everyone gets some.'], ['扔下就走|Drop them and leave', 0, '没有人组织，强壮的人可能拿走太多。|Without organising, the strongest may take too much.']] }
      ] },
    { id: 'aid-shelter', n: '搭建临时避难所|Supporting an emergency shelter', place: '虚构的山景学校|The fictional Hillview school',
      intro: '一场风暴之后，山景学校的礼堂成了临时避难所，来了 200 人。|After a storm, the Hillview school hall has become an emergency shelter for 200 people.',
      steps: [
        { q: '最先准备什么？|What do you prepare first?', opts: [['登记名单，让失散的家人能找到彼此|A sign-in list so separated families can find each other', 3, '名单帮助家人团聚，也知道需要多少物资。|A list reunites families and shows how much is needed.'], ['装饰礼堂|Decorations', 0, '装饰可以以后再说。|Decorations can wait.']] },
        { q: '一位老人行动不便。|An older person cannot walk easily.', opts: [['把床位安排在出口和厕所附近|Give them a bed near the exit and toilets', 3, '照顾行动不便的人，体现关怀。|Thinking of people who move slowly shows care.'], ['让他自己找地方|Let them find a place alone', 0, '他可能需要帮助。|They may need help.']] }
      ] },
    { id: 'aid-evac', n: '自然灾害疏散计划|Evacuation before a natural disaster', place: '虚构的海湾村|The fictional Bayside village',
      intro: '天气部门预报大风暴将在明天到达海湾村。|The weather service forecasts a big storm reaching Bayside village tomorrow.',
      steps: [
        { q: '什么时候开始疏散？|When does evacuation start?', opts: [['现在，趁天气还好|Now, while the weather is still good', 3, '提前行动最安全。|Acting early is safest.'], ['等风暴来了再说|Wait until the storm arrives', 0, '风暴来时疏散更危险。|Leaving during the storm is more dangerous.']] },
        { q: '谁先走？|Who leaves first?', opts: [['病人、孕妇、老人和小孩|Sick people, pregnant women, older people and children', 3, '先照顾最脆弱的人。|Look after the most vulnerable first.'], ['跑得最快的人|The fastest runners', 0, '最快的人自己能走，脆弱的人更需要帮助。|Fast people can leave alone; vulnerable people need help.']] },
        { q: '宠物怎么办？|What about pets?', opts: [['在避难所准备宠物区|Set up a pet area at the shelter', 2, '很多人不愿丢下宠物，有宠物区能让更多人愿意撤离。|Many people will not leave pets behind; a pet area helps more people leave.'], ['不准带|Not allowed', 1, '有些人可能因此不愿离开。|Some people may refuse to leave.']] }
      ] },
    { id: 'aid-medical', n: '分配医疗物资|Sharing medical supplies', place: '虚构的绿谷诊所|The fictional Greenvale clinic',
      intro: '诊所只收到 50 个急救包，但有 3 个村子需要。|The clinic received only 50 first-aid kits, but three villages need them.',
      steps: [
        { q: '怎样分？|How do you share them?', opts: [['按每个村子的伤者人数分|By how many injured people each village has', 3, '按需要分配最公平。|Sharing by need is fairest.'], ['平均分，每村 16 个|Equally, about 16 each', 2, '平均分简单，但伤者多的村子可能不够。|Equal shares are simple, but the village with most injured may run short.'], ['全给第一个来的村子|All to the first village that asks', 0, '其他村子就没有了。|The other villages get nothing.']] },
        { q: '物资不够怎么办？|There are not enough.', opts: [['向邻近城镇和救援组织求助|Ask nearby towns and aid groups for help', 3, '合作能带来更多资源。|Cooperation brings more resources.'], ['什么也不做|Do nothing', 0, '求助可以帮到更多人。|Asking for help can reach more people.']] }
      ] },
    { id: 'aid-pack', n: '整理救援物资|Organising relief supplies', place: '虚构的港口仓库|A fictional port warehouse',
      intro: '一艘船运来了捐赠物资，需要整理后装上卡车。|A ship has brought donated supplies, which need sorting before loading onto trucks.',
      steps: [
        { q: '怎样整理？|How do you sort them?', opts: [['按种类分开，贴上中英文标签|Sort by type and label them in two languages', 3, '清楚的标签让各地的志愿者都能看懂。|Clear labels help volunteers everywhere understand.'], ['全部堆在一起|Pile everything together', 0, '找东西会很慢。|Finding things will be slow.']] },
        { q: '过期的药品？|Medicines past their date?', opts: [['分开放，不发出去|Set them aside and do not hand them out', 3, '过期药品可能不安全。|Expired medicine may not be safe.'], ['一起发|Hand them out too', 0, '可能伤害病人。|It could harm patients.']] }
      ] }
  ];

  /* ---------- junior missions (answers come from the dataset) ---------- */
  function continent(lat, lon) {
    if (lat < -10 && lon > 110) return 'oc'; if (lat > 35 && lon > -25 && lon < 45) return 'eu'; if (lon < -30) return lat > 12 ? 'na' : 'sa';
    if (lat < 35 && lon > -20 && lon < 52 && !(lat > 12 && lon > 34)) return 'af'; return 'as';
  }
  MM.CONTINENTS = { as: '亚洲|Asia', eu: '欧洲|Europe', af: '非洲|Africa', na: '北美洲|North America', sa: '南美洲|South America', oc: '大洋洲|Oceania' };
  MM.continentOf = continent;
  MM.JUNIOR = [
    { id: 'jr-dates', n: '寻找年份|Find the dates', kind: 'year', ids: ['wright-flyer', 'sputnik-1', 'hms-victory', 'c-130'] },
    { id: 'jr-continents', n: '认识大洲|Discover continents', kind: 'continent', ids: ['my', 'br', 'au', 'fr', 'eg', 'ca'] },
    { id: 'jr-science', n: '科学小实验|Science ideas', kind: 'science' },
    { id: 'jr-museum', n: '找博物馆资料|Find museum information', kind: 'museum' },
    { id: 'jr-order', n: '历史排序|Put history in order', kind: 'order', ids: ['hms-victory', 'wright-flyer', 'sputnik-1', 'a400m'] },
    { id: 'jr-help', n: '了解人道工作|Understand humanitarian work', kind: 'help' }
  ];

  /* ---------- human-scale reference objects (sizes from common references; pending verification) ---------- */
  MM.SCALE = [
    ['door', '家门|House door', 2.0, 'h'], ['bus', '公共汽车|City bus', 12, 'l'], ['football', '足球场|Football pitch', 105, 'l'], ['giraffe', '长颈鹿|Giraffe', 5.5, 'h'],
    ['classroom', '教室|Classroom', 9, 'l'], ['car', '小汽车|Family car', 4.5, 'l'], ['bicycle', '自行车|Bicycle', 1.8, 'l'], ['house', '两层楼房|Two-storey house', 7, 'h']
  ];
  MM.SCALE_NOTE = '这些日常物品的尺寸是常见的大约数字，用来比较，尚未逐一核实。|These everyday sizes are common approximate figures for comparison and have not been checked one by one.';

  /* ---------- totals generated from the data, never typed by hand ---------- */
  MM.TOTALS = {
    exhibits: EX.length, categories: (MM.COUNTS || {}).categories, countries: Object.keys(window.COUNTRIES || {}).length, galleries: G.length,
    topics: MM.TOPICS.length, articles: EX.length + MM.TOPICS.length + Object.keys(window.COUNTRIES || {}).length,
    activities: MM.AID.length + MM.JUNIOR.length + 10 + 8
  };
  MM.claimCounts = function () {
    var c = { verified: 0, estimate: 0, disputed: 0, illustrative: 0, pending: 0, removed: 0 };
    Object.keys(claims).forEach(function (k) { claims[k].forEach(function (x) { c[x.status] = (c[x.status] || 0) + 1; }); });
    return c;
  };

  /* ---------- related articles: same gallery, close in time, shared users ---------- */
  MM.related = function (e) {
    return EX.filter(function (o) { return o.id !== e.id; }).map(function (o) {
      var s = (o.room === e.room ? 3 : 0) + (MM.galleryOf[o.id] === MM.galleryOf[e.id] ? 2 : 0) + (e.year && o.year ? Math.max(0, 3 - Math.abs(e.year - o.year) / 10) : 0) + o.users.filter(function (u) { return e.users.indexOf(u) >= 0; }).length * 0.4;
      return [s, o];
    }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 6).map(function (x) { return x[1]; });
  };
  MM.glossaryFor = function (text) {
    var t = MM.norm(text);
    return MM.GLOSSARY.filter(function (g) { return t.indexOf(MM.norm(MM.part(g[1], 0))) >= 0 || t.indexOf(MM.norm(MM.part(g[1], 1))) >= 0; });
  };
})();
