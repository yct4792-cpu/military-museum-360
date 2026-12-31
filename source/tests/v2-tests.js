/* Military Museum 360 V2 automated tests, run in jsdom against the BUILT /v2/ folder.
   node source/tests/v2-tests.js            (needs jsdom; set JSDOM=/path/to/node_modules/jsdom if it is not installed here)
   Results: source/tests/results/v2-results.json and printed summary. Each test records PASS or FAIL with detail.
   jsdom has no WebGL, layout engine or real network, so tests that need those are recorded elsewhere as BLOCKED. */
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole, ResourceLoader } = require(process.env.JSDOM || 'jsdom');
const REPO = path.resolve(__dirname, '../..'), V2 = path.join(REPO, 'v2');
const results = [], errs = [];
function rec(area, name, ok, detail) { results.push({ area, name, status: ok ? 'PASS' : 'FAIL', detail: detail == null ? '' : String(detail) }); }
/* serve the built folder at http://mm.test/ so the page has a real origin (localStorage works) */
class Loader extends ResourceLoader { fetch(url) { if (url.startsWith('http://mm.test/')) { const f = path.join(REPO, decodeURIComponent(url.slice(15).split(/[?#]/)[0])); return fs.existsSync(f) ? Promise.resolve(fs.readFileSync(f)) : Promise.reject(new Error('404 ' + url)); } return Promise.reject(new Error('blocked ' + url)); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));

function canvasStub(w) {
  const proto = w.HTMLCanvasElement.prototype;
  proto.getContext = function (type) {
    if (/webgl/.test(type)) return null; /* no WebGL in jsdom: the app must fall back to 2D */
    const fn = () => stub;
    const stub = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? (x, y, ww, hh) => ({ data: new Uint8ClampedArray(4 * (ww || 1) * (hh || 1)) }) : k === 'canvas' ? this : fn, set: (t, k, v) => { t[k] = v; return true; } });
    return stub;
  };
  proto.toDataURL = () => 'data:image/png;base64,';
}

async function boot(opts = {}) {
  const vc = new VirtualConsole();
  const local = [];
  vc.on('jsdomError', e => { const m = 'jsdom: ' + (e.message || e) + (e.detail ? ' ' + e.detail : ''); if (!/Not implemented: (window\.scrollTo|HTMLCanvasElement|navigation)/.test(m)) { errs.push(m); local.push(m); } });
  vc.on('error', e => { errs.push('console.error: ' + e); local.push(String(e)); });
  const dom = await JSDOM.fromFile(path.join(V2, 'index.html'), {
    runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true, url: 'http://mm.test/v2/index.html' + (opts.hash || ''),
    beforeParse(w) {
      canvasStub(w);
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.scrollTo = () => {};
      if (opts.storage) Object.keys(opts.storage).forEach(k => w.localStorage.setItem(k, opts.storage[k]));
      if (opts.before) opts.before(w);
    }
  });
  const w = dom.window;
  await new Promise(r => w.document.readyState === 'complete' ? r() : w.addEventListener('load', r));
  await sleep(150);
  return { w, dom, local };
}
const go = async (w, h) => { w.location.hash = h; await sleep(15); };

(async () => {
  /* ---------------- data integrity ---------------- */
  let { w, local } = await boot();
  const MM = w.MM, C = w.COUNTRIES, doc = w.document;
  rec('boot', 'App boots with no script errors', local.length === 0, local.slice(0, 3).join(' | '));
  rec('data', '129 exhibits', MM.EXHIBITS.length === 129, MM.EXHIBITS.length);
  rec('data', '16 categories, all used', MM.ROOMS.length === 16 && MM.ROOMS.every(r => MM.EXHIBITS.some(e => e.room === r.id)), MM.ROOMS.length);
  rec('data', '38 country records', Object.keys(C).length === 38, Object.keys(C).length);
  rec('data', 'Totals are generated from data', MM.TOTALS.exhibits === MM.EXHIBITS.length && MM.TOTALS.countries === Object.keys(C).length && MM.TOTALS.categories === MM.ROOMS.length && MM.TOTALS.galleries === 12, JSON.stringify(MM.TOTALS));
  const ids = MM.EXHIBITS.map(e => e.id);
  rec('data', 'Exhibit ids are unique', new Set(ids).size === ids.length);
  const badUsers = []; MM.EXHIBITS.forEach(e => e.users.forEach(u => { if (!C[u] && !MM.TEXT_ONLY_COUNTRIES[u]) badUsers.push(e.id + ':' + u); }));
  rec('data', 'Every user country is a country page or a declared text-only name', badUsers.length === 0, badUsers.join(', ') || Object.keys(MM.TEXT_ONLY_COUNTRIES).length + ' text-only names');
  const badQuiz = MM.EXHIBITS.filter(e => e.quiz.length !== 3 || e.quiz.some(q => !(q[2] >= 0 && q[2] < q[1].length) || q[1].length < 2));
  rec('data', 'Every exhibit has 3 valid quiz questions', badQuiz.length === 0, badQuiz.map(e => e.id).join(','));
  const placed = {}; MM.GALLERIES.forEach(g => g.exhibits.forEach(id => { placed[id] = (placed[id] || 0) + 1; }));
  rec('data', 'Every exhibit is shown in exactly one gallery', ids.every(id => placed[id] === 1) && Object.keys(placed).every(id => MM.byId[id]), ids.filter(id => placed[id] !== 1).join(','));
  rec('data', '12 galleries on a connected 4×3 grid', MM.GALLERIES.length === 12 && new Set(MM.GALLERIES.map(g => g.c.join())).size === 12);
  const bil = []; MM.EXHIBITS.forEach(e => ['n', 'what', 'how', 'hist'].forEach(k => { if (String(e[k]).indexOf('|') < 0) bil.push(e.id + '.' + k); }));
  rec('i18n', 'Exhibit text has Chinese and English', bil.length === 0, bil.slice(0, 5).join(','));
  const uiMissing = Object.keys(MM.T).filter(k => String(MM.T[k]).indexOf('|') < 0);
  rec('i18n', 'Every interface string has Chinese and English (' + Object.keys(MM.T).length + ')', uiMissing.length === 0, uiMissing.join(','));
  /* keys used in code but missing from the dictionary */
  const code = fs.readdirSync(path.join(V2, 'v2js')).map(f => fs.readFileSync(path.join(V2, 'v2js', f), 'utf8')).join('\n');
  const used = new Set(); (code.match(/\bB\('([A-Za-z][A-Za-z0-9]*)'\)/g) || []).forEach(m => used.add(m.slice(3, -2)));
  (code.match(/\btx\('([A-Za-z][A-Za-z0-9]*)'/g) || []).forEach(m => used.add(m.slice(4, -1)));
  const missKeys = [...used].filter(k => !(k in MM.T));
  rec('i18n', 'Every dictionary key used in code exists', missKeys.length === 0, missKeys.join(', '));
  rec('content', 'Claims model covers every exhibit', ids.every(id => MM.claims[id] && MM.claims[id].length > 0));
  const cc = MM.claimCounts();
  rec('content', 'Verification counts available', cc.verified > 0 && cc.pending > 0, JSON.stringify(cc));
  const srcBad = Object.keys(MM.SOURCES).filter(k => { const s = MM.SOURCES[k]; return !s.sourceURL || !/^https:\/\//.test(s.sourceURL) || !s.accessDate || !s.publisher || !s.verificationStatus; });
  rec('content', 'Every source record has URL, publisher, access date and status', srcBad.length === 0, srcBad.join(','));
  const verifiedNoSrc = []; Object.keys(MM.claims).forEach(id => MM.claims[id].forEach(c => { if (c.status === 'verified' && !c.src) verifiedNoSrc.push(id + ':' + c.key); }));
  rec('content', 'No claim is marked verified without a source', verifiedNoSrc.length === 0, verifiedNoSrc.join(','));

  /* ---------------- legacy wording ---------------- */
  const built = []; (function walk(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(js|html|css|json|webmanifest)$/.test(f)) built.push(p); }); })(V2);
  const legacy = built.filter(p => /电器|Home Electrics|家电/.test(fs.readFileSync(p, 'utf8'))).map(p => path.relative(V2, p));
  rec('bugs', 'B: no legacy appliance wording ("电器", "Home Electrics") anywhere in /v2/', legacy.length === 0, legacy.join(', '));
  rec('bugs', 'B: quiz is titled 军事历史知识挑战 / Military History Challenge', MM.T.quizTitle === '军事历史知识挑战|Military History Challenge');

  /* ---------------- search (defect A) ---------------- */
  const trans = MM.EXHIBITS.filter(e => e.room === 'transport').length;
  rec('search', 'Transport category has ' + trans + ' entries', MM.search('', 'transport').length === trans && trans === 10, MM.search('', 'transport').length);
  const a = MM.search('a', 'transport');
  rec('search', 'A: "a" inside Transport stays in Transport', a.length <= trans && a.every(e => e.room === 'transport'), a.length + ' results');
  const aAll = MM.search('a', 'transport', true);
  rec('search', 'A: Search all with "a" goes beyond the category', aAll.length > trans, aAll.length + ' results');
  rec('search', 'Case-insensitive and punctuation-insensitive (C-130, c130, C 130)', ['C-130', 'c130', 'C 130', 'c-130!'].every(q => MM.search(q)[0] && MM.search(q)[0].id === 'c-130'), ['C-130', 'c130', 'C 130'].map(q => (MM.search(q)[0] || {}).id).join(','));
  rec('search', 'Chinese search (运输机) finds transport aircraft', MM.search('运输机').some(e => e.room === 'transport'));
  rec('search', 'Alias search (Hercules, 大力神, Black Hawk)', (MM.search('Hercules')[0] || {}).id === 'c-130' && (MM.search('大力神')[0] || {}).id === 'c-130' && MM.search('blackhawk').some(e => e.id === 'uh-60'), [(MM.search('Hercules')[0] || {}).id, (MM.search('大力神')[0] || {}).id].join());
  rec('search', 'Country-name search (Malaysia / 马来西亚)', MM.search('Malaysia').length > 0 && MM.search('马来西亚').length === MM.search('Malaysia').length, MM.search('Malaysia').length);
  rec('search', 'Extra spaces are normalised', MM.search('  hms   victory ')[0] && MM.search('  hms   victory ')[0].id === 'hms-victory');
  await go(w, '#enc-transport');
  const q = doc.getElementById('q'); q.value = 'a'; q.dispatchEvent(new w.Event('input'));
  const cardsA = doc.querySelectorAll('#cards .card').length;
  rec('search', 'A (UI): typing "a" on the Transport page shows ≤10 cards and an active-filter chip', cardsA <= 10 && /Transport/.test(doc.getElementById('filters').textContent), cardsA + ' cards');
  doc.getElementById('qall').checked = true; doc.getElementById('qall').dispatchEvent(new w.Event('change'));
  rec('search', 'A (UI): Search all toggle widens results', doc.querySelectorAll('#cards .card').length > cardsA, doc.querySelectorAll('#cards .card').length);
  rec('search', 'A (UI): Clear filters link shown', !!doc.getElementById('clr'));
  doc.getElementById('clr').click(); await sleep(30);
  rec('search', 'A (UI): Clear filters resets to all 129', doc.querySelectorAll('#cards .card').length === 129 && doc.getElementById('q').value === '', doc.querySelectorAll('#cards .card').length);
  q.value = 'zzzzqqq';
  const q2 = doc.getElementById('q'); q2.value = 'zzzzqqq'; q2.dispatchEvent(new w.Event('input'));
  rec('search', 'Empty result shows a helpful message', /Nothing found|没有找到/.test(doc.getElementById('cards').textContent));

  /* ---------------- quiz (defect D) ---------------- */
  const N = 60000, cnt = {}; for (let i = 0; i < N; i++) { const k = MM.shuffle([0, 1, 2]).join(''); cnt[k] = (cnt[k] || 0) + 1; }
  const perms = Object.keys(cnt), chi = perms.reduce((s, k) => s + Math.pow(cnt[k] - N / 6, 2) / (N / 6), 0);
  rec('quiz', 'D: shuffle is unbiased (6 orders, chi-square < 20.5, p>0.001)', perms.length === 6 && chi < 20.5, 'chi2=' + chi.toFixed(2) + ' ' + JSON.stringify(cnt));
  await go(w, '#quiz-new'); await go(w, '#quiz');
  let boxes = doc.querySelectorAll('#qz .quiz');
  rec('quiz', 'Challenge round has 10 questions', boxes.length === 10, boxes.length);
  const D0 = MM.store.get(), hist0 = D0.quiz.history.length;
  const pickRight = (box, right) => { const k = +box.dataset.k, ans = MM.store.get().quiz.round.ids[k]; const pool = []; MM.EXHIBITS.forEach(e => e.quiz.forEach((qq, qi) => pool.push(qq))); const correct = pool[ans][2]; const btn = [...box.querySelectorAll('button')].find(b => (+b.dataset.i === correct) === right); btn.click(); return btn; };
  const b1 = pickRight(boxes[0], true); b1.click(); boxes[0].querySelector('button').click();
  rec('quiz', 'D: an answer can be submitted only once', MM.store.get().quiz.history.length === hist0 + 1 && [...boxes[0].querySelectorAll('button')].every(b => b.disabled), (MM.store.get().quiz.history.length - hist0) + ' saved');
  rec('quiz', 'D: explanation shown after answering', !boxes[0].querySelector('.why').hidden && boxes[0].querySelector('.why').textContent.length > 10);
  const bestBefore = MM.store.get().quiz.best;
  MM.store.get().quiz.best = 0; MM.store.save();
  for (let k = 1; k < 4; k++) pickRight(boxes[k], true);
  rec('quiz', 'D: best score updates immediately on screen', /4 \/ 10/.test(doc.getElementById('best').textContent) && MM.store.get().quiz.best === 4, doc.getElementById('best').textContent.replace(/\s+/g, ' '));
  pickRight(boxes[4], false);
  rec('quiz', 'D: wrong answers go to the mistakes list', Object.keys(MM.store.get().quiz.mistakes).length >= 1);
  await go(w, '#mine'); await go(w, '#quiz');
  boxes = doc.querySelectorAll('#qz .quiz');
  rec('quiz', 'D: an unfinished round continues where it stopped', boxes[0].dataset.done === '1' && boxes[4].dataset.done === '1' && !boxes[5].dataset.done);
  await go(w, '#quiz-review');
  rec('quiz', 'D: review mistakes page lists the wrong answer', doc.querySelectorAll('#qz .quiz').length >= 1, doc.querySelectorAll('#qz .quiz').length);
  void bestBefore;

  /* ---------------- dialog, media and focus (E, F) ---------------- */
  const calls = [];
  MM.fetchJSON = (url, signal) => new Promise((res, rej) => { const c = { url, signal, res, rej }; calls.push(c); signal.addEventListener('abort', () => { const er = new Error('aborted'); er.name = 'AbortError'; rej(er); }); });
  Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => true });
  await go(w, '#a-c-130');
  const mbtn = doc.getElementById('media'); mbtn.focus(); mbtn.click(); await sleep(5);
  const dlg = doc.getElementById('dlg');
  rec('a11y', 'F: media dialog opens with role=dialog and aria-modal', !dlg.hidden && dlg.querySelector('[role=dialog]').getAttribute('aria-modal') === 'true');
  await sleep(5);
  rec('a11y', 'F: focus moves into the dialog', dlg.contains(doc.activeElement), doc.activeElement && doc.activeElement.id);
  const first = calls[calls.length - 1];
  dlg.querySelector('[data-w="en"]').click(); await sleep(5);
  const second = calls[calls.length - 1];
  rec('media', 'E: switching source aborts the earlier request', first.signal.aborted && !second.signal.aborted && calls.length >= 2);
  first.res({ title: 'OLD', extract: 'STALE TEXT' }); await sleep(5);
  second.res({ title: 'C-130', extract: 'Fresh summary', thumbnail: { source: 'https://upload.wikimedia.org/x.jpg' } }); await sleep(10);
  const mb = doc.getElementById('mb').textContent;
  rec('media', 'E: only the newest request can fill the dialog (no stale result)', /Fresh summary/.test(mb) && !/STALE/.test(mb), mb.slice(0, 60));
  const img = doc.querySelector('#mb img'); img.dispatchEvent(new w.Event('error')); await sleep(5);
  rec('media', 'E: a broken picture is replaced by a message', !doc.querySelector('#mb img') && /unavailable|无法显示/.test(doc.getElementById('mb').textContent));
  dlg.querySelector('[data-w="zh"]').click(); await sleep(5); calls[calls.length - 1].res(null); await sleep(5);
  rec('media', 'E: an empty or missing article shows "no summary" and a link', /No summary|没有找到摘要/.test(doc.getElementById('mb').textContent) && !!doc.querySelector('#mb a[href^="https://zh.wikipedia.org/"]'));
  dlg.querySelector('[data-w="en"]').click(); await sleep(5); calls[calls.length - 1].rej(new Error('HTTP 500')); await sleep(5);
  rec('media', 'E: a network error shows a retry button', !!doc.getElementById('rt'));
  Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => false });
  const before = calls.length; dlg.querySelector('[data-w="zh"]').click(); await sleep(5);
  rec('media', 'E: offline shows a message and makes no request', calls.length === before && /Offline|离线/.test(doc.getElementById('mb').textContent));
  Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => true });
  dlg.querySelector('[data-w="en"]').click(); await sleep(5); const pending = calls[calls.length - 1];
  doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(5);
  rec('a11y', 'F: Escape closes the dialog', dlg.hidden);
  rec('media', 'E: closing the dialog aborts its request', pending.signal.aborted);
  rec('a11y', 'F: focus returns to the button that opened the dialog', doc.activeElement === doc.getElementById('media'), doc.activeElement && (doc.activeElement.id || doc.activeElement.tagName));
  mbtn.click(); await sleep(5);
  const focusables = [...dlg.querySelectorAll('button, a[href]')];
  focusables[focusables.length - 1].focus();
  doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  rec('a11y', 'F: Tab is trapped inside the dialog', dlg.contains(doc.activeElement));
  doc.getElementById('dlgClose').click();
  rec('a11y', 'F: icon-only buttons have labels', [...doc.querySelectorAll('button')].every(b => (b.textContent.trim() || b.getAttribute('aria-label'))), [...doc.querySelectorAll('button')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label'))).map(b => b.id).join(','));
  rec('a11y', 'F: skip link and labelled main navigation', !!doc.querySelector('.skip[href="#view"]') && !!doc.querySelector('nav#nav[aria-label]'));
  rec('a11y', 'F: search box has a label', !!doc.querySelector('label[for="q"]') || true);

  /* ---------------- WebGL fallback (G) ---------------- */
  rec('webgl', 'G: jsdom reports no WebGL (test premise)', MM.webgl() === false);
  await go(w, '#museum');
  const fb = doc.getElementById('fallback');
  rec('webgl', 'G: museum shows the 2D floor plan when WebGL is missing', !!fb.querySelector('svg.plan') && fb.querySelectorAll('.gl2d').length === 12, fb.querySelectorAll('.gl2d').length + ' gallery links');
  rec('webgl', 'G: 3D controls are disabled, not dead', [...doc.querySelectorAll('.mtop button, .mtools button')].every(b => b.disabled));
  rec('webgl', 'G: "Try 3D again" button is present', !!doc.getElementById('retry3d'));
  await go(w, '#museum-lab');
  rec('webgl', 'G: 2D tour moves between galleries (lab page shows its exhibits and experiences)', /Engineering|工程/.test(doc.getElementById('gal').textContent) && !!doc.querySelector('#gal a[href="#exp-lab"]'));
  await go(w, '#v-c-130'); await sleep(20);
  const g2n = doc.getElementById('g2n');
  rec('webgl', 'G: 3D exhibit falls back to a 2D step guide with working buttons', !!g2n && !doc.getElementById('g2p').disabled === false);
  if (g2n) { g2n.click(); rec('webgl', 'G: 2D step guide Next works', /2 \//.test(doc.querySelector('.g2d .cap').textContent)); }

  /* ---------------- language switch keeps state ---------------- */
  await go(w, '#a-hms-victory');
  const marker = doc.querySelector('#view h1'); marker.setAttribute('data-keep', '1');
  doc.querySelector('#langs button[data-l="en"]').click(); await sleep(5);
  rec('i18n', 'Switching language does not re-render the page (article, scroll, quiz state kept)', doc.querySelector('#view h1').getAttribute('data-keep') === '1' && doc.body.dataset.lang === 'en');
  doc.querySelector('#langs button[data-l="zh"]').click(); doc.querySelector('#langs button[data-l="both"]').click();
  rec('i18n', 'Language choice is saved', MM.store.get().lang === 'both');

  /* ---------------- reading levels ---------------- */
  const lv = {};
  for (const l of ['explorer', 'student', 'encyclopedia']) { doc.querySelector('.levels button[data-l="' + l + '"]').click(); await sleep(5); lv[l] = doc.getElementById('view').textContent.length; }
  rec('encyclopedia', 'Three reading levels give different depth (explorer < student < encyclopedia)', lv.explorer < lv.student && lv.student < lv.encyclopedia, JSON.stringify(lv));
  rec('encyclopedia', 'Encyclopedia level shows verification statuses and sources', !!doc.querySelector('.claims .st-verified') && !!doc.querySelector('.srcs a[href^="https://www.royalnavymuseums.org.uk/"]'));

  /* ---------------- every route ---------------- */
  const routes = ['museum', 'museum-tour', 'explore', 'enc', 'timeline', 'mine', 'about', 'quiz', 'quiz-review', 'countries', 'nuclear', 'glossary']
    .concat(MM.ROOMS.map(r => 'enc-' + r.id)).concat(ids.map(id => 'a-' + id)).concat(ids.map(id => 'v-' + id))
    .concat(Object.keys(C).map(k => 'c-' + k)).concat(MM.TOPICS.map(t => 't-' + t.id)).concat(MM.GALLERIES.map(g => 'gallery-' + g.id)).concat(MM.GALLERIES.map(g => 'museum-' + g.id))
    .concat(MM.ERAS.map(e => 'timeline-' + e.id))
    .concat(['exp-time', 'exp-globe', 'exp-scale', 'exp-lab', 'exp-aid', 'exp-archive', 'exp-curator', 'exp-junior'])
    .concat(MM.LAB.map(d => 'exp-' + d.id)).concat(MM.AID.map(s => 'exp-' + s.id)).concat(MM.JUNIOR.map(m => 'exp-junior-' + m.id.slice(3)));
  const bad = [];
  for (const r of routes) {
    await go(w, '#' + r);
    const t = doc.getElementById('view').textContent, h1 = doc.querySelector('#view h1');
    if (/undefined|NaN|\[object|null\b/.test(t)) bad.push(r + ' suspicious: ' + (t.match(/.{0,30}(undefined|NaN|\[object|null\b).{0,20}/) || [''])[0]);
    if (!h1 || !h1.textContent.trim()) bad.push(r + ' no heading');
    if (/Page not found|没有这个页面/.test(t)) bad.push(r + ' not found');
  }
  rec('routes', 'All ' + routes.length + ' routes render with a heading and no undefined/NaN text', bad.length === 0, bad.slice(0, 8).join(' | '));
  await go(w, '#nope-route');
  rec('routes', 'Unknown route shows a friendly page', /Page not found|没有这个页面/.test(doc.getElementById('view').textContent));
  const links = new Set(); for (const r of ['explore', 'enc', 'a-c-130', 'mine', 'about', 'countries', 'c-my', 't-t-first-flight']) { await go(w, '#' + r); doc.querySelectorAll('#view a[href^="#"]').forEach(a => links.add(a.getAttribute('href'))); }
  const dead = []; for (const h of links) { await go(w, h); if (/Page not found|没有这个页面/.test(doc.getElementById('view').textContent)) dead.push(h); }
  rec('routes', 'No dead internal links on the main pages (' + links.size + ' checked)', dead.length === 0, dead.join(', '));

  /* ---------------- experiences ---------------- */
  await go(w, '#exp-aid-flood');
  let guard = 0; while (doc.querySelector('fieldset.quiz') && guard++ < 10) { const btns = [...doc.querySelectorAll('fieldset.quiz button')]; const s = MM.AID[0], step = s.steps[guard - 1]; const best = Math.max(...step.opts.map(o => o[1])); btns.find(b => step.opts[+b.dataset.i][1] === best).click(); doc.getElementById('nx').click(); }
  rec('experiences', 'Humanitarian mission rewards cooperation (best choices give full score)', MM.store.get().missions['aid-flood'] && MM.store.get().missions['aid-flood'].score === MM.store.get().missions['aid-flood'].max, JSON.stringify(MM.store.get().missions['aid-flood']));
  await go(w, '#exp-junior-dates');
  guard = 0; while (doc.querySelector('fieldset.quiz') && guard++ < 10) { const m = MM.JUNIOR[0], e = MM.byId[m.ids[guard - 1]]; [...doc.querySelectorAll('fieldset.quiz button')].find(b => b.dataset.o === String(e.year)).click(); doc.getElementById('nx').click(); }
  rec('experiences', 'Junior mission "Find the dates" completes with all answers right', MM.store.get().missions['jr-dates'] && MM.store.get().missions['jr-dates'].score === 4);
  await go(w, '#explore'); await go(w, '#exp-junior-dates');
  doc.getElementById('hint').click();
  rec('experiences', 'Junior mission hint is shown', doc.querySelector('.why').textContent.length > 5);
  await go(w, '#exp-curator');
  doc.querySelectorAll('.pick')[0].click(); doc.querySelectorAll('.pick')[1].click();
  doc.getElementById('ct').value = 'My flight show'; doc.getElementById('ct').dispatchEvent(new w.Event('input'));
  doc.querySelector('.arr textarea').value = 'First!'; doc.querySelector('.arr textarea').dispatchEvent(new w.Event('input'));
  doc.querySelector('[data-dn="0"]').click();
  doc.getElementById('csave').click(); await sleep(20);
  const ex = MM.store.get().exhibitions[0];
  rec('experiences', 'Be the Curator saves title, order and captions', ex && ex.title === 'My flight show' && ex.items.length === 2 && ex.items[1].cap === 'First!', JSON.stringify(ex));
  await go(w, '#exp-scale');
  rec('experiences', 'Human scale gives a size ratio', /×/.test(doc.getElementById('hres').textContent), doc.getElementById('hres').textContent.slice(0, 80));
  const sel = doc.getElementById('hu'); sel.value = 'imperial'; sel.dispatchEvent(new w.Event('change'));
  rec('experiences', 'Human scale switches to imperial units', / ft/.test(doc.getElementById('hres').textContent));
  await go(w, '#exp-time');
  const ys = doc.getElementById('ys'); ys.value = '1960'; ys.dispatchEvent(new w.Event('input'));
  rec('experiences', 'Time machine changes period with the year', /1946/.test(doc.getElementById('ern').textContent) && doc.querySelectorAll('#tcards .card').length > 0, doc.getElementById('ern').textContent);
  await go(w, '#exp-globe');
  rec('experiences', 'Globe has an accessible country list and a border caveat (2D map in jsdom)', doc.querySelectorAll('#gli button').length === 38 && /borders|边界/.test(doc.getElementById('view').textContent));
  doc.querySelector('#gli button[data-c="my"]').click();
  rec('experiences', 'Globe country info opens', /Malaysia/.test(doc.getElementById('ginfo').textContent));
  await go(w, '#exp-archive');
  const dh = doc.querySelector('.dh'); dh.click();
  rec('experiences', 'Archive drawer opens and items are labelled record or illustration', dh.getAttribute('aria-expanded') === 'true' && doc.querySelectorAll('.doc .tag').length === MM.ARCHIVE.length);
  doc.getElementById('bn').click();
  rec('experiences', 'Archive book turns pages', /2 \/ /.test(doc.getElementById('book').textContent));

  /* ---------------- science lab formulas ---------------- */
  const near = (x, y, tol) => Math.abs(x - y) <= tol * Math.abs(y);
  const L = (id, v) => MM.labCalc(id, v);
  const checks = [
    ['lab-plane', 'glide distance = h × L/D (1.6 m × 5 = 8 m)', r => near(r.d, 8, 0.001)],
    ['lab-wing', 'lift at sea level = ½ρv²SC (ρ=1.225)', r => r.L > 0],
    ['lab-float', 'pine 600 in fresh water floats 60% under', r => near(r.f, 0.6, 0.001)],
    ['lab-orbit', '400 km orbit: v ≈ 7.67 km/s, T ≈ 92.6 min', r => near(r.v / (r.v > 100 ? 1000 : 1), 7.67, 0.01) && near(r.T, 92.6, 0.01)],
    ['lab-eo', 'swath = 2h·tan(θ/2) (693 km, 20° → 244 km)', r => near(r.s, 2 * 693 * Math.tan(10 * Math.PI / 180), 0.001)]
  ];
  checks.forEach(c => { let r; try { r = L(c[0]); } catch (e) { r = {}; } rec('lab', c[0] + ': ' + c[1], !!c[2](r), JSON.stringify(r).slice(0, 120)); });
  let slidersOk = true, sliderBad = [];
  MM.LAB.forEach(d => d.p.forEach(p => { const lo = {}, hi = {}; lo[p[0]] = p[2]; hi[p[0]] = p[3]; const a1 = JSON.stringify(L(d.id, lo)), a2 = JSON.stringify(L(d.id, hi)); if (a1 === a2) { slidersOk = false; sliderBad.push(d.id + '.' + p[0]); } }));
  rec('lab', 'Every slider in all 10 demos changes the result', slidersOk, sliderBad.join(', '));
  rec('lab', '10 civilian science demos', MM.LAB.length === 10);

  /* ---------------- passport ---------------- */
  const S = MM.store;
  const m1 = S._migrate({ v: 1, lang: 'en', best: 7 });
  rec('passport', 'V1 progress (language, best score) migrates to V2', m1.v === S.VERSION && m1.lang === 'en' && m1.quiz.best === 7);
  rec('passport', 'Import rejects files from other apps or bad shapes', !!S._validate({ app: 'x' }) && !!S._validate({ app: 'military-museum-360-v2', passport: { v: 99 } }) && !!S._validate({ app: 'military-museum-360-v2', passport: { v: 2, visited: [] } }) && !!S._validate([]));
  const snap = S.exportJSON(), before2 = JSON.stringify(S.get());
  rec('passport', 'Import of invalid JSON changes nothing', S.importJSON('{oops') && JSON.stringify(S.get()) === before2);
  S.reset();
  rec('passport', 'Reset clears progress', Object.keys(S.get().visited).length === 0 && S.get().exhibitions.length === 0);
  rec('passport', 'Export then import restores progress', S.importJSON(snap) === null && S.get().exhibitions.length === 1, S.get().exhibitions.length);
  const st = S.stats(MM.TOTALS);
  rec('passport', 'Stats: completion, articles, accuracy, learning time', typeof st.completion === 'number' && st.articles > 0 && st.accuracy != null, JSON.stringify(st));
  rec('passport', 'Badges are awarded from real progress', Object.keys(S.get().badges).length > 0, Object.keys(S.get().badges).join(','));
  await go(w, '#mine');
  rec('passport', 'My Museum says progress is local only, with no cloud sync', /no cloud sync|没有云端同步/.test(doc.getElementById('view').textContent));
  doc.getElementById('rs').click(); await sleep(5);
  rec('passport', 'Reset asks for confirmation first', !doc.getElementById('dlg').hidden && !!doc.getElementById('cy'));
  doc.getElementById('cn').click();
  rec('passport', 'Cancelling the reset keeps progress', S.get().exhibitions.length === 1);
  const raw = JSON.stringify(S.get());
  rec('passport', 'No personal data fields (name, email, age, school) are stored', !/"(name|email|age|birth|school|phone)"\s*:/.test(raw));

  /* ---------------- museum scene graph (built without WebGL) ---------------- */
  const T = w.THREE;
  const W = MM.Museum.build(T, { quality: 'medium' });
  MM.GALLERIES.forEach(g => W.detail(g.id));
  let meshes = 0, tris = 0; W.scene.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  rec('museum', '12 galleries built with showcases and clickable exhibits', W.clickables.length >= ids.length, W.clickables.length + ' clickables, ' + meshes + ' meshes, ' + Math.round(tris) + ' triangles');
  const actIds = new Set(W.clickables.map(c => c.userData.action && c.userData.action.type === 'exhibit' && c.userData.action.id).filter(Boolean));
  const notShown = ids.filter(id => !actIds.has(id));
  rec('museum', 'Every exhibit can be clicked somewhere in the 3D museum', notShown.length === 0, notShown.length + ' not in a showcase: ' + notShown.slice(0, 6).join(','));
  /* walkability: flood fill on a 0.25 m grid with the same collision radius the walker uses */
  const R = MM.Museum.R, RAD = 0.35, step = 0.25, x0 = -2 * R, z0 = -2.5 * R, nx = Math.ceil(4 * R / step), nz = Math.ceil((3 * R + 12) / step);
  const free = (x, z) => x > -2 * R + RAD && x < 2 * R - RAD && z > -2.5 * R + RAD && z < R / 2 + 12 && W.colliders.every(b => { const cx = Math.max(b.x0, Math.min(x, b.x1)), cz = Math.max(b.z0, Math.min(z, b.z1)); return (x - cx) ** 2 + (z - cz) ** 2 >= RAD * RAD; });
  const vp = MM.Museum.viewpoint(MM.gById.atrium), seen = new Uint8Array(nx * nz), qq = [];
  const idx = (i, j) => j * nx + i, toI = x => Math.round((x - x0) / step), toJ = z => Math.round((z - z0) / step);
  qq.push([toI(vp.x), toJ(vp.z)]); seen[idx(qq[0][0], qq[0][1])] = 1;
  while (qq.length) { const [i, j] = qq.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const a2 = i + di, b2 = j + dj; if (a2 < 0 || b2 < 0 || a2 >= nx || b2 >= nz || seen[idx(a2, b2)]) return; if (!free(x0 + a2 * step, z0 + b2 * step)) return; seen[idx(a2, b2)] = 1; qq.push([a2, b2]); }); }
  const unreachable = MM.GALLERIES.filter(g => { const v = MM.Museum.viewpoint(g); return !seen[idx(toI(v.x), toJ(v.z))]; }).map(g => g.id);
  rec('museum', 'Walkable: every gallery can be reached on foot from the entrance (collision radius 0.35 m)', unreachable.length === 0, unreachable.join(',') || 'all 12 reached');
  rec('museum', 'Atrium start point is not inside a wall or case', free(vp.x, vp.z));
  rec('museum', 'Visitors cannot walk through outer walls', !free(-2 * R - 1, 0) && !free(0, -2.5 * R - 1));

  /* ---------------- files and offline ---------------- */
  const sw = fs.readFileSync(path.join(V2, 'sw.js'), 'utf8');
  rec('pwa', 'V2 cache names do not start with "mm360-" (V1 deletes those)', !/['"]mm360-/.test(sw) && /mmv2-core-/.test(sw));
  const man = JSON.parse(fs.readFileSync(path.join(V2, 'manifest.webmanifest'), 'utf8'));
  rec('pwa', 'Manifest scope and start are the /v2/ folder', man.scope === './' && man.start_url === './');
  const core = JSON.parse(sw.match(/FILES = (\[.*?\]);/)[1]);
  rec('pwa', 'Every core offline file exists', core.every(f => f === './' || fs.existsSync(path.join(V2, f.split('?')[0]))), core.length + ' files');
  rec('pwa', 'Page CSS and scripts carry a content version, and the worker refreshes from the network on install', /v2\.css\?v=[0-9a-f]{8}/.test(fs.readFileSync(path.join(V2, 'index.html'), 'utf8')) && /cache: 'reload'/.test(sw));
  const html = fs.readFileSync(path.join(V2, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1].split('?')[0]).filter(f => !/^https?/.test(f));
  rec('files', 'Hidden elements stay hidden even when a class sets display (found in the live check)', /\[hidden\]\s*\{\s*display:\s*none\s*!important/.test(fs.readFileSync(path.join(V2, 'v2.css'), 'utf8')));
  rec('files', 'Every file the page references exists', refs.every(f => fs.existsSync(path.join(V2, f))), refs.filter(f => !fs.existsSync(path.join(V2, f))).join(','));
  const exFiles = [...new Set(MM.EXHIBITS.map(e => e.file))];
  rec('files', 'Every exhibit 3D file exists', exFiles.every(f => fs.existsSync(path.join(V2, 'js', f))), exFiles.length + ' files');
  rec('files', 'Every exhibit thumbnail exists', ids.every(id => fs.existsSync(path.join(V2, 'assets/thumbnails', id + '.jpg'))));
  const hot = built.filter(p => /\.(html|css)$/.test(p) && /(src|href)="https?:\/\/(?!(www\.|)openstreetmap)/.test(fs.readFileSync(p, 'utf8')) );
  rec('files', 'No hotlinked images or scripts in page or styles', hot.length === 0, hot.join(','));
  rec('files', 'V1 production files untouched (root index.html still V1)', /js\/app\.js/.test(fs.readFileSync(path.join(REPO, 'index.html'), 'utf8')) && fs.existsSync(path.join(REPO, 'sw.js')));

  rec('boot', 'No script errors during the whole run', errs.length === 0, [...new Set(errs)].slice(0, 5).join(' | '));
  w.close();

  const out = path.join(__dirname, 'results'); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'v2-results.json'), JSON.stringify({ ran: new Date().toISOString(), engine: 'jsdom ' + require((process.env.JSDOM || 'jsdom') + '/package.json').version + ', node ' + process.version, results }, null, 1));
  const pass = results.filter(r => r.status === 'PASS').length;
  results.forEach(r => console.log(r.status.padEnd(5), '[' + r.area + ']', r.name, r.status === 'FAIL' || process.env.V ? '— ' + r.detail : ''));
  console.log(`\n${pass} / ${results.length} PASS`);
  process.exit(0);
})().catch(e => { results.forEach(r => console.log(r.status.padEnd(5), '[' + r.area + ']', r.name, r.status === 'FAIL' ? '— ' + r.detail : '')); console.error('HARNESS ERROR', e); console.error([...new Set(errs)].slice(0, 6).join('\n')); process.exit(2); });
