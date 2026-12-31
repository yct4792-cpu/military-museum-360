/* Learning passport: saved locally, versioned, with migration from V1 keys, IndexedDB mirror,
   JSON export / import with validation and a reset. No personal data is asked for or stored. */
(function () {
  'use strict';
  var MM = (window.MM = window.MM || {});
  var KEY = 'mm360v2-passport', VERSION = 2;
  /* storage can be missing or blocked (private modes, file pages, strict settings): then progress lives only in memory */
  var LS = (function () { try { var s = window.localStorage; s.getItem(KEY); return s; } catch (e) { return null; } })();
  MM.storageOK = !!LS;
  function blank() {
    return {
      v: VERSION, created: Date.now(), lang: 'both', level: 'student',
      visited: {}, articles: {}, activities: {}, missions: {}, quiz: { history: [], mistakes: {}, best: 0, round: null },
      bookmarks: {}, badges: {}, last: null, exhibitions: [], settings: { textSize: 1, reducedMotion: false, sound: false, volume: 0.6, narration: false, subtitles: true, units: 'metric', sensitivity: 1, graphics: 'auto', person: 'adult' },
      timeMs: 0
    };
  }
  /* migrations: each takes data at version n and returns version n+1 */
  var MIGRATE = {
    1: function (d) { /* V1 kept only a language and a best score under mm360- keys */ var b = blank(); b.lang = d.lang || b.lang; b.quiz.best = d.best || 0; return b; }
  };
  function migrate(d) {
    if (!d || typeof d !== 'object') return blank();
    var v = d.v || 1, guard = 0;
    while (v < VERSION && MIGRATE[v] && guard++ < 10) { d = MIGRATE[v](d); v = d.v || v + 1; }
    var b = blank(), out = {};
    Object.keys(b).forEach(function (k) { out[k] = d[k] == null ? b[k] : d[k]; });
    out.settings = Object.assign({}, b.settings, d.settings || {});
    out.quiz = Object.assign({}, b.quiz, d.quiz || {});
    out.v = VERSION;
    return out;
  }
  function readV1() {
    try { var l = LS.getItem('mm360-lang'), best = +(LS.getItem('mm360-best') || 0); if (l || best) return { v: 1, lang: l, best: best }; } catch (e) {}
    return null;
  }
  var data;
  try { var raw = LS && LS.getItem(KEY); data = raw ? migrate(JSON.parse(raw)) : migrate(readV1() || blank()); } catch (e) { data = blank(); }
  /* IndexedDB mirror, best effort: keeps a copy if localStorage is cleared by the browser */
  var idb = null;
  function idbOpen(cb) {
    if (idb) return cb(idb);
    if (!window.indexedDB) return cb(null);
    try { var r = indexedDB.open('mm360v2', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { idb = r.result; cb(idb); }; r.onerror = function () { cb(null); }; } catch (e) { cb(null); }
  }
  function idbPut() { idbOpen(function (db) { if (!db) return; try { db.transaction('kv', 'readwrite').objectStore('kv').put(JSON.stringify(data), KEY); } catch (e) {} }); }
  if (!(LS && LS.getItem(KEY))) {
    idbOpen(function (db) { if (!db) return; try { var g = db.transaction('kv').objectStore('kv').get(KEY); g.onsuccess = function () { if (g.result) { data = migrate(JSON.parse(g.result)); save(); document.dispatchEvent(new CustomEvent('mm-store')); } }; } catch (e) {} });
  }
  var timer = null;
  function save() { try { if (LS) LS.setItem(KEY, JSON.stringify(data)); } catch (e) {} clearTimeout(timer); timer = setTimeout(idbPut, 400); }
  /* learning time: counted only while the page is visible */
  var tick = Date.now();
  setInterval(function () { var n = Date.now(); if (!document.hidden) { data.timeMs += Math.min(n - tick, 60000); save(); } tick = n; }, 15000);
  document.addEventListener('visibilitychange', function () { tick = Date.now(); });

  function validate(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return 'not an object';
    if (d.app !== 'military-museum-360-v2') return 'wrong app';
    var p = d.passport;
    if (!p || typeof p !== 'object' || typeof p.v !== 'number' || p.v > VERSION) return 'bad version';
    var objs = ['visited', 'articles', 'activities', 'missions', 'bookmarks', 'badges'];
    for (var i = 0; i < objs.length; i++) if (p[objs[i]] != null && (typeof p[objs[i]] !== 'object' || Array.isArray(p[objs[i]]))) return 'bad ' + objs[i];
    if (p.exhibitions != null && !Array.isArray(p.exhibitions)) return 'bad exhibitions';
    if (p.quiz != null && (typeof p.quiz !== 'object' || (p.quiz.history && !Array.isArray(p.quiz.history)))) return 'bad quiz';
    if (JSON.stringify(p).length > 2e6) return 'too large';
    return null;
  }
  var S = (MM.store = {
    get: function () { return data; },
    save: save,
    set: function (k, v) { data[k] = v; save(); },
    setting: function (k, v) { if (v === undefined) return data.settings[k]; data.settings[k] = v; save(); document.dispatchEvent(new CustomEvent('mm-settings', { detail: k })); },
    mark: function (group, id, val) { data[group][id] = val == null ? Date.now() : val; save(); S.award(); },
    badgeList: [
      ['firstSteps', '第一步|First steps', function (d) { return Object.keys(d.visited).length >= 1; }],
      ['explorer', '展厅探索家|Gallery explorer', function (d) { return Object.keys(d.visited).length >= 6; }],
      ['grandTour', '全馆巡游|Grand tour', function (d) { return Object.keys(d.visited).length >= 12; }],
      ['reader', '小读者|Reader', function (d) { return Object.keys(d.articles).length >= 10; }],
      ['scholar', '博学者|Scholar', function (d) { return Object.keys(d.articles).length >= 50; }],
      ['quizzer', '答题能手|Quiz champion', function (d) { return d.quiz.best >= 8; }],
      ['scientist', '小科学家|Young scientist', function (d) { return Object.keys(d.activities).filter(function (k) { return k.indexOf('lab-') === 0; }).length >= 5; }],
      ['helper', '爱心救援员|Kind helper', function (d) { return Object.keys(d.missions).filter(function (k) { return k.indexOf('aid-') === 0; }).length >= 3; }],
      ['curator', '小策展人|Curator', function (d) { return d.exhibitions.length >= 1; }],
      ['junior', '小小探索家|Junior explorer', function (d) { return Object.keys(d.missions).filter(function (k) { return k.indexOf('jr-') === 0; }).length >= 4; }]
    ],
    award: function () {
      var got = [];
      S.badgeList.forEach(function (b) { if (!data.badges[b[0]] && b[2](data)) { data.badges[b[0]] = Date.now(); got.push(b); } });
      if (got.length) { save(); document.dispatchEvent(new CustomEvent('mm-badge', { detail: got })); }
    },
    stats: function (totals) {
      var d = data, g = Object.keys(d.visited).length, a = Object.keys(d.articles).length, m = Object.keys(d.missions).length + Object.keys(d.activities).length;
      var h = d.quiz.history, right = h.reduce(function (s, x) { return s + (x.ok ? 1 : 0); }, 0);
      var pct = Math.round(100 * (0.35 * Math.min(1, g / totals.galleries) + 0.4 * Math.min(1, a / totals.articles) + 0.25 * Math.min(1, m / totals.activities)));
      return { galleries: g, articles: a, done: m, accuracy: h.length ? Math.round(100 * right / h.length) : null, answered: h.length, minutes: Math.round(d.timeMs / 60000), completion: pct, badges: Object.keys(d.badges).length };
    },
    exportJSON: function () { return JSON.stringify({ app: 'military-museum-360-v2', exported: new Date().toISOString(), passport: data }, null, 1); },
    importJSON: function (text) {
      var d; try { d = JSON.parse(text); } catch (e) { return 'not JSON'; }
      var err = validate(d); if (err) return err;
      data = migrate(d.passport); save(); document.dispatchEvent(new CustomEvent('mm-store')); return null;
    },
    reset: function () { var lang = data.lang; data = blank(); data.lang = lang; save(); document.dispatchEvent(new CustomEvent('mm-store')); },
    _migrate: migrate, _validate: validate, VERSION: VERSION
  });
})();
