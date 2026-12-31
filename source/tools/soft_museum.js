/* Software preview of the V2 walkable museum: builds the real scene from v2js/museum.js in Node and draws it
   with a z-buffer (no WebGL). Thumbnails on wall panels are sampled; canvas textures (signs, floors) show their
   main colour only, and there are no shadows or reflections. These are layout checks, not final-quality renders.
   node source/tools/soft_museum.js [outDir] [--w 480 --h 320] [--only atrium,lab] [--plan] */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const REPO = path.resolve(__dirname, '../..'), V2 = path.join(REPO, 'v2');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const W0 = +opt('--w', 480), H0 = +opt('--h', 320), SS = 2, W = W0 * SS, Hh = H0 * SS;
const OUT = args[0] && !args[0].startsWith('--') ? path.resolve(args[0]) : path.join(REPO, 'source/tests/screenshots');
fs.mkdirSync(OUT, { recursive: true });

function parseColor(s) {
  if (!s || typeof s !== 'string') return null;
  let m = s.match(/^#([0-9a-f]{6})$/i); if (m) { const n = parseInt(m[1], 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  m = s.match(/^#([0-9a-f]{3})$/i); if (m) return [...m[1]].map(c => parseInt(c + c, 16) / 255);
  m = s.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(',').map(Number); return [p[0] / 255, p[1] / 255, p[2] / 255]; }
  return null;
}
function makeCanvas() {
  const c = { width: 300, height: 150, _avg: null, style: {}, addEventListener() {}, removeEventListener() {}, setAttribute() {} };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({ _c: null, addColorStop(o, col) { if (!this._c) this._c = col; } });
      if (k === 'measureText') return () => ({ width: 100 });
      if (k === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(4 * w * h) });
      if (k === 'fillRect') return (x, y, w, h) => { if (!c._avg && w * h >= c.width * c.height * 0.5) { const f = t.fillStyle; c._avg = parseColor(typeof f === 'string' ? f : f && f._c); } };
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  c.getContext = () => ctx;
  return c;
}
const document = { createElement: n => makeCanvas(), createElementNS: () => makeCanvas(), addEventListener() {}, hidden: false, body: { appendChild() {}, dataset: {} }, documentElement: { style: { setProperty() {} } }, querySelectorAll: () => [], dispatchEvent() {} };
const ctx = vm.createContext({ document, devicePixelRatio: 1, addEventListener() {}, innerWidth: W0, innerHeight: H0, navigator: { userAgent: 'node', hardwareConcurrency: 8 }, console, Math, Date, performance: { now: () => 0 }, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setTimeout, clearTimeout, setInterval: () => 0, Float32Array, Float64Array, Uint16Array, Uint32Array, Uint8Array, Uint8ClampedArray, Int8Array, Int16Array, Int32Array, ArrayBuffer, DataView, Array, Object, Map, Set, WeakMap, JSON, Number, String, Boolean, Symbol, Proxy, Reflect, Error, TypeError, RangeError, Promise, parseInt, parseFloat, isNaN, isFinite, Infinity, NaN, CustomEvent: function () {}, matchMedia: () => ({ matches: false }) });
ctx.window = ctx; ctx.self = ctx;
const run = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
run(path.join(V2, 'lib/three.min.js'));
['js/countries.js', 'data/exhibits.js', 'data/sources.js', 'v2js/i18n.js', 'v2js/content.js', 'v2js/museum.js'].forEach(f => run(path.join(V2, f)));
const T = ctx.THREE, MM = ctx.MM;

/* thumbnails for the wall panels: decode once with Pillow into small RGB arrays */
const thumbDir = path.join(V2, 'assets/thumbnails'), cache = path.join(OUT, '.thumbs.bin');
const TW = 64, TH = 48, ids = MM.EXHIBITS.map(e => e.id);
if (!fs.existsSync(cache)) execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;d,o=sys.argv[1],sys.argv[2];ids=sys.argv[3].split(",");f=open(o,"wb")\nfor i in ids: f.write(Image.open(d+"/"+i+".jpg").convert("RGB").resize((64,48)).tobytes())', thumbDir, cache, ids.join(',')]);
const tb = fs.readFileSync(cache), thumbs = {};
ids.forEach((id, i) => { thumbs[id] = tb.subarray(i * TW * TH * 3, (i + 1) * TW * TH * 3); });
T.TextureLoader.prototype.load = function (url) { const t = new T.Texture(); const id = (url.match(/thumbnails\/(.+)\.jpg/) || [])[1]; t.image = { _px: thumbs[id], w: TW, h: TH, width: TW, height: TH }; return t; };

const quality = opt('--q', 'high');
const Wd = MM.Museum.build(T, { quality });
MM.GALLERIES.forEach(g => Wd.detail(g.id));
const scene = Wd.scene;
scene.updateMatrixWorld(true);
let meshCount = 0, triCount = 0; scene.traverse(o => { if (o.isMesh) { meshCount++; const g = o.geometry; triCount += (g.index ? g.index.count : g.attributes.position.count) / 3; } });

const lin = c => Math.pow(c, 2.2), gam = c => Math.pow(Math.max(0, c), 1 / 2.2);
function render(cam, file, opts = {}) {
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const zb = new Float32Array(W * Hh).fill(Infinity), col = new Float32Array(W * Hh * 3);
  const bg = parseColor(opts.bg || '#1a232c').map(lin);
  for (let i = 0; i < W * Hh; i++) { col[i * 3] = bg[0]; col[i * 3 + 1] = bg[1]; col[i * 3 + 2] = bg[2]; }
  const sun = new T.Vector3(0.35, 1, 0.45).normalize(), fill = new T.Vector3(-0.6, 0.4, -0.3).normalize();
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], w = new T.Vector3(), nrm = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), camInv = cam.matrixWorldInverse;
  const sx = [0, 0, 0], sy = [0, 0, 0], sz = [0, 0, 0], uu = [0, 0, 0], vv = [0, 0, 0];
  function visible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  const trans = [];
  function raster(o, m, alpha) {
    if (opts.hide && opts.hide(o, m)) return;
    const g = o.geometry, P = g.attributes.position, UV = g.attributes.uv, idx = g.index, n = idx ? idx.count : P.count;
    const img = m.map && m.map.image; let bc = m.color ? [m.color.r, m.color.g, m.color.b] : [1, 1, 1];
    if (img && img._avg) bc = bc.map((x, i) => x * lin(img._avg[i]));
    const px = img && img._px && UV ? img : null;
    const unlit = m.isMeshBasicMaterial, rough = m.roughness == null ? 0.5 : m.roughness, metal = m.metalness || 0;
    const em = m.emissive ? [m.emissive.r * (m.emissiveIntensity || 1), m.emissive.g * (m.emissiveIntensity || 1), m.emissive.b * (m.emissiveIntensity || 1)] : [0, 0, 0];
    for (let t = 0; t < n; t += 3) {
      for (let k = 0; k < 3; k++) { const vi = idx ? idx.getX(t + k) : t + k; v[k].fromBufferAttribute(P, vi).applyMatrix4(o.matrixWorld); if (px) { uu[k] = UV.getX(vi); vv[k] = UV.getY(vi); } }
      e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); nrm.crossVectors(e1, e2); const L = nrm.length(); if (L < 1e-12) continue; nrm.multiplyScalar(1 / L);
      const view = cam.position.clone().sub(v[0]).normalize(); if (nrm.dot(view) < 0) nrm.negate();
      let shade;
      if (unlit) shade = 1; else { const dif = Math.max(0, nrm.dot(sun)), df2 = Math.max(0, nrm.dot(fill)), hemi = 0.5 + 0.5 * nrm.y; shade = (1 - metal * 0.5) * (dif * 0.75 + df2 * 0.3 + 0.38 * hemi + 0.22) + metal * 0.3; }
      /* clip against the near plane in camera space, then draw the 1 or 2 resulting triangles */
      const cs = v.map((p, k) => { const q = p.clone().applyMatrix4(camInv); return [q.x, q.y, q.z, uu[k], vv[k]]; }), NEAR = -0.06, poly = [];
      for (let k = 0; k < 3; k++) { const A = cs[k], Bv = cs[(k + 1) % 3], ia = A[2] <= NEAR, ib = Bv[2] <= NEAR; if (ia) poly.push(A); if (ia !== ib) { const f = (NEAR - A[2]) / (Bv[2] - A[2]); poly.push(A.map((x, j) => x + (Bv[j] - x) * f)); } }
      if (poly.length < 3) continue;
      for (let f = 1; f + 1 < poly.length; f++) { const tri = [poly[0], poly[f], poly[f + 1]];
      for (let k = 0; k < 3; k++) { w.set(tri[k][0], tri[k][1], tri[k][2]).applyMatrix4(cam.projectionMatrix); sx[k] = (w.x + 1) / 2 * W; sy[k] = (1 - w.y) / 2 * Hh; sz[k] = -tri[k][2]; uu[k] = tri[k][3]; vv[k] = tri[k][4]; }
      const area = (sx[1] - sx[0]) * (sy[2] - sy[0]) - (sx[2] - sx[0]) * (sy[1] - sy[0]); if (Math.abs(area) < 1e-9) continue;
      const minX = Math.max(0, Math.floor(Math.min(sx[0], sx[1], sx[2]))), maxX = Math.min(W - 1, Math.ceil(Math.max(sx[0], sx[1], sx[2])));
      const minY = Math.max(0, Math.floor(Math.min(sy[0], sy[1], sy[2]))), maxY = Math.min(Hh - 1, Math.ceil(Math.max(sy[0], sy[1], sy[2])));
      if (minX > maxX || minY > maxY) continue;
      const iz = [1 / sz[0], 1 / sz[1], 1 / sz[2]];
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const b0 = ((sx[1] - qx) * (sy[2] - qy) - (sx[2] - qx) * (sy[1] - qy)) / area, b1 = ((sx[2] - qx) * (sy[0] - qy) - (sx[0] - qx) * (sy[2] - qy)) / area, b2 = 1 - b0 - b1;
        if (b0 < 0 || b1 < 0 || b2 < 0) continue;
        const zi = b0 * iz[0] + b1 * iz[1] + b2 * iz[2], z = 1 / zi, p = y * W + x;
        if (z >= zb[p]) continue;
        let c0 = bc[0], c1 = bc[1], c2 = bc[2];
        if (px) { const u = (b0 * uu[0] * iz[0] + b1 * uu[1] * iz[1] + b2 * uu[2] * iz[2]) * z, vq = (b0 * vv[0] * iz[0] + b1 * vv[1] * iz[1] + b2 * vv[2] * iz[2]) * z; const ix = Math.min(TW - 1, Math.max(0, Math.floor(u * TW))), iy = Math.min(TH - 1, Math.max(0, Math.floor((1 - vq) * TH))), q = (iy * TW + ix) * 3; c0 = lin(px._px[q] / 255); c1 = lin(px._px[q + 1] / 255); c2 = lin(px._px[q + 2] / 255); }
        c0 = c0 * shade + em[0]; c1 = c1 * shade + em[1]; c2 = c2 * shade + em[2];
        const fogK = opts.fog ? Math.min(0.7, Math.max(0, (z - opts.fog[0]) / (opts.fog[1] - opts.fog[0]))) : 0;
        if (fogK) { c0 = c0 * (1 - fogK) + bg[0] * fogK; c1 = c1 * (1 - fogK) + bg[1] * fogK; c2 = c2 * (1 - fogK) + bg[2] * fogK; }
        if (alpha < 1) { col[p * 3] = col[p * 3] * (1 - alpha) + c0 * alpha; col[p * 3 + 1] = col[p * 3 + 1] * (1 - alpha) + c1 * alpha; col[p * 3 + 2] = col[p * 3 + 2] * (1 - alpha) + c2 * alpha; }
        else { zb[p] = z; col[p * 3] = c0; col[p * 3 + 1] = c1; col[p * 3 + 2] = c2; }
      }
      }
    }
  }
  scene.traverse(o => {
    if (!o.isMesh || !visible(o)) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m.visible === false) return;
    if (m.transparent && m.opacity < 0.95) { trans.push([o, m, Math.max(0.1, m.opacity)]); return; }
    raster(o, m, 1);
  });
  trans.forEach(t => raster(t[0], t[1], t[2]));
  const out = Buffer.alloc(W0 * H0 * 3);
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) for (let k = 0; k < 3; k++) {
    let s = 0; for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) s += col[((y * SS + a) * W + x * SS + b) * 3 + k];
    s /= SS * SS; s = s / (1 + s * 0.12); out[(y * W0 + x) * 3 + k] = Math.round(Math.min(1, gam(s)) * 255);
  }
  fs.writeFileSync(file + '.rgb', out);
  execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;Image.frombytes("RGB",(int(sys.argv[2]),int(sys.argv[3])),open(sys.argv[1],"rb").read()).save(sys.argv[1][:-4]+".png")', file + '.rgb', String(W0), String(H0)]);
  fs.unlinkSync(file + '.rgb');
  return file + '.png';
}

const only = (opt('--only', '') || '').split(',').filter(Boolean);
const shots = [];
MM.GALLERIES.filter(g => !only.length || only.includes(g.id)).forEach(g => {
  const vpt = MM.Museum.viewpoint(g), cam = new T.PerspectiveCamera(70, W0 / H0, 0.08, 140);
  cam.position.set(vpt.x, 1.6, vpt.z); cam.rotation.set(vpt.pitch, vpt.yaw, 0, 'YXZ');
  const f = render(cam, path.join(OUT, 'museum-' + String(g.no).padStart(2, '0') + '-' + g.id + '-' + W0 + 'x' + H0), { fog: [14, 60] });
  shots.push(f); console.log(f);
});
if (args.includes('--plan')) {
  const cam = new T.PerspectiveCamera(42, W0 / H0, 1, 400); const c = MM.cellCenter([1.5, 1]);
  cam.position.set(c.x, 92, c.z + 34); cam.lookAt(c.x, 0, c.z - 2);
  /* lift the roofs and ceilings off for the overview */
  const f = render(cam, path.join(OUT, 'museum-overview-' + W0 + 'x' + H0), { bg: '#F4F2EA', hide: (o) => o.getWorldPosition(new T.Vector3()).y > 4.4 });
  shots.push(f); console.log(f);
}
fs.writeFileSync(path.join(OUT, 'museum-scene-stats.json'), JSON.stringify({ quality, meshes: meshCount, triangles: Math.round(triCount), colliders: Wd.colliders.length, clickables: Wd.clickables.length, shots: shots.map(s => path.basename(s)) }, null, 1));
console.log('meshes', meshCount, 'triangles', Math.round(triCount));
