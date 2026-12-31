/* Country figures. Every number carries a source key and year; [e] marks an estimate by that source.
   Gathered 29 Dec 2026 from the sources below, through the pages named in SRC. Not checked against the printed books. */
(function () {
  'use strict';
  window.SRC = {
    iiss25: { n: 'IISS《军事平衡》2025（经维基百科列表）|IISS Military Balance 2025 (via Wikipedia list)', y: 2025, url: 'https://en.wikipedia.org/wiki/List_of_countries_by_number_of_military_and_paramilitary_personnel' },
    sipri25: { n: '斯德哥尔摩国际和平研究所 SIPRI 军费数据|SIPRI Military Expenditure Database', y: 2025, url: 'https://www.sipri.org/publications/2026/sipri-fact-sheets/trends-world-military-expenditure-2025' },
    lowy25: { n: '洛伊研究所亚洲实力指数（经 Seasia 报道）|Lowy Institute estimate (as reported by Seasia)', y: 2025, url: 'https://seasia.co/2026/08/23/which-southeast-asian-country-spent-the-most-on-defense-in-2025' },
    sipriGdp: { n: 'SIPRI 军费占 GDP（经 Databoks 报道）|SIPRI share of GDP (as reported by Databoks)', y: 2025, url: 'https://databoks.katadata.co.id/en/economics-macro/statistics/69f1d502ebc95/military-spending-to-gdp-ratio-of-southeast-asian-countries-in-2025' },
    eq20: { n: 'IISS《军事平衡》2020 等（经维基百科列表，已过时）|IISS Military Balance 2020 and others (via Wikipedia list, out of date)', y: 2020, url: 'https://en.wikipedia.org/wiki/List_of_countries_by_level_of_military_equipment' },
    un26: { n: '联合国维和行动出兵排名|UN Peacekeeping contributor ranking', y: 2026, d: '2026-02-28', url: 'https://unsco.unmissions.org/sites/default/files/2026-03/02_country_ranking_95_february_2026.pdf' },
    yb26: { n: 'SIPRI 年鉴 2026 世界核力量（2026 年 1 月）|SIPRI Yearbook 2026, world nuclear forces (Jan 2026)', y: 2026, url: 'https://www.sipri.org/media/press-release/2026/increasing-focus-nuclear-weapons-amid-heightened-escalation-risks-new-sipri-yearbook-out-now' }
  };
  /* id: [flag, '中|EN', lat, lon, asean, active, reserve, paramilitary, budget US$bn, budgetSrc, budgetEst, gdp%, gdpSrc, gdpEst,
          tanks, combat aircraft, attack helicopters, carriers, destroyers, frigates, corvettes, submarines, UN peacekeepers, UN rank, nuclear stockpile] */
  var R = {
    my: ['🇲🇾', '马来西亚|Malaysia', 4.2, 101.9, 1, 113000, 51600, 267200, 4.53, 'lowy25', 1, 1.04, 'sipriGdp', 0, 48, 38, 0, 0, 0, 2, 8, 2, 542, 26],
    id: ['🇮🇩', '印度尼西亚|Indonesia', -2.5, 118, 1, 404500, 400000, 290250, 15.0, 'sipri25', 0, 1.0, 'sipri25', 0, 313, 97, 15, null, 0, 7, 24, 4, 1961, 6],
    sg: ['🇸🇬', '新加坡|Singapore', 1.35, 103.8, 1, 51000, 252500, 7400, 17.4, 'sipri25', 0, 3.0, 'sipri25', 0, 97, 100, 19, 0, 0, 6, 8, 4, null, null],
    th: ['🇹🇭', '泰国|Thailand', 15.5, 101, 1, 360850, 200000, 138700, 5.66, 'lowy25', 1, 1.04, 'sipriGdp', 0, 420, 113, 7, 1, 0, 7, 7, 0, 292, 33],
    ph: ['🇵🇭', '菲律宾|Philippines', 12.5, 122, 1, 146250, 131000, 80700, 6.47, 'lowy25', 1, 1.30, 'sipriGdp', 0, 0, 39, 38, 0, 0, 4, 1, 0, 28, 65],
    vn: ['🇻🇳', '越南|Viet Nam', 16, 106.5, 1, 450000, 5000000, 40000, 10.5, 'sipri25', 0, 2.2, 'sipri25', 0, 1999, 80, 0, 0, 0, 0, 12, 8, 272, 34],
    mm: ['🇲🇲', '缅甸|Myanmar', 21, 96, 1, 134000, 0, 70000, null, null, 0, null, null, 0, 186, 92, 12, 0, 0, 5, 3, 1, null, null],
    kh: ['🇰🇭', '柬埔寨|Cambodia', 12.5, 105, 1, 124300, 0, 67000, 0.757, 'lowy25', 1, 1.45, 'sipriGdp', 0, 0, 0, 13, 0, 0, 0, 0, 0, 583, 24],
    la: ['🇱🇦', '老挝|Laos', 18.5, 103, 1, 29100, 0, 100000, 0.041, 'lowy25', 1, null, null, 0, 130, 4, 0, 0, 0, 0, 0, 0, null, null],
    bn: ['🇧🇳', '文莱|Brunei', 4.5, 114.7, 1, 7200, 700, 450, 0.583, 'lowy25', 1, null, null, 0, 0, 0, 0, 0, 0, 0, 4, 0, 21, 69],
    tl: ['🇹🇱', '东帝汶|Timor-Leste', -8.8, 125.9, 1, 2250, 0, 0, 0.048, 'lowy25', 1, 2.25, 'sipriGdp', 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 102],
    us: ['🇺🇸', '美国|United States', 39, -98, 0, 1315600, 797200, 0, 954, 'sipri25', 0, 3.1, 'sipri25', 0, 4650, 2718, 867, 11, 78, 27, 0, 68, 20, 70, 3700],
    cn: ['🇨🇳', '中国|China', 35, 104, 0, 2035000, 510000, 500000, 336, 'sipri25', 1, 1.7, 'sipri25', 1, 5870, 1814, 500, 3, 52, 54, 50, 72, 1661, 8, 620],
    ru: ['🇷🇺', '俄罗斯|Russia', 60, 90, 0, 1134000, 1500000, 569000, 190, 'sipri25', 1, 7.5, 'sipri25', 1, 4200, 1559, 404, 1, 7, 12, 81, 69, 56, 56, 4400],
    in: ['🇮🇳', '印度|India', 22, 79, 0, 1475750, 1155000, 1616050, 92.1, 'sipri25', 0, 2.3, 'sipri25', 0, 3913, 600, 127, 2, 13, 19, 22, 20, 4278, 3, 190],
    gb: ['🇬🇧', '英国|United Kingdom', 54, -2, 0, 141100, 70450, 0, 89.0, 'sipri25', 0, 2.4, 'sipri25', 0, 227, 145, 40, 2, 6, 5, 0, 10, 251, 36, 225],
    fr: ['🇫🇷', '法国|France', 46.5, 2.5, 0, 202000, 38500, 95100, 68.0, 'sipri25', 0, 2.0, 'sipri25', 0, 222, 245, 67, 1, 2, 13, 6, 8, 609, 23, 290],
    de: ['🇩🇪', '德国|Germany', 51, 10, 0, 179850, 34100, 0, 114, 'sipri25', 0, 2.3, 'sipri25', 0, 295, 209, 51, 0, 3, 7, 5, 6, 204, 41],
    jp: ['🇯🇵', '日本|Japan', 36, 138, 0, 247150, 55900, 14800, 62.2, 'sipri25', 0, 1.4, 'sipri25', 0, 518, 271, 101, 2, 34, 8, 0, 24, 2, 102],
    kr: ['🇰🇷', '韩国|South Korea', 36.5, 128, 0, 500000, 3100000, 3013500, 47.8, 'sipri25', 0, 2.6, 'sipri25', 0, 1831, 340, 96, 0, 14, 18, 2, 20, 429, 28],
    kp: ['🇰🇵', '朝鲜|North Korea', 40, 127, 0, 1280000, 600000, 5700000, null, null, 0, null, null, 0, 4895, 455, 0, 0, 0, 2, 5, 71, null, null, 60],
    au: ['🇦🇺', '澳大利亚|Australia', -25, 134, 0, 58540, 21450, 0, 35.3, 'sipri25', 0, 1.9, 'sipri25', 0, 59, 84, 45, 0, 3, 7, 0, 6, 24, 67],
    nz: ['🇳🇿', '新西兰|New Zealand', -41, 174, 0, 8700, 3270, 0, null, null, 0, null, null, 0, 0, 0, 8, 0, 0, 2, 0, 0, 11, 84],
    tr: ['🇹🇷', '土耳其|Türkiye', 39, 35, 0, 355200, 378700, 160800, 30.0, 'sipri25', 0, 1.9, 'sipri25', 0, 2284, 291, 95, 0, 0, 16, 10, 12, 20, 70],
    br: ['🇧🇷', '巴西|Brazil', -10, -52, 0, 374500, 1415000, 395000, 23.9, 'sipri25', 0, 1.6, 'sipri25', 0, 469, 128, 12, 0, 0, 8, 1, 5, 70, 54],
    il: ['🇮🇱', '以色列|Israel', 31.4, 35, 0, 169500, 465000, 8000, 48.3, 'sipri25', 0, 7.8, 'sipri25', 0, 1370, 284, 43, 0, 0, 0, 7, 5, null, null, 90],
    pk: ['🇵🇰', '巴基斯坦|Pakistan', 30, 70, 0, 660000, 550000, 291000, 11.9, 'sipri25', 0, 2.9, 'sipri25', 0, 2450, 421, 65, 0, 0, 10, 6, 8, 2413, 5, 170],
    bd: ['🇧🇩', '孟加拉国|Bangladesh', 23.7, 90.3, 0, 171250, 0, 63900, null, null, 0, null, null, 0, 320, 58, 0, 0, 0, 7, 6, 2, 4148, 4],
    eg: ['🇪🇬', '埃及|Egypt', 26.8, 30.8, 0, 438500, 479000, 397000, null, null, 0, null, null, 0, 3620, 332, 152, 2, 0, 13, 7, 8, 1168, 10],
    sa: ['🇸🇦', '沙特阿拉伯|Saudi Arabia', 24, 45, 0, 257000, 0, 24500, 83.2, 'sipri25', 1, 6.5, 'sipri25', 1, 960, 364, 47, 0, 0, 6, 4, 0, null, null],
    ir: ['🇮🇷', '伊朗|Iran', 32, 53, 0, 610000, 350000, 40000, 7.4, 'sipri25', 0, 2.1, 'sipri25', 0, 1996, 50, 50, 0, 0, 0, 7, 19, null, null],
    ua: ['🇺🇦', '乌克兰|Ukraine', 49, 32, 0, 730000, 0, 260000, 84.1, 'sipri25', 1, 40, 'sipri25', 1, 1121, 111, 35, 0, 0, 1, 1, 0, 0, 118],
    it: ['🇮🇹', '意大利|Italy', 42.8, 12.5, 0, 161850, 14500, 178600, 48.1, 'sipri25', 0, 1.9, 'sipri25', 0, 200, 221, 36, 2, 4, 13, 0, 8, 901, 14],
    ca: ['🇨🇦', '加拿大|Canada', 56, -106, 0, 62300, 29100, 5800, 37.5, 'sipri25', 0, 1.6, 'sipri25', 0, 74, 86, 0, 0, 0, 12, 0, 4, 27, 66],
    se: ['🇸🇪', '瑞典|Sweden', 62, 15, 0, 14850, 21500, 21500, 16.5, 'sipri25', 0, 2.5, 'sipri25', 0, 120, 94, 0, 0, 0, 0, 5, 5, 13, 80],
    es: ['🇪🇸', '西班牙|Spain', 40, -4, 0, 122200, 13800, 87450, 40.2, 'sipri25', 0, 2.1, 'sipri25', 0, 327, 152, 24, 1, 5, 6, 0, 2, 665, 21],
    pl: ['🇵🇱', '波兰|Poland', 52, 19, 0, 164100, 37500, 14300, 46.8, 'sipri25', 0, 4.5, 'sipri25', 0, 808, 109, 28, 0, 0, 2, 1, 3, 148, 52],
    nl: ['🇳🇱', '荷兰|Netherlands', 52.2, 5.3, 0, 33650, 6350, 6800, 28.9, 'sipri25', 0, 2.2, 'sipri25', 0, 0, 58, 28, 0, 4, 2, 0, 4, 11, 84]
  };
  /* general notes on disaster relief and peacekeeping: written from general knowledge, not checked one by one */
  var RELIEF = {
    my: '马来西亚武装部队每年季风季节协助水灾救援和疏散，也派运输机把救援物资送到邻国灾区，并长期参加联合国黎巴嫩维和行动。|The Malaysian Armed Forces help with rescue and evacuation in the yearly monsoon floods, fly relief supplies to neighbours hit by disasters, and have long served in the UN mission in Lebanon.',
    id: '印度尼西亚军队经常参与地震、海啸和火山灾害的救援，也是联合国维和人员最多的国家之一。|Indonesia\'s armed forces often help after earthquakes, tsunamis and volcanic eruptions, and the country is one of the largest contributors to UN peacekeeping.',
    sg: '新加坡武装部队曾多次派飞机和船只参与区域人道救援，例如 2004 年印度洋海啸之后。|The Singapore Armed Forces have sent aircraft and ships to regional relief efforts many times, for example after the 2004 Indian Ocean tsunami.',
    th: '泰国军队协助国内水灾救援，并参加联合国维和行动。|Thailand\'s armed forces help in floods at home and take part in UN peacekeeping.',
    ph: '菲律宾军队常在台风过后负责运送物资和救援。|The Philippine armed forces often deliver supplies and carry out rescues after typhoons.',
    vn: '越南人民军参与水灾和台风救援，近年也派出联合国维和人员，包括野战医院。|Viet Nam\'s People\'s Army helps in floods and typhoons, and in recent years has sent UN peacekeepers, including field hospitals.'
  };
  var C = (window.COUNTRIES = {});
  var EQ = ['tanks', 'air', 'heli', 'carriers', 'destroyers', 'frigates', 'corvettes', 'subs'];
  Object.keys(R).forEach(function (k) {
    var r = R[k], o = { id: k, f: r[0], n: r[1], lat: r[2], lon: r[3], asean: !!r[4], per: { act: r[5], res: r[6], para: r[7], src: 'iiss25' } };
    o.budget = r[8] == null ? null : { v: r[8], src: r[9], est: !!r[10] };
    o.gdp = r[11] == null ? null : { v: r[11], src: r[12], est: !!r[13] };
    o.eq = { src: 'eq20' }; EQ.forEach(function (e, i) { o.eq[e] = r[14 + i]; });
    o.un = r[22] == null ? null : { v: r[22], rank: r[23], src: 'un26' };
    o.nuke = r[24] ? { v: r[24], src: 'yb26' } : null;
    o.relief = RELIEF[k] || null;
    C[k] = o;
  });
  window.EQ_NAMES = { tanks: '主战坦克|Main battle tanks', air: '作战飞机|Combat aircraft', heli: '攻击直升机|Attack helicopters', carriers: '航空母舰|Aircraft carriers', destroyers: '驱逐舰|Destroyers', frigates: '护卫舰|Frigates', corvettes: '轻型护卫舰|Corvettes', subs: '潜艇|Submarines' };
  window.NUCLEAR = {
    total: { inv: 12187, stock: 9745, deployed: 4012, src: 'yb26' },
    treaties: [
      [1963, '部分禁止核试验条约|Partial Test Ban Treaty', '禁止在大气层、外太空和水下进行核试验。|Bans nuclear tests in the air, in space and under water.'],
      [1968, '不扩散核武器条约（NPT）|Non-Proliferation Treaty (NPT)', '1970 年生效，是防止核武器扩散的核心条约，几乎所有国家都已加入。|In force since 1970; the central treaty against the spread of nuclear weapons, joined by almost every country.'],
      [1987, '中程核力量条约（INF）|INF Treaty', '美苏同意销毁一整类陆基中程导弹；2019 年终止。|The USA and USSR agreed to destroy a whole class of ground-launched intermediate-range missiles; it ended in 2019.'],
      [1995, '东南亚无核武器区条约（曼谷条约）|Southeast Asia Nuclear-Weapon-Free Zone (Bangkok Treaty)', '东盟国家承诺本地区不发展、不部署核武器。|ASEAN countries pledged not to make or station nuclear weapons in the region.'],
      [1996, '全面禁止核试验条约（CTBT）|Comprehensive Nuclear-Test-Ban Treaty (CTBT)', '禁止一切核爆炸试验，尚未生效。|Bans all nuclear test explosions; not yet in force.'],
      [2010, '新削减战略武器条约（New START）|New START', '美俄限制部署的战略核弹头数量；据 SIPRI，该条约已于 2026 年 2 月到期，没有后续协议。|Limited US and Russian deployed strategic warheads; SIPRI reports it expired in February 2026 with no successor.'],
      [2017, '禁止核武器条约（TPNW）|Treaty on the Prohibition of Nuclear Weapons (TPNW)', '2021 年生效，禁止核武器；拥核国家没有加入。|In force since 2021 and bans nuclear weapons outright; no nuclear-armed state has joined.']
    ]
  };
})();
