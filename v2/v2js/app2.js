/* Military Museum 360 V2 application shell: router, pages, encyclopedia, quiz, media, dialogs,
   2D fallback, audio and offline handling. Content and data live in data/ and content.js. */
(function () {
  'use strict';
  var MM = window.MM, B = MM.B, tx = MM.tx, esc = MM.esc, part = MM.part, store = MM.store, D = store.get();
  var view = document.getElementById('view'), EX = MM.EXHIBITS, C = window.COUNTRIES || {}, SRC = MM.SOURCES;
  function $(q, el) { return (el || document).querySelector(q); }
  function $$(q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); }
  function icon(n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  var ROOM = {}; MM.ROOMS.forEach(function (r) { ROOM[r.id] = r; });
  var totals = MM.TOTALS;

  /* ---------- settings applied to the page ---------- */
  function applySettings() {
    var s = D.settings;
    document.documentElement.style.setProperty('--fs', String(s.textSize || 1));
    document.body.classList.toggle('reduce', !!s.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches && s.reducedMotion !== false);
  }
  MM.setLang(D.lang); applySettings();
  $$('#langs button').forEach(function (b) { b.onclick = function () { MM.setLang(b.dataset.l); D.lang = b.dataset.l; store.save(); $$('#langs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }; b.setAttribute('aria-pressed', String(b.dataset.l === D.lang)); });
  document.addEventListener('mm-settings', applySettings);
  document.addEventListener('mm-store', function () { D = store.get(); applySettings(); route(); });

  /* ---------- toast and badges ---------- */
  var toastEl = document.getElementById('toast'), toastT = 0;
  function toast(html, ms) { toastEl.innerHTML = html; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 3200); }
  document.addEventListener('mm-badge', function (e) { e.detail.forEach(function (b) { toast(icon('badge') + ' ' + B('获得徽章：|Badge earned: ') + B(b[1])); }); Audio.chime(); });

  /* ---------- accessible dialog: focus trap, Escape, focus return ---------- */
  var dlg = document.getElementById('dlg'), dlgBody = document.getElementById('dlgBody'), dlgTitle = document.getElementById('dlgTitle'), lastFocus = null, onClose = null;
  function openDialog(title, html, cb) {
    lastFocus = document.activeElement; dlgTitle.innerHTML = title; dlgBody.innerHTML = html; dlg.hidden = false; document.body.classList.add('modal-open');
    onClose = cb || null; setTimeout(function () { ($('#dlgClose')).focus(); }, 0);
  }
  function closeDialog() { if (dlg.hidden) return; dlg.hidden = true; document.body.classList.remove('modal-open'); dlgBody.textContent = ''; if (onClose) onClose(); onClose = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); mediaAbort(); }
  $('#dlgClose').onclick = closeDialog;
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(); });
  document.addEventListener('keydown', function (e) {
    if (dlg.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDialog(); }
    if (e.key === 'Tab') { var f = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dlg).filter(function (x) { return !x.disabled && x.offsetParent !== null; }); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  function confirmBox(msg, yes) { openDialog(B('请确认|Please confirm'), '<p>' + B(msg) + '</p><div class="row"><button type="button" class="btn danger" id="cy">' + B('yes') + '</button><button type="button" class="btn ghost" id="cn">' + B('cancel') + '</button></div>'); $('#cy').onclick = function () { closeDialog(); yes(); }; $('#cn').onclick = closeDialog; }
  MM.openDialog = openDialog; MM.closeDialog = closeDialog;

  /* ---------- audio: synthesised in the browser, starts only after a tap ---------- */
  var Audio = (MM.audio = (function () {
    var ac = null, master = null, amb = null, buf = null;
    function ctx() { if (ac) return ac; var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); master = ac.createGain(); master.connect(ac.destination); buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = buf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; level(); return ac; }
    function level() { if (master) master.gain.value = D.settings.sound ? D.settings.volume : 0; }
    function noise(f, dur, vol, type) { if (!D.settings.sound || !ctx()) return; var s = ac.createBufferSource(); s.buffer = buf; var fl = ac.createBiquadFilter(); fl.type = type || 'lowpass'; fl.frequency.value = f; var g = ac.createGain(), t = ac.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05); }
    function tone(f, dur, vol) { if (!D.settings.sound || !ctx()) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05); }
    return {
      unlock: function () { if (ctx() && ac.state === 'suspended') ac.resume(); },
      ambience: function (on) { if (!ctx()) return; if (on && D.settings.sound && !amb) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; var g = ac.createGain(); g.gain.value = 0.05; s.connect(f); f.connect(g); g.connect(master); s.start(); amb = s; } else if (!on && amb) { try { amb.stop(); } catch (e) {} amb = null; } },
      step: function () { noise(900, 0.09, 0.18); }, page: function () { noise(3000, 0.25, 0.08, 'highpass'); }, chime: function () { tone(880, 0.6, 0.08); setTimeout(function () { tone(1320, 0.5, 0.05); }, 120); },
      level: level
    };
  })());
  document.addEventListener('pointerdown', function () { Audio.unlock(); }, { once: false, passive: true });
  function speak(text) {
    if (!D.settings.narration || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); var l = MM.getLang() === 'en' ? 'en' : 'zh', u = new SpeechSynthesisUtterance(tx(text, l)); u.lang = l === 'en' ? 'en-GB' : 'zh-CN'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
  }

  /* ---------- offline status and updates ---------- */
  var net = document.getElementById('net');
  function netState() { net.hidden = navigator.onLine; net.innerHTML = B('offline'); }
  window.addEventListener('online', function () { netState(); toast(B('online')); }); window.addEventListener('offline', netState); netState();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/i.test(location.hostname)) {
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      function ready(w) { toast(B('updateReady') + ' <button type="button" class="btn sm" id="upd">' + B('reload') + '</button>', 15000); var b = $('#upd'); if (b) b.onclick = function () { w.postMessage('skip'); }; }
      if (reg.waiting) ready(reg.waiting);
      reg.addEventListener('updatefound', function () { var w = reg.installing; w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); });
    }).catch(function () {});
    var reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', function () { if (!reloaded) { reloaded = true; location.reload(); } });
  }

  /* ---------- small helpers ---------- */
  function thumb(e) { return '<img loading="lazy" alt="" src="assets/thumbnails/' + e.id + '.jpg" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'noimg\',textContent:\'' + e.e + '\'}))">'; }
  function card(e) { var r = ROOM[e.room]; return '<a class="card" href="#a-' + e.id + '"><span class="pic">' + thumb(e) + '</span><b>' + B(e.n) + '</b><small>' + (e.year || '') + ' · ' + B(r ? r.n : '') + '</small></a>'; }
  function statusTag(s) { return '<span class="st st-' + s + '">' + B(MM.STATUS[s] || s) + '</span>'; }
  function srcLine(id) { var s = SRC[id]; if (!s) return ''; return '<li><a href="' + esc(s.sourceURL) + '" target="_blank" rel="noopener">' + esc(s.sourceTitle) + '</a> — ' + esc(s.publisher) + (s.publicationDate ? ' (' + esc(s.publicationDate) + ')' : '') + '. ' + B('查看日期|Accessed') + ' ' + esc(s.accessDate) + '. <small>' + esc(s.editorialNotes) + '</small></li>'; }
  function countryChip(u) { var c = C[u]; if (c) return '<a class="chip" href="#c-' + u + '">' + c.f + ' ' + B(c.n) + '</a>'; var t = MM.TEXT_ONLY_COUNTRIES[u]; return '<span class="chip text-only" title="' + esc(tx('只有名称，没有国家页面|Name only, no country page')) + '">' + (t ? B(t) : esc(u.toUpperCase())) + '</span>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  MM.shuffle = shuffle;

  /* ---------- search: category stays in force unless "search all" is chosen ---------- */
  var ALIASES = { 'c130': 'c-130', 'hercules': 'c-130', '大力神': 'c-130', 'ak47': 'ak-47', 'blackhawk': 'uh-60', '黑鹰': 'uh-60', 'apache': 'ah-64', '阿帕奇': 'ah-64', 'nuri': 's-61-nuri', 'abrams': 'm1-abrams', 'f16': 'f-16', 'f35': 'f-35', 'su30': 'su-30', 'mig29': 'mig-29', 'gps': 'gps-iii', 'victory': 'hms-victory' };
  var index = EX.map(function (e) {
    var hay = [e.n, e.id, e.ver, (e.wiki || []).join(' '), e.what, ROOM[e.room] ? ROOM[e.room].n : '', e.users.map(function (u) { return C[u] ? C[u].n : (MM.TEXT_ONLY_COUNTRIES[u] || u); }).join(' '), e.year || ''].join(' ');
    return { e: e, n: MM.norm(e.n), c: MM.compact(hay), h: MM.norm(hay) };
  });
  MM.search = function (query, room, all) {
    var s = MM.norm(query), sc = MM.compact(query), alias = ALIASES[sc];
    return index.filter(function (x) {
      if (room && !all && x.e.room !== room) return false;
      if (!s) return true;
      return x.h.indexOf(s) >= 0 || (sc.length > 1 && x.c.indexOf(sc) >= 0) || alias === x.e.id;
    }).map(function (x) { var score = (x.n.indexOf(s) >= 0 ? 4 : 0) + (alias === x.e.id ? 6 : 0) + (x.n.indexOf(s) === 0 ? 2 : 0); return [score, x.e]; })
      .sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
  };
  var listState = { q: '', all: false };
  function encyclopediaPage(room) {
    var chips = '<a class="chip' + (!room ? ' on' : '') + '" href="#enc" ' + (!room ? 'aria-current="page"' : '') + '>' + B('all') + '</a>' + MM.ROOMS.map(function (r) { return '<a class="chip' + (room === r.id ? ' on' : '') + '" href="#enc-' + r.id + '"' + (room === r.id ? ' aria-current="page"' : '') + '>' + B(r.n) + '</a>'; }).join('');
    view.innerHTML = '<h1>' + B('navEncyclopedia') + '</h1>' +
      '<div class="tools"><label class="sr" for="q">' + B('search') + '</label><input id="q" type="search" autocomplete="off" value="' + esc(listState.q) + '" data-i18n-attr="placeholder:searchHint" placeholder="' + esc(tx('searchHint')) + '">' +
      (room ? '<label class="tog"><input type="checkbox" id="qall"' + (listState.all ? ' checked' : '') + '> ' + B('searchAll') + '</label>' : '') + '</div>' +
      '<div class="chips" role="navigation" aria-label="' + esc(tx('category')) + '">' + chips + '</div>' +
      '<div id="filters" class="filters" aria-live="polite"></div><div class="cards" id="cards"></div>' +
      '<h2>' + B('专题文章|Topic articles') + '</h2><div class="list">' + MM.TOPICS.map(function (t) { return '<a href="#t-' + t.id + '">' + icon('book') + ' ' + B(t.n) + '</a>'; }).join('') + '<a href="#glossary">' + icon('book') + ' ' + B('secGlossary') + '</a><a href="#countries">' + icon('globe') + ' ' + B('countries') + '</a></div>';
    function fill() {
      var list = MM.search(listState.q, room, listState.all), f = [];
      if (room) f.push('<span class="chip on">' + B('category') + ': ' + B(ROOM[room].n) + (listState.all ? ' (' + tx('不限|ignored') + ')' : '') + '</span>');
      if (listState.q) f.push('<span class="chip on">' + B('search') + ': “' + esc(listState.q) + '”</span>');
      $('#filters').innerHTML = (f.length ? '<b>' + B('activeFilters') + '</b> ' + f.join(' ') + ' <a class="btn sm ghost" href="#enc" id="clr">' + B('clearFilters') + '</a> ' : '') + '<span class="count">' + list.length + ' / ' + EX.length + ' ' + B('results') + '</span>';
      var c = $('#clr'); if (c) c.onclick = function () { listState.q = ''; listState.all = false; };
      $('#cards').innerHTML = list.length ? list.map(card).join('') : '<p class="empty">' + B('noResults') + '</p>';
    }
    $('#q').oninput = function () { listState.q = this.value; fill(); };
    var qa = $('#qall'); if (qa) qa.onchange = function () { listState.all = this.checked; fill(); };
    fill();
  }

  /* ---------- article: three reading levels, sections only where content exists ---------- */
  function levelBar() {
    return '<div class="levels" role="radiogroup" aria-label="' + esc(tx('level')) + '">' + ['explorer', 'student', 'encyclopedia'].map(function (l) { return '<button type="button" role="radio" aria-checked="' + (D.level === l) + '" data-l="' + l + '">' + B('lvl' + l[0].toUpperCase() + l.slice(1)) + '</button>'; }).join('') + '</div>';
  }
  function wireLevels(re) { $$('.levels button').forEach(function (b) { b.onclick = function () { var y = window.scrollY; D.level = b.dataset.l; store.save(); re(); window.scrollTo(0, y); }; }); }
  function details(key, html, open) { return '<details' + (open ? ' open' : '') + '><summary>' + B(key) + '</summary><div class="dbody">' + html + '</div></details>'; }
  function claimList(e) {
    return '<ul class="claims">' + MM.claims[e.id].map(function (c) { return '<li>' + statusTag(c.status) + ' ' + B(c.text) + (c.corrected ? ' <small>' + B('（已按资料更正）|(corrected from the source)') + '</small>' : '') + (c.src ? ' <small>— ' + esc(SRC[c.src].publisher) + '</small>' : '') + '</li>'; }).join('') + '</ul>';
  }
  function articlePage(e) {
    store.mark('articles', e.id);
    var lv = D.level, era = e.year ? MM.eraOf(e.year) : null, g = MM.gById[MM.galleryOf[e.id]], rel = MM.related(e), gl = MM.glossaryFor(e.what + ' ' + e.how + ' ' + e.hist);
    var first = part(e.what, 0).split('。')[0] + '。|' + part(e.what, 1).split('. ')[0].replace(/\.?$/, '.');
    var srcIds = MM.claims[e.id].map(function (c) { return c.src; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    var bm = !!D.bookmarks[e.id];
    var head = '<div class="ah"><a class="back" href="' + (g ? '#enc-' + e.room : '#enc') + '" aria-label="' + esc(tx('back')) + '">' + icon('back') + '</a><h1>' + B(e.n) + '</h1></div>' +
      '<p class="meta">' + (e.year ? '<a href="#timeline-' + (era ? era.id : '') + '">' + e.year + '</a> · ' : '') + (g ? '<a href="#museum-' + g.id + '">' + icon('museum') + ' ' + B(g.n) + '</a>' : '') + '</p>' + levelBar() +
      '<div class="hero"><span class="pic big">' + thumb(e) + '</span><div><p class="lead">' + B(lv === 'explorer' ? first : e.what) + '</p><div class="row"><a class="btn" href="#v-' + e.id + '">' + icon('cube') + ' ' + B('open3d') + '</a><button type="button" class="btn ghost" id="bm" aria-pressed="' + bm + '">' + icon('bookmark') + ' ' + B(bm ? 'bookmarked' : 'bookmark') + '</button><button type="button" class="btn ghost" id="media">' + icon('photo') + ' ' + B('media') + '</button></div><p class="illus">' + B('illus') + '</p></div></div>';
    var nums = '<dl class="nums">' + e.nums.map(function (n, i) { var c = MM.claims[e.id].filter(function (x) { return x.key === 'num' + i; })[0]; return '<div><dt>' + B(n[0]) + '</dt><dd>' + B(n[1]) + (lv === 'encyclopedia' && c ? ' ' + statusTag(c.status) : '') + '</dd></div>'; }).join('') + '</dl>';
    var body = '';
    if (lv === 'explorer') {
      body = '<section><h2>' + B('secNumbers') + '</h2>' + nums.replace(/<div>/, '<div class="one">') + '</section>' +
        (e.facts[0] ? '<section><h2>' + B('secFacts') + '</h2><p class="fact">' + icon('star') + ' ' + B(e.facts[0]) + '</p></section>' : '') +
        '<section><h2>' + B('secQuiz') + '</h2><div id="qz"></div></section>';
    } else {
      body = '<section><h2>' + B('secSummary') + '</h2><p>' + B(e.how) + '</p></section><section><h2>' + B('secNumbers') + '</h2>' + nums + '</section>' +
        details('secBackground', '<p>' + B(e.hist) + '</p>', true) +
        (era ? details('secPeriod', '<p><a href="#timeline-' + era.id + '">' + B(era.n) + ' (' + era.from + '–' + era.to + ')</a></p><p>' + B(era.text) + '</p><p class="note">' + B('这一段是编辑撰写的时期概述（解释性内容）。|This is an editorial overview of the period (interpretation).') + '</p>') : '') +
        (e.place && (e.place[1] || e.place[2]) ? details('secGeo', '<p>' + icon('pin') + ' ' + B(e.place[0]) + ' · ' + B(MM.CONTINENTS[MM.continentOf(e.place[1], e.place[2])]) + '</p>') : '') +
        (e.users.length ? details('secUsers', '<div class="chips wrap">' + e.users.map(countryChip).join('') + '</div><p class="note">' + B('名单只列出部分使用国，并可能已有变动。没有链接的名称表示本馆没有该国页面。|Only some users are listed, and fleets change. Names without a link have no country page here.') + '</p>') : '') +
        details('secFacts', '<ul>' + e.facts.map(function (f) { return '<li>' + B(f) + '</li>'; }).join('') + '</ul>', true) +
        (e.steps.length ? details('secTimeline', '<ol class="steps">' + e.steps.map(function (s) { return '<li>' + B(s) + '</li>'; }).join('') + '</ol><p class="note">' + B('这是 3D 展品的展示步骤。|These are the steps of the 3D exhibit.') + '</p>') : '') +
        (gl.length ? details('secGlossary', '<dl class="gl">' + gl.map(function (x) { return '<div><dt>' + B(x[1]) + '</dt><dd>' + B(x[2]) + '</dd></div>'; }).join('') + '</dl>') : '') +
        details('secRelated', '<div class="cards sm">' + rel.map(card).join('') + '</div>' + MM.TOPICS.filter(function (t) { return t.related.indexOf(e.id) >= 0; }).map(function (t) { return '<a class="btn ghost" href="#t-' + t.id + '">' + icon('book') + ' ' + B(t.n) + '</a>'; }).join(' ')) +
        '<section><h2>' + B('secQuiz') + '</h2><div id="qz"></div></section>' +
        (lv === 'encyclopedia' ? '<section><h2>' + B('secSources') + '</h2>' + claimList(e) + (srcIds.length ? '<ol class="srcs">' + srcIds.map(srcLine).join('') + '</ol>' : '<p class="note">' + B('这个条目的说法还没有对照权威资料核实。|The statements in this entry have not yet been checked against authoritative sources.') + '</p>') + '<p class="note">' + B('secReviewed') + ': ' + MM.REVIEW_DATE + '</p></section>' : '<p class="note">' + B('想看每句话的核实状态和资料来源，请选“百科”阅读程度。|To see the verification status and sources for each statement, choose the Encyclopedia reading level.') + '</p>');
    }
    var note = '<section class="safe"><h2>' + B('说明|Good to know') + '</h2><p>' + B(e.note || '3D 模型是简化的示意图，只画外形和大小，没有任何国家的标志。|The 3D model is a simplified illustration of the outside shape and size, with no national markings.') + '</p></section>';
    var i = EX.indexOf(e), prev = EX[(i - 1 + EX.length) % EX.length], next = EX[(i + 1) % EX.length];
    view.innerHTML = head + body + note + '<nav class="pn" aria-label="' + esc(tx('next')) + '"><a href="#a-' + prev.id + '">' + icon('back') + ' ' + B(prev.n) + '</a><a href="#a-' + next.id + '">' + B(next.n) + ' ' + icon('fwd') + '</a></nav>';
    wireLevels(function () { articlePage(e); });
    $('#bm').onclick = function () { if (D.bookmarks[e.id]) delete D.bookmarks[e.id]; else D.bookmarks[e.id] = Date.now(); store.save(); articlePage(e); };
    $('#media').onclick = function () { mediaDialog(e); };
    quizInto($('#qz'), (lv === 'explorer' ? e.quiz.slice(0, 1) : e.quiz).map(function (q) { return { q: q, id: e.id }; }), 'a-' + e.id);
  }

  /* ---------- quiz: fair shuffle, one answer each, explanations, mistakes saved ---------- */
  function quizInto(host, qs, key, onDone) {
    var ans = (D.activities['quiz-' + key] && D.activities['quiz-' + key].a) || {};
    host.innerHTML = qs.map(function (x, k) {
      var order = (ans[k] && ans[k].o) || shuffle(x.q[1].map(function (_, i) { return i; }));
      return '<fieldset class="quiz" data-k="' + k + '" data-o="' + order.join(',') + '"><legend><i>' + (k + 1) + '</i> ' + B(x.q[0]) + '</legend>' + order.map(function (i) { return '<button type="button" data-i="' + i + '">' + B(x.q[1][i]) + '</button>'; }).join('') + '<p class="why" hidden aria-live="polite"></p></fieldset>';
    }).join('') + '<p class="score" aria-live="polite"></p>';
    function show(box, k, pickI) {
      var x = qs[k], ok = pickI === x.q[2]; box.dataset.done = '1';
      $$('button', box).forEach(function (b) { b.disabled = true; var i = +b.dataset.i; b.classList.toggle('good', i === x.q[2]); b.classList.toggle('bad', i === pickI && !ok); if (i === pickI) b.setAttribute('aria-pressed', 'true'); });
      var w = $('.why', box); w.hidden = false; w.innerHTML = (ok ? '<b>' + B('quizRight') + '</b> ' : '<b>' + B('quizWrong') + '</b> ' + B('正确答案是：|The answer is: ') + B(x.q[1][x.q[2]]) + '. ') + B(x.q[3]);
    }
    function score() { var n = 0, got = 0; Object.keys(ans).forEach(function (k) { n++; if (ans[k].ok) got++; }); $('.score', host).innerHTML = n ? B('quizScore') + ': ' + got + ' / ' + qs.length : ''; return { n: n, got: got }; }
    $$('.quiz', host).forEach(function (box) {
      var k = +box.dataset.k; if (ans[k]) show(box, k, ans[k].p);
      $$('button', box).forEach(function (b) {
        b.onclick = function () {
          if (box.dataset.done) return; /* no second submission */
          var x = qs[k], p = +b.dataset.i, ok = p === x.q[2];
          ans[k] = { p: p, ok: ok, o: box.dataset.o.split(',').map(Number) };
          D.activities['quiz-' + key] = { a: ans, t: Date.now() };
          D.quiz.history.push({ id: x.id, q: x.q[0], ok: ok, t: Date.now() }); if (D.quiz.history.length > 2000) D.quiz.history.shift();
          var mk = x.id + ':' + x.q[0]; if (!ok) D.quiz.mistakes[mk] = { id: x.id, qi: x.qi }; else delete D.quiz.mistakes[mk];
          store.save(); show(box, k, p); var s = score(); if (onDone) onDone(s, qs.length); store.award();
        };
      });
    });
    score();
  }
  function quizPage(mode) {
    var pool = []; EX.forEach(function (e) { e.quiz.forEach(function (q, qi) { pool.push({ q: q, id: e.id, qi: qi }); }); });
    var r = D.quiz.round;
    if (mode === 'new' || !r) { r = D.quiz.round = { ids: shuffle(pool.map(function (_, i) { return i; })).slice(0, 10), t: Date.now() }; delete D.activities['quiz-round']; store.save(); }
    if (mode === 'review') {
      var ms = Object.keys(D.quiz.mistakes).map(function (k) { var m = D.quiz.mistakes[k], e = MM.byId[m.id]; if (!e) return null; var qi = m.qi != null ? m.qi : e.quiz.map(function (q) { return q[0]; }).indexOf(k.slice(m.id.length + 1)); return qi >= 0 ? { q: e.quiz[qi], id: e.id, qi: qi } : null; }).filter(Boolean);
      view.innerHTML = '<h1>' + B('quizReview') + '</h1>' + (ms.length ? '<div id="qz"></div>' : '<p class="empty">' + B('quizNoMistakes') + '</p>') + '<p><a class="btn" href="#quiz">' + B('back') + '</a></p>';
      if (ms.length) { delete D.activities['quiz-review']; quizInto($('#qz'), ms, 'review'); }
      return;
    }
    var qs = r.ids.map(function (i) { return pool[i]; }).filter(Boolean);
    view.innerHTML = '<h1>' + B('quizTitle') + '</h1><p><b id="best">' + B('quizBest') + ': ' + D.quiz.best + ' / 10</b></p><div class="row"><a class="btn ghost" href="#quiz-new">' + B('quizNew') + '</a><a class="btn ghost" href="#quiz-review">' + B('quizReview') + ' (' + Object.keys(D.quiz.mistakes).length + ')</a></div><div id="qz"></div>';
    quizInto($('#qz'), qs, 'round', function (s, n) {
      if (s.got > D.quiz.best) { D.quiz.best = s.got; store.save(); }
      $('#best').innerHTML = B('quizBest') + ': ' + D.quiz.best + ' / 10'; /* updates at once */
      if (s.n === n) toast(B('quizDone') + ' ' + s.got + ' / ' + n);
    });
    $$('.quiz', view).forEach(function (f, k) { var x = qs[k], e = MM.byId[x.id]; f.insertAdjacentHTML('beforeend', '<p class="note">' + B('quizFrom') + ': <a href="#a-' + e.id + '">' + B(e.n) + '</a></p>'); });
  }

  /* ---------- media: one request at a time, cancellable, tied to the article that asked ---------- */
  var mediaCtl = null, mediaReq = 0;
  function mediaAbort() { if (mediaCtl) { try { mediaCtl.abort(); } catch (e) {} mediaCtl = null; } }
  function mediaDialog(e) {
    openDialog(B(e.n) + ' · ' + B('media'), '<div class="row" role="tablist">' + ['zh', 'en'].map(function (l) { return '<button type="button" role="tab" class="chip" data-w="' + l + '">' + (l === 'zh' ? '中文维基百科' : 'English Wikipedia') + '</button>'; }).join('') + '</div><div id="mb" aria-live="polite"></div><p class="note">' + B('mediaNote') + '</p>');
    function load(l) {
      $$('[data-w]', dlg).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.w === l)); b.classList.toggle('on', b.dataset.w === l); });
      var title = e.wiki[l === 'en' ? 0 : 1], url = 'https://' + l + '.wikipedia.org/wiki/' + encodeURIComponent(String(title).replace(/ /g, '_')), mb = $('#mb');
      var link = '<p><a class="btn ghost" target="_blank" rel="noopener" href="' + esc(url) + '">' + B('mediaOpen') + ' ↗</a></p>';
      if (!navigator.onLine) { mb.innerHTML = '<p class="empty">' + B('mediaOffline') + '</p>' + link; return; }
      mediaAbort(); var ctl = mediaCtl = new AbortController(), id = ++mediaReq, timer = setTimeout(function () { ctl.abort('timeout'); }, 9000);
      mb.innerHTML = '<p class="note">' + B('loading') + '</p>';
      MM.fetchJSON('https://' + l + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(String(title).replace(/ /g, '_')), ctl.signal).then(function (j) {
        clearTimeout(timer);
        if (id !== mediaReq || dlg.hidden || !$('#mb')) return; /* a newer request or a closed dialog wins */
        if (!j || !j.extract) { mb.innerHTML = '<p class="empty">' + B('mediaNone') + '</p>' + link; return; }
        var img = j.thumbnail && /^https:\/\/upload\.wikimedia\.org\//.test(j.thumbnail.source) ? '<figure class="ph"><img src="' + esc(j.thumbnail.source) + '" alt="' + esc(j.title || '') + '" onerror="this.parentNode.innerHTML=\'<p class=empty>' + esc(tx('errMissing')) + '</p>\'"><figcaption>' + B('图片来自 Wikimedia，版权见原页面|Picture from Wikimedia; see the source page for its licence') + '</figcaption></figure>' : '';
        mb.innerHTML = img + '<p>' + esc(j.extract) + '</p>' + link;
      }).catch(function (err) {
        clearTimeout(timer);
        if (id !== mediaReq || !$('#mb')) return;
        var why = ctl.signal.reason === 'timeout' ? 'errTimeout' : 'errNet';
        if (err && err.name === 'AbortError' && ctl.signal.reason !== 'timeout') return;
        mb.innerHTML = '<p class="empty">' + B(why) + '</p><p><button type="button" class="btn sm" id="rt">' + B('retry') + '</button></p>' + link; $('#rt').onclick = function () { load(l); };
      });
    }
    $$('[data-w]', dlg).forEach(function (b) { b.onclick = function () { load(b.dataset.w); }; });
    load(MM.getLang() === 'en' ? 'en' : 'zh');
  }
  MM.fetchJSON = function (url, signal) { return fetch(url, { signal: signal, headers: { accept: 'application/json' } }).then(function (r) { if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); };

  /* ---------- 3D exhibit viewer, loaded only when asked; 2D step guide when WebGL is missing ---------- */
  var loaded = {}, sim = null;
  function loadScript(src) { if (loaded[src]) return loaded[src]; loaded[src] = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { delete loaded[src]; rej(new Error('load ' + src)); }; document.head.appendChild(s); }); return loaded[src]; }
  var CORE = ['lib/three.min.js', 'js/kit.js', 'js/engine.js', 'js/mil.js', 'js/families.js', 'js/spec.js'];
  function loadCore() { return CORE.filter(function (s) { return !(s.indexOf('three') >= 0 && window.THREE); }).reduce(function (p, s) { return p.then(function () { return loadScript(s); }); }, Promise.resolve()); }
  MM.webgl = function () { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };
  function guide2d(e, host) {
    var k = 0;
    function draw() { host.innerHTML = '<div class="g2d"><span class="pic big">' + thumb(e) + '</span><p class="cap"><em>' + (k + 1) + ' / ' + e.steps.length + '</em> ' + B(e.steps[k]) + '</p><div class="row"><button type="button" class="btn" id="g2p"' + (k === 0 ? ' disabled' : '') + '>' + B('prev') + '</button><button type="button" class="btn" id="g2n"' + (k === e.steps.length - 1 ? ' disabled' : '') + '>' + B('next') + '</button></div><p class="note">' + B('webglOff') + '</p></div>'; $('#g2p').onclick = function () { k--; draw(); }; $('#g2n').onclick = function () { k++; draw(); }; }
    draw();
  }
  function viewerPage(e) {
    view.innerHTML = '<div class="ah"><a class="back" href="#a-' + e.id + '" aria-label="' + esc(tx('back')) + '">' + icon('back') + '</a><h1>' + B(e.n) + '</h1></div><div id="vbox" class="vbox"><div id="stage" class="stage"><p class="note pad">' + B('loading') + '</p></div></div>' +
      '<div class="cap" id="cap" aria-live="polite"></div><div class="row ctl" id="vctl" hidden><button type="button" class="btn" id="pp" aria-label="' + esc(tx('tourPause')) + '">' + icon('pause') + '</button><button type="button" class="btn" id="re" aria-label="' + esc(tx('again')) + '">' + icon('replay') + '</button><button type="button" class="btn" id="pv">' + B('prev') + '</button><button type="button" class="btn" id="nx">' + B('next') + '</button><label>' + B('tourSpeed') + ' <select id="spd"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label><button type="button" class="btn ghost" id="zin" aria-label="+">+</button><button type="button" class="btn ghost" id="zout" aria-label="−">−</button><button type="button" class="btn ghost" id="fs">' + icon('full') + ' ' + B('fullscreen') + '</button></div>' +
      '<p class="illus">' + B('illus') + '</p>';
    var stage = $('#stage');
    if (!MM.webgl()) { guide2d(e, stage); return; }
    loadCore().then(function () { return loadScript('js/' + e.file); }).then(function () {
      if (location.hash !== '#v-' + e.id) return;
      var it = window.H360.byId[e.id]; stage.innerHTML = '';
      var hooks = { text: tx, step: function (k) { $('#cap').innerHTML = '<em>' + (k + 1) + '/' + it.steps.length + '</em> ' + B(it.steps[k].c); if (D.settings.narration) speak(it.steps[k].c); }, view: function () {}, play: function (p) { $('#pp').innerHTML = icon(p ? 'pause' : 'play'); $('#pp').setAttribute('aria-label', tx(p ? 'tourPause' : 'tourPlay')); }, tick: function () {} };
      try { sim = window.H360.Sim(stage, it, hooks); } catch (err) { guide2d(e, stage); return; }
      window.H360.current = sim; $('#vctl').hidden = false;
      $('#pp').onclick = function () { sim.play(!sim.st.playing); }; $('#re').onclick = function () { sim.replay(); };
      $('#pv').onclick = function () { sim.go(sim.S.step - 1, 0); }; $('#nx').onclick = function () { sim.go(sim.S.step + 1, 0); };
      $('#spd').onchange = function () { sim.speed(+this.value); }; $('#zin').onclick = function () { sim.zoom(1 / 1.22); }; $('#zout').onclick = function () { sim.zoom(1.22); };
      $('#fs').onclick = function () { fullToggle($('#vbox')); };
      stage.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); guide2d(e, stage); }, true);
    }).catch(function () { guide2d(e, stage); toast(B('errNet')); });
  }
  function fullToggle(box) {
    var on = !box.classList.contains('fs'); box.classList.toggle('fs', on); document.body.classList.toggle('has-fs', on);
    var b = box.parentNode.querySelector('#fs') || $('#fs'); if (b) b.innerHTML = icon(on ? 'close' : 'full') + ' ' + B(on ? 'exitFullscreen' : 'fullscreen');
    try { if (on && box.requestFullscreen) box.requestFullscreen().catch(function () {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (err) {}
    if (on) { var x = document.createElement('button'); x.type = 'button'; x.className = 'fsx btn'; x.innerHTML = icon('close') + ' ' + B('exitFullscreen'); x.onclick = function () { fullToggle(box); }; box.appendChild(x); } else { var old = box.querySelector('.fsx'); if (old) old.remove(); }
  }
  document.addEventListener('fullscreenchange', function () { var b = $('.fs'); if (!document.fullscreenElement && b) fullToggle(b); });
  function stopSim() { if (sim && sim.stop) { try { sim.stop(); } catch (e) {} } if (window.H360 && window.H360.current && window.H360.current.stop) { try { window.H360.current.stop(); } catch (e) {} } sim = null; }

  /* ---------- the walkable museum page ---------- */
  var museum = null, museumHost = null, museumFailed = false, capTimer = 0;
  function planSVG(cur) {
    var cells = MM.GALLERIES.map(function (g) {
      var x = g.c[0] * 80 + 4, y = (2 - g.c[1]) * 70 + 4, on = cur === g.id, seen = !!D.visited[g.id];
      return '<a href="#museum-' + g.id + '" data-g="' + g.id + '" aria-label="' + esc(tx(g.n)) + (on ? ', ' + esc(tx('youAreHere')) : '') + '"><rect x="' + x + '" y="' + y + '" width="74" height="64" rx="6" class="' + (on ? 'on' : seen ? 'seen' : '') + '" style="--a:' + g.accent + '"/><text x="' + (x + 37) + '" y="' + (y + 26) + '" class="no">' + String(g.no).padStart(2, '0') + '</text><text x="' + (x + 37) + '" y="' + (y + 46) + '" class="nm">' + esc(part(g.n, MM.getLang() === 'en' ? 1 : 0).split(/[ ,，]/)[0].slice(0, 9)) + '</text>' + (on ? '<circle cx="' + (x + 64) + '" cy="' + (y + 10) + '" r="6" class="here"/>' : '') + '</a>';
    }).join('');
    return '<svg class="plan" viewBox="0 0 328 218" role="img" aria-label="' + esc(tx('modePlan')) + '">' + cells + '<path d="M118 214 h20" class="ent"/></svg>';
  }
  function museumPage(gid) {
    document.body.classList.add('on-museum');
    var cur = gid || (D.last && D.last.gallery) || 'atrium';
    view.innerHTML = '<h1 class="sr">' + B('navMuseum') + '</h1><div class="mwrap" id="mwrap"><div class="mhost" id="mhost"></div>' +
      '<div class="mtop"><div class="seg" role="tablist" aria-label="' + esc(tx('navMuseum')) + '"><button type="button" role="tab" data-m="walk" aria-selected="true">' + icon('walk') + ' ' + B('modeWalk') + '</button><button type="button" role="tab" data-m="tour" aria-selected="false">' + icon('play') + ' ' + B('modeTour') + '</button><button type="button" role="tab" data-m="plan" aria-selected="false">' + icon('map') + ' ' + B('modePlan') + '</button></div>' +
      '<div class="mtools"><button type="button" class="btn sm ghost" id="mreset">' + icon('home') + ' ' + B('resetPos') + '</button><button type="button" class="btn sm ghost" id="mfs" aria-label="' + esc(tx('fullscreen')) + '">' + icon('full') + '</button><button type="button" class="btn sm ghost" id="msnd" aria-label="' + esc(tx(D.settings.sound ? 'mute' : 'unmute')) + '">' + icon(D.settings.sound ? 'sound' : 'mute') + '</button></div></div>' +
      '<div class="here-tag" id="here" aria-live="polite"></div><div class="joy" id="joy" hidden><i></i></div>' +
      '<div class="tourbar" id="tourbar" hidden><p id="tcap" class="tcap" aria-live="polite"></p><div class="row"><button type="button" class="btn sm" id="tprev">' + B('prev') + '</button><button type="button" class="btn sm" id="tplay">' + B('tourPause') + '</button><button type="button" class="btn sm" id="tnext">' + B('tourSkip') + '</button><label>' + B('tourSpeed') + ' <select id="tspd"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button type="button" class="btn sm ghost" id="tent">' + B('tourEntrance') + '</button><button type="button" class="btn sm ghost" id="tcine">' + B('cinema') + '</button></div></div>' +
      '<div class="planbox" id="planbox" hidden></div></div>' +
      '<p class="help" id="mhelp">' + B(matchMedia('(pointer: coarse)').matches ? 'walkHelpTouch' : 'walkHelpDesk') + '</p><div id="gal"></div><div id="fallback"></div>';
    museumHost = $('#mhost');
    var gal = $('#gal');
    function galleryInfo(g) {
      if (!g) return; D.last = Object.assign({}, D.last || {}, { gallery: g.id }); store.mark('visited', g.id);
      $('#here').innerHTML = icon('pin') + ' ' + B('youAreHere') + ': ' + B(g.n);
      gal.innerHTML = '<section class="gcard" style="--a:' + g.accent + '"><h2><span class="no">' + String(g.no).padStart(2, '0') + '</span> ' + B(g.n) + '</h2><p>' + B(g.intro) + '</p><div class="cards sm">' + g.exhibits.slice(0, 8).map(function (id) { return card(MM.byId[id]); }).join('') + '</div>' + (g.exhibits.length > 8 ? '<p><a class="btn ghost" href="#gallery-' + g.id + '">' + B('全部展品|All exhibits') + ' (' + g.exhibits.length + ')</a></p>' : '') + expLinks(g) + '</section>';
      if ($('#planbox') && !$('#planbox').hidden) $('#planbox').innerHTML = planSVG(g.id);
    }
    function fallback(reason) {
      museumFailed = true; if (museum) { try { museum.dispose(); } catch (e) {} museum = null; }
      $('#mwrap').classList.add('flat'); $('#mhost').innerHTML = '';
      $('#fallback').innerHTML = '<div class="fb"><p class="warn">' + B(reason || 'webglOff') + '</p>' + planSVG(cur) + '<div class="row"><button type="button" class="btn" id="retry3d">' + B('try3d') + '</button></div><div class="glist">' + MM.GALLERIES.map(function (g) { return '<a class="gl2d" href="#museum-' + g.id + '" style="--a:' + g.accent + '"><b>' + String(g.no).padStart(2, '0') + '</b> ' + B(g.n) + '<small>' + g.exhibits.length + ' ' + B('exhibits') + '</small></a>'; }).join('') + '</div></div>';
      $$('.mtop button, .mtools button', view).forEach(function (b) { b.disabled = true; });
      $('#retry3d').onclick = function () { museumFailed = false; museumPage(cur); };
      galleryInfo(MM.gById[cur]);
    }
    if (museumFailed || !MM.webgl() || !window.THREE) return fallback();
    var s = D.settings, start = gid ? null : (D.last && D.last.pos);
    try {
      museum = MM.Museum.create(museumHost, {
        quality: s.graphics, sensitivity: s.sensitivity, reducedMotion: s.reducedMotion, start: start, eye: s.person === 'child' ? 1.15 : 1.6,
        onRoom: function (g) { cur = g.id; galleryInfo(g); }, onStep: function () { Audio.step(); },
        onAction: function (a) { Audio.page(); if (a.type === 'exhibit') location.hash = '#a-' + a.id; else if (a.type === 'exp') location.hash = a.id === 'tour' ? '#museum-tour' : '#exp-' + a.id; else if (a.type === 'gallery') location.hash = '#gallery-' + a.id; else if (a.type === 'topic') location.hash = '#t-' + a.id; else if (a.type === 'page') location.hash = '#' + a.id; },
        onJoy: function (on, x, y, jx, jy) { var j = $('#joy'); if (!j) return; j.hidden = !on; if (on) { j.style.left = (x - 50) + 'px'; j.style.top = (y - 50) + 'px'; j.firstChild.style.transform = 'translate(' + (jx || 0) * 30 + 'px,' + (jy || 0) * 30 + 'px)'; } },
        onCaption: function (c, g, i, n) { $('#tcap').innerHTML = '<em>' + (i + 1) + ' / ' + n + '</em> <b>' + B(g.n) + '</b> ' + (D.settings.subtitles ? B(c) : ''); speak(g.n + '|' + part(g.n, 1)); setTimeout(function () { speak(c); }, 1400); },
        onTour: function (t) { var tb = $('#tourbar'); if (!tb) return; tb.hidden = !t; if (t) $('#tplay').innerHTML = B(t.playing ? 'tourPause' : 'tourPlay'); },
        onLost: function () { fallback('webglLost'); }, onFail: function () { fallback(); }
      });
    } catch (err) { return fallback(); }
    if (!museum) return;
    if (gid && gid !== 'tour') museum.teleport(gid);
    galleryInfo(MM.gById[museum.state().gallery || cur]);
    var saveT = setInterval(function () { if (!museum || !document.body.contains(museumHost)) return clearInterval(saveT); var p = museum.state(); D.last = { gallery: p.gallery || cur, pos: { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch } }; store.save(); }, 4000);
    $$('.seg button', view).forEach(function (b) { b.onclick = function () { setMode(b.dataset.m); }; });
    function setMode(m) {
      $$('.seg button', view).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.m === m)); });
      $('#planbox').hidden = m !== 'plan'; if (m === 'plan') { $('#planbox').innerHTML = planSVG(museum.state().gallery || cur); }
      if (m === 'tour') museum.tourStart(); else museum.tourEnd();
    }
    $('#mreset').onclick = function () { museum.reset(); };
    $('#mfs').onclick = function () { fullToggle($('#mwrap')); setTimeout(function () { if (museum) window.dispatchEvent(new Event('resize')); }, 300); };
    $('#msnd').onclick = function () { store.setting('sound', !D.settings.sound); Audio.level(); Audio.ambience(D.settings.sound); this.innerHTML = icon(D.settings.sound ? 'sound' : 'mute'); this.setAttribute('aria-label', tx(D.settings.sound ? 'mute' : 'unmute')); };
    $('#tplay').onclick = function () { museum.tourPlay(!(this.textContent.indexOf(tx('tourPause', 'zh')) >= 0 || this.textContent.indexOf(tx('tourPause', 'en')) >= 0) ? true : false); };
    $('#tprev').onclick = function () { museum.tourStep(-1); }; $('#tnext').onclick = function () { museum.tourStep(1); };
    $('#tspd').onchange = function () { museum.tourSpeed(+this.value); };
    $('#tent').onclick = function () { museum.tourEnd(); museum.reset(); setMode('walk'); };
    $('#tcine').onclick = function () { var w = $('#mwrap'), on = !w.classList.contains('cine'); w.classList.toggle('cine', on); w.classList.toggle('portrait', on && innerHeight > innerWidth); this.innerHTML = B(on ? 'showUi' : 'cinema'); };
    if (gid === 'tour') setMode('tour');
    Audio.ambience(D.settings.sound);
  }
  function leaveMuseum() { document.body.classList.remove('on-museum'); if (museum) { museum.dispose(); museum = null; } Audio.ambience(false); if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} }
  function expLinks(g) {
    var l = []; if (g.lab) l.push(['lab', 'flask', '民用科学实验室|Civilian science lab'], ['scale', 'ruler', '人体比例|Human scale']); if (g.archive) l.push(['archive', 'book', '历史档案|Historical archive'], ['time', 'clock', '时光机|Time machine']); if (g.globe) l.push(['globe', 'globe', '世界历史地球仪|World history globe']);
    if (g.aid) l.push(['aid', 'heart', '人道救援任务|Humanitarian missions']); if (g.junior) l.push(['junior', 'star', '小小探索家|Junior explorer']); if (g.achievements) l.push(['curator', 'frame', '我来策展|Be the curator']); if (g.peace) l.push(['peace', 'dove', '和平与条约|Peace and treaties']);
    return l.length ? '<div class="row">' + l.map(function (x) { return '<a class="btn ghost" href="' + (x[0] === 'peace' ? '#t-t-test-ban' : '#exp-' + x[0]) + '">' + icon(x[1]) + ' ' + B(x[2]) + '</a>'; }).join('') + '</div>' : '';
  }
  function galleryPage(g) {
    view.innerHTML = '<div class="ah"><a class="back" href="#museum-' + g.id + '" aria-label="' + esc(tx('back')) + '">' + icon('back') + '</a><h1>' + String(g.no).padStart(2, '0') + ' ' + B(g.n) + '</h1></div><p>' + B(g.intro) + '</p>' + expLinks(g) + '<div class="cards">' + g.exhibits.map(function (id) { return card(MM.byId[id]); }).join('') + '</div>';
  }

  /* ---------- explore hub and experiences (in experiences.js) ---------- */
  function explorePage() {
    var X = [['time', 'clock', '时光机|Time machine', '选择一个时期，看那时的展品和普通人的生活。|Pick a period to see its exhibits and everyday life.'], ['globe', 'globe', '世界历史地球仪|World history globe', '转动地球，找到各国和展品的故事。|Turn the Earth to find stories of countries and exhibits.'],
      ['scale', 'ruler', '人体比例|Human scale', '和大人或小孩比一比大小。|Compare sizes with an adult or a child.'], ['lab', 'flask', '民用科学实验室|Civilian science lab', '十个真实公式的实验。|Ten experiments with real formulas.'],
      ['aid', 'heart', '人道救援任务|Humanitarian missions', '做决定，帮助受灾的人。|Make choices that help people after disasters.'], ['archive', 'book', '历史档案|Historical archive', '打开抽屉，翻书页。|Open drawers and turn book pages.'],
      ['curator', 'frame', '我来策展|Be the curator', '做一个你自己的展览。|Make your own exhibition.'], ['junior', 'star', '小小探索家|Junior explorer', '给小朋友的任务和提示。|Missions and hints for young visitors.'], ['quiz', 'quiz', '军事历史知识挑战|Military History Challenge', '十道题，答错可以复习。|Ten questions, with a review of mistakes.']];
    view.innerHTML = '<h1>' + B('navExplore') + '</h1><div class="xgrid">' + X.map(function (x) { var done = D.activities['exp-' + x[0]] || D.missions[x[0]]; return '<a class="xcard" href="' + (x[0] === 'quiz' ? '#quiz' : '#exp-' + x[0]) + '">' + icon(x[1]) + '<b>' + B(x[2]) + '</b><small>' + B(x[3]) + '</small>' + (done ? '<span class="done">' + icon('check') + '</span>' : '') + '</a>'; }).join('') + '</div>' +
      '<h2>' + B('galleries') + '</h2>' + planSVG(D.last && D.last.gallery) + '<p class="note">' + B('点平面图上的展厅可以直接前往。|Tap a gallery on the plan to go straight there.') + '</p>';
  }

  /* ---------- timeline ---------- */
  function timelinePage(eraId) {
    var eras = MM.ERAS, cur = eras.filter(function (x) { return x.id === eraId; })[0];
    view.innerHTML = '<h1>' + B('navTimeline') + '</h1><div class="eras" role="tablist">' + eras.map(function (er) { return '<a role="tab" href="#timeline-' + er.id + '" aria-selected="' + (cur === er) + '" class="' + (cur === er ? 'on' : '') + '"><b>' + er.from + '–' + er.to + '</b> ' + B(er.n) + '</a>'; }).join('') + '</div>' +
      (cur ? '<p class="lead">' + B(cur.text) + '</p><p class="note">' + B('时期概述是编辑撰写的解释性内容。|Period overviews are editorial interpretation.') + '</p>' : '') +
      '<ol class="tl">' + EX.filter(function (e) { return e.year && (!cur || e.year >= cur.from && e.year <= cur.to); }).sort(function (a, b) { return a.year - b.year; }).map(function (e) { return '<li><span class="yr">' + e.year + '</span><a href="#a-' + e.id + '">' + B(e.n) + '</a></li>'; }).join('') + '</ol>';
  }

  /* ---------- countries (V1 data, with statuses) ---------- */
  function num(v) { return v == null ? '—' : Number(v).toLocaleString('en'); }
  function srcTag(key, est) { var s = SRC[key], o = window.SRC && window.SRC[key]; if (!s && !o) return '<small class="src">' + B('暂无资料|No figure found') + '</small>'; return '<small class="src">' + esc(s ? s.publisher : part(o.n, 1)) + ' · ' + esc(s ? s.applicableHistoricalPeriod : o.y) + ' ' + statusTag(est ? 'estimate' : 'pending') + '</small>'; }
  function countriesPage() {
    var list = Object.keys(C).map(function (k) { return C[k]; });
    view.innerHTML = '<h1>' + B('countries') + '</h1><p class="note">' + B('不做任何“最强”排名。每个数字都写明来源和年份。|No "strongest" rankings. Every figure shows its source and year.') + '</p><p><a class="btn ghost" href="#exp-globe">' + icon('globe') + ' ' + B('世界历史地球仪|World history globe') + '</a> <a class="btn ghost" href="#nuclear">' + B('核武器：公开估计与条约|Nuclear weapons: published estimates and treaties') + '</a></p>' +
      '<h2>' + B('东盟|ASEAN') + '</h2><div class="clist">' + list.filter(function (c) { return c.asean; }).map(function (c) { return '<a href="#c-' + c.id + '">' + c.f + ' ' + B(c.n) + '</a>'; }).join('') + '</div><h2>' + B('其他国家|Other countries') + '</h2><div class="clist">' + list.filter(function (c) { return !c.asean; }).map(function (c) { return '<a href="#c-' + c.id + '">' + c.f + ' ' + B(c.n) + '</a>'; }).join('') + '</div>' +
      '<p class="note">' + B('另有 ' + Object.keys(MM.TEXT_ONLY_COUNTRIES).length + ' 个国家只在展品的使用国名单中以名称出现，没有国家页面。|Another ' + Object.keys(MM.TEXT_ONLY_COUNTRIES).length + ' countries appear only by name in exhibit user lists and have no country page.') + '</p>';
  }
  function countryPage(c) {
    store.mark('articles', 'c-' + c.id);
    var used = EX.filter(function (e) { return e.users.indexOf(c.id) >= 0; });
    var eq = c.eq || {}, EQ = window.EQ_NAMES || {}, per = c.per || {}, bud = c.budget || {}, gdp = c.gdp || {}, un = c.un || {};
    view.innerHTML = '<div class="ah"><a class="back" href="#countries" aria-label="' + esc(tx('back')) + '">' + icon('back') + '</a><h1>' + c.f + ' ' + B(c.n) + '</h1></div><div class="figs">' +
      '<div class="fig"><span>' + B('现役人员|Active personnel') + '</span><b>' + num(per.act) + '</b>' + srcTag(per.src, true) + '</div><div class="fig"><span>' + B('预备役|Reserve') + '</span><b>' + num(per.res) + '</b>' + srcTag(per.src, true) + '</div>' +
      '<div class="fig"><span>' + B('国防预算|Defence budget') + '</span><b>' + (bud.v == null ? '—' : 'US$' + bud.v + ' bn') + '</b>' + (bud.src ? srcTag(bud.src, bud.est) : '<small class="src">' + B('没有可靠的公开数字|No reliable public figure') + '</small>') + '</div><div class="fig"><span>' + B('占 GDP|Share of GDP') + '</span><b>' + (gdp.v == null ? '—' : gdp.v + '%') + '</b>' + (gdp.src ? srcTag(gdp.src, gdp.est) : '<small class="src">' + B('没有可靠的公开数字|No reliable public figure') + '</small>') + '</div>' +
      '<div class="fig"><span>' + B('联合国维和人员|UN peacekeepers') + '</span><b>' + num(un.v) + '</b>' + (un.v != null ? srcTag('un26') : '<small class="src">' + B('名单上没有|Not on the list') + '</small>') + '</div></div>' +
      '<h2>' + B('主要装备（约 2020 年，已过时）|Main equipment (about 2020, out of date)') + '</h2><dl class="nums">' + Object.keys(EQ).map(function (k) { return '<div><dt>' + B(EQ[k]) + '</dt><dd>' + num(eq[k]) + '</dd></div>'; }).join('') + '</dl>' + srcTag('eq20', true) +
      (c.relief ? '<h2>' + B('救灾与人道援助|Disaster relief and aid') + '</h2><p>' + B(c.relief) + '</p><p class="note">' + statusTag('pending') + '</p>' : '') +
      (c.nuke && c.nuke.v ? '<h2>' + B('核武器（公开估计）|Nuclear weapons (published estimate)') + '</h2><p><b>' + num(c.nuke.v) + '</b> ' + srcTag(c.nuke.src, true) + ' <a href="#nuclear">' + B('条约与历史|Treaties and history') + '</a></p>' : '') +
      '<h2>' + B('本馆展品|Exhibits here') + '</h2><div class="cards sm">' + used.map(card).join('') + '</div><p class="note">' + B('数字的含义和统计方法因来源而不同，不能用来排名。|Definitions and methods differ between sources, so these figures cannot be used for rankings.') + '</p>';
  }
  function nuclearPage() {
    var N = window.NUCLEAR || {};
    view.innerHTML = '<h1>' + B('核武器：公开估计、条约和历史|Nuclear weapons: published estimates, treaties and history') + '</h1><p class="note">' + B('只介绍公开的数量估计、条约和历史。|Only published number estimates, treaties and history.') + ' ' + statusTag('estimate') + '</p>' +
      (N.total ? '<div class="figs"><div class="fig"><span>' + B('全球估计总数|Estimated world inventory') + '</span><b>' + num(N.total.inv) + '</b>' + srcTag(N.total.src, true) + '</div><div class="fig"><span>' + B('军用库存|Military stockpiles') + '</span><b>' + num(N.total.stock) + '</b></div><div class="fig"><span>' + B('部署|Deployed') + '</span><b>' + num(N.total.deployed) + '</b></div></div>' : '') + '<h2>' + B('各国公开估计|Published estimates by country') + '</h2><dl class="nums">' + Object.keys(C).filter(function (k) { return C[k].nuke && C[k].nuke.v; }).map(function (k) { return '<div><dt><a href="#c-' + k + '">' + C[k].f + ' ' + B(C[k].n) + '</a></dt><dd>' + num(C[k].nuke.v) + '</dd></div>'; }).join('') + '</dl><p class="note">' + B('这些是研究机构的公开估计，各国并不公开准确数字。按国家字母顺序排列，不是排名。|These are published estimates by research institutes; countries do not publish exact figures. Listed in country order, not ranked.') + '</p><h2>' + B('条约|Treaties') + '</h2><ol class="tl">' + (N.treaties || []).map(function (t) { return '<li><span class="yr">' + esc(t[0]) + '</span><b>' + B(t[1]) + '</b> ' + (t[2] ? B(t[2]) : '') + '</li>'; }).join('') + '</ol><p><a class="btn ghost" href="#t-t-test-ban">' + B('专题：限制核试验的条约|Topic: treaties limiting nuclear tests') + '</a> <a class="btn ghost" href="#t-t-remembrance">' + B('专题：广岛与长崎|Topic: Hiroshima and Nagasaki') + '</a></p>';
  }
  function topicPage(t) {
    store.mark('articles', t.id);
    view.innerHTML = '<div class="ah"><a class="back" href="#enc" aria-label="' + esc(tx('back')) + '">' + icon('back') + '</a><h1>' + B(t.n) + '</h1></div>' + levelBar() + '<p class="lead">' + B(t.summary) + '</p>' +
      (D.level === 'explorer' ? '' : t.body.map(function (b, i) { return details(b[0], '<p>' + B(b[1]) + '</p>', i === 0); }).join('')) +
      details('secGlossary', '<dl class="gl">' + MM.GLOSSARY.filter(function (g) { return t.glossary.indexOf(g[0]) >= 0; }).map(function (x) { return '<div><dt>' + B(x[1]) + '</dt><dd>' + B(x[2]) + '</dd></div>'; }).join('') + '</dl>') +
      (t.related.length ? '<h2>' + B('secRelated') + '</h2><div class="cards sm">' + t.related.map(function (id) { return card(MM.byId[id]); }).join('') + '</div>' : '') +
      '<p><a class="btn ghost" href="#museum-' + t.gallery + '">' + icon('museum') + ' ' + B(MM.gById[t.gallery].n) + '</a> <a class="btn ghost" href="#timeline-' + t.era + '">' + icon('clock') + ' ' + B(MM.ERAS.filter(function (e) { return e.id === t.era; })[0].n) + '</a></p>' +
      '<section><h2>' + B('secSources') + '</h2>' + (t.sources.length ? '<ol class="srcs">' + t.sources.map(function (s) { return srcLine(s[0]).replace('<li>', '<li>' + statusTag(s[1]) + ' '); }).join('') + '</ol>' : '') + '<p class="note">' + B('文中没有注明来源的句子是编辑概述，尚待核实。|Sentences without a source are editorial summaries pending verification.') + '</p><p class="note">' + B('secReviewed') + ': ' + MM.REVIEW_DATE + '</p></section>';
    wireLevels(function () { topicPage(t); });
  }
  function glossaryPage() { view.innerHTML = '<h1>' + B('secGlossary') + '</h1><dl class="gl">' + MM.GLOSSARY.map(function (x) { return '<div id="g-' + x[0] + '"><dt>' + B(x[1]) + '</dt><dd>' + B(x[2]) + '</dd></div>'; }).join('') + '</dl>'; }

  /* ---------- My Museum: passport, settings, data, offline ---------- */
  function minePage() {
    var s = store.stats(totals), d = D, set = d.settings;
    var rec = !d.visited.lab ? ['#museum-lab', '去民用工程实验室|Visit the engineering lab'] : !d.missions['aid-flood'] ? ['#exp-aid', '试试一个人道救援任务|Try a humanitarian mission'] : s.articles < 10 ? ['#enc', '再读几个条目|Read a few more articles'] : ['#quiz', '挑战知识问答|Take the history challenge'];
    function sel(k, opts) { return '<select id="s-' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(set[k]) === String(o[0]) ? ' selected' : '') + '>' + esc(tx(o[1])) + '</option>'; }).join('') + '</select>'; }
    view.innerHTML = '<h1>' + B('navMine') + '</h1><section class="pass"><h2>' + icon('badge') + ' ' + B('passport') + '</h2><div class="figs">' +
      [['completion', s.completion + '%'], ['articlesSeen', s.articles + ' / ' + totals.articles], ['galleries', s.galleries + ' / ' + totals.galleries], ['learnTime', s.minutes + ' min'], ['accuracy', s.accuracy == null ? '—' : s.accuracy + '% (' + s.answered + ')'], ['missionsDone', String(Object.keys(d.missions).length)], ['badges', s.badges + ' / ' + store.badgeList.length]].map(function (x) { return '<div class="fig"><span>' + B(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') +
      '</div><p>' + B('recommend') + ': <a class="btn" href="' + rec[0] + '">' + B(rec[1]) + '</a></p><div class="badges">' + store.badgeList.map(function (b) { var got = d.badges[b[0]]; return '<span class="badge' + (got ? ' got' : '') + '" title="' + esc(tx(b[1])) + '">' + icon('badge') + ' ' + B(b[1]) + '</span>'; }).join('') + '</div></section>' +
      '<section><h2>' + B('bookmark') + '</h2>' + (Object.keys(d.bookmarks).length ? '<div class="cards sm">' + Object.keys(d.bookmarks).map(function (id) { return MM.byId[id] ? card(MM.byId[id]) : ''; }).join('') + '</div>' : '<p class="note">' + B('还没有收藏。|No bookmarks yet.') + '</p>') + '</section>' +
      '<section><h2>' + B('myExhibitions') + '</h2>' + (d.exhibitions.length ? '<ul>' + d.exhibitions.map(function (x, i) { return '<li><a href="#exp-curator-' + i + '">' + esc(x.title || tx('myExhibitions')) + '</a> (' + x.items.length + ')</li>'; }).join('') + '</ul>' : '<p class="note"><a href="#exp-curator">' + B('curator') + '</a></p>') + '</section>' +
      '<section><h2>' + icon('gear') + ' ' + B('settings') + '</h2><div class="sets">' +
      '<label>' + B('level') + ' ' + sel('level-x', [['explorer', 'lvlExplorer'], ['student', 'lvlStudent'], ['encyclopedia', 'lvlEncyclopedia']]).replace('value="' + d.level + '"', 'value="' + d.level + '" selected') + '</label>' +
      '<label>' + B('textSize') + ' ' + sel('textSize', [[0.9, '小|Small'], [1, '标准|Standard'], [1.15, '大|Large'], [1.3, '特大|Extra large']]) + '</label>' +
      '<label>' + B('graphics') + ' ' + sel('graphics', [['auto', 'gAuto'], ['low', 'gLow'], ['medium', 'gMed'], ['high', 'gHigh'], ['ultra', 'gUltra']]) + '</label>' +
      '<label>' + B('sensitivity') + ' <input type="range" id="s-sensitivity" min="0.4" max="2" step="0.1" value="' + set.sensitivity + '"></label>' +
      '<label>' + B('units') + ' ' + sel('units', [['metric', '公制|Metric'], ['imperial', '英制|Imperial']]) + '</label>' +
      '<label>' + B('参照身高|Height reference') + ' ' + sel('person', [['adult', '大人 1.75 m|Adult 1.75 m'], ['child', '小孩 1.20 m|Child 1.20 m']]) + '</label>' +
      ['reducedMotion', 'sound', 'narration', 'subtitles'].map(function (k) { return '<label class="tog"><input type="checkbox" id="s-' + k + '"' + (set[k] ? ' checked' : '') + '> ' + B(k) + '</label>'; }).join('') +
      '<label>' + B('volume') + ' <input type="range" id="s-volume" min="0" max="1" step="0.05" value="' + set.volume + '"></label></div></section>' +
      '<section><h2>' + B('offlinePack') + '</h2><p>' + B('offlineCore') + '</p><p><button type="button" class="btn" id="dl">' + B('offlineGet') + '</button> <button type="button" class="btn ghost" id="dlx">' + B('offlineClear') + '</button></p><progress id="dlp" max="100" value="0" hidden></progress><p class="note" id="dln" aria-live="polite"></p></section>' +
      '<section><h2>' + B('passport') + ' · JSON</h2>' + (MM.storageOK ? '' : '<p class="warn">' + B('这个浏览器不允许保存数据，进度只在这次打开期间有效。请用导出保存。|This browser does not allow saving, so progress lasts only while this page is open. Use Export to keep it.') + '</p>') + '<p class="note">' + B('localNote') + '</p><div class="row"><button type="button" class="btn" id="ex">' + B('exportData') + '</button><label class="btn ghost">' + B('importData') + '<input type="file" id="im" accept="application/json,.json" hidden></label><button type="button" class="btn danger" id="rs">' + B('resetData') + '</button></div></section>' +
      '<section><h2>' + B('about') + '</h2><p><a href="#about">' + B('哪些是示意、哪些已核实|What is illustration and what is checked') + '</a></p></section>';
    $('#s-level-x').onchange = function () { D.level = this.value; store.save(); };
    ['textSize', 'graphics', 'units', 'person'].forEach(function (k) { $('#s-' + k).onchange = function () { store.setting(k, k === 'textSize' ? +this.value : this.value); }; });
    ['sensitivity', 'volume'].forEach(function (k) { $('#s-' + k).oninput = function () { store.setting(k, +this.value); Audio.level(); }; });
    ['reducedMotion', 'sound', 'narration', 'subtitles'].forEach(function (k) { $('#s-' + k).onchange = function () { store.setting(k, this.checked); Audio.level(); }; });
    $('#ex').onclick = function () { var b = new Blob([store.exportJSON()], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'military-museum-360-progress.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
    $('#im').onchange = function () { var f = this.files[0]; if (!f) return; if (f.size > 2e6) return toast(B('importBad')); var r = new FileReader(); r.onload = function () { var err = store.importJSON(String(r.result)); toast(B(err ? 'importBad' : 'importOk')); }; r.readAsText(f); };
    $('#rs').onclick = function () { confirmBox('resetConfirm', function () { store.reset(); toast(B('saved')); }); };
    offlineControls();
  }
  function offlineControls() {
    var dl = $('#dl'), x = $('#dlx'), bar = $('#dlp'), note = $('#dln');
    if (!('caches' in window)) { dl.disabled = x.disabled = true; note.innerHTML = B('offlineNone'); return; }
    caches.has('mmv2-optional').then(function (h) { if (h) note.innerHTML = B('offlineDone'); });
    dl.onclick = function () {
      var files = CORE.concat(MM.EXHIBITS.map(function (e) { return 'js/' + e.file; }).filter(function (f, i, a) { return a.indexOf(f) === i; })).concat(MM.EXHIBITS.map(function (e) { return 'assets/thumbnails/' + e.id + '.jpg'; }));
      dl.disabled = true; bar.hidden = false; var done = 0, failed = 0;
      caches.open('mmv2-optional').then(function (cache) {
        /* fetch a few at a time; files already stored are skipped, so an interrupted download resumes */
        var i = 0;
        function next() {
          if (i >= files.length) { dl.disabled = false; note.innerHTML = failed ? B('部分文件没有下载，请再按一次继续。|Some files did not download; press again to continue.') + ' (' + failed + ')' : B('offlineDone') + ' (' + done + ')'; return; }
          var f = files[i++];
          return cache.match(f).then(function (m) { return m || fetch(f).then(function (r) { if (!r.ok) throw 0; return cache.put(f, r); }); }).then(function () { done++; }, function () { failed++; }).then(function () { bar.value = Math.round(100 * (done + failed) / files.length); return next(); });
        }
        return Promise.all([next(), next(), next()]);
      }).catch(function () { dl.disabled = false; note.innerHTML = B('errNet'); });
    };
    x.onclick = function () { caches.delete('mmv2-optional').then(function () { note.innerHTML = B('saved'); bar.hidden = true; }); };
  }
  function aboutPage() {
    var c = MM.claimCounts();
    view.innerHTML = '<h1>' + B('about') + '</h1><p>' + B('这是一个教育用途的国际历史与工程博物馆，对所有国家保持中立，只展示装备的外观、大小、历史和民用的一面，不涉及制造、操作或作战方法，也不做“最强”排名。|An educational international history and engineering museum. It is neutral towards every country and shows only the outside, size, history and civilian side of equipment, never how to make, operate or fight with it, and it makes no "strongest" rankings.') + '</p>' +
      '<h2>' + B('数字|Numbers') + '</h2><p>' + totals.exhibits + ' ' + B('exhibits') + ' · ' + totals.categories + ' ' + B('类别|categories') + ' · ' + totals.countries + ' ' + B('国家页面|country pages') + ' · ' + totals.galleries + ' ' + B('galleries') + '</p>' +
      '<h2>' + B('核实情况|Verification') + '</h2><ul>' + Object.keys(c).map(function (k) { return '<li>' + (MM.STATUS[k] ? statusTag(k) : B('已删除|Removed')) + ' ' + c[k] + '</li>'; }).join('') + '</ul><p class="note">' + B('只有本馆在 ' + MM.REVIEW_DATE + ' 打开查看过的资料才标为“已核实”。|Only sources this museum opened on ' + MM.REVIEW_DATE + ' are marked as verified.') + '</p>' +
      '<h2>' + B('哪些是示意|What is illustration') + '</h2><ul><li>' + B('所有 3D 模型、博物馆建筑和展厅都是用代码画出的原创示意，不是照片。|All 3D models, the museum building and galleries are original illustrations drawn in code, not photographs.') + '</li><li>' + B('档案馆里标有“示意”的文件是艺术家绘制的，不是真实历史文件。|Archive items marked illustration are artist-made, not real historical documents.') + '</li><li>' + B('人道救援任务的地点和人物都是虚构的。|Places and people in the humanitarian missions are fictional.') + '</li><li>' + B('声音由浏览器合成。|Sounds are made by the browser.') + '</li></ul>' +
      '<h2>' + B('资料来源|Sources') + '</h2><ol class="srcs">' + Object.keys(SRC).map(srcLine).join('') + '</ol>';
  }

  /* ---------- router ---------- */
  var tabs = { museum: 'museum', explore: 'explore', exp: 'explore', quiz: 'explore', enc: 'enc', a: 'enc', t: 'enc', c: 'enc', countries: 'enc', nuclear: 'enc', glossary: 'enc', v: 'enc', gallery: 'museum', timeline: 'timeline', mine: 'mine', about: 'mine' };
  var prevHash = null, scrolls = {};
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)) || 'museum';
    if (prevHash) scrolls[prevHash] = window.scrollY;
    stopSim(); if (h.indexOf('museum') !== 0) leaveMuseum();
    var m = h.match(/^([a-z]+)(?:-(.+))?$/) || ['', 'museum'], kind = m[1], arg = m[2];
    var known = true;
    if (kind === 'museum') museumPage(arg && (MM.gById[arg] || arg === 'tour') ? arg : null);
    else if (kind === 'gallery' && MM.gById[arg]) galleryPage(MM.gById[arg]);
    else if (kind === 'explore') explorePage();
    else if (kind === 'exp' && MM.experience) { if (!MM.experience(arg, view)) known = false; }
    else if (kind === 'quiz') quizPage(arg);
    else if (kind === 'enc') encyclopediaPage(arg && ROOM[arg] ? arg : null);
    else if (kind === 'a' && MM.byId[arg]) articlePage(MM.byId[arg]);
    else if (kind === 'v' && MM.byId[arg]) viewerPage(MM.byId[arg]);
    else if (kind === 't' && MM.topicById[arg]) topicPage(MM.topicById[arg]);
    else if (kind === 'c' && C[arg]) countryPage(C[arg]);
    else if (kind === 'countries') countriesPage();
    else if (kind === 'nuclear') nuclearPage();
    else if (kind === 'glossary') glossaryPage();
    else if (kind === 'timeline') timelinePage(arg);
    else if (kind === 'mine') minePage();
    else if (kind === 'about') aboutPage();
    else known = false;
    if (!known) view.innerHTML = '<h1>' + B('没有这个页面|Page not found') + '</h1><p><a class="btn" href="#museum">' + B('navMuseum') + '</a></p>';
    var tab = tabs[kind] || 'museum';
    $$('#nav a').forEach(function (a) { var on = a.dataset.t === tab; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    MM.setLang(MM.getLang());
    if (h.indexOf('museum') !== 0) window.scrollTo(0, scrolls[h] || 0);
    var h1 = $('h1', view); if (h1 && prevHash !== null) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    prevHash = h;
    document.title = tx($('h1', view) ? $('h1', view).textContent : 'app').split(' · ')[0].slice(0, 60) + ' · ' + tx('app', 'en');
  }
  MM.route = route; MM.card = card; MM.toast = toast; MM.icon = icon; MM.countryChip = countryChip; MM.statusTag = statusTag; MM.srcLine = srcLine;
  window.addEventListener('hashchange', route);
  document.addEventListener('mm-lang', function () { if (document.body.classList.contains('on-museum') && $('#planbox') && !$('#planbox').hidden && museum) $('#planbox').innerHTML = planSVG(museum.state().gallery); });
  route();
})();
