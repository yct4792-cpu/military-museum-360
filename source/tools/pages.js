/* Walk every page of the app in jsdom (no 3D) and report script errors and suspicious text. */
const path = require('path');
const { JSDOM, VirtualConsole } = require(process.env.JSDOM || 'jsdom');
const SRC = path.resolve(__dirname, '../src');
const errs = [];
const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push('jsdom: ' + (e.message || e))); vc.on('error', e => errs.push('console: ' + e));
(async () => {
  const dom = await JSDOM.fromFile(SRC + '/index.html', { runScripts: 'dangerously', resources: 'usable', virtualConsole: vc, pretendToBeVisual: true, url: 'file://' + SRC + '/index.html' });
  const w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (t, k, v) => (t[k] = v, true) }); };
  await new Promise(r => w.addEventListener('load', r));
  await new Promise(r => setTimeout(r, 300));
  const H = w.H360, C = w.COUNTRIES;
  const routes = ['home', 'list', 'about', 'time', 'quiz', 'countries', 'nuclear', 'compare', 'compare-my-id']
    .concat(H.items.map(i => 'i-' + i.id)).concat(Object.keys(C).map(k => 'c-' + k)).concat(['list-transport', 'list-tank']);
  for (const r of routes) {
    w.location.hash = '#' + r;
    await new Promise(res => setTimeout(res, 20));
    const t = w.document.getElementById('view').textContent;
    if (/undefined|NaN|\[object/.test(t)) errs.push(r + ': suspicious text ' + (t.match(/.{0,40}(undefined|NaN|\[object).{0,20}/) || [''])[0]);
    if (t.length < 40) errs.push(r + ': page nearly empty');
  }
  /* language switch */
  for (const l of ['zh', 'en', 'both']) w.document.querySelector('#langs button[data-l="' + l + '"]').click();
  console.log(routes.length + ' pages\n' + (errs.length ? [...new Set(errs)].join('\n') : 'no errors'));
  w.close();
})();
