/* Software preview renderer: runs an item's build() in Node and draws the three.js scene with a z-buffer.
   No browser needed. Textures are shown as their base colour; shadows are approximate.
   node tools/soft.js <id> [step|all] [out-prefix] [--w 390 --h 430] */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const SRC = path.resolve(__dirname, '../src');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? +args[i + 1] : d; };
const W0 = opt('--w', 390), H0 = opt('--h', 430), SS = 2, W = W0 * SS, Hh = H0 * SS;

/* ---- minimal DOM stubs so the kit can draw its canvas textures ---- */
function parseColor(s) {
  if (!s || typeof s !== 'string') return null;
  let m = s.match(/^#([0-9a-f]{6})$/i); if (m) { const n = parseInt(m[1], 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  m = s.match(/^#([0-9a-f]{3})$/i); if (m) return [...m[1]].map(c => parseInt(c + c, 16) / 255);
  m = s.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(',').map(Number); if (p.length > 3 && p[3] < 0.05) return [9, 9, 9]; return [p[0] / 255, p[1] / 255, p[2] / 255]; }
  return null;
}
function makeCanvas() {
  const c = { width: 300, height: 150, _avg: null, style: {} };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ _c: null, addColorStop(o, col) { if (!this._c) this._c = col; } });
      if (k === 'measureText') return () => ({ width: 100 });
      if (k === 'fillRect') return (x, y, w, h) => { if (!c._avg && w * h >= c.width * c.height * 0.5) { const f = t.fillStyle; c._avg = parseColor(typeof f === 'string' ? f : f && f._c); } };
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  c.getContext = () => ctx;
  return c;
}
const document = { createElement: (n) => n === 'canvas' ? makeCanvas() : { style: {}, appendChild() {}, setAttribute() {} }, createElementNS: () => makeCanvas(), addEventListener() {}, hidden: false, body: { appendChild() {} } };
const window = { document, devicePixelRatio: 1, addEventListener() {}, innerWidth: W0, innerHeight: 844 };
const ctx = vm.createContext({ window, document, self: window, navigator: { userAgent: 'node' }, console, Math, Date, performance: { now: () => 0 }, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setTimeout, Float32Array, Uint16Array, Uint32Array, Uint8Array, Int32Array, Array, Object, Map, Set, WeakMap, JSON, Number, String, Symbol, Proxy, Error, TypeError, parseInt, parseFloat, isNaN, Infinity, NaN });
window.window = window;
vm.runInContext('var self = window; var globalThis_ = window;', ctx);
const run = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
run(SRC + '/lib/three.min.js');
ctx.window.THREE = ctx.THREE || ctx.window.THREE;
vm.runInContext('window.THREE = THREE;', ctx);
run(SRC + '/js/kit.js'); run(SRC + '/js/land.js'); run(SRC + '/js/mil.js'); run(SRC + '/js/families.js'); run(SRC + '/js/spec.js');
const html = fs.readFileSync(SRC + '/index.html', 'utf8');
for (const m of html.matchAll(/<script src="js\/(i-[^"]+)"/g)) run(SRC + '/js/' + m[1]);
const T = ctx.window.THREE, H = ctx.window.H360;

const id = args[0], it = H.byId[id];
if (!it) { console.error('no item', id); process.exit(1); }
const which = args[1] || 'all', prefix = args[2] || path.resolve(__dirname, '../test/soft') + '/' + id;
fs.mkdirSync(path.dirname(prefix), { recursive: true });

function shot(stepI, view, file) {
  const scene = new T.Scene(), K = new H.Kit();
  scene.add(K.root);
  const S = { t: 0, dt: 0, step: 0, f: 0, n: it.steps.length, v: it.ctrl ? it.ctrl.val : 2, on: false, k: 0, xray: false, force: true };
  it.build(K, S);
  const powerAt = it.powerAt == null ? 1 : it.powerAt;
  S.step = stepI; S.f = 0.8; S.on = stepI >= powerAt; S.k = S.on ? 1 : 0;
  const xr = view === 'xray' || (view === 'auto' && !!it.steps[stepI].xray); S.xray = xr;
  for (let n = 0; n < 12; n++) { S.dt = 2.3 / 12; S.t += S.dt; S.force = true; K.updates.forEach(u => u(S)); }
  K.xrayOnly.forEach(o => { o.visible = xr; });
  const shellSet = new Set(K.shells);
  /* camera as the engine aims it */
  const stp = it.steps[stepI] || {}, base = it.view || { cam: [3, 3, 8], at: [0, 1.4, 0] };
  const cp = new T.Vector3(...(stp.cam || base.cam)), at = new T.Vector3(...(stp.at || base.at));
  const aspect = W0 / H0, fit = Math.pow(Math.max(1, 1.1 / aspect), 0.8);
  const d = cp.clone().sub(at).multiplyScalar(fit);
  const cam = new T.PerspectiveCamera(36, aspect, 0.1, 260); cam.position.copy(at).add(d); cam.lookAt(at); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  scene.updateMatrixWorld(true);
  const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  /* buffers */
  const zb = new Float32Array(W * Hh).fill(Infinity), col = new Float32Array(W * Hh * 3);
  /* background: sky gradient or flat */
  let top = [0.9, 0.93, 0.96], low = top;
  const bg = scene.background;
  if (bg && bg.isColor) top = low = [bg.r, bg.g, bg.b];
  else if (bg && bg.image && bg.image._avg) { top = bg.image._avg; low = [0.9, 0.93, 0.95]; }
  else if (it.bg) { const c = new T.Color(it.bg); top = low = [c.r, c.g, c.b]; }
  for (let y = 0; y < Hh; y++) { const u = y / Hh; for (let x = 0; x < W; x++) { const i = (y * W + x) * 3; for (let k = 0; k < 3; k++) col[i + k] = top[k] * (1 - u) + low[k] * u; } }
  const fog = scene.fog;
  const sun = new T.Vector3(4.5, 9, 6).normalize(), fill = new T.Vector3(-6, 3, 2).normalize();
  const lin = (c) => Math.pow(c, 2.2), gam = (c) => Math.pow(Math.max(0, c), 1 / 2.2);
  const trans = [];
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], w = [new T.Vector3(), new T.Vector3(), new T.Vector3()], nrm = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3();
  function visible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  function baseColor(m) {
    let c = m.color ? [m.color.r, m.color.g, m.color.b] : [1, 1, 1];
    if (m.map && m.map.image && m.map.image._avg) { const a = m.map.image._avg; if (a[0] > 5) return null; c = c.map((x, i) => x * lin(a[i])); }
    return c;
  }
  function raster(o, m, alpha) {
    const g = o.geometry, P = g.attributes.position, idx = g.index;
    const n = idx ? idx.count : P.count;
    const bc = baseColor(m); if (!bc) return; const em = m.emissive ? [m.emissive.r * (m.emissiveIntensity || 0), m.emissive.g * (m.emissiveIntensity || 0), m.emissive.b * (m.emissiveIntensity || 0)] : [0, 0, 0];
    const rough = m.roughness == null ? 0.5 : m.roughness, metal = m.metalness || 0;
    const ds = m.side === T.DoubleSide || alpha < 1;
    const sx = [0, 0, 0], sy = [0, 0, 0], sz = [0, 0, 0];
    for (let t = 0; t < n; t += 3) {
      for (let k = 0; k < 3; k++) { const vi = idx ? idx.getX(t + k) : t + k; v[k].fromBufferAttribute(P, vi).applyMatrix4(o.matrixWorld); }
      e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); nrm.crossVectors(e1, e2); const L = nrm.length(); if (L < 1e-12) continue; nrm.multiplyScalar(1 / L);
      let behind = false;
      for (let k = 0; k < 3; k++) { w[k].copy(v[k]).applyMatrix4(vp); const cz = v[k].clone().applyMatrix4(cam.matrixWorldInverse).z; if (cz > -0.1) behind = true; sx[k] = (w[k].x + 1) / 2 * W; sy[k] = (1 - w[k].y) / 2 * Hh; sz[k] = -cz; }
      if (behind) continue;
      const area = (sx[1] - sx[0]) * (sy[2] - sy[0]) - (sx[2] - sx[0]) * (sy[1] - sy[0]);
      if (Math.abs(area) < 1e-9) continue;
      const view = cam.position.clone().sub(v[0]).normalize();
      let nd = nrm.dot(view); if (nd < 0) { if (!ds && !o.isMesh) continue; nrm.negate(); nd = -nd; }
      /* shading: lambert + hemisphere + a soft specular */
      const dif = Math.max(0, nrm.dot(sun)), df2 = Math.max(0, nrm.dot(fill)), hemi = 0.5 + 0.5 * nrm.y;
      const hv = sun.clone().add(view).normalize(), spec = Math.pow(Math.max(0, nrm.dot(hv)), 8 + (1 - rough) * 90) * (0.08 + (1 - rough) * 0.7);
      const env = metal * (0.35 + 0.25 * hemi);
      const sh = [];
      for (let k = 0; k < 3; k++) sh.push(bc[k] * ((1 - metal * 0.6) * (dif * 1.25 + df2 * 0.25 + 0.28 * hemi + 0.12) + env) + spec * (metal ? bc[k] + 0.2 : 1) + em[k]);
      const minX = Math.max(0, Math.floor(Math.min(sx[0], sx[1], sx[2]))), maxX = Math.min(W - 1, Math.ceil(Math.max(sx[0], sx[1], sx[2])));
      const minY = Math.max(0, Math.floor(Math.min(sy[0], sy[1], sy[2]))), maxY = Math.min(Hh - 1, Math.ceil(Math.max(sy[0], sy[1], sy[2])));
      if (minX > maxX || minY > maxY) continue;
      const iz = [1 / sz[0], 1 / sz[1], 1 / sz[2]];
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const b0 = ((sx[1] - px) * (sy[2] - py) - (sx[2] - px) * (sy[1] - py)) / area;
        const b1 = ((sx[2] - px) * (sy[0] - py) - (sx[0] - px) * (sy[2] - py)) / area;
        const b2 = 1 - b0 - b1;
        if (b0 < 0 || b1 < 0 || b2 < 0) continue;
        const z = 1 / (b0 * iz[0] + b1 * iz[1] + b2 * iz[2]), p = y * W + x;
        if (z >= zb[p]) continue;
        let c0 = sh[0], c1 = sh[1], c2 = sh[2];
        if (fog) { const f = Math.min(1, Math.max(0, (z - fog.near) / (fog.far - fog.near))); c0 = c0 * (1 - f) + lin(fog.color.r) * f; c1 = c1 * (1 - f) + lin(fog.color.g) * f; c2 = c2 * (1 - f) + lin(fog.color.b) * f; }
        if (alpha < 1) { col[p * 3] = col[p * 3] * (1 - alpha) + c0 * alpha; col[p * 3 + 1] = col[p * 3 + 1] * (1 - alpha) + c1 * alpha; col[p * 3 + 2] = col[p * 3 + 2] * (1 - alpha) + c2 * alpha; }
        else { zb[p] = z; col[p * 3] = c0; col[p * 3 + 1] = c1; col[p * 3 + 2] = c2; }
      }
    }
  }
  /* background colours are display values: convert to linear for mixing */
  for (let i = 0; i < col.length; i++) col[i] = lin(col[i]);
  scene.traverse(o => {
    if (!o.isMesh || !visible(o)) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m.isMeshBasicMaterial && m.blending === T.AdditiveBlending) return;
    if (xr && shellSet.has(o)) { trans.push([o, new T.MeshBasicMaterial({ color: '#7fb4e6' }), 0.16]); return; }
    if (m.transparent && m.opacity < 0.95) { trans.push([o, m, Math.max(0.12, m.opacity)]); return; }
    raster(o, m, 1);
  });
  trans.forEach(t => raster(t[0], t[1], t[2]));
  /* downsample and write */
  const out = Buffer.alloc(W0 * H0 * 3);
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) for (let k = 0; k < 3; k++) {
    let s = 0; for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) s += col[((y * SS + a) * W + x * SS + b) * 3 + k];
    s /= SS * SS; s = s / (1 + s * 0.15); out[(y * W0 + x) * 3 + k] = Math.round(Math.min(1, gam(s)) * 255);
  }
  fs.writeFileSync(file + '.rgb', out);
  execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;Image.frombytes("RGB",(int(sys.argv[2]),int(sys.argv[3])),open(sys.argv[1],"rb").read()).save(sys.argv[1][:-4]+".png")', file + '.rgb', String(W0), String(H0)]);
  fs.unlinkSync(file + '.rgb');
  return file + '.png';
}
const list = which === 'all' ? it.steps.map((_, i) => i) : which.split(',').map(Number);
for (const i of list) console.log(shot(i, 'auto', prefix + '-s' + i));
