/* First batch: one item from each other family. Facts are general public knowledge, kept to "about" figures. */
(function () {
  'use strict';
  var T = window.THREE, H = window.H360, F = H.fam, ease = H.ease, clamp = H.clamp, rnd = H.rnd;
  var flySteps = function (a) { return a; };

  /* ======================= F-16 Fighting Falcon (1 unit = 2 m) ======================= */
  H.item({
    id: 'f-16', room: 'fighter', e: '🛩️', n: 'F-16“战隼”战斗机|F-16 Fighting Falcon',
    what: '一种单发动机、单座的轻型多用途战斗机，以灵活和视野好的气泡座舱著称。|A light, single-engine, single-seat multirole fighter, known for its agility and its clear bubble canopy.',
    how: 'F-16 用来守护领空：巡逻、拦截闯入的飞机、侦察，也参加航展和联合演习。它是最早使用电传操纵（电脑帮助控制飞机）的量产战斗机之一，飞行员用侧边的小操纵杆驾驶。|The F-16 guards a country\'s airspace: patrols, intercepting aircraft that stray in, reconnaissance, airshows and joint exercises. It was one of the first production fighters to fly by wire, with computers helping to control it, and the pilot flies with a small side stick.',
    nums: [['长度|Length', '约 15 m|about 15 m'], ['翼展|Wingspan', '约 10 m|about 10 m'], ['高度|Height', '约 4.9 m|about 4.9 m'], ['最大速度|Top speed', '约 2 倍音速（高空）|about Mach 2 (high up)'], ['转场航程|Ferry range', '约 4,000 km|about 4,000 km']],
    ver: 'F-16C', users: ['us', 'id', 'th', 'sg', 'kr', 'tr', 'pk', 'il', 'eg', 'nl', 'pl', 'ua'],
    year: 1974, place: ['美国加州爱德华兹空军基地|Edwards AFB, California, USA', 34.9, -117.88],
    hist: '原型机 YF-16 于 1974 年在美国加州首飞，1979 年前后开始服役。至今已生产超过 4,600 架，二十多个国家使用。|The YF-16 prototype first flew in California in 1974, and the type entered service around 1979. More than 4,600 have been built, flown by over twenty countries.',
    facts: ['它的昵称是“毒蛇”（Viper）。|Its nickname is the "Viper".', '气泡座舱几乎没有框架，飞行员可以看到四周和身后。|The bubble canopy has almost no frame, so the pilot can see all around and behind.'],
    quiz: [['F-16 有几台发动机？|How many engines does an F-16 have?', ['1 台|1', '2 台|2', '4 台|4'], 0, '它只有一台喷气发动机，所以又轻又省。|It has a single jet engine, which keeps it light.'],
      ['F-16 的进气口在哪里？|Where is the F-16\'s air intake?', ['机头下方|Under the nose', '机翼上面|On top of the wings', '机尾|At the tail'], 0, '大大的进气口在座舱下方，像一张嘴。|The big intake sits under the cockpit like a mouth.'],
      ['“电传操纵”是什么意思？|What does "fly by wire" mean?', ['电脑帮助控制飞机|Computers help control the aircraft', '用电线拉着飞|It is pulled by a cable', '只能在晚上飞|It only flies at night'], 0, '飞行员的动作变成电信号，由电脑帮助控制舵面。|The pilot\'s moves become electric signals and computers help move the control surfaces.']],
    wiki: ['General Dynamics F-16 Fighting Falcon', 'F-16戰隼戰鬥機'], media: 'F-16 Fighting Falcon',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['停放|Parked', '启动|Engine start', '起飞|Take-off', '爬升|Climb', '巡航|Cruise'][st] || ''], ['示意速度|Shown speed', st === 2 ? '≈ ' + Math.round(ease(S.f) * 300 / 10) * 10 + ' km/h' : st >= 3 ? '≈ 900 km/h' : '0']]; },
    chain: ['停放|Parked', '启动|Engine', '起飞|Take-off', '爬升|Climb', '巡航|Cruise'],
    steps: [
      { c: '停在跑道边的 F-16。旁边的人约 1.75 米高，飞机长约 15 米。|An F-16 parked by the runway. The person is about 1.75 m tall; the aircraft is about 15 m long.', cam: [6.2, 2.1, 7.2], at: [0.5, 1.0, 0.3], d: 6 },
      { c: '喷气发动机启动，尾喷口冒出热气。|The jet engine starts and hot air shimmers from the nozzle.', cam: [-6, 2.1, 6.4], at: [-1.2, 1.1, 0], d: 6 },
      { c: '起飞滑跑：加力燃烧室亮起，飞机加速抬头离地。|Take-off run: the afterburner glows and the aircraft speeds up, lifts its nose and leaves the ground.', cam: [6, 1.6, 8], at: [0, 1.2, 0], d: 7 },
      { c: '收起起落架，快速爬升到云层之上。|The landing gear folds away and it climbs quickly above the clouds.', cam: [-4.2, 2.8, 7], at: [0, 1.7, 0], d: 9 },
      { c: '在高空巡航，轻轻转弯。|It cruises high up and banks gently.', cam: [4.5, 3.2, 6.8], at: [0, 2.0, 0], d: 12 }
    ],
    view: { cam: [6.5, 3, 8], at: [0, 1.1, 0] }, sound: 'jet',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 2;
      var ac = K.group([0, 0, 0]), b = K.group(null, { p: ac });
      var grey = X.paint('#ffffff', { map: F.panel('#9aa3ab', 6, 3), r: 0.5 }), dark = X.paint('#6f7880', { r: 0.55 }), radome = X.paint('#8b939a', { r: 0.45 });
      var body = X.loft([[3.75, 1.06, 0.01, 0.01, 2], [3.5, 1.06, 0.09, 0.09, 2], [3.1, 1.07, 0.17, 0.17, 2], [2.6, 1.08, 0.24, 0.25, 2.1], [2.0, 1.08, 0.3, 0.31, 2.3], [1.4, 1.07, 0.38, 0.33, 2.8], [0.6, 1.05, 0.45, 0.32, 3.2], [-0.4, 1.05, 0.45, 0.31, 3.2], [-1.4, 1.07, 0.39, 0.29, 3], [-2.4, 1.1, 0.31, 0.27, 2.5], [-3.2, 1.12, 0.27, 0.26, 2.2], [-3.55, 1.12, 0.25, 0.25, 2]], grey, null, { p: b, seg: 40, n: 60 });
      X.loft([[3.76, 1.06, 0.01, 0.01, 2], [3.55, 1.06, 0.1, 0.1, 2], [3.25, 1.065, 0.15, 0.15, 2], [3.12, 1.067, 0.165, 0.165, 2]], radome, null, { p: b, seg: 32, n: 12 });
      K.rod([3.75, 1.06, 0], [4.15, 1.06, 0], 0.012, M.chrome(), { p: b });
      /* spine behind the canopy */
      X.loft([[2.75, 1.25, 0.02, 0.02, 2], [2.4, 1.3, 0.17, 0.16, 2], [1.2, 1.33, 0.2, 0.14, 2.2], [-0.4, 1.28, 0.2, 0.1, 2.2], [-1.6, 1.22, 0.06, 0.04, 2]], grey, null, { p: b, seg: 28, n: 24 });
      K.ball(1, X.paint('#b89a52', { r: 0.05, m: 0.6, cc: 1 }), [2.15, 1.33, 0], { p: b, s: [0.72, 0.24, 0.19] }).material.transparent = false;
      K.box(0.04, 0.05, 0.36, dark, [1.47, 1.38, 0], { p: b, r: 0.01 });
      /* chin intake */
      X.loft([[1.78, 0.72, 0.27, 0.16, 3.2], [1.2, 0.74, 0.28, 0.17, 3.4], [0.2, 0.8, 0.26, 0.15, 3], [-0.8, 0.9, 0.1, 0.06, 2]], grey, null, { p: b, seg: 32, n: 20 });
      K.box(0.03, 0.27, 0.48, M.black(), [1.79, 0.72, 0], { p: b, r: 0.02 });
      /* wings, strakes, tail */
      var w = X.wings({ le: [1.05, 1.0], c: 2.65, t: 0.045 }, { le: [-0.95, 1.0], c: 0.55, t: 0.035 }, 2.45, grey, { n: 4, p: b });
      X.wings({ le: [2.45, 1.03], c: 3.4, t: 0.03 }, { le: [1.1, 1.01], c: 2.0, t: 0.03 }, 0.62, grey, { n: 2, p: b });
      [-1, 1].forEach(function (s) { K.box(0.9, 0.05, 0.05, dark, [-1.2, 0.99, s * 2.47], { p: b, r: 0.01 }); });
      X.wings({ le: [-2.45, 1.0], c: 1.3, t: 0.05 }, { le: [-3.25, 0.93], c: 0.5, t: 0.04 }, 1.45, grey, { n: 2, p: b });
      X.foil([{ le: [-1.6, 1.3, 0], c: 2.05, t: 0.05 }, { le: [-2.6, 2.0, 0], c: 1.15, t: 0.05 }, { le: [-3.05, 2.44, 0], c: 0.7, t: 0.05 }], grey, null, { p: b, up: 'z' });
      [-1, 1].forEach(function (s) { K.box(0.6, 0.3, 0.025, grey, [-2.3, 0.72, s * 0.27], { p: b, r: 0.02, rx: s * 0.35 }); });
      /* nozzle and afterburner glow */
      K.cyl(0.25, 0.22, 0.42, M.iron(), [-3.75, 1.12, 0], { p: b, rz: Math.PI / 2 });
      K.cyl(0.19, 0.19, 0.02, M.black(), [-3.97, 1.12, 0], { p: b, rz: Math.PI / 2 });
      var glow = K.glow([-4.3, 1.12, 0], '#ffb066', 1.6, { p: b }); glow.material.opacity = 0;
      /* landing gear */
      var ng = K.group([1.75, 0, 0], { p: b }), mg = K.group([0, 0, 0], { p: b }), wheels = [];
      K.rod([0, 0.11, 0], [0, 0.62, 0], 0.025, M.chrome(), { p: ng }); wheels.push(X.wheel(0.11, 0.08, [0, 0.11, 0], { p: ng }));
      [-1, 1].forEach(function (s) { K.rod([-0.55, 0.175, s * 0.55], [-0.4, 0.75, s * 0.3], 0.03, M.chrome(), { p: mg }); wheels.push(X.wheel(0.175, 0.12, [-0.55, 0.175, s * 0.58], { p: mg })); });
      F.fly(K, X, S, { ac: ac, wheels: wheels, r: 0.175, gear: [{ g: ng, up: 0.45, hide: true }, { g: mg, up: 0.55, hide: true }], glow: [glow], person: [3.0, 1.5], vr: 11, rotate: 0.16, bank: 0.45 });
      K.label('气泡座舱|Bubble canopy', [2.1, 1.5, 0], { to: 1 });
      K.label('进气口|Air intake', [1.8, 0.6, 0.3], { to: 0 });
      K.label('尾喷口|Nozzle', [-3.9, 1.12, 0.2], { from: 1, to: 1 });
    }
  });

  /* ======================= UH-60 Black Hawk (1 unit = 2 m) ======================= */
  H.item({
    id: 'uh-60', room: 'heli', e: '🚁', n: 'UH-60“黑鹰”直升机|UH-60 Black Hawk',
    what: '一种双发动机的中型通用直升机，能运送约 11 名乘员，也常用于医疗后送和搜救。|A twin-engine, medium utility helicopter that carries about 11 people and is often used to fly patients and for search and rescue.',
    how: '黑鹰的主要任务是运送人员和物资，在没有跑道的地方起降。它也执行医疗后送、山区和海上搜救，挂上水桶还能帮助扑灭山火。|The Black Hawk mainly carries people and supplies to places with no runway. It also flies patients to hospital, searches for people in mountains and at sea, and with a water bucket helps fight wildfires.',
    nums: [['长度（旋翼转动时）|Length (rotors turning)', '约 19.8 m|about 19.8 m'], ['旋翼直径|Rotor diameter', '约 16.4 m|about 16.4 m'], ['最大速度|Top speed', '约 290 km/h|about 290 km/h'], ['乘员|People carried', '机组 4 人 + 约 11 人|crew of 4 + about 11']],
    ver: 'UH-60L', users: ['us', 'au', 'jp', 'kr', 'th', 'ph', 'br', 'tr', 'sa', 'eg', 'il', 'pl'],
    year: 1974, place: ['美国康涅狄格州斯特拉特福|Stratford, Connecticut, USA', 41.18, -73.13],
    hist: '原型机 1974 年首飞，1979 年前后开始服役。它和海军、空军及出口的型号组成一个大家族，已生产数千架。|The prototype first flew in 1974 and it entered service around 1979. Together with navy, air force and export versions it forms a big family, with thousands built.',
    facts: ['它的主旋翼有 4 片桨叶，尾桨也有 4 片。|Its main rotor has 4 blades, and so does the tail rotor.', '很多国家的救援队用它在洪水中把人吊上来。|Rescue teams in many countries use it to winch people out of floods.'],
    quiz: [['直升机靠什么升到空中？|What lifts a helicopter into the air?', ['旋转的主旋翼|The spinning main rotor', '机翼|Wings', '气球|A balloon'], 0, '主旋翼的桨叶像会转的机翼，推动空气向下。|The rotor blades act like spinning wings and push air down.'],
      ['尾桨有什么用？|What is the tail rotor for?', ['不让机身跟着打转|It stops the body from spinning', '让它飞得更高|It makes it fly higher', '照明|It is a light'], 0, '没有尾桨，机身会朝主旋翼相反的方向转。|Without it, the body would turn the opposite way to the main rotor.'],
      ['黑鹰常做哪种非战斗任务？|Which non-combat job does the Black Hawk often do?', ['搜救和医疗后送|Search, rescue and flying patients', '送信|Delivering letters', '耕田|Ploughing fields'], 0, '它能在没有跑道的地方降落接人。|It can land where there is no runway to pick people up.']],
    wiki: ['Sikorsky UH-60 Black Hawk', 'UH-60黑鷹直升機'], media: 'UH-60 Black Hawk',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['停放|Parked', '旋翼启动|Rotors start', '悬停|Hover', '前飞|Forward flight'][st] || ''], ['示意速度|Shown speed', st >= 3 ? '≈ 250 km/h' : '0']]; },
    chain: ['停放|Parked', '旋翼|Rotors', '悬停|Hover', '前飞|Forward flight'], powerAt: 1,
    steps: [
      { c: '停在直升机坪上的黑鹰。旁边的人约 1.75 米高。|A Black Hawk parked on a helipad. The person is about 1.75 m tall.', cam: [7, 2.4, 8], at: [0.5, 1.4, 0.3], d: 6 },
      { c: '两台发动机启动，主旋翼和尾桨越转越快，吹起地面的尘土。|Both engines start; the main and tail rotors spin up and blow dust off the ground.', cam: [8, 4.2, 9], at: [-0.5, 1.8, 0], d: 7 },
      { c: '直升机垂直升起并在空中悬停。|The helicopter lifts straight up and hovers.', cam: [8.5, 3.2, 10], at: [-0.4, 3.0, 0], d: 7 },
      { c: '机头稍微向下，向前飞行。|The nose tips down a little and it flies forward.', cam: [-7, 5.5, 10], at: [0, 4.5, 0], d: 12 }
    ],
    view: { cam: [8, 3.5, 9], at: [0, 1.6, 0] }, sound: 'rotor',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 2;
      var ac = K.group([0, 0, 0]), b = K.group(null, { p: ac });
      var olive = X.paint('#ffffff', { map: F.panel('#4f5a42', 5, 3), r: 0.7 }), dark = X.paint('#3a4232', { r: 0.7 });
      var fus = X.loft([[3.45, 0.92, 0.02, 0.02, 2], [3.3, 0.92, 0.22, 0.22, 2.1], [2.9, 0.98, 0.48, 0.48, 2.5], [2.2, 1.04, 0.58, 0.6, 3], [0.6, 1.05, 0.6, 0.62, 3.4], [-0.6, 1.12, 0.56, 0.56, 3.2], [-1.4, 1.36, 0.32, 0.34, 2.5], [-2.6, 1.56, 0.19, 0.2, 2], [-4.0, 1.66, 0.13, 0.15, 2], [-4.55, 1.7, 0.11, 0.13, 2]], olive, null, { p: b, seg: 40, n: 60 });
      var rows = fus.loft, gl = X.glassDark();
      X.patch(rows, 3.25, 2.85, Math.PI - 0.95, Math.PI + 0.95, gl, { p: b, off: 0.006 });
      [1, -1].forEach(function (s) {
        var a0 = s > 0 ? 1.6 : 2 * Math.PI - 2.35, a1 = s > 0 ? 2.35 : 2 * Math.PI - 1.6;
        X.patch(rows, 2.7, 2.15, a0, a1, gl, { p: b, off: 0.006 });
        X.patch(rows, 1.75, 1.35, a0 + 0.05, a1 - 0.2, gl, { p: b, off: 0.006 });
        X.patch(rows, 1.2, 0.8, a0 + 0.05, a1 - 0.2, gl, { p: b, off: 0.006 });
      });
      X.loft([[1.5, 1.86, 0.02, 0.02, 2], [1.2, 1.9, 0.38, 0.16, 2.6], [-0.6, 1.92, 0.42, 0.18, 2.8], [-1.2, 1.85, 0.2, 0.1, 2]], olive, null, { p: b, seg: 28, n: 24 });
      [-1, 1].forEach(function (s) { K.cyl(0.12, 0.12, 0.08, M.black(), [1.3, 1.92, s * 0.32], { p: b, rz: Math.PI / 2 }); });
      K.cyl(0.1, 0.13, 0.42, dark, [0.55, 2.2, 0], { p: b });
      var mr = F.rotor(K, X, 4, 4.09, 0.27, X.paint('#2b2f2c', { r: 0.6 }), [0.55, 2.42, 0], { p: b });
      X.foil([{ le: [-3.85, 1.65, 0], c: 0.95, t: 0.14 }, { le: [-4.55, 2.6, 0], c: 0.62, t: 0.12 }], olive, null, { p: b, up: 'z' });
      var trp = K.group([-4.6, 2.35, 0.17], { p: b, rx: Math.PI / 2 }), tr = F.rotor(K, X, 4, 0.83, 0.12, X.paint('#2b2f2c'), [0, 0, 0], { p: trp }); tr.blur.visible = false;
      X.wings({ le: [-3.95, 1.75], c: 0.48, t: 0.1 }, { le: [-4.05, 1.75], c: 0.4, t: 0.1 }, 1.1, olive, { n: 2, p: b });
      /* wheels */
      var wheels = [];
      [-1, 1].forEach(function (s) { K.rod([0.95, 0.22, s * 0.92], [1.05, 0.6, s * 0.55], 0.035, M.iron(), { p: b }); K.rod([0.95, 0.22, s * 0.92], [0.6, 0.55, s * 0.55], 0.03, M.iron(), { p: b }); wheels.push(X.wheel(0.22, 0.14, [0.95, 0.22, s * 0.95], { p: b })); });
      K.rod([-4.0, 0.12, 0], [-3.9, 1.5, 0], 0.03, M.iron(), { p: b }); X.wheel(0.11, 0.07, [-4.0, 0.11, 0], { p: b });
      K.box(0.5, 0.06, 0.06, dark, [2.9, 1.4, 0.0], { p: b, r: 0.02 });
      var hp = F.heli(K, X, S, { ac: ac, mainRotor: mr, tailRotor: tr, tailAxis: 'y', blur: mr.blur, person: [3.2, 2.2] });
      K.label('主旋翼|Main rotor', [2.5, 2.5, 0.5], { to: 1 });
      K.label('尾桨|Tail rotor', [-4.6, 2.4, 0.3], { to: 1 });
      K.label('机舱门|Cabin door', [0.8, 1.2, 0.68], { to: 0 });
    }
  });

  /* ======================= Bayraktar TB2 (1 unit = 2 m) ======================= */
  H.item({
    id: 'tb2', room: 'drone', e: '🛸', n: '“旗手”TB2 无人机|Bayraktar TB2',
    what: '一种中空长航时无人机，由地面站的操作员遥控，可以在空中停留一整天。|A medium-altitude, long-endurance drone, flown by crews at a ground station, that can stay up for a whole day.',
    how: 'TB2 主要用来侦察和监视：用机头下的摄像球观察地面，帮助巡逻边境和海岸，也曾用于森林火灾和灾区观察。有些国家的型号可以携带武器。|The TB2 is mainly used for watching from the sky: the camera ball under its nose looks at the ground to patrol borders and coasts, and it has been used to watch forest fires and disaster areas. Some countries\' versions can carry weapons.',
    nums: [['翼展|Wingspan', '约 12 m|about 12 m'], ['长度|Length', '约 6.5 m|about 6.5 m'], ['续航时间|Endurance', '约 24 小时以上|about 24 h or more'], ['巡航速度|Cruise speed', '约 130 km/h|about 130 km/h']],
    users: ['tr', 'ua', 'pk', 'pl'],
    year: 2014, place: ['土耳其伊斯坦布尔附近|Near Istanbul, Türkiye', 41.0, 28.97],
    hist: '由土耳其公司研制，2014 年前后首飞，之后出口到二十多个国家。|Developed by a Turkish company, it first flew around 2014 and has since been exported to more than twenty countries.',
    facts: ['它用汽油活塞发动机带动机尾的螺旋桨“推”着前进。|A petrol piston engine turns a propeller at the back that pushes it along.', '机尾两根尾撑连着一个倒 V 形尾翼。|Two tail booms hold an upside-down V tail.'],
    quiz: [['TB2 的螺旋桨在哪里？|Where is the TB2\'s propeller?', ['机尾|At the back', '机头|At the nose', '机翼尖|On the wing tips'], 0, '它是推进式螺旋桨，在机身后面。|It is a pusher propeller behind the body.'],
      ['谁在驾驶 TB2？|Who flies a TB2?', ['地面站的操作员|A crew at a ground station', '机上的飞行员|A pilot on board', '没有人|Nobody at all'], 0, '无人机上没有人，由地面的人遥控和监督。|There is nobody on board; people on the ground fly and watch it.'],
      ['机头下的圆球是什么？|What is the ball under the nose?', ['摄像和传感器|Cameras and sensors', '油箱|A fuel tank', '轮子|A wheel'], 0, '它能转动，用普通和热像摄像机观察地面。|It turns to watch the ground with normal and heat cameras.']],
    wiki: ['Baykar Bayraktar TB2', '旗手TB2無人機'], media: 'Bayraktar TB2',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['停放|Parked', '启动|Engine start', '起飞|Take-off', '爬升|Climb', '巡逻|Patrol'][st] || '']]; },
    chain: ['停放|Parked', '启动|Engine', '起飞|Take-off', '爬升|Climb', '巡逻|Patrol'],
    steps: [
      { c: '停在跑道上的 TB2。它翼展约 12 米，旁边的人约 1.75 米高。|A TB2 on the runway. Its wings span about 12 m; the person is about 1.75 m tall.', cam: [4.5, 1.8, 6], at: [0, 0.7, 0.3], d: 6 },
      { c: '发动机启动，机尾的推进螺旋桨转起来。|The engine starts and the pusher propeller at the back spins.', cam: [-4.5, 1.6, 4.5], at: [-1, 0.8, 0], d: 6 },
      { c: '沿跑道加速后起飞。|It speeds along the runway and takes off.', cam: [5, 1.4, 7], at: [0, 0.8, 0], d: 7 },
      { c: '收不起的起落架留在外面，它慢慢爬升到巡逻高度。|Its fixed landing gear stays down as it climbs slowly to patrol height.', cam: [-4, 2.6, 6.5], at: [0, 1.4, 0], d: 9 },
      { c: '在空中长时间盘旋，机头下的摄像球观察地面。|It circles for hours while the camera ball under the nose watches the ground.', cam: [4, 3.2, 6], at: [0, 1.4, 0], d: 12 }
    ],
    view: { cam: [6, 2.5, 7], at: [0, 0.8, 0] }, sound: 'prop',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 2;
      var ac = K.group([0, 0, 0]), b = K.group([0, -0.24, 0], { p: ac });
      var grey = X.paint('#ffffff', { map: F.panel('#bfc4c7', 4, 2), r: 0.45 }), dark = X.paint('#5d646b');
      X.loft([[1.64, 0.74, 0.01, 0.01, 2], [1.5, 0.76, 0.15, 0.17, 2], [1.05, 0.78, 0.2, 0.22, 2.2], [0.0, 0.79, 0.21, 0.21, 2.2], [-0.9, 0.81, 0.15, 0.14, 2.1], [-1.45, 0.83, 0.07, 0.07, 2]], grey, null, { p: b, seg: 32, n: 40 });
      X.wings({ le: [0.35, 0.94], c: 0.56, t: 0.13 }, { le: [0.2, 1.0], c: 0.3, t: 0.11 }, 3.0, grey, { n: 6, p: b, camber: 0.02 });
      [-1, 1].forEach(function (s) { K.rod([0.2, 0.92, s * 0.75], [-2.0, 0.92, s * 0.75], 0.035, grey, { p: b }); });
      /* the inverted V tail: two surfaces meeting above the centre line */
      [-1, 1].forEach(function (s) {
        var a = new T.Vector3(-1.85, 0.92, s * 0.75), c = new T.Vector3(-1.9, 1.32, 0);
        K.box(0.38, 0.04, a.distanceTo(c), grey, [(a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2], { p: b, r: 0.01, rx: s * Math.atan2(0.4, 0.75) });
      });
      var pr = X.prop(2, 0.45, [-1.5, 0.83, 0], { p: b, pitch: 0.4 }); pr.rotation.y = Math.PI;
      K.ball(0.12, X.paint('#3b4046', { r: 0.3 }), [1.15, 0.53, 0], { p: b });
      K.ball(0.06, X.glassDark(), [1.24, 0.5, 0], { p: b });
      K.box(0.24, 0.05, 0.02, dark, [0.4, 1.02, 0], { p: b, r: 0.01, rz: -0.3 });
      var wheels = [];
      K.rod([1.1, 0.1, 0], [1.1, 0.4, 0], 0.02, M.chrome(), { p: ac }); wheels.push(X.wheel(0.1, 0.06, [1.1, 0.1, 0], { p: ac }));
      [-1, 1].forEach(function (s) { K.rod([0.05, 0.12, s * 0.45], [0.05, 0.4, s * 0.12], 0.025, M.chrome(), { p: ac }); wheels.push(X.wheel(0.12, 0.07, [0.05, 0.12, s * 0.47], { p: ac })); });
      F.fly(K, X, S, { ac: ac, wheels: wheels, r: 0.12, props: [pr], propRate: 45, person: [1.9, 1.2], vr: 5, rotate: 0.1, bank: 0.3 });
      K.label('摄像球|Camera ball', [1.15, 0.4, 0.2], { to: 0 });
      K.label('推进螺旋桨|Pusher propeller', pr, { from: 1, to: 1 });
      K.label('倒 V 形尾翼|Inverted-V tail', [-1.9, 1.35, 0], { to: 0 });
    }
  });

  /* ======================= Leopard 2 (1 unit = 1 m) ======================= */
  H.item({
    id: 'leopard-2', room: 'tank', e: '🛡️', n: '“豹 2”主战坦克|Leopard 2',
    what: '德国设计的主战坦克，有厚重的装甲、一门长长的主炮和宽大的履带，许多欧洲和亚洲国家使用。|A German-designed main battle tank with heavy armour, a long main gun and wide tracks, used by many countries in Europe and Asia.',
    how: '坦克是陆军中装甲最重的车辆，能越过泥地、沟渠和崎岖地形，保护车内的四名乘员。和平时期它们多数时间在训练场和演习中，也会在阅兵和博物馆展出。|A tank is the most heavily armoured vehicle in an army. It crosses mud, ditches and rough ground while protecting its four crew inside. In peacetime most of its time is spent on training grounds and in exercises, and it also appears in parades and museums.',
    nums: [['长度（含炮管）|Length (with gun)', '约 11 m|about 11 m'], ['宽度|Width', '约 3.8 m|about 3.8 m'], ['重量|Weight', '约 60 吨|about 60 t'], ['公路速度|Road speed', '约 70 km/h|about 70 km/h'], ['乘员|Crew', '4 人|4']],
    ver: 'Leopard 2A6', users: ['de', 'nl', 'es', 'se', 'pl', 'ca', 'sg', 'id', 'tr', 'ua'],
    year: 1979, place: ['德国慕尼黑|Munich, Germany', 48.14, 11.58],
    hist: '1970 年代在德国研制，1979 年开始服役，之后多次升级，A5 型起炮塔前面变成楔形。|Developed in Germany in the 1970s and in service from 1979, it has been upgraded many times; from the A5 version the turret front became wedge-shaped.',
    facts: ['它的履带每边由 7 个负重轮支撑。|Each track runs over 7 road wheels.', '在水较深的地方，它可以装上通气管涉水前进。|With a snorkel fitted it can drive through deep water.'],
    quiz: [['坦克为什么用履带而不是轮子？|Why does a tank use tracks instead of wheels?', ['把重量分散，在软地上不易陷下去|To spread its weight so it does not sink into soft ground', '为了更好看|To look nicer', '因为更轻|Because they are lighter'], 0, '宽大的履带像雪鞋一样，让 60 吨的车不会陷进泥里。|Wide tracks work like snowshoes so a 60-tonne vehicle does not sink in mud.'],
      ['豹 2 有几名乘员？|How many crew does a Leopard 2 have?', ['2|2', '4|4', '8|8'], 1, '车长、炮手、装填手和驾驶员。|Commander, gunner, loader and driver.'],
      ['豹 2 最早来自哪个国家？|Which country first built the Leopard 2?', ['德国|Germany', '日本|Japan', '巴西|Brazil'], 0, '它在德国设计制造，后来很多国家购买。|It was designed and built in Germany, then bought by many countries.']],
    wiki: ['Leopard 2', '豹2主戰坦克'], media: 'Leopard 2A6 tank',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['停放|Parked', '发动机|Engine', '行驶|Driving', '越野|Rough ground', '转弯|Turning'][st] || ''], ['示意速度|Shown speed', st >= 2 ? '≈ ' + (20 + 10 * v) + ' km/h' : '0']]; },
    chain: ['停放|Parked', '发动机|Engine', '行驶|Drive', '越野|Rough ground', '转弯|Turn'],
    steps: [
      { c: '停在训练场上的豹 2。旁边的人约 1.75 米高。|A Leopard 2 on a training ground. The person is about 1.75 m tall.', cam: [7.5, 3.2, 9], at: [0.8, 1.3, 0], d: 6 },
      { c: '柴油发动机启动，车尾排出废气。|The diesel engine starts and exhaust comes out at the back.', cam: [-8, 3.2, 7], at: [-1.5, 1.3, 0], d: 6 },
      { c: '履带转动，坦克向前开。|The tracks turn and the tank drives forward.', cam: [8, 2.6, 10], at: [0.5, 1.3, 0], d: 7 },
      { c: '在崎岖的地面上颠簸前进，扬起尘土。|It rocks over rough ground and throws up dust.', cam: [-7, 3.2, 10], at: [0, 1.3, 0], d: 8 },
      { c: '车身转向，炮塔也慢慢转动。|The hull turns and the turret slowly turns too.', cam: [6, 5, 9], at: [0.5, 1.5, 0], d: 12 }
    ],
    view: { cam: [8, 3.5, 10], at: [0.5, 1.3, 0] }, sound: 'diesel',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 1;
      var root = K.group([0, 0, 0]), body = K.group(null, { p: root });
      var camo = X.paint('#ffffff', { map: F.camo(['#4d5a3b', '#2f3628', '#6e6a4f'], 2), r: 0.8, m: 0.1, cc: 0 });
      var plain = X.paint('#4b5639', { r: 0.8, cc: 0 }), dark = X.paint('#2b2f27', { r: 0.8, cc: 0 });
      K.extrude([[3.85, 0.95], [3.05, 1.62], [-3.75, 1.62], [-3.85, 1.0], [-3.6, 0.55], [3.25, 0.52]], 2.6, camo, [0, 0, 0], { p: body, bevel: 0.05 });
      [-1, 1].forEach(function (s) {
        K.box(7.25, 0.55, 0.06, camo, [-0.05, 1.12, s * 1.78], { p: body, r: 0.02 });
        K.box(7.25, 0.06, 0.55, plain, [-0.05, 1.6, s * 1.55], { p: body, r: 0.02 });
      });
      /* running gear */
      var wheels = [], tracks = [];
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < 7; i++) { var w = X.wheel(0.34, 0.5, [2.55 - i * 0.86, 0.42, s * 1.42], { p: body, hub: X.paint('#3f4833', { r: 0.8 }) }); w.r = 0.34; wheels.push(w); }
        var sp = X.wheel(0.32, 0.5, [-3.45, 0.72, s * 1.42], { p: body }); sp.r = 0.32; wheels.push(sp);
        var id = X.wheel(0.3, 0.5, [3.35, 0.72, s * 1.42], { p: body }); id.r = 0.3; wheels.push(id);
        tracks.push(F.track(K, X, 6.95, 0.82, 0.64, [-0.05, 0.44, s * 1.42], { p: body }));
      });
      /* turret with wedge front, gun, sights and stowage */
      var tur = K.group([0.3, 1.62, 0], { p: body });
      K.extrude([[1.15, 1.7], [-1.9, 1.7], [-2.25, 1.3], [-2.25, -1.3], [-1.9, -1.7], [1.15, -1.7], [2.1, -0.36], [2.1, 0.36]].map(function (q) { return [q[0], q[1]]; }), 0.82, camo, [0, 0.41, 0], { p: tur, rx: -Math.PI / 2, bevel: 0.04 });
      K.box(0.5, 0.5, 0.75, plain, [2.0, 0.45, 0], { p: tur, r: 0.05 });
      K.rod([2.2, 0.45, 0], [6.8, 0.45, 0], 0.085, plain, { p: tur });
      K.cyl(0.12, 0.12, 0.6, plain, [4.0, 0.45, 0], { p: tur, rz: Math.PI / 2 });
      K.cyl(0.095, 0.095, 0.14, dark, [6.82, 0.45, 0], { p: tur, rz: Math.PI / 2 });
      K.box(0.42, 0.35, 0.34, plain, [-0.6, 0.98, -0.75], { p: tur, r: 0.05 });
      K.box(0.3, 0.25, 0.25, dark, [-0.45, 1.27, -0.75], { p: tur, r: 0.03 });
      K.box(0.45, 0.32, 0.3, plain, [0.9, 0.95, 0.85], { p: tur, r: 0.04 });
      K.box(0.32, 0.05, 0.32, dark, [-0.3, 0.84, 0.55], { p: tur, r: 0.02 });
      K.box(0.6, 0.5, 2.4, plain, [-2.55, 0.35, 0], { p: tur, r: 0.05 });
      /* rear grilles */
      K.box(1.3, 0.02, 2.0, dark, [-3.0, 1.63, 0], { p: body, r: 0.01 });
      F.drive(K, X, S, { root: root, body: body, wheels: wheels, track: function (d) { tracks.forEach(function (t) { t.set(d); }); }, turret: tur, exhaust: [[-3.9, 1.3, 1.0], [-3.9, 1.3, -1.0]], person: [3.4, 2.8], rear: -4, width: 3.8 });
      K.label('主炮|Main gun', [5.2, 2.3, 0], { to: 0 });
      K.label('楔形炮塔|Wedge turret', [2.0, 2.6, 0.6], { to: 0 });
      K.label('履带|Track', [0, 0.5, 1.9], { from: 2, to: 2 });
    }
  });

  /* ======================= AV8 Gempita (1 unit = 1 m) ======================= */
  H.item({
    id: 'gempita', room: 'armour', e: '🚙', n: 'AV8“雷霆”八轮装甲车|AV8 Gempita',
    what: '马来西亚陆军使用的八轮装甲车，由马来西亚公司在彭亨州北根制造。|An eight-wheeled armoured vehicle of the Malaysian Army, built by a Malaysian company in Pekan, Pahang.',
    how: '八轮装甲车用来在公路和野外运送士兵，车身装甲保护乘员。它有多种版本，例如运兵、指挥、救护和维修车。轮式车比履带车在公路上更快、更安静。|An 8x8 armoured vehicle carries soldiers on roads and across country, with armour protecting those inside. There are many versions, such as troop carrier, command, ambulance and recovery. Wheels make it faster and quieter on roads than a tracked vehicle.',
    nums: [['长度|Length', '约 8 m|about 8 m'], ['宽度|Width', '约 2.7 m|about 2.7 m'], ['重量|Weight', '约 25–30 吨|about 25–30 t'], ['公路速度|Road speed', '约 100 km/h|about 100 km/h']],
    users: ['my'],
    year: 2014, place: ['马来西亚彭亨州北根|Pekan, Pahang, Malaysia', 3.49, 103.39],
    hist: '在土耳其 FNSS 公司的 Pars 八轮车基础上合作开发，2010 年代中期开始交付马来西亚陆军。|Developed with Türkiye\'s FNSS from its Pars 8x8 design, it began to reach the Malaysian Army in the mid-2010s.',
    facts: ['“Gempita”在马来语里有“雷鸣、轰动”的意思。|"Gempita" means something like "thunderous" in Malay.', '八个轮子都能驱动，有些车前轮和后轮都能转向。|All eight wheels are driven, and on some versions both the front and rear wheels steer.'],
    quiz: [['AV8 Gempita 有几个轮子？|How many wheels does the AV8 Gempita have?', ['4|4', '6|6', '8|8'], 2, '名字里的“8”就是八个轮子。|The "8" in its name stands for eight wheels.'],
      ['它在哪里制造？|Where is it built?', ['马来西亚|Malaysia', '美国|USA', '法国|France'], 0, '在马来西亚彭亨州北根的工厂组装。|It is assembled at a factory in Pekan, Pahang, Malaysia.'],
      ['轮式装甲车比坦克有什么好处？|What is one advantage of wheels over tracks?', ['在公路上更快更安静|Faster and quieter on roads', '装甲更厚|Thicker armour', '能飞|It can fly'], 0, '轮子在硬路上阻力小，也比较省油。|Wheels roll easily on hard roads and use less fuel.']],
    wiki: ['AV8 Gempita', 'AV8装甲车'], media: 'AV8 Gempita',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['停放|Parked', '发动机|Engine', '行驶|Driving', '越野|Rough ground', '转弯|Turning'][st] || '']]; },
    chain: ['停放|Parked', '发动机|Engine', '行驶|Drive', '越野|Rough ground', '转弯|Turn'],
    steps: [
      { c: '停在路边的 AV8 Gempita。旁边的人约 1.75 米高。|An AV8 Gempita parked by the road. The person is about 1.75 m tall.', cam: [7.5, 3, 8.5], at: [0.5, 1.3, 0], d: 6 },
      { c: '发动机启动，车身轻轻震动。|The engine starts and the body hums.', cam: [-7.5, 3, 7], at: [-1, 1.3, 0], d: 6 },
      { c: '八个轮子一起转动，在路上前进。|All eight wheels turn as it drives along.', cam: [8, 2.4, 10], at: [0.3, 1.3, 0], d: 7 },
      { c: '离开公路，在崎岖的野地上前进。|It leaves the road and crosses rough ground.', cam: [-7, 3.2, 9.5], at: [0, 1.3, 0], d: 8 },
      { c: '转弯，车顶的小炮塔也转动。|It turns, and the small turret on the roof turns too.', cam: [6, 5, 9], at: [0.3, 1.5, 0], d: 12 }
    ],
    view: { cam: [8, 3.4, 10], at: [0.3, 1.3, 0] }, sound: 'diesel',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 1;
      var root = K.group([0, 0, 0]), body = K.group(null, { p: root });
      var camo = X.paint('#ffffff', { map: F.camo(['#5a6646', '#3a4330', '#7c7553'], 2), r: 0.8, cc: 0 }), plain = X.paint('#56613f', { r: 0.8, cc: 0 }), dark = X.paint('#2d3128', { r: 0.8, cc: 0 });
      K.extrude([[4.0, 1.25], [3.45, 0.62], [-3.6, 0.62], [-4.0, 1.0], [-4.0, 2.1], [2.7, 2.2], [3.95, 1.75]], 2.7, camo, [0, 0, 0], { p: body, bevel: 0.06 });
      [-1, 1].forEach(function (s) { K.box(7.2, 0.1, 0.18, plain, [-0.2, 1.5, s * 1.38], { p: body, r: 0.02 }); });
      var wheels = [];
      [2.55, 1.25, -0.75, -2.05].forEach(function (x) { [-1, 1].forEach(function (s) { var w = X.wheel(0.55, 0.38, [x, 0.55, s * 1.22], { p: body, hub: X.paint('#3f4833') }); w.r = 0.55; wheels.push(w); }); });
      /* windscreens, hatches, lights */
      [-1, 1].forEach(function (s) { K.box(0.04, 0.28, 0.42, X.glassDark(), [3.5, 1.85, s * 0.6], { p: body, rz: -0.75 }); });
      K.box(0.5, 0.08, 0.5, dark, [2.0, 2.22, -0.6], { p: body, r: 0.03 });
      K.box(0.04, 0.9, 0.9, dark, [-4.02, 1.5, 0.4], { p: body, r: 0.02 });
      [-1, 1].forEach(function (s) { K.led([4.0, 1.4, s * 1.05], '#fff2c0', 0.06, { p: body }); });
      var tur = K.group([0.3, 2.2, 0], { p: body });
      K.cyl(0.75, 0.85, 0.55, plain, [0, 0.27, 0], { p: tur, seg: 8 });
      K.box(0.45, 0.35, 0.5, plain, [0.7, 0.3, 0], { p: tur, r: 0.04 });
      K.rod([0.9, 0.3, 0], [2.7, 0.3, 0], 0.045, dark, { p: tur });
      K.box(0.25, 0.25, 0.25, dark, [-0.2, 0.7, 0.4], { p: tur, r: 0.03 });
      F.drive(K, X, S, { root: root, body: body, wheels: wheels, r: 0.55, turret: tur, exhaust: [[-1.0, 2.2, 1.35]], person: [3.4, 2.4], rear: -4.1, width: 2.8, kind: 'crew' });
      K.label('8 个车轮|8 wheels', [0.5, 0.4, 1.6], { to: 0 });
      K.label('小炮塔|Small turret', [0.3, 3.0, 0], { to: 0 });
    }
  });

  /* ======================= Maharaja Lela-class frigate (1 unit = 8 m) ======================= */
  H.item({
    id: 'maharaja-lela', room: 'ship', e: '🚢', n: '“马哈拉惹·列拉”级护卫舰|Maharaja Lela-class frigate',
    what: '马来西亚皇家海军的新一代护卫舰（又称濒海战斗舰），在霹雳州红土坎建造，外形简洁、表面平滑以减少雷达反射。|A new class of frigate for the Royal Malaysian Navy, also called the Littoral Combat Ship, built in Lumut, Perak. Its clean, flat-sided shape reflects less radar.',
    how: '护卫舰保护海上航道、巡逻领海和专属经济区，也参与海上搜救、反海盗巡逻和国际演习。舰尾有直升机甲板和机库。|A frigate protects sea lanes and patrols a country\'s waters and economic zone. It also helps with search and rescue at sea, anti-piracy patrols and international exercises. There is a helicopter deck and hangar at the stern.',
    nums: [['长度|Length', '约 111 m|about 111 m'], ['宽度|Beam', '约 16 m|about 16 m'], ['排水量|Displacement', '约 3,100 吨|about 3,100 t'], ['最大速度|Top speed', '约 28 节（52 km/h）|about 28 knots (52 km/h)']],
    users: ['my'],
    year: 2017, place: ['马来西亚霹雳州红土坎|Lumut, Perak, Malaysia', 4.23, 100.63],
    hist: '以法国 Gowind 设计为基础，首舰于 2017 年在红土坎下水。这个项目多次延误，目前仍在建造和测试中。|Based on France\'s Gowind design, the first ship was launched at Lumut in 2017. The programme has had long delays and is still being built and tested.',
    facts: ['舰上有一根高大的一体化桅杆，雷达和传感器都装在里面。|A tall integrated mast holds its radars and sensors.', '“Maharaja Lela”是霹雳州一位历史人物的名字。|"Maharaja Lela" is the name of a historical figure from Perak.'],
    quiz: [['护卫舰舰尾平平的甲板做什么用？|What is the flat deck at the frigate\'s stern for?', ['直升机起降|Helicopters to land and take off', '游泳池|A swimming pool', '停车|Car parking'], 0, '甲板前面还有机库，可以停放一架直升机。|There is a hangar in front of it for one helicopter.'],
      ['为什么舰身的侧面平而倾斜？|Why are the ship\'s sides flat and sloped?', ['减少雷达反射|To reflect less radar', '让它更快|To make it faster', '方便油漆|To make painting easier'], 0, '平滑倾斜的表面把雷达波反射到别的方向。|Flat sloped surfaces bounce radar waves away.'],
      ['这一级护卫舰在哪里建造？|Where are these frigates built?', ['马来西亚红土坎|Lumut, Malaysia', '新加坡|Singapore', '英国|UK'], 0, '在霹雳州红土坎的造船厂建造。|At a shipyard in Lumut, Perak.']],
    wiki: ['Maharaja Lela-class frigate', '馬哈拉惹·列拉級巡防艦'], media: 'Maharaja Lela class frigate',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['靠码头|At the quay', '出港|Leaving port', '巡航|Cruising', '转向|Turning'][st] || ''], ['示意速度|Shown speed', st >= 2 ? '≈ 18 节|≈ 18 knots' : st === 1 ? '≈ 8 节|≈ 8 knots' : '0']]; },
    chain: ['码头|Quay', '出港|Leave port', '巡航|Cruise', '转向|Turn'], powerAt: 1,
    steps: [
      { c: '护卫舰停靠在码头。码头上的人约 1.75 米高，船长约 111 米。|The frigate is tied up at the quay. The person on the quay is about 1.75 m tall; the ship is about 111 m long.', cam: [9, 3.2, 14], at: [1.0, 1.2, -1], d: 6 },
      { c: '离开码头，慢慢驶出港口。|It leaves the quay and moves slowly out of port.', cam: [14, 6, 16], at: [0, 1.2, 0], d: 7 },
      { c: '在开阔海面上巡航，船尾留下白色航迹。|It cruises on the open sea, leaving a white wake.', cam: [-14, 5, 14], at: [0, 1.4, 0], d: 9 },
      { c: '转向时船身微微倾斜。|The ship leans a little as it turns.', cam: [12, 9, 14], at: [0, 1.4, 0], d: 12 }
    ],
    view: { cam: [14, 6, 17], at: [0, 1.3, 0] }, sound: 'sea',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 8;
      var root = K.group([0, 0, 0]), ship = K.group(null, { p: root });
      var grey = X.paint('#ffffff', { map: F.panel('#a6adb2', 5, 4), r: 0.6 }), dgrey = X.paint('#7e868c', { r: 0.6 }), deckM = X.paint('#6f767b', { r: 0.85, cc: 0 });
      X.loft([[6.95, 0.62, 0.02, 0.22, 2], [6.3, 0.48, 0.42, 0.4, 2.1], [5.0, 0.32, 0.8, 0.55, 2.5], [2.5, 0.27, 0.99, 0.62, 3], [-2.5, 0.27, 1.0, 0.62, 3.4], [-5.7, 0.33, 0.97, 0.48, 3.8], [-6.95, 0.4, 0.94, 0.36, 4]], grey, null, { p: ship, seg: 40, n: 50 });
      X.loft([[6.9, 0.84, 0.02, 0.02, 2], [6.0, 0.86, 0.38, 0.02, 2.2], [4.5, 0.87, 0.82, 0.02, 3], [-6.9, 0.85, 0.92, 0.02, 4]], deckM, null, { p: ship, seg: 24, n: 30 });
      K.box(12.5, 0.08, 0.02, X.paint('#2b2f33'), [0, 0.0, 1.0], { p: ship, r: 0 });
      /* superstructure blocks with sloped sides */
      K.extrude([[3.3, 0.85], [3.3, 1.75], [2.2, 2.05], [1.2, 2.1], [-2.7, 1.75], [-2.7, 0.85]], 1.55, grey, [0, 0, 0], { p: ship, bevel: 0.03 });
      K.box(0.02, 0.12, 1.2, X.glassDark(), [3.12, 1.85, 0], { p: ship, rz: 0.3, r: 0 });
      K.extrude([[-2.7, 0.85], [-2.7, 1.62], [-4.0, 1.55], [-4.0, 0.85]], 1.75, grey, [0, 0, 0], { p: ship, bevel: 0.03 });
      K.lathe([[0.42, 0], [0.36, 0.6], [0.24, 1.1], [0.14, 1.45], [0.02, 1.55]], grey, [1.4, 2.05, 0], { p: ship, seg: 6 });
      K.box(0.5, 0.06, 0.5, dgrey, [1.4, 2.9, 0], { p: ship, r: 0.02 });
      var radar = K.group([1.4, 3.65, 0], { p: ship });
      K.box(0.08, 0.3, 0.55, dgrey, [0, 0, 0], { p: radar, r: 0.02 });
      K.rod([1.4, 3.1, 0], [1.4, 3.55, 0], 0.03, dgrey, { p: ship });
      /* bow gun turret (outside only) */
      var gun = K.group([4.7, 0.88, 0], { p: ship });
      K.extrude([[0.35, 0], [0.2, 0.28], [-0.35, 0.28], [-0.35, 0]], 0.55, grey, [0, 0, 0], { p: gun, bevel: 0.02 });
      K.rod([0.3, 0.17, 0], [1.05, 0.17, 0], 0.025, dgrey, { p: gun });
      /* boats and life rafts */
      [-1, 1].forEach(function (s) { K.box(0.75, 0.22, 0.32, X.paint('#e8e6df'), [-0.5, 1.2, s * 0.9], { p: ship, r: 0.08 }); for (var i = 0; i < 3; i++) K.cyl(0.08, 0.08, 0.3, X.paint('#f2f2f2'), [-1.6 - i * 0.3, 1.0, s * 0.92], { p: ship, rz: Math.PI / 2 }); });
      /* helicopter deck markings */
      K.cyl(0.55, 0.55, 0.01, X.paint('#f2f0e6', { r: 0.9 }), [-5.4, 0.865, 0], { p: ship, cast: false });
      K.cyl(0.5, 0.5, 0.012, deckM, [-5.4, 0.866, 0], { p: ship, cast: false });
      K.text('01', 0.7, 0.5, [5.6, 0.62, 0.68], { p: ship, ry: 0.32, color: '#222a30' });
      F.sail(K, X, S, { root: root, ship: ship, beam: 2.0, bow: 6.9, stern: -6.9, sway: 1, person: [3.0, 0], foam: 1.3, update: function (S) { radar.rotation.y += S.dt * (S.on ? 2.5 : 0); } });
      K.label('一体化桅杆|Integrated mast', [1.4, 3.2, 0.3], { to: 0 });
      K.label('直升机甲板|Helicopter deck', [-5.4, 1.0, 0.3], { to: 0 });
      K.label('舰炮（外观）|Gun (outside)', [4.9, 1.3, 0.3], { to: 0 });
    }
  });

  /* ======================= Scorpène submarine (1 unit = 8 m) ======================= */
  H.item({
    id: 'scorpene', room: 'sub', e: '🌊', n: '“鲉鱼”级潜艇|Scorpène-class submarine',
    what: '法国设计的柴电潜艇。马来西亚皇家海军的两艘潜艇就是这种型号，2009 年交付。|A French-designed diesel-electric submarine. The Royal Malaysian Navy\'s two submarines are of this type and were delivered in 2009.',
    how: '柴电潜艇在水面或近水面时用柴油发电机给电池充电，潜入水下后用电池推动电动机，非常安静。它们用来巡逻和监视海域，也参加国际搜救和演习。|A diesel-electric submarine uses diesel generators to charge its batteries at or near the surface, then runs very quietly on battery power underwater. Submarines patrol and watch over a country\'s seas and also take part in international rescue exercises.',
    nums: [['长度|Length', '约 67 m|about 67 m'], ['直径|Diameter', '约 6.2 m|about 6.2 m'], ['水下排水量|Submerged displacement', '约 1,700–2,000 吨|about 1,700–2,000 t'], ['乘员|Crew', '约 30 人|about 30']],
    ver: 'CM-2000', users: ['my', 'in', 'br'],
    year: 2005, place: ['法国瑟堡|Cherbourg, France', 49.64, -1.62],
    hist: '由法国和西班牙的造船公司共同设计，首艇 2005 年交付智利。马来西亚的“东姑阿都拉曼”号和“敦阿都拉萨”号是该国第一批潜艇。|Designed by French and Spanish shipbuilders, the first boat went to Chile in 2005. Malaysia\'s KD Tunku Abdul Rahman and KD Tun Abdul Razak are the country\'s first submarines.',
    facts: ['潜艇上方高高的部分叫“指挥台围壳”，潜望镜和天线从这里升起。|The tall part on top is called the sail; periscopes and antennas rise from it.', '潜艇靠往压载水舱里灌水下潜，排水上浮。|A submarine dives by letting water into ballast tanks and rises by blowing it out.'],
    quiz: [['柴电潜艇在水下靠什么前进？|What drives a diesel-electric submarine underwater?', ['电池和电动机|Batteries and an electric motor', '风帆|Sails', '划桨|Oars'], 0, '在水下它关掉柴油机，安静地用电池。|Underwater it turns off the diesels and runs quietly on batteries.'],
      ['潜艇怎样下潜？|How does a submarine dive?', ['往压载水舱灌水|By filling ballast tanks with water', '把空气抽到外面|By pumping out its air', '用锚拉下去|By dropping an anchor'], 0, '变重后它就下沉，排出水就上浮。|Heavier, it sinks; blowing the water out makes it rise.'],
      ['马来西亚有几艘这种潜艇？|How many of these submarines does Malaysia have?', ['1|1', '2|2', '10|10'], 1, '两艘都在 2009 年交付。|Both were delivered in 2009.']],
    wiki: ['Scorpène-class submarine', '鮋魚級潛艇'], media: 'Scorpene class submarine',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['靠码头|At the quay', '出港|Leaving port', '水面航行|On the surface', '下潜|Diving'][st] || '']]; },
    chain: ['码头|Quay', '出港|Leave port', '水面|Surface', '下潜|Dive'], powerAt: 1,
    steps: [
      { c: '潜艇停在码头，大部分船身在水下。码头上的人约 1.75 米高。|The submarine is at the quay with most of its hull underwater. The person on the quay is about 1.75 m tall.', cam: [3.5, 1.6, 7.5], at: [1, 0.5, -0.5], d: 6 },
      { c: '离开码头，在水面上航行。|It leaves the quay and sails on the surface.', cam: [9, 3.5, 10], at: [0, 0.4, 0], d: 7 },
      { c: '水面航行时用柴油发电机给电池充电。|On the surface, diesel generators charge its batteries.', cam: [-9, 3, 9], at: [0, 0.4, 0], d: 8 },
      { c: '往压载水舱灌水，慢慢潜入水下，改用安静的电池动力。|It lets water into its ballast tanks, slips under the surface and runs quietly on batteries.', cam: [8, 1.5, 10], at: [0, -0.6, 0], d: 12 }
    ],
    view: { cam: [9, 3.5, 11], at: [0, 0.4, 0] }, sound: 'sea',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 8;
      var root = K.group([0, 0, 0]), ship = K.group(null, { p: root }), sub = K.group([0, 0, 0], { p: ship });
      var hullM = X.paint('#2a2e33', { r: 0.75, m: 0.2, cc: 0 }), dark = X.paint('#1d2024', { r: 0.8, cc: 0 });
      X.loft([[4.25, 0.12, 0.02, 0.02, 2], [4.0, 0.12, 0.2, 0.2, 2], [3.5, 0.12, 0.35, 0.35, 2], [2.6, 0.12, 0.39, 0.39, 2], [-2.0, 0.12, 0.39, 0.39, 2], [-3.2, 0.12, 0.3, 0.3, 2], [-4.0, 0.12, 0.13, 0.13, 2], [-4.25, 0.12, 0.04, 0.04, 2]], hullM, null, { p: sub, seg: 40, n: 50 });
      K.box(0.9, 0.62, 0.17, hullM, [1.3, 0.78, 0], { p: sub, r: 0.08 });
      X.wings({ le: [1.45, 0.86], c: 0.32, t: 0.12 }, { le: [1.38, 0.86], c: 0.25, t: 0.1 }, 0.42, hullM, { n: 2, p: sub });
      K.rod([1.15, 1.05, 0], [1.15, 1.35, 0], 0.018, dark, { p: sub }); K.rod([1.35, 1.05, 0], [1.35, 1.25, 0], 0.014, dark, { p: sub });
      /* cruciform stern planes and the propeller */
      X.wings({ le: [-3.45, 0.12], c: 0.38, t: 0.1 }, { le: [-3.6, 0.12], c: 0.26, t: 0.1 }, 0.62, hullM, { n: 2, p: sub });
      X.foil([{ le: [-3.45, -0.5, 0], c: 0.38, t: 0.1 }, { le: [-3.45, 0.74, 0], c: 0.38, t: 0.1 }], hullM, null, { p: sub, up: 'z' });
      var pr = X.prop(7, 0.26, [-4.3, 0.12, 0], { p: sub, mat: X.paint('#8c6a3a', { m: 0.8, r: 0.35 }), paddle: true, pitch: 0.9 }); pr.rotation.y = Math.PI;
      var sp = F.sail(K, X, S, { root: root, ship: ship, beam: 0.8, bow: 4.2, stern: -4.2, sway: 0.5, person: [2.0, 0], foam: 0.8, update: function (S) {
        var dv = S.step === 3 ? ease(clamp((S.f - 0.1) / 0.6)) : 0;
        sub.position.y = -1.5 * dv; sub.rotation.z = -0.06 * Math.sin(dv * Math.PI);
        pr.spin(S.on ? 6 + 2 * S.v : 0, S.dt);
        seaMat.transparent = dv > 0.01; seaMat.opacity = 1 - 0.45 * dv; seaMat.depthWrite = dv < 0.01;
      } });
      var seaMat = null; K.root.traverse(function (o) { if (!seaMat && o.isMesh && o.material && o.material.map && o.material.roughness === 0.18) seaMat = o.material; });
      K.label('指挥台围壳|Sail', [1.3, 1.2, 0.2], { to: 1 });
      K.label('十字形尾舵|Cross-shaped stern planes', [-3.6, 0.6, 0.3], { to: 0 });
    }
  });

  /* ======================= Patriot launcher (1 unit = 1 m) ======================= */
  H.item({
    id: 'patriot', room: 'air-def', e: '📡', n: '“爱国者”防空系统发射车|Patriot air-defence launcher',
    what: '“爱国者”是一种地对空防空系统，用来保护城市、机场和重要设施，防范来袭的飞机和导弹。这里展示的是装在拖车上的发射架（只展示外观）。|Patriot is a surface-to-air defence system that protects cities, airports and key sites from incoming aircraft and missiles. Shown here is its trailer-mounted launcher, from the outside only.',
    how: '一个“爱国者”单位由雷达、控制站、发电车和多辆发射车组成，分散部署在被保护的地方附近。发射车平时由卡车拖着移动，到达后展开支脚、升起发射箱。|A Patriot unit is made of a radar, a control station, power trucks and several launchers, spread out near the place being protected. Each launcher is towed by a truck; on arrival it lowers its legs and raises its box of canisters.',
    nums: [['发射车长度（含牵引车）|Length (with tractor)', '约 17 m|about 17 m'], ['首次部署|First deployed', '1980 年代|1980s'], ['每车发射箱|Canisters per launcher', '4 个（较早型号）|4 (earlier versions)']],
    users: ['us', 'de', 'nl', 'es', 'jp', 'kr', 'sa', 'pl', 'se', 'ua'],
    year: 1984, place: ['美国马萨诸塞州|Massachusetts, USA', 42.4, -71.4],
    hist: '1970 年代在美国研制，1984 年前后开始部署，之后多次升级，被十几个国家使用。|Developed in the USA in the 1970s and deployed from around 1984, it has been upgraded many times and is used by more than a dozen countries.',
    facts: ['名字 Patriot 在英文里是“爱国者”的意思。|Its name means "patriot" in English.', '一个完整单位通常包括多辆车，分散在几百米甚至更大的范围内。|A complete unit is several vehicles, spread over hundreds of metres or more.'],
    quiz: [['防空系统的主要任务是什么？|What is an air-defence system for?', ['保护地面上的人和设施|To protect people and places on the ground', '运送货物|To carry cargo', '修路|To build roads'], 0, '它负责防范来自空中的威胁。|It guards against threats from the sky.'],
      ['发射车怎样移动到新地方？|How does the launcher move to a new place?', ['由卡车拖着|A truck tows it', '自己飞过去|It flies there', '用船|By boat only'], 0, '拖车由一辆大型越野卡车牵引。|A big off-road truck tows its trailer.'],
      ['一个完整的单位只有一辆车吗？|Is a complete unit just one vehicle?', ['不是，有雷达、控制站和多辆发射车|No, it has a radar, a control station and several launchers', '是|Yes', '只有一个人|It is one person'], 0, '多辆车一起合作，分散部署。|Several vehicles work together, spread out.']],
    wiki: ['MIM-104 Patriot', '愛國者飛彈'], media: 'MIM-104 Patriot launcher',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['停放|Parked', '行驶|Driving', '展开|Setting up', '值守|On watch'][st] || '']]; },
    chain: ['停放|Parked', '行驶|Drive', '展开|Set up', '值守|On watch'],
    steps: [
      { c: '牵引车拖着发射车停在路边。旁边的人约 1.75 米高。|The truck and launcher trailer are parked. The person is about 1.75 m tall.', cam: [11, 4.5, 14], at: [-2.2, 1.6, 0], d: 6 },
      { c: '卡车拖着发射车开往部署地点。|The truck tows the launcher to its site.', cam: [-12, 4.5, 13], at: [-2.2, 1.6, 0], d: 8 },
      { c: '到达后停车，放下支脚，发射箱慢慢升起（只展示外观）。|On arrival it stops, lowers its legs, and the canister box slowly rises (outside view only).', cam: [10, 6, 12], at: [-4, 2.2, 0], d: 9 },
      { c: '发射车静静值守，保护附近的城市和机场。|The launcher stands quietly on watch, protecting the nearby city and airport.', cam: [-9, 7, 13], at: [-4, 2.5, 0], d: 12 }
    ],
    view: { cam: [12, 5, 15], at: [-2.2, 1.6, 0] }, sound: 'diesel',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 1;
      var root = K.group([0, 0, 0]), body = K.group(null, { p: root });
      var tan = X.paint('#ffffff', { map: F.camo(['#5b6747', '#3b4433', '#7a7655'], 3), r: 0.8, cc: 0 }), plain = X.paint('#56613f', { r: 0.8, cc: 0 }), dark = X.paint('#2a2d28', { r: 0.8, cc: 0 });
      /* tractor truck */
      K.box(2.3, 1.7, 2.5, tan, [3.6, 2.05, 0], { p: body, r: 0.12 });
      [-1, 1].forEach(function (s) { K.box(0.04, 0.6, 0.9, X.glassDark(), [4.76, 2.45, s * 0.6], { p: body, r: 0 }); });
      K.box(1.0, 1.1, 2.5, tan, [5.2, 1.75, 0], { p: body, r: 0.1 });
      K.box(7.0, 0.35, 2.2, plain, [1.7, 1.05, 0], { p: body, r: 0.05 });
      K.box(1.2, 0.8, 2.3, plain, [1.6, 1.6, 0], { p: body, r: 0.05 });
      var wheels = [];
      [4.8, 3.3, 0.9, -0.5].forEach(function (x) { [-1, 1].forEach(function (s) { var w = X.wheel(0.62, 0.45, [x, 0.62, s * 1.12], { p: body }); w.r = 0.62; wheels.push(w); }); });
      /* trailer */
      K.box(10.5, 0.4, 2.4, plain, [-4.9, 1.25, 0], { p: body, r: 0.05 });
      [-8.2, -9.3].forEach(function (x) { [-1, 1].forEach(function (s) { var w = X.wheel(0.55, 0.4, [x, 0.55, s * 1.1], { p: body }); w.r = 0.55; wheels.push(w); }); });
      var legs = [];
      [[-1.8, 1], [-1.8, -1], [-9.8, 1], [-9.8, -1]].forEach(function (q) { var l = K.group([q[0], 1.1, q[1] * 1.3], { p: body }); K.rod([0, 0, 0], [0, -0.9, 0], 0.07, dark, { p: l }); K.box(0.45, 0.06, 0.45, dark, [0, -0.92, 0], { p: l, r: 0.02 }); legs.push(l); });
      /* canister box on a hinge at the back */
      var hinge = K.group([-9.0, 1.65, 0], { p: body });
      for (var a = 0; a < 2; a++) for (var c = 0; c < 2; c++) K.box(6.6, 0.62, 0.62, tan, [3.3, 0.33 + a * 0.64, -0.32 + c * 0.64], { p: hinge, r: 0.04 });
      K.box(0.12, 1.32, 1.32, dark, [6.62, 0.65, 0], { p: hinge, r: 0.03 });
      var dr = F.drive(K, X, S, { root: root, body: body, wheels: wheels, exhaust: [[2.5, 3.0, 1.2]], person: [5.5, 2.4], rear: -10, width: 2.8, update: function (S) {
        var up = S.step === 2 ? ease(clamp((S.f - 0.3) / 0.6)) : S.step >= 3 ? 1 : 0;
        hinge.rotation.z = up * 0.66;
        legs.forEach(function (l) { l.scale.y = S.step >= 2 ? 0.3 + 0.7 * ease(clamp(S.f * 3)) + (S.step >= 3 ? 1 : 0) : 0.3; l.scale.y = Math.min(1, l.scale.y); });
        if (S.step >= 2) root.rotation.y = 0;
      } });
      K.label('发射箱（外观）|Canister box (outside)', [-6, 2.9, 0.5], { to: 0 });
      K.label('牵引车|Tractor truck', [3.6, 3.2, 0], { to: 0 });
    }
  });

  /* ======================= GPS III satellite (1 unit = 1 m) ======================= */
  H.item({
    id: 'gps-iii', room: 'sat', e: '🛰️', n: 'GPS III 导航卫星|GPS III satellite',
    what: '全球定位系统（GPS）的第三代卫星。GPS 由美国军方运营，但全世界的人都可以免费使用它来导航。|A third-generation satellite of the Global Positioning System (GPS). GPS is run by the US military, but everyone in the world can use it free to find their way.',
    how: '大约 30 颗 GPS 卫星在约 20,000 公里高的轨道上绕地球运行，不停发出带有精确时间的信号。手机和车上的接收器同时收到几颗卫星的信号，就能算出自己的位置。|About 30 GPS satellites circle the Earth about 20,000 km up, sending signals stamped with very precise times. A receiver in a phone or car hears several satellites at once and works out where it is.',
    nums: [['轨道高度|Orbit height', '约 20,200 km|about 20,200 km'], ['绕地球一圈|One orbit', '约 12 小时|about 12 hours'], ['重量|Mass', '约 4 吨|about 4 t'], ['设计寿命|Design life', '约 15 年|about 15 years']],
    users: ['us'],
    year: 1978, place: ['美国加州范登堡|Vandenberg, California, USA', 34.74, -120.57],
    hist: '第一颗 GPS 卫星在 1978 年发射。新一代 GPS III 的首颗卫星于 2018 年从佛罗里达州卡纳维拉尔角发射。|The first GPS satellite was launched in 1978. The first of the newer GPS III satellites was launched from Cape Canaveral, Florida, in 2018.',
    facts: ['每颗卫星里都有非常精确的原子钟。|Each satellite carries very precise atomic clocks.', '中国的北斗、俄罗斯的格洛纳斯和欧洲的伽利略也是类似的导航系统。|China\'s BeiDou, Russia\'s GLONASS and Europe\'s Galileo are similar navigation systems.'],
    quiz: [['手机至少要收到几颗卫星的信号才能定位？|How many satellites does a phone need to fix its position?', ['1 颗|1', '约 4 颗|about 4', '100 颗|100'], 1, '需要约 4 颗卫星才能算出位置和时间。|About 4 satellites are needed to work out position and time.'],
      ['GPS 卫星发出的信号里最重要的是什么？|What is the key thing in a GPS signal?', ['精确的时间|A very precise time', '音乐|Music', '天气预报|The weather'], 0, '接收器比较信号到达的时间来计算距离。|The receiver compares arrival times to work out distances.'],
      ['谁可以使用 GPS？|Who can use GPS?', ['全世界的人，免费|Everyone in the world, free', '只有军人|Only soldiers', '只有飞行员|Only pilots'], 0, '民用信号对所有人免费开放。|The civil signal is free for everyone.']],
    wiki: ['GPS Block III', 'GPS'], media: 'GPS III satellite',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['展示|On display', '入轨|In orbit', '展开太阳能板|Panels open', '发送信号|Sending signals'][st] || '']]; },
    chain: ['展示|Display', '入轨|Orbit', '太阳能板|Solar panels', '信号|Signals'], powerAt: 2,
    steps: [
      { c: '洁净室里的卫星模型，太阳能板收起。旁边穿防尘服的人约 1.75 米高。|The satellite in a clean room with its solar panels folded. The person in a clean suit is about 1.75 m tall.', cam: [5.5, 2.5, 6.5], at: [0, 1.6, 0], d: 6 },
      { c: '进入约 20,000 公里高的轨道，下方是地球。|In orbit about 20,000 km up, with the Earth below.', cam: [6, 4, 8], at: [0, 2.5, 0], d: 7 },
      { c: '两翼太阳能板展开，转向太阳发电。|The two solar wings unfold and turn to the Sun to make power.', cam: [9, 5, 11], at: [0, 3, 0], d: 8 },
      { c: '天线对准地球，不停发出带有精确时间的导航信号。|The antennas face the Earth and keep sending navigation signals with precise times.', cam: [7, 2, 10], at: [0, 1.5, 0], d: 12 }
    ],
    view: { cam: [7, 3.5, 9], at: [0, 2, 0] }, sound: 'space',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 1;
      var sat = K.group([0, 0, 0]);
      var gold = new T.MeshPhysicalMaterial({ color: '#d8a845', roughness: 0.32, metalness: 0.9, clearcoat: 0.4 }), white = X.paint('#e9ecef', { r: 0.5 }), dark = X.paint('#2a2e35', { r: 0.5 });
      K.box(1.9, 2.2, 1.8, gold, [0, 1.1, 0], { p: sat, r: 0.05 });
      K.box(1.95, 0.08, 1.85, white, [0, 2.24, 0], { p: sat, r: 0.02 });
      /* earth-facing antenna array (bottom) */
      K.box(1.6, 0.06, 1.6, white, [0, -0.03, 0], { p: sat, r: 0.02 });
      for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; K.cyl(0.06, 0.06, 0.35, white, [Math.cos(a) * 0.55, -0.2, Math.sin(a) * 0.55], { p: sat, seg: 10 }); }
      K.cyl(0.08, 0.08, 0.4, white, [0, -0.22, 0], { p: sat });
      K.cyl(0.25, 0.25, 0.08, white, [0.6, 2.35, 0.5], { p: sat });
      /* solar wings: three panels each, folded at first */
      var cellTex = (function () { var c = document.createElement('canvas'); c.width = 128; c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#1b2a55'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#7c8fb8'; g.lineWidth = 1; for (var k = 0; k < 128; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); } var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 3); return t; })();
      var cell = new T.MeshPhysicalMaterial({ map: cellTex, roughness: 0.25, metalness: 0.5, clearcoat: 1 });
      var wings = [];
      [-1, 1].forEach(function (s) {
        var arm = K.group([0, 1.1, s * 0.92], { p: sat });
        K.rod([0, 0, 0], [0, 0, s * 0.6], 0.04, white, { p: arm });
        var panels = [];
        for (var k = 0; k < 3; k++) { var pg = K.group([0, 0, s * (0.6 + k * 1.6)], { p: arm }); K.box(0.04, 1.7, 1.55, cell, [0, 0, s * 0.78], { p: pg, r: 0.01 }); panels.push(pg); }
        wings.push({ arm: arm, panels: panels, s: s });
      });
      F.orbit(K, X, S, { sat: sat, standY: 0.5, person: [2.0, 1.4], update: function (S) {
        var open = S.step === 2 ? ease(clamp(S.f * 1.6)) : S.step >= 3 ? 1 : 0;
        wings.forEach(function (w) { w.panels.forEach(function (p, k) { p.position.z = w.s * (0.6 + k * 1.6 * open + k * 0.06 * (1 - open)); p.position.y = (1 - open) * k * 0.0; p.rotation.x = 0; p.visible = true; }); w.arm.rotation.z = open * Math.sin(S.t * 0.3) * 0.05; w.arm.scale.z = 1; });
        wings.forEach(function (w) { w.panels.forEach(function (p, k) { if (open < 0.05 && k > 0) p.position.z = w.s * (0.6 + 0.08 * k); }); });
      } });
      K.waves([0, 2.2, 0], { n: 5, color: '#59c2ff', r0: 0.4, r1: 2.6, axis: 'y', move: [0, -6, 0], speed: 0.6, when: function (S) { return S.step >= 3; } });
      K.label('太阳能板|Solar panels', [0, 1.6, 3.0], { from: 2 });
      K.label('导航天线|Navigation antennas', [0, -0.4, 0.8], { from: 0 });
      K.label('信号（示意）|Signals (illustration)', [0, -2.5, 0], { from: 3 });
    }
  });

  /* ======================= Supermarine Spitfire (1 unit = 2 m) ======================= */
  H.item({
    id: 'spitfire', room: 'historic', e: '🏛️', n: '“喷火”战斗机（历史藏品）|Supermarine Spitfire (historic)',
    what: '英国在 1930 年代设计的单座螺旋桨战斗机，以椭圆形机翼闻名，今天是博物馆和航展上的经典展品。|A British single-seat propeller fighter designed in the 1930s and famous for its elliptical wings. Today it is a classic museum and airshow aircraft.',
    how: '“喷火”在第二次世界大战期间服役，有几十种型号，也被改装成照相侦察机。战后很多国家使用过一段时间，今天仍有几十架保存完好，可以在航展上飞行。|The Spitfire served during the Second World War in dozens of versions, including photo-reconnaissance aircraft. Many countries used it for a time after the war, and today dozens survive in flying condition for airshows.',
    nums: [['长度|Length', '约 9.1 m|about 9.1 m'], ['翼展|Wingspan', '约 11.2 m|about 11.2 m'], ['最大速度|Top speed', '约 580–700 km/h（视型号）|about 580–700 km/h (by version)'], ['生产数量|Number built', '约 2 万架|about 20,000']],
    ver: 'Mk IX', users: ['gb'],
    year: 1936, place: ['英国南安普敦伊斯特利|Eastleigh, Southampton, UK', 50.95, -1.36],
    hist: '原型机于 1936 年在英国南安普敦附近首飞，一直生产到 1940 年代末，是生产数量最多的英国飞机之一。|The prototype first flew near Southampton, England, in 1936, and production went on into the late 1940s, making it one of the most-built British aircraft.',
    facts: ['椭圆形的机翼让它在低速时也很好操控。|Its elliptical wing made it handle well even at low speed.', '它是“后三点式”飞机：停在地上时机头朝上，看不到正前方。|It is a "tail-dragger": on the ground its nose points up, so the pilot cannot see straight ahead.'],
    quiz: [['喷火战斗机的机翼是什么形状？|What shape are the Spitfire\'s wings?', ['椭圆形|Elliptical', '三角形|Triangle', '正方形|Square'], 0, '优雅的椭圆形机翼是它最好认的特征。|The graceful elliptical wing is how you recognise it.'],
      ['它停在地面时为什么机头朝上？|Why does its nose point up on the ground?', ['尾部只有一个小轮|It has only a small wheel at the tail', '它坏了|It is broken', '为了晒太阳|To catch the sun'], 0, '后三点式起落架让机尾低、机头高。|The tail-wheel landing gear keeps the tail low and the nose high.'],
      ['今天还能在哪里看到喷火？|Where can you see a Spitfire today?', ['博物馆和航展|Museums and airshows', '超市|Supermarkets', '月球上|On the Moon'], 0, '很多架被保存下来，有些还能飞。|Many are preserved and some still fly.']],
    wiki: ['Supermarine Spitfire', '噴火戰鬥機'], media: 'Supermarine Spitfire',
    ctrl: { n: '动画速度|Motion speed', min: 1, max: 3, step: 1, val: 2, names: ['慢|Slow', '正常|Normal', '快|Fast'] },
    out: function (v, S) { var st = S ? S.step : 0; return [['阶段|Phase', ['展示|On display', '启动|Engine start', '起飞|Take-off', '爬升|Climb', '航展飞行|Airshow pass'][st] || '']]; },
    chain: ['展示|Display', '启动|Engine', '起飞|Take-off', '爬升|Climb', '航展|Airshow'],
    steps: [
      { c: '停在草地上的喷火。它是后三点式，机头朝上。旁边的人约 1.75 米高。|A Spitfire on the grass. It is a tail-dragger, so its nose points up. The person is about 1.75 m tall.', cam: [5.5, 2, 6.5], at: [0.3, 0.9, 0.3], d: 6 },
      { c: '活塞发动机启动，四叶螺旋桨转起来。|The piston engine starts and the four-blade propeller spins.', cam: [6, 1.8, 4], at: [1, 1, 0], d: 6 },
      { c: '滑跑时先抬起机尾，再离开地面。|On the take-off run the tail lifts first, then it leaves the ground.', cam: [6, 1.6, 8], at: [0, 1, 0], d: 7 },
      { c: '收起起落架爬升，椭圆形机翼清楚可见。|The gear folds away as it climbs, showing its elliptical wings.', cam: [-3, 5, 7], at: [0, 1.5, 0], d: 9 },
      { c: '在航展上平稳飞过观众。|It makes a smooth pass in front of an airshow crowd.', cam: [4, 3.5, 7], at: [0, 1.8, 0], d: 12 }
    ],
    view: { cam: [6, 2.6, 7.5], at: [0, 1, 0] }, sound: 'prop',
    build: function (K, S) {
      var M = K.m, X = H.mil(K); X.u = 2;
      var ac = K.group([0, 0, 0]), pose = K.group([0.9, 0, 0], { p: ac }), b = K.group([-0.9, 0, 0], { p: pose });
      var camo = X.paint('#ffffff', { map: F.camo(['#7d8278', '#4d5b3d', '#666d61'], 2), r: 0.6 }), under = X.paint('#b9bdb5', { r: 0.6 }), dark = X.paint('#2c2f2c');
      X.loft([[2.35, 1.0, 0.02, 0.02, 2], [2.2, 1.0, 0.17, 0.19, 2], [1.9, 0.98, 0.26, 0.31, 2.1], [1.2, 0.98, 0.29, 0.37, 2.2], [0.4, 1.0, 0.27, 0.35, 2.1], [-0.6, 1.03, 0.19, 0.27, 2], [-1.6, 1.07, 0.11, 0.19, 2], [-2.2, 1.1, 0.05, 0.11, 2]], camo, null, { p: b, seg: 36, n: 50 });
      K.ball(1, X.paint('#cfe2ee', { r: 0.05, m: 0.3, cc: 1 }), [0.45, 1.36, 0], { p: b, s: [0.38, 0.13, 0.15] });
      K.lathe([[0, 0], [0.12, 0.02], [0.15, 0.12], [0.1, 0.24], [0.001, 0.3]], X.paint('#2c2f2c'), [2.35, 1.0, 0], { p: b, rz: -Math.PI / 2 });
      /* elliptical wings with dihedral */
      var secs = [], s0 = 2.8;
      for (var i = -10; i <= 10; i++) { var z = i / 10 * s0, e = Math.sqrt(Math.max(0, 1 - (z / s0) * (z / s0))), c = 1.18 * e + 0.05; secs.push({ le: [1.0 - (1.18 - c) * 0.3, 0.74 + Math.abs(z) * 0.11, z], c: c, t: 0.12 }); }
      X.foil(secs, camo, null, { p: b });
      [-1, 1].forEach(function (s) { K.box(0.5, 0.12, 0.22, under, [0.55, 0.66, s * 0.85], { p: b, r: 0.04 }); });
      X.foil([{ le: [-1.65, 1.15, 0], c: 0.6, t: 0.1 }, { le: [-1.85, 1.6, 0], c: 0.45, t: 0.1 }, { le: [-2.0, 1.75, 0], c: 0.22, t: 0.08 }], camo, null, { p: b, up: 'z' });
      var hs = []; for (var j = -6; j <= 6; j++) { var zz = j / 6 * 0.95, ee = Math.sqrt(Math.max(0, 1 - zz * zz / 0.9025)), cc = 0.5 * ee + 0.04; hs.push({ le: [-1.7 - (0.54 - cc) * 0.3, 1.1, zz], c: cc, t: 0.09 }); }
      X.foil(hs, camo, null, { p: b });
      K.cyl(0.04, 0.05, 0.5, dark, [1.75, 0.95, 0.33], { p: b, rz: Math.PI / 2 });
      K.cyl(0.04, 0.05, 0.5, dark, [1.75, 0.95, -0.33], { p: b, rz: Math.PI / 2 });
      var pr = X.prop(4, 0.82, [2.42, 1.0, 0], { p: b, pitch: 0.55 });
      var wheels = [], mg = K.group([0, 0, 0], { p: b });
      [-1, 1].forEach(function (s) { K.rod([0.9, 0.17, s * 0.82], [0.95, 0.72, s * 0.62], 0.03, M.chrome(), { p: mg }); wheels.push(X.wheel(0.17, 0.09, [0.9, 0.17, s * 0.84], { p: mg })); });
      X.wheel(0.06, 0.04, [-2.0, 0.47, 0], { p: b });
      F.fly(K, X, S, { ac: ac, wheels: wheels, r: 0.17, props: [pr], propRate: 40, gear: [{ g: mg, up: 0.45, hide: true }], person: [2.2, 1.6], ground: 'field', vr: 7, rotate: 0.06, bank: 0.5 });
      K.on(function (S) { pose.rotation.z = S.step < 2 ? 0.16 : S.step === 2 ? 0.16 * (1 - ease(clamp(S.f / 0.45))) : 0; });
      K.label('椭圆形机翼|Elliptical wing', [0.4, 0.9, 2.2], { to: 0 });
      K.label('四叶螺旋桨|Four-blade propeller', [2.5, 1.9, 0], { to: 1 });
      K.label('尾轮|Tail wheel', [-2.0, 0.55, 0.1], { to: 0 });
    }
  });
})();
