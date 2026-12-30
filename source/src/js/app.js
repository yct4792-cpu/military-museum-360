/* Military Museum 360 — pages: home, list, one item, countries, compare, timeline + map, quiz, about. */
(function () {
  'use strict';
  var H = window.H360;
  var view = document.getElementById('view'), nav = document.getElementById('nav');
  var sim = null, lang = 'both';
  try { lang = localStorage.getItem('mm360-lang') || 'both'; } catch (e) {}

  var ROOMS = [
    ['transport', '✈️', '运输机|Transport aircraft'], ['fighter', '🛩️', '战斗机与教练机|Fighters & trainers'], ['heli', '🚁', '直升机|Helicopters'],
    ['drone', '🛸', '无人机|Drones'], ['tank', '🛡️', '坦克|Tanks'], ['armour', '🚙', '装甲车|Armoured vehicles'], ['truck', '🚚', '卡车与工程车|Trucks & engineering'],
    ['ship', '🚢', '舰船|Ships'], ['sub', '🌊', '潜艇|Submarines'], ['air-def', '📡', '雷达与防空|Radar & air defence'], ['artillery', '🎯', '火炮|Artillery'],
    ['sat', '🛰️', '卫星|Satellites'], ['missile', '🚀', '导弹与火箭（展品）|Missiles & rockets (displays)'], ['bomb', '💣', '炸弹展品|Bombs on display'], ['smallarms', '🗡️', '历史枪炮（展品）|Historic guns (displays)'], ['historic', '🏛️', '历史藏品|Historic pieces']
  ];
  var roomById = {};
  ROOMS.forEach(function (r) { roomById[r[0]] = r; });

  function part(s, i) { s = String(s == null ? '' : s); var k = s.indexOf('|'); return k < 0 ? s : i ? s.slice(k + 1) : s.slice(0, k); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* bilingual html: both languages are always there, CSS shows the chosen ones */
  function B(s) {
    s = String(s == null ? '' : s);
    if (s.indexOf('|') < 0) return esc(s);
    return '<span class="zh">' + esc(part(s, 0)) + '</span><span class="en">' + esc(part(s, 1)) + '</span>';
  }
  /* plain text in the chosen language(s), for canvas tags and attributes */
  function tx(s) { if (String(s).indexOf('|') < 0) return String(s); return lang === 'zh' ? part(s, 0) : lang === 'en' ? part(s, 1) : part(s, 0) + ' ' + part(s, 1); }
  function $(q, el) { return (el || document).querySelector(q); }
  function $$(q, el) { return Array.from((el || document).querySelectorAll(q)); }
  var inClaude = /claude|anthropic/i.test(location.hostname) || location.protocol === 'about:';

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l; try { localStorage.setItem('mm360-lang', l); } catch (e) {}
    document.body.dataset.lang = l;
    document.documentElement.lang = l === 'en' ? 'en' : 'zh';
    $$('#langs button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === l); });
  }
  $$('#langs button').forEach(function (b) { b.onclick = function () { setLang(b.dataset.l); route(); }; });

  /* ---------- pieces ---------- */
  function items() { return H.items.filter(function (i) { return !i.special; }); }
  function card(it) {
    return '<a class="card" href="#i-' + it.id + '"><span class="pic"><em>' + it.e + '</em><img loading="lazy" alt="" src="' + ((window.THUMBS && window.THUMBS[it.id]) || 'img/' + it.id + '.jpg') + '" onerror="this.remove()"></span><b>' + B(it.n) + '</b></a>';
  }
  function quizBlock(q, n) {
    var order = q[1].map(function (_, i) { return i; });
    order.sort(function () { return Math.random() - 0.5; });
    return '<div class="quiz"><p class="qq"><i>' + n + '</i> ' + B(q[0]) + '</p>' + order.map(function (i) {
      return '<button type="button" data-ok="' + (i === q[2] ? 1 : 0) + '">' + B(q[1][i]) + '</button>';
    }).join('') + '<p class="why" hidden>' + B(q[3]) + '</p></div>';
  }
  function wireQuiz(root, done) {
    var got = 0, answered = 0, total = $$('.quiz', root).length;
    $$('.quiz', root).forEach(function (box) {
      $$('button', box).forEach(function (b) {
        b.onclick = function () {
          if (box.dataset.done) return;
          box.dataset.done = 1; answered++;
          if (b.dataset.ok === '1') got++; else b.classList.add('bad');
          $('button[data-ok="1"]', box).classList.add('good');
          $('.why', box).hidden = false;
          done(got, answered, total);
        };
      });
    });
  }

  /* ---------- pop-up for Wikipedia, photos, videos, maps ---------- */
  var modal = document.getElementById('modal'), mbody = document.getElementById('mbody'), mtitle = document.getElementById('mtitle'), mtabs = document.getElementById('mtabs');
  function closeModal() { modal.hidden = true; mbody.textContent = ''; }
  $('#mclose').onclick = closeModal;
  modal.onclick = function (e) { if (e.target === modal) closeModal(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  function out(url, label) { return '<a class="btn ghost" target="_blank" rel="noopener" href="' + esc(url) + '">' + label + ' ↗</a>'; }
  function openModal(it, tab) {
    modal.hidden = false;
    mtitle.innerHTML = it.e + ' ' + B(it.n);
    var tabs = [['wiki', '📖', '维基|Wiki'], ['photo', '🖼️', '照片|Photos'], ['video', '🎬', '视频|Videos'], ['map', '🗺️', '地图|Map']];
    mtabs.innerHTML = tabs.map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + ' ' + B(t[2]) + '</button>'; }).join('');
    $$('button', mtabs).forEach(function (b) { b.onclick = function () { openModal(it, b.dataset.t); }; });
    mbody.textContent = '';
    var offline = inClaude ? '<p class="note">' + B('这个预览页不能载入外部网站，请用下面的按钮打开。安装版（网页托管后）会在这里直接显示。|This preview page cannot load outside sites, so use the button below. The hosted app shows it right here.') + '</p>' : '';
    if (tab === 'wiki') {
      var codes = lang === 'en' ? ['en', 'zh'] : ['zh', 'en'];
      var show = function (c) {
        var title = it.wiki[c === 'en' ? 0 : 1];
        var url = 'https://' + c + '.m.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')) + (c === 'zh' ? '?variant=zh-cn' : '');
        mbody.innerHTML = '<div class="row">' + codes.map(function (k) { return '<button type="button" class="chip ' + (k === c ? 'on' : '') + '" data-c="' + k + '">' + (k === 'zh' ? '中文' : 'English') + '</button>'; }).join('') + out(url, B('在浏览器打开|Open in browser')) + '</div>' + offline + (inClaude ? '' : '<iframe title="Wikipedia" src="' + esc(url) + '"></iframe>');
        $$('button[data-c]', mbody).forEach(function (b) { b.onclick = function () { show(b.dataset.c); }; });
      };
      show(codes[0]);
    } else if (tab === 'map') {
      var p = it.place, lat = p[1], lon = p[2];
      var osm = 'https://www.openstreetmap.org/export/embed.html?bbox=' + [lon - 9, lat - 6, lon + 9, lat + 6].join('%2C') + '&layer=mapnik&marker=' + lat + '%2C' + lon;
      mbody.innerHTML = '<p><b>📍 ' + B(p[0]) + '</b> · ' + it.year + '</p><p>' + B(it.hist) + '</p>' + offline + (inClaude ? '' : '<iframe title="Map" src="' + osm + '"></iframe>') + '<div class="row">' + out('https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lon + '#map=8/' + lat + '/' + lon, B('打开大地图|Open full map')) + '</div>';
    } else {
      var video = tab === 'video';
      var search = video ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent('how does a ' + it.wiki[0] + ' work') : 'https://commons.wikimedia.org/w/index.php?search=' + encodeURIComponent(it.media) + '&title=Special%3AMediaSearch&type=image';
      var foot = '<div class="row">' + out(search, video ? B('在 YouTube 搜索原理视频|Search YouTube for how it works') : B('在 Wikimedia 看更多|More on Wikimedia')) + '</div>';
      if (inClaude) { mbody.innerHTML = offline + foot; return; }
      mbody.innerHTML = '<p class="note">' + B('正在载入…|Loading…') + '</p>' + foot;
      var api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=' + (video ? 8 : 18) +
        '&gsrsearch=' + encodeURIComponent(it.media + (video ? ' filetype:video' : ' filetype:bitmap')) +
        (video ? '&prop=videoinfo&viprop=url|mime|derivatives&viurlwidth=480' : '&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480');
      fetch(api).then(function (r) { return r.json(); }).then(function (j) {
        if (modal.hidden || !$('button[data-t="' + tab + '"].on', mtabs)) return;
        var pages = Object.values((j.query && j.query.pages) || {}).sort(function (a, b) { return a.index - b.index; });
        var html = '';
        pages.forEach(function (pg) {
          var name = esc(pg.title.replace(/^File:/, '').replace(/\.\w+$/, ''));
          if (video) {
            var vi = pg.videoinfo && pg.videoinfo[0]; if (!vi) return;
            var src = (vi.derivatives || []).filter(function (d) { return /webm|mp4|quicktime/.test(d.type) && (d.height || 999) <= 480; });
            html += '<figure><video controls playsinline preload="none" poster="' + esc(vi.thumburl || '') + '">' + src.map(function (d) { return '<source src="' + esc(d.src) + '" type=\'' + esc(d.type) + '\'>'; }).join('') + '<source src="' + esc(vi.url) + '"></video><figcaption><a target="_blank" rel="noopener" href="' + esc(vi.descriptionurl) + '">' + name + ' ↗</a></figcaption></figure>';
          } else {
            var ii = pg.imageinfo && pg.imageinfo[0]; if (!ii) return;
            html += '<figure class="ph"><img loading="lazy" src="' + esc(ii.thumburl) + '" alt="' + name + '"><figcaption><a target="_blank" rel="noopener" href="' + esc(ii.descriptionurl) + '">' + name + ' ↗</a></figcaption></figure>';
          }
        });
        mbody.innerHTML = (html ? '<div class="' + (video ? 'vids' : 'grid') + '">' + html + '</div>' : '<p class="note">' + B('没有找到，试试下面的按钮。|Nothing found. Try the button below.') + '</p>') + '<p class="note">' + B('来自 Wikimedia Commons 搜索，未逐一核对。|From a Wikimedia Commons search, not checked one by one.') + '</p>' + foot;
        $$('figure.ph img', mbody).forEach(function (im) { im.onclick = function () { im.parentNode.classList.toggle('big'); }; });
      }).catch(function () { mbody.innerHTML = '<p class="note">' + B('载入失败（需要网络）。|Could not load (needs internet).') + '</p>' + foot; });
    }
  }

  /* ---------- one item ---------- */
  function itemPage(it) {
    var list = items(), i = list.indexOf(it), prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    var c = it.ctrl;
    var room = roomById[it.room];
    view.innerHTML =
      '<div class="ih"><a href="' + (room ? '#list-' + it.room : '#home') + '" class="back" aria-label="Back">‹</a><h1>' + it.e + ' ' + B(it.n) + '</h1></div>' +
      '<div id="simbox"><div id="stage">' +
      '<div class="ov tl" id="modes"><button type="button" data-m="auto" class="on">' + B('自动|Auto') + '</button><button type="button" data-m="real">' + B('外观|Outside') + '</button>' + (it.inside ? '<button type="button" data-m="xray">' + B('内部|Inside') + '</button>' : '') + '</div>' +
      '<div class="ov tr"><button type="button" id="full" title="Full screen">⛶</button><button type="button" id="sound" title="Sound">🔇</button><button type="button" id="tags" title="Labels" class="on">🏷️</button></div>' +
      '<div class="ov br"><button type="button" id="zin" title="Zoom in">＋</button><button type="button" id="zout" title="Zoom out">－</button><button type="button" id="rst" title="Reset view">⟲</button></div>' +
      '</div><div id="panel">' +
      '<div class="cap" id="cap"></div>' +
      '<div class="chain">' + it.chain.map(function (x, k) { return (k ? '<i>→</i>' : '') + '<span data-k="' + k + '">' + B(x) + '</span>'; }).join('') + '</div>' +
      '<div class="ctl"><button type="button" id="pre" title="Previous step">⏮</button><button type="button" id="pp" title="Play or pause" class="big">⏸</button><button type="button" id="nx" title="Next step">⏭</button><button type="button" id="re" title="Replay">↻</button><select id="spd" aria-label="Speed"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="3">3×</option></select></div>' +
      '<div class="steps" id="steps">' + it.steps.map(function (s, k) { return '<button type="button" data-i="' + k + '"><i></i>' + (k + 1) + '</button>'; }).join('') + '</div>' +
      '<label class="slider"><span>🎚️ ' + B(c.n) + ' <b id="cval"></b></span><input type="range" id="ctrl" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.val + '"></label>' +
      '<div class="reads" id="reads"></div>' +
      '</div></div>' +
      (it.special ? '' : '<div class="row media"><button type="button" class="btn" data-t="wiki">📖 ' + B('维基|Wiki') + '</button><button type="button" class="btn" data-t="photo">🖼️ ' + B('照片|Photos') + '</button><button type="button" class="btn" data-t="video">🎬 ' + B('视频|Videos') + '</button><button type="button" class="btn" data-t="map">🗺️ ' + B('地图|Map') + '</button></div>') +
      '<section><h2>' + B('这是什么|What it is') + '</h2><p>' + B(it.what) + '</p></section>' +
      '<section><h2>' + B('用途|Role') + '</h2><p>' + B(it.how) + '</p><h3>' + B('3D 演示步骤|In the 3D view') + '</h3><ol class="how">' + it.steps.map(function (s, k) { return '<li data-i="' + k + '">' + B(s.c) + '</li>'; }).join('') + '</ol></section>' +
      '<section><h2>' + B('关键数字|Key numbers') + (it.ver ? ' <small>(' + esc(it.ver) + ')</small>' : '') + '</h2><dl class="nums">' + it.nums.map(function (n) { return '<div><dt>' + B(n[0]) + '</dt><dd>' + B(n[1]) + '</dd></div>'; }).join('') + '</dl><p class="note">' + B('公开资料中的大约数字，不同型号和载重会不同，未逐条核对。|Approximate public figures. Versions and loads differ; not checked one by one.') + '</p></section>' +
      (it.users && it.users.length ? '<section><h2>' + B('使用国家（部分）|Used by (some countries)') + '</h2><div class="chips wrap">' + it.users.map(function (c) { var C = (window.COUNTRIES || {})[c]; var XN = { at: '奥地利|Austria', be: '比利时|Belgium', dk: '丹麦|Denmark', dz: '阿尔及利亚|Algeria', ee: '爱沙尼亚|Estonia', gr: '希腊|Greece', pt: '葡萄牙|Portugal', ro: '罗马尼亚|Romania', za: '南非|South Africa' }; return C ? '<a class="chip" href="#c-' + c + '">' + C.f + ' ' + B(C.n) + '</a>' : '<span class="chip">' + (XN[c] ? B(XN[c]) : esc(c.toUpperCase())) + '</span>'; }).join('') + '</div><p class="note">' + B('名单只列出部分使用国，并可能已有变动。|Only some users are listed, and fleets change.') + '</p></section>' : '') +
      (it.year ? '<section><h2>' + B('历史|History') + '</h2><p><b>' + it.year + '</b> · ' + B(it.place[0]) + '</p><p>' + B(it.hist) + '</p></section>' : '') +
      '<section><h2>' + B('趣味知识|Fun facts') + '</h2><ul>' + it.facts.map(function (f) { return '<li>' + B(f) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="safe"><h2>ℹ️ ' + B('说明|Good to know') + '</h2><p>' + B(it.note || '3D 模型是简化的示意图，只画外形和大小，不是精确复制，也没有任何国家的标志。|The 3D model is a simplified illustration of the outside shape and size. It is not an exact copy and carries no national markings.') + '</p></section>' +
      '<section id="quizzes"><h2>' + B('小测验|Quiz') + ' <span id="score"></span></h2>' + it.quiz.map(function (q, k) { return quizBlock(q, k + 1); }).join('') + '</section>' +
      (it.special ? '' : '<div class="pn"><a href="#i-' + prev.id + '">‹ ' + prev.e + ' ' + B(prev.n) + '</a><a href="#i-' + next.id + '">' + B(next.n) + ' ' + next.e + ' ›</a></div>');

    $$('.media .btn', view).forEach(function (b) { b.onclick = function () { openModal(it, b.dataset.t); }; });
    wireQuiz($('#quizzes'), function (got, n, total) { $('#score').textContent = '⭐ ' + got + ' / ' + total; });

    var stage = $('#stage'), box = $('#simbox');
    if (!H.webgl()) { stage.innerHTML = '<p class="note pad">' + B('这台设备无法显示 3D（WebGL 未开启）。文字与测验仍可使用。|This device cannot show 3D (WebGL is off). Text and quiz still work.') + '</p>'; return; }
    var stepBtns = $$('#steps button'), how = $$('.how li'), chain = $$('.chain span');
    var hooks = {
      text: tx,
      step: function (k) {
        var s = it.steps[k];
        $('#cap').innerHTML = '<em>' + (k + 1) + '/' + it.steps.length + '</em><p>' + B(s.c) + '</p>';
        stepBtns.forEach(function (b, j) { b.classList.toggle('on', j === k); b.classList.toggle('done', j < k); });
        how.forEach(function (li, j) { li.classList.toggle('on', j === k); });
        var cur = s.chain == null ? Math.min(k, it.chain.length - 1) : s.chain;
        chain.forEach(function (e, j) { e.classList.toggle('on', j === cur); });
      },
      view: function (m) { $$('#modes button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); }); },
      play: function (p) { $('#pp').textContent = p ? '⏸' : '▶'; },
      tick: function (S) {
        var bar = stepBtns[S.step] && stepBtns[S.step].firstChild;
        stepBtns.forEach(function (b, j) { b.firstChild.style.width = j < S.step ? '100%' : j > S.step ? '0' : Math.round(S.f * 100) + '%'; });
        var names = c.names;
        $('#cval').innerHTML = names ? B(names[Math.round((S.v - c.min) / c.step)]) : esc(c.unit ? S.v + ' ' + c.unit : S.v);
        if (it.out) {
          var r = it.out(S.v, S);
          var html = r.map(function (x) { return '<span><small>' + B(x[0]) + '</small><b>' + B(x[1]) + '</b></span>'; }).join('');
          var el = $('#reads'); if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
        }
      }
    };
    try { sim = H.Sim(stage, it, hooks); }
    catch (err) { console.error(err); stage.innerHTML = '<p class="note pad">3D error: ' + esc(err.message) + '</p>'; return; }
    H.current = sim;
    $$('#modes button').forEach(function (b) { b.onclick = function () { sim.view(b.dataset.m); }; });
    $('#pp').onclick = function () { sim.play(!sim.st.playing); };
    $('#re').onclick = function () { sim.replay(); };
    $('#pre').onclick = function () { sim.go(sim.S.step - 1, 0); };
    $('#nx').onclick = function () { sim.go(sim.S.step + 1, 0); };
    stepBtns.forEach(function (b) { b.onclick = function () { sim.go(+b.dataset.i, 0); sim.play(true); }; });
    how.forEach(function (li) { li.onclick = function () { sim.go(+li.dataset.i, 0); sim.play(true); box.scrollIntoView({ behavior: 'smooth' }); }; });
    $('#spd').onchange = function () { sim.speed(+this.value); };
    $('#ctrl').oninput = function () { sim.value(+this.value); };
    $('#zin').onclick = function () { sim.zoom(1 / 1.22); };
    $('#zout').onclick = function () { sim.zoom(1.22); };
    $('#rst').onclick = function () { sim.reset(); };
    $('#tags').onclick = function () { var on = !this.classList.contains('on'); this.classList.toggle('on', on); sim.labels(on); };
    var sbtn = $('#sound');
    sbtn.textContent = H.sound.on ? '🔊' : '🔇';
    sbtn.onclick = function () { sbtn.textContent = H.sound.toggle() ? '🔊' : '🔇'; };
    $('#full').onclick = function () {
      var on = !box.classList.contains('fs');
      box.classList.toggle('fs', on); document.body.classList.toggle('has-fs', on);
      $('#full').textContent = on ? '✕' : '⛶';
      try {
        if (on && box.requestFullscreen) box.requestFullscreen().catch(function () {});
        else if (!on && document.fullscreenElement) document.exitFullscreen();
      } catch (e) {}
    };
  }
  document.addEventListener('fullscreenchange', function () {
    var box = document.getElementById('simbox');
    if (!document.fullscreenElement && box && box.classList.contains('fs')) { box.classList.remove('fs'); document.body.classList.remove('has-fs'); var f = document.getElementById('full'); if (f) f.textContent = '⛶'; }
  });

  /* ---------- pages ---------- */
  function home() {
    var all = items();
    var pick = all.length ? all[Math.floor(Math.random() * all.length)] : null;
    view.innerHTML = '<div class="hero"><h1>' + B('军事博物馆 360|Military Museum 360') + '</h1><p>' + B(all.length + ' 件飞机、舰船、车辆和卫星展品，每件都有会动的 3D 模型、真人比例、解说和小测验。内容中立，适合全家。|' + all.length + ' aircraft, ships, vehicles and satellites, each with a moving 3D model, a person for scale, captions and a quiz. Neutral and family friendly.') + '</p></div>' +
      (H.byId.journey ? '<a class="journey" href="#i-journey"><span>⚡</span><div><b>' + B('电是怎样来到你家的？|How does electricity reach your home?') + '</b><small>' + B('发电厂 → 电塔 → 变压器 → 电表 → 插座（3D）|Power station → pylons → transformer → meter → socket (3D)') + '</small></div></a>' : '') +
      '<h2>' + B('按类别找|Find by family') + '</h2><div class="rooms">' + ROOMS.map(function (r) {
        var n = all.filter(function (i) { return i.room === r[0]; }).length;
        return n ? '<a href="#list-' + r[0] + '"><span>' + r[1] + '</span><b>' + B(r[2]) + '</b><small>' + n + '</small></a>' : '';
      }).join('') + '</div>' +
      (pick ? '<h2>' + B('今天试试|Try one') + '</h2><div class="cards one">' + card(pick) + '</div>' : '') +
      '<div class="row"><button type="button" class="btn" id="install" hidden>⬇️ ' + B('安装到手机|Install app') + '</button></div>';
    var ib = $('#install');
    if (deferred) { ib.hidden = false; ib.onclick = function () { deferred.prompt(); deferred = null; ib.hidden = true; }; }
  }
  var q = '';
  function listPage(room) {
    var all = items();
    view.innerHTML = '<h1>' + B('全部展品|All exhibits') + '</h1><input id="q" type="search" placeholder="🔍 搜索 search: C-130, 运输机…" value="' + esc(q) + '">' +
      '<div class="chips"><a class="chip' + (!room ? ' on' : '') + '" href="#list">' + B('全部|All') + '</a>' + ROOMS.map(function (r) {
        return all.some(function (i) { return i.room === r[0]; }) ? '<a class="chip' + (room === r[0] ? ' on' : '') + '" href="#list-' + r[0] + '">' + r[1] + ' ' + B(r[2]) + '</a>' : '';
      }).join('') + '</div><p class="note" id="count"></p><div class="cards" id="cards"></div>';
    function fill() {
      var s = q.trim().toLowerCase();
      var list = all.filter(function (i) { return (!room || i.room === room || s) && (!s || (i.n + ' ' + i.id + ' ' + i.wiki.join(' ') + ' ' + i.what).toLowerCase().indexOf(s) >= 0); });
      if (s) list.sort(function (a, b) { return (b.n.toLowerCase().indexOf(s) >= 0) - (a.n.toLowerCase().indexOf(s) >= 0); });
      $('#cards').innerHTML = list.map(card).join('');
      $('#count').textContent = list.length + ' / ' + all.length;
    }
    $('#q').oninput = function () { q = this.value; fill(); };
    fill();
    var on = $('.chips .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
  }
  function timePage() {
    var all = items().filter(function (i) { return i.year; }).sort(function (a, b) { return a.year - b.year; });
    view.innerHTML = '<h1>' + B('发明时间线与地图|Invention timeline & map') + '</h1><p class="note">' + B('点地图上的圆点看那里发明了什么。有些年份是这种电器的“前身”或关键原理（例如蒸锅、压力锅），那时还没有电，点进去看说明。很多电器有多位发明者，这里只列一个代表。|Tap a dot to see what came from there. Some years are for an ancestor or key idea from before electricity (the steamer, the pressure cooker): open the item to see. Many appliances had several inventors; one is shown for each.') + '</p><canvas id="map" width="1000" height="500"></canvas><div id="picked"></div><ol class="line" id="line"></ol>';
    var cv = $('#map'), g = cv.getContext('2d');
    var X = function (lon) { return (lon + 180) / 360 * 1000; }, Y = function (lat) { return (84 - lat) / 144 * 500; };
    g.fillStyle = '#d9ecfb'; g.fillRect(0, 0, 1000, 500);
    g.fillStyle = '#c6dfae'; g.strokeStyle = '#8fb877'; g.lineWidth = 1;
    (window.LAND || []).forEach(function (r) { g.beginPath(); r.forEach(function (p, k) { if (k) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.closePath(); g.fill(); g.stroke(); });
    all.forEach(function (i) { g.beginPath(); g.arc(X(i.place[2]), Y(i.place[1]), 6, 0, 7); g.fillStyle = '#e8590c'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); });
    var rows = function (list) {
      return list.map(function (i) { return '<li><span class="yr">' + i.year + '</span><a href="#i-' + i.id + '">' + i.e + ' ' + B(i.n) + '<small>📍 ' + B(i.place[0]) + '</small></a></li>'; }).join('');
    };
    $('#line').innerHTML = rows(all);
    cv.onclick = function (e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * 500;
      var near = all.filter(function (i) { return Math.hypot(X(i.place[2]) - x, Y(i.place[1]) - y) < 22; });
      $('#picked').innerHTML = near.length ? '<ol class="line picked">' + rows(near) + '</ol>' : '';
    };
  }
  function quizPage() {
    var pool = [];
    items().forEach(function (it) { it.quiz.forEach(function (qq) { pool.push([it, qq]); }); });
    pool.sort(function () { return Math.random() - 0.5; });
    var ten = pool.slice(0, 10);
    var best = 0; try { best = +localStorage.getItem('mm360-best') || 0; } catch (e) {}
    view.innerHTML = '<h1>' + B('电器大挑战|Big quiz') + '</h1><p><b id="score">⭐ 0 / 10</b> <span class="note">' + B('最高分|Best') + ': ' + best + '</span></p><div id="quizzes">' + ten.map(function (p, k) {
      return '<div class="qi"><a href="#i-' + p[0].id + '">' + p[0].e + ' ' + B(p[0].n) + ' ›</a>' + quizBlock(p[1], k + 1) + '</div>';
    }).join('') + '</div><div class="row"><button type="button" class="btn" id="again">↻ ' + B('换一组题目|New questions') + '</button></div>';
    wireQuiz($('#quizzes'), function (got, n, total) {
      $('#score').textContent = '⭐ ' + got + ' / ' + total;
      if (got > best) { try { localStorage.setItem('mm360-best', got); } catch (e) {} }
    });
    $('#again').onclick = function () { quizPage(); window.scrollTo(0, 0); };
  }
  function aboutPage() {
    var li = function (t) { return '<li>' + B(t) + '</li>'; };
    view.innerHTML = '<h1>' + B('关于本馆|About this museum') + '</h1>' +
      '<p>' + B('这是一个教育用途的 3D 博物馆，介绍各国公开展示的军用飞机、车辆、舰船和卫星。内容对所有国家保持中立，只展示外观、大小和用途，不涉及制造、改装、操作或作战方法。|This is an educational 3D museum of military aircraft, vehicles, ships and satellites that countries show in public. It is neutral towards every country and shows only outside shape, size and role, never how to build, modify, operate or fight with anything.') + '</p>' +
      '<section><h2>' + B('哪些只是示意|What is only an illustration') + '</h2><ul>' +
      li('所有 3D 模型都是用代码画出的简化模型，参照公开照片的外形和大约尺寸，细节、比例和颜色不精确，也没有任何国家标志或部队徽章。|Every 3D model is a simplified shape drawn in code from public photos and approximate sizes. Details, proportions and colours are not exact, and there are no national markings or unit badges.') +
      li('运输机的内部视图（座椅、货盘）是一般性的示意，不是某一架飞机的真实布置。|Transport inside views (seats, pallets) are general illustrations, not the real layout of any one aircraft.') +
      li('动画中的速度、高度、时间都经过加快或简化；云、尘土、航迹、信号波纹都是示意。声音由浏览器合成。|Speeds, heights and times in the animations are sped up or simplified; clouds, dust, wakes and signal rings are drawn to illustrate. Sounds are made by the browser.') +
      li('架桥车、装甲抢救车和补给舰是通用外形，不对应某一款具体型号；“仁慈”号医院船没有画红十字标志；“胜利”号的航行画面、发射箱升起和雷达旋转都只是外观示意。|The bridge-layer, recovery vehicle and replenishment ship are general shapes, not one exact model; USNS Mercy is drawn without its red cross; HMS Victory sailing, launcher boxes rising and radars turning are outside-only illustrations.') +
      li('导弹、炸弹和枪炮展厅里的展品都是博物馆中的静态外形，只比较大小，不展示内部、发射、射击、爆炸或任何使用方法；原子弹只展示博物馆外壳复制品的大小。|Pieces in the missile, bomb and gun rooms are still museum displays shown only for outside shape and size, with no inside, launching, firing, explosion or use; the atomic bombs are shown only as the size of museum casing replicas.') +
      li('旁边的人约 1.75 米高，用来显示大小，是一个没有面孔的简单人形。|The person beside each model is about 1.75 m tall to show scale, a simple figure with no face.') + '</ul></section>' +
      '<section><h2>' + B('哪些内容没有核对|What was not checked') + '</h2><ul>' +
      li('展品的尺寸、速度、年份、地点、使用国家和趣味知识来自一般公开知识，没有逐条对照资料来源，可能已经过时。|Exhibit sizes, speeds, years, places, user countries and fun facts come from general public knowledge, were not checked source by source, and may be out of date.') +
      li('国家页面的数字都注明来源和年份，但取自公开网页（包括维基百科列表和新闻报道），没有和原书逐一核对。装备数量约为 2020 年的资料，已经过时。|Country figures show their source and year, but were taken from public web pages (including Wikipedia lists and news reports) and not checked against the original books. Equipment counts are from around 2020 and out of date.') +
      li('维基、照片、视频和地图来自外部网站，需要网络，内容没有逐一看过。|Wikipedia, photos, videos and maps come from outside sites, need internet, and were not reviewed one by one.') + '</ul></section>' +
      '<section><h2>' + B('装到手机|Install on your phone') + '</h2><ul><li>Android (Chrome): ⋮ → ' + B('添加到主屏幕|Add to Home screen') + '</li><li>iPhone (Safari): ' + B('分享 → 添加到主屏幕|Share → Add to Home Screen') + '</li></ul><p class="note">' + B('需要把这个应用放到 https 网址上才能安装。|The app must be hosted on an https address to install.') + '</p></section>';
  }
  /* ---------- countries ---------- */
  var SRCS = window.SRC || {};
  function CN() { return window.COUNTRIES || {}; }
  function num(v) { return v == null ? '—' : Number(v).toLocaleString('en'); }
  function srcTag(key, est) {
    var s = SRCS[key]; if (!s) return '<small class="src">' + B('暂无资料|No figure found') + '</small>';
    return '<small class="src">' + B(s.n) + ' · ' + (s.d || s.y) + (est ? ' · <b>' + B('估计|estimate') + '</b>' : '') + '</small>';
  }
  function fig(label, value, key, est) { return '<div class="fig"><span>' + B(label) + '</span><b>' + value + '</b>' + srcTag(key, est) + '</div>'; }
  function drawMap(cv, dots, pick) {
    var g = cv.getContext('2d'), X = function (lon) { return (lon + 180) / 360 * 1000; }, Y = function (lat) { return (84 - lat) / 144 * 500; };
    g.fillStyle = '#e4eef6'; g.fillRect(0, 0, 1000, 500); g.fillStyle = '#d4dccb'; g.strokeStyle = '#a9b59b'; g.lineWidth = 1;
    (window.LAND || []).forEach(function (r) { g.beginPath(); r.forEach(function (p, k) { if (k) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.closePath(); g.fill(); g.stroke(); });
    dots.forEach(function (d) { g.beginPath(); g.arc(X(d.lon), Y(d.lat), d.r || 7, 0, 7); g.fillStyle = d.c || '#2f5d50'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); });
    cv.onclick = function (e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * 500;
      var best = null, bd = 30; dots.forEach(function (d) { var k = Math.hypot(X(d.lon) - x, Y(d.lat) - y); if (k < bd) { bd = k; best = d; } });
      if (best) pick(best);
    };
  }
  function ccard(c) { return '<a class="ccard" href="#c-' + c.id + '"><span>' + c.f + '</span><b>' + B(c.n) + '</b></a>'; }
  function countriesPage() {
    var all = Object.values(CN()), as = all.filter(function (c) { return c.asean; }), rest = all.filter(function (c) { return !c.asean; });
    view.innerHTML = '<h1>' + B('世界各国|Countries of the world') + '</h1><p class="note">' + B('每个数字都标明来源和年份。各国资料公开程度不同，数字只能大致比较，本馆不评比“最强”。|Every figure shows its source and year. Countries publish different amounts, so figures compare only roughly, and this museum does not rank anyone as "strongest".') + '</p>' +
      '<canvas id="map" width="1000" height="500"></canvas><p class="note">' + B('绿点：东盟成员；灰点：其他国家。点一下打开。|Green: ASEAN members. Grey: other countries. Tap a dot to open.') + '</p>' +
      '<div class="row"><a class="btn" href="#compare">⚖️ ' + B('比较两国|Compare two') + '</a><a class="btn" href="#nuclear">☢️ ' + B('核武器：估计与条约|Nuclear: estimates & treaties') + '</a></div>' +
      '<h2>' + B('东盟|ASEAN') + '</h2><div class="cgrid">' + as.map(ccard).join('') + '</div><h2>' + B('其他国家|Other countries') + '</h2><div class="cgrid">' + rest.map(ccard).join('') + '</div>';
    drawMap($('#map'), all.map(function (c) { return { lat: c.lat, lon: c.lon, id: c.id, c: c.asean ? '#2f8f5b' : '#7d8a96', r: c.asean ? 7 : 6 }; }), function (d) { location.hash = '#c-' + d.id; });
  }
  function countryPage(c) {
    var used = items().filter(function (it) { return (it.users || []).indexOf(c.id) >= 0; });
    var p = c.per, eq = c.eq;
    view.innerHTML = '<div class="ih"><a href="#countries" class="back" aria-label="Back">‹</a><h1>' + c.f + ' ' + B(c.n) + '</h1></div>' +
      (c.asean ? '<p class="note">' + B('东盟成员国|ASEAN member') + '</p>' : '') +
      '<section><h2>' + B('人员|Personnel') + '</h2><div class="figs">' + fig('现役|Active', num(p.act), p.src) + fig('预备役|Reserve', num(p.res), p.src) + fig('准军事|Paramilitary', num(p.para), p.src) + '</div></section>' +
      '<section><h2>' + B('国防开支|Defence budget') + '</h2><div class="figs">' +
      fig('开支|Spending', c.budget ? 'US$ ' + (c.budget.v >= 1 ? c.budget.v + ' bn' : Math.round(c.budget.v * 1000) + ' m') : '—', c.budget && c.budget.src, c.budget && c.budget.est) +
      fig('占 GDP|Share of GDP', c.gdp ? c.gdp.v + '%' : '—', c.gdp && c.gdp.src, c.gdp && c.gdp.est) + '</div>' +
      (!c.budget ? '<p class="note">' + B('这里没有找到可靠的公开数字。|No reliable public figure was found for this page.') + '</p>' : '') + '</section>' +
      '<section><h2>' + B('主要装备数量|Main equipment counts') + '</h2><div class="figs">' + Object.keys(window.EQ_NAMES).map(function (k) { return '<div class="fig"><span>' + B(window.EQ_NAMES[k]) + '</span><b>' + num(eq[k]) + '</b></div>'; }).join('') + '</div>' + srcTag(eq.src, true) + '<p class="note">' + B('这些数字较旧（约 2020 年），之后已有变化，只作大致参考。|These counts are older (around 2020) and have changed since; use them only as a rough guide.') + '</p></section>' +
      '<section><h2>' + B('联合国维和|UN peacekeeping') + '</h2><div class="figs">' + (c.un ? fig('派出人数|Personnel deployed', num(c.un.v), c.un.src) + fig('排名|Rank', c.un.rank ? '#' + c.un.rank : '—', c.un.src) : fig('派出人数|Personnel deployed', '—', 'un26')) + '</div></section>' +
      (c.relief ? '<section><h2>' + B('救灾与人道援助|Disaster relief') + '</h2><p>' + B(c.relief) + '</p><p class="note">' + B('一般性介绍，未逐条核对。|General description, not checked line by line.') + '</p></section>' : '') +
      (c.nuke ? '<section><h2>☢️ ' + B('核武器（公开估计）|Nuclear weapons (published estimate)') + '</h2><div class="figs">' + fig('军用库存弹头|Military stockpile', '≈ ' + num(c.nuke.v), c.nuke.src, true) + '</div><p class="note"><a href="#nuclear">' + B('条约与历史 ›|Treaties and history ›') + '</a></p></section>' : '') +
      (used.length ? '<section><h2>' + B('本馆展品中由该国使用的|Exhibits used by this country') + '</h2><div class="cards">' + used.map(card).join('') + '</div></section>' : '') +
      '<div class="row"><a class="btn" href="#compare-' + c.id + '-' + (c.id === 'my' ? 'sg' : 'my') + '">⚖️ ' + B('和另一国比较|Compare with another') + '</a></div>' + sourcesBlock();
  }
  function sourcesBlock() {
    return '<section><h2>' + B('资料来源|Sources') + '</h2><ul class="srcs">' + Object.keys(SRCS).map(function (k) { var s = SRCS[k]; return '<li>' + B(s.n) + ' · ' + (s.d || s.y) + ' <a target="_blank" rel="noopener" href="' + esc(s.url) + '">↗</a></li>'; }).join('') + '</ul><p class="note">' + B('数字取自上述公开页面，没有和原书逐一核对；[估计] 表示来源本身注明是估计。|Figures were taken from the public pages above and not checked against the printed books; "estimate" means the source itself marks it as one.') + '</p></section>';
  }
  function comparePage(a, b) {
    var C = CN(), ids = Object.keys(C);
    a = C[a] ? a : 'my'; b = C[b] ? b : 'sg';
    var opt = function (sel) { return ids.map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + C[k].f + ' ' + esc(tx(C[k].n)) + '</option>'; }).join(''); };
    var A = C[a], Bc = C[b];
    var rows = [
      ['现役人员|Active personnel', function (c) { return num(c.per.act); }],
      ['预备役|Reserve', function (c) { return num(c.per.res); }],
      ['国防开支|Defence spending', function (c) { return c.budget ? 'US$ ' + (c.budget.v >= 1 ? c.budget.v + ' bn' : Math.round(c.budget.v * 1000) + ' m') + (c.budget.est ? '*' : '') : '—'; }],
      ['占 GDP|Share of GDP', function (c) { return c.gdp ? c.gdp.v + '%' + (c.gdp.est ? '*' : '') : '—'; }],
      ['联合国维和人员|UN peacekeepers', function (c) { return c.un ? num(c.un.v) : '—'; }]
    ].concat(Object.keys(window.EQ_NAMES).map(function (k) { return [window.EQ_NAMES[k] + '', function (c) { return num(c.eq[k]); }]; }));
    view.innerHTML = '<h1>' + B('比较两国|Compare two countries') + '</h1><div class="cmpsel"><select id="ca" aria-label="Country A">' + opt(a) + '</select><select id="cb" aria-label="Country B">' + opt(b) + '</select></div>' +
      '<table class="cmp"><thead><tr><th></th><th>' + A.f + ' ' + B(A.n) + '</th><th>' + Bc.f + ' ' + B(Bc.n) + '</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + B(r[0]) + '</td><td>' + r[1](A) + '</td><td>' + r[1](Bc) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="note">' + B('* 表示来源注明为估计。数字来自不同来源和年份（见各国页面），只是并排列出，不代表哪一国“更强”：训练、地理、盟友和用途都很重要，这里无法比较。|* means the source marks it as an estimate. Figures come from different sources and years (see each country page). They sit side by side only; they do not show which country is "stronger": training, geography, allies and purpose all matter and cannot be compared here.') + '</p>' + sourcesBlock();
    var go = function () { location.hash = '#compare-' + $('#ca').value + '-' + $('#cb').value; };
    $('#ca').onchange = go; $('#cb').onchange = go;
  }
  function nuclearPage() {
    var C = CN(), N = window.NUCLEAR, list = Object.values(C).filter(function (c) { return c.nuke; }).sort(function (x, y) { return y.nuke.v - x.nuke.v; });
    var max = list.length ? list[0].nuke.v : 1;
    view.innerHTML = '<div class="ih"><a href="#countries" class="back" aria-label="Back">‹</a><h1>☢️ ' + B('核武器：公开估计、条约和历史|Nuclear weapons: estimates, treaties, history') + '</h1></div>' +
      '<p>' + B('这里只列出研究机构公布的估计数字和国际条约，不涉及任何技术内容。|This page shows only published estimates and international treaties, nothing technical.') + '</p>' +
      '<section><h2>' + B('各国军用库存弹头（估计）|Military stockpiles (estimates)') + '</h2><div class="bars">' + list.map(function (c) { return '<a class="bar" href="#c-' + c.id + '"><span>' + c.f + ' ' + B(c.n) + '</span><i style="width:' + Math.max(1.5, c.nuke.v / max * 100) + '%"></i><b>≈ ' + num(c.nuke.v) + '</b></a>'; }).join('') + '</div>' +
      '<p class="note">' + B('全世界总数约 ' + num(N.total.inv) + ' 枚（含待拆除），其中军用库存约 ' + num(N.total.stock) + ' 枚。|World total about ' + num(N.total.inv) + ' warheads (including retired ones awaiting dismantlement), of which about ' + num(N.total.stock) + ' are in military stockpiles.') + '</p>' + srcTag(N.total.src, true) + '</section>' +
      '<section><h2>' + B('主要条约|Main treaties') + '</h2><ol class="line">' + N.treaties.map(function (t) { return '<li><span class="yr">' + t[0] + '</span><div><b>' + B(t[1]) + '</b><p>' + B(t[2]) + '</p></div></li>'; }).join('') + '</ol></section>' +
      '<section><h2>' + B('简史|A short history') + '</h2><p>' + B('1945 年，核武器首次试验，并在战争中两次使用于日本广岛和长崎，造成巨大伤亡。冷战期间数量急剧增加，1980 年代中期全世界估计约有 7 万枚，此后通过条约和单方面削减大幅减少。今天多数国家通过不扩散条约承诺不拥有核武器，东南亚也是无核武器区。|In 1945 nuclear weapons were first tested and were used twice in war, at Hiroshima and Nagasaki in Japan, with terrible loss of life. Numbers grew fast in the Cold War, to an estimated 70,000 worldwide in the mid-1980s, and have since fallen greatly through treaties and cuts. Today most countries have promised under the NPT not to have nuclear weapons, and Southeast Asia is a nuclear-weapon-free zone.') + '</p><p class="note">' + B('历史峰值是常被引用的估计，未在此核对。|The historical peak is a commonly cited estimate, not checked here.') + '</p></section>';
  }

  /* ---------- router ---------- */
  var scroll = {}, prevHash = '';
  function route() {
    if (sim) { sim.stop(); sim = null; H.current = null; }
    closeModal(); document.body.classList.remove('has-fs');
    scroll[prevHash] = window.scrollY;
    var h = location.hash.slice(1) || 'home';
    var tab = 'home';
    if (h.indexOf('i-') === 0 && H.byId[h.slice(2)]) { itemPage(H.byId[h.slice(2)]); tab = 'list'; if (h === 'i-journey') tab = 'home'; }
    else if (h === 'list' || h.indexOf('list-') === 0) { listPage(h.slice(5)); tab = 'list'; }
    else if (h === 'time') { timePage(); tab = 'time'; }
    else if (h === 'countries') { countriesPage(); tab = 'countries'; }
    else if (h.indexOf('c-') === 0 && CN()[h.slice(2)]) { countryPage(CN()[h.slice(2)]); tab = 'countries'; }
    else if (h.indexOf('compare') === 0) { var pr = h.split('-'); comparePage(pr[1], pr[2]); tab = 'countries'; }
    else if (h === 'nuclear') { nuclearPage(); tab = 'countries'; }
    else if (h === 'quiz') { quizPage(); tab = 'quiz'; }
    else if (h === 'about') { aboutPage(); tab = 'about'; }
    else home();
    $$('a', nav).forEach(function (a) { a.classList.toggle('on', a.dataset.t === tab); });
    window.scrollTo(0, h.indexOf('list') === 0 ? scroll[h] || 0 : 0);
    prevHash = h;
  }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (!location.hash || location.hash === '#home') route(); });
  window.addEventListener('hashchange', route);
  setLang(lang);
  route();
})();
