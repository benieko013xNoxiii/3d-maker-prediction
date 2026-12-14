// 3D Maker Prediction · v01
// Medan dari DTM (GeoTIFF/COG) + ortho, dimuat per petak di browser. Kontrol & HUD dari kit "Inspektur Revegetasi 3D".
import * as THREE from 'three';
import { fromBlob } from 'geotiff';
import { Forest, ARCH } from './trees.js';
import { auth, signIn, whoAmI, findRoot, siteFiles, children, getBytes, tiffFromDrive, groupShp, readShp, periodOf, preloadGis, ROOT_NAME } from './drive.js';

const VERSION = 'v03.6';
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (n, d = 1) => Number(n).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const OUTSIDE = [62, 74, 60]; // warna area di luar data
const SLOPE_MAX = 25;

// =====================================================================
// SUMBER DATA
// =====================================================================
// Antarmuka sumber:
//   dtm.bounds {minx,miny,maxx,maxy} (UTM m), dtm.res, dtm.epsg
//   dtm.heights(minx,miny,maxx,maxy,nx,ny) -> {h:Float32Array, ok:Uint8Array}  (baris 0 = utara)
//   ortho.image(minx,miny,maxx,maxy,pw,ph) -> canvas
async function openGeoTiff(file) { return openTiff(await fromBlob(file), file.name, file.size); }
async function openTiff(tiff, name, size) {
  const n = await tiff.getImageCount();
  const imgs = [];
  for (let i = 0; i < n; i++) imgs.push(await tiff.getImage(i));
  const base = imgs[0];
  const fd = (im, k) => { try { return im.fileDirectory.getValue(k); } catch (_) { return undefined; } };
  const [ox, oy] = base.getOrigin(), [rx, ry] = base.getResolution();
  const W = base.getWidth(), H = base.getHeight();
  const bounds = { minx: ox, maxy: oy, maxx: ox + W * rx, miny: oy + H * ry };
  const levels = imgs.filter(im => !((fd(im, 'NewSubfileType') || 0) & 4))
    .map(im => ({ im, w: im.getWidth(), h: im.getHeight(), res: rx * W / im.getWidth() }))
    .sort((a, b) => a.res - b.res);
  const gk = base.getGeoKeys() || {};
  return {
    name, size, bounds, res: rx, W, H, levels,
    spp: base.getSamplesPerPixel(), nodata: base.getGDALNoData(),
    epsg: gk.ProjectedCSTypeGeoKey || gk.GeographicTypeGeoKey || null,
  };
}
function pickLevel(src, need) { let L = src.levels[0]; for (const l of src.levels) if (l.res <= need * 1.01) L = l; return L; }
function winFor(src, L, minx, miny, maxx, maxy, pad) {
  const b = src.bounds;
  const c0 = Math.floor((minx - b.minx) / L.res) - pad, c1 = Math.ceil((maxx - b.minx) / L.res) + pad;
  const r0 = Math.floor((b.maxy - maxy) / L.res) - pad, r1 = Math.ceil((b.maxy - miny) / L.res) + pad;
  return { c0, r0, c1, r1, cc0: clamp(c0, 0, L.w), cr0: clamp(r0, 0, L.h), cc1: clamp(c1, 0, L.w), cr1: clamp(r1, 0, L.h) };
}
function makeDtmSource(g) {
  return {
    ...g, kind: 'file',
    async heights(minx, miny, maxx, maxy, nx, ny) {
      const sx = (maxx - minx) / (nx - 1), sy = (maxy - miny) / (ny - 1);
      const L = pickLevel(g, Math.min(sx, sy));
      const w = winFor(g, L, minx, miny, maxx, maxy, 2);
      const h = new Float32Array(nx * ny), ok = new Uint8Array(nx * ny);
      if (w.cc1 <= w.cc0 || w.cr1 <= w.cr0) return { h, ok };
      const ras = await L.im.readRasters({ window: [w.cc0, w.cr0, w.cc1, w.cr1], interleave: true, samples: [0] });
      const ww = w.cc1 - w.cc0, wh = w.cr1 - w.cr0, nd = g.nodata;
      const bad = (v) => v === nd || v !== v || v < -1000 || v > 9000;
      for (let j = 0; j < ny; j++) {
        const y = maxy - j * sy, fy = (g.bounds.maxy - y) / L.res - 0.5 - w.cr0;
        for (let i = 0; i < nx; i++) {
          const x = minx + i * sx, fx = (x - g.bounds.minx) / L.res - 0.5 - w.cc0;
          const c = clamp(Math.floor(fx), 0, ww - 2), r = clamp(Math.floor(fy), 0, wh - 2);
          const tx = clamp(fx - c, 0, 1), ty = clamp(fy - r, 0, 1), k = r * ww + c;
          const a = ras[k], b2 = ras[k + 1], d = ras[k + ww], e = ras[k + ww + 1], o = j * nx + i;
          if (fx < -0.5 || fy < -0.5 || fx > ww - 0.5 || fy > wh - 0.5) continue;
          if (!bad(a) && !bad(b2) && !bad(d) && !bad(e)) { h[o] = (a * (1 - tx) + b2 * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty; ok[o] = 1; }
          else { // tepi data: pakai tetangga terdekat yang valid
            const near = [[a, (1 - tx) * (1 - ty)], [b2, tx * (1 - ty)], [d, (1 - tx) * ty], [e, tx * ty]].filter(p => !bad(p[0])).sort((p, q) => q[1] - p[1]);
            if (near.length && near[0][1] > 0.2) { h[o] = near[0][0]; ok[o] = 1; }
          }
        }
      }
      return { h, ok };
    },
  };
}
function makeOrthoSource(g) {
  return {
    ...g, kind: 'file',
    async image(minx, miny, maxx, maxy, pw, ph) {
      const L = pickLevel(g, Math.min((maxx - minx) / pw, (maxy - miny) / ph));
      const w = winFor(g, L, minx, miny, maxx, maxy, 1);
      const out = document.createElement('canvas'); out.width = pw; out.height = ph;
      const ctx = out.getContext('2d');
      ctx.fillStyle = `rgb(${OUTSIDE})`; ctx.fillRect(0, 0, pw, ph);
      if (w.cc1 <= w.cc0 || w.cr1 <= w.cr0) return out;
      const ras = await L.im.readRGB({ window: [w.cc0, w.cr0, w.cc1, w.cr1], interleave: true });
      const ww = w.cc1 - w.cc0, wh = w.cr1 - w.cr0;
      const tmp = document.createElement('canvas'); tmp.width = ww; tmp.height = wh;
      const tctx = tmp.getContext('2d'); const id = tctx.createImageData(ww, wh); const d = id.data;
      for (let p = 0, q = 0; p < ww * wh; p++, q += 3) {
        const r = ras[q], gg = ras[q + 1], b = ras[q + 2];
        if (r + gg + b < 14) { d[p * 4] = OUTSIDE[0]; d[p * 4 + 1] = OUTSIDE[1]; d[p * 4 + 2] = OUTSIDE[2]; }
        else { d[p * 4] = r; d[p * 4 + 1] = gg; d[p * 4 + 2] = b; }
        d[p * 4 + 3] = 255;
      }
      tctx.putImageData(id, 0, 0);
      const sx = (minx - g.bounds.minx) / L.res - w.cc0, sy = (g.bounds.maxy - maxy) / L.res - w.cr0;
      const sw = (maxx - minx) / L.res, sh = (maxy - miny) / L.res;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tmp, sx, sy, sw, sh, 0, 0, pw, ph);
      return out;
    },
  };
}

// ---------- data contoh (dummy, prosedural) ----------
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v;
}
function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return s; }
function makeDemo() {
  const E0 = 500000, N0 = 100000, S = 3200;
  const blobs = []; for (let i = 0; i < 16; i++) blobs.push([E0 + 300 + hash(i, 1) * (S - 600), N0 + 300 + hash(i, 2) * (S - 600), 160 + hash(i, 3) * 260]);
  const inside = (e, n, buf = 200) => blobs.some(([x, y, r]) => Math.hypot(e - x, n - y) < r + buf);
  const jam = (e, n) => inside(e, n, 0);
  const pit = [E0 + 1700, N0 + 1500];
  const H = (e, n) => {
    const u = (e - E0) / 1100, v = (n - N0) / 1100;
    let z = 150 * fbm(u, v) + 55 * Math.pow(1 - Math.abs(fbm(u * 2.1 + 3, v * 2.1, 3) * 2 - 1), 2) + 8 * fbm((e - E0) / 120, (n - N0) / 120, 3);
    const d = Math.hypot(e - pit[0], n - pit[1]);
    if (d < 520) { const k = Math.pow(1 - d / 520, 1.1) * 85; z -= k; const zz = Math.floor(z / 8) * 8; z = zz + (z - zz) * 0.12; }
    return z;
  };
  const dtm = {
    kind: 'demo', name: 'DUMMY_DTM (prosedural)', bounds: { minx: E0, miny: N0, maxx: E0 + S, maxy: N0 + S }, res: 1, epsg: 32650, nodata: -9999, spp: 1,
    async heights(minx, miny, maxx, maxy, nx, ny) {
      const h = new Float32Array(nx * ny), ok = new Uint8Array(nx * ny);
      const sx = (maxx - minx) / (nx - 1), sy = (maxy - miny) / (ny - 1);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const e = minx + i * sx, n = maxy - j * sy; if (inside(e, n)) { h[j * nx + i] = H(e, n); ok[j * nx + i] = 1; } }
      return { h, ok };
    },
  };
  const ortho = {
    kind: 'demo', name: 'DUMMY_Ortho (prosedural)', bounds: dtm.bounds, res: 0.5, spp: 3,
    async image(minx, miny, maxx, maxy, pw, ph) {
      const c = document.createElement('canvas'); c.width = pw; c.height = ph; const ctx = c.getContext('2d');
      const id = ctx.createImageData(pw, ph), d = id.data; const sx = (maxx - minx) / pw, sy = (maxy - miny) / ph;
      for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) {
        const e = minx + (i + 0.5) * sx, n = maxy - (j + 0.5) * sy, p = (j * pw + i) * 4;
        if (!inside(e, n)) { d[p] = OUTSIDE[0]; d[p + 1] = OUTSIDE[1]; d[p + 2] = OUTSIDE[2]; d[p + 3] = 255; continue; }
        const v = fbm(e / 60, n / 60, 3), f = vnoise(e / 1.5, n / 1.5);
        const bare = clamp((fbm(e / 400 + 7, n / 400) - 0.5) * 5 + (Math.hypot(e - pit[0], n - pit[1]) < 560 ? 1 : 0), 0, 1);
        const vg = [38 + 45 * v + 18 * f, 78 + 55 * v + 20 * f, 34 + 22 * v + 10 * f], so = [150 + 40 * f, 128 + 34 * f, 102 + 28 * f];
        for (let k = 0; k < 3; k++) d[p + k] = vg[k] * (1 - bare) + so[k] * bare;
        d[p + 3] = 255;
      }
      ctx.putImageData(id, 0, 0); return c;
    },
  };
  // batas contoh: lingkaran jamrek + buffer
  const ring = (x, y, r) => { const p = []; for (let a = 0; a <= 48; a++) p.push([x + r * Math.cos(a / 48 * 2 * Math.PI), y + r * Math.sin(a / 48 * 2 * Math.PI)]); return p; };
  const batas = { name: 'DUMMY_batas', features: [
    ...blobs.map(([x, y, r], i) => ({ jenis: 'jamrek', rings: [ring(x, y, r)], props: i % 3 ? { NAMA_AREA: `Blok Contoh ${i + 1}`, TAHUN_TANA: 2017 + (i % 8), JENIS_TANA: 'Sengon Laut, Johar, Kayu Putih' } : { NAMA_AREA: `Blok Contoh ${i + 1}`, TAHUN_TANA: 2024, SENGON_LAU: 900 + i * 37, JOHAR: 700 + i * 21, KAYU_PUTIH: 400 + i * 13, GEMPOL: 120 } })),
  ] };
  return { dtm, ortho, batas, jam };
}

// =====================================================================
// RENDERER / SCENE
// =====================================================================
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const HORIZON = new THREE.Color('#c9dbe3');
scene.fog = new THREE.Fog(HORIZON, 700, 3800);
scene.background = HORIZON;
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 12000);
camera.rotation.order = 'YXZ';
const maxAniso = renderer.capabilities.getMaxAnisotropy();

// ---------- tekstur detail tanah (prosedural, berulang) untuk jarak dekat ----------
const detailTex = (() => {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const ctx = c.getContext('2d'); const id = ctx.createImageData(S, S);
  const per = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const h = (a, b) => hash(((a % p) + p) % p, ((b % p) + p) % p);
    return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let n = 0, a = 0.5, f = 8; for (let o = 0; o < 5; o++) { n += a * per(i / S * f, j / S * f, f); f *= 2; a *= 0.5; }
    const g = hash(i, j) * 0.25; const v = clamp(0.35 + n * 0.55 + g, 0, 1) * 255; const p = (j * S + i) * 4;
    id.data[p] = v; id.data[p + 1] = v; id.data[p + 2] = v; id.data[p + 3] = 255;
  }
  ctx.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
})();
function addDetail(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.detailMap = { value: detailTex };
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform sampler2D detailMap; varying vec3 vWPos;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float dd = distance(vWPos, cameraPosition);
      float df = 1.0 - smoothstep(20.0, 160.0, dd);
      float d1 = texture2D(detailMap, vWPos.xz / 3.0).r, d2 = texture2D(detailMap, vWPos.xz / 13.0).r;
      diffuseColor.rgb *= mix(1.0, (d1 * 0.65 + d2 * 0.35) * 1.75, df * 0.9);`);
  };
  return mat;
}

{
  const g = new THREE.SphereGeometry(9000, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#4f8fcc') }, hor: { value: HORIZON }, sun: { value: new THREE.Vector3(0.45, 0.62, 0.35).normalize() } },
    vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sun; varying vec3 vp; void main(){ vec3 d = normalize(vp); float h = d.y; vec3 c = mix(hor, top, smoothstep(0.0, 0.5, h)); float s = max(dot(d, sun), 0.0); c += vec3(1.0,0.93,0.8)*(pow(s, 600.0)*3.0 + pow(s, 12.0)*0.18); gl_FragColor = vec4(c, 1.0);}',
  });
  const sky = new THREE.Mesh(g, m); sky.renderOrder = -1; scene.add(sky); scene.userData.sky = sky;
}
scene.add(new THREE.HemisphereLight('#eaf4ff', '#5c5240', 1.3));
const sun = new THREE.DirectionalLight('#fff1d6', 2.1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 900 });
const SUNDIR = new THREE.Vector3(0.45, 0.62, 0.35).normalize();
scene.add(sun, sun.target);

// =====================================================================
// DUNIA: data, basis, petak
// =====================================================================
let D = null; // {dtm, ortho, batas, cx, cy}
let forest = null;
const W = { base: null, tiles: new Map(), active: [], queue: 0, loaded: 0 };
const toWorld = (e, n) => [e - D.cx, D.cy - n];
const toUTM = (x, z) => [x + D.cx, D.cy - z];
const TILE = 256;
const LODS = [
  { dist: 260, seg: 128, tex: 512 },
  { dist: 900, seg: 64, tex: 256 },
  { dist: 2800, seg: 32, tex: 128 },
];

function fillHoles(h, ok, nx, ny) {
  // isi nilai kosong dengan rata-rata tetangga (difusi) supaya medan cadangan tidak berlubang
  const f = Float32Array.from(h), has = Uint8Array.from(ok);
  let any = 0; for (let i = 0; i < ok.length; i++) any |= ok[i];
  if (!any) return f;
  for (let it = 0; it < 400; it++) {
    let changed = 0;
    const nf = Float32Array.from(f), nh = Uint8Array.from(has);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const o = j * nx + i; if (has[o]) continue;
      let s = 0, c = 0;
      if (i > 0 && has[o - 1]) { s += f[o - 1]; c++; } if (i < nx - 1 && has[o + 1]) { s += f[o + 1]; c++; }
      if (j > 0 && has[o - nx]) { s += f[o - nx]; c++; } if (j < ny - 1 && has[o + nx]) { s += f[o + nx]; c++; }
      if (c) { nf[o] = s / c; nh[o] = 1; changed++; }
    }
    f.set(nf); has.set(nh); if (!changed) break;
  }
  return f;
}

async function buildBase(busy) {
  const b = D.dtm.bounds, wE = b.maxx - b.minx, hN = b.maxy - b.miny;
  const cell = Math.max(8, Math.max(wE, hN) / 420);
  const nx = Math.ceil(wE / cell) + 1, ny = Math.ceil(hN / cell) + 1;
  busy('Membaca DTM ringkas…');
  const { h, ok } = await D.dtm.heights(b.minx, b.miny, b.maxx, b.maxy, nx, ny);
  let zmin = 1e9, zmax = -1e9, nOk = 0;
  for (let i = 0; i < h.length; i++) if (ok[i]) { nOk++; if (h[i] < zmin) zmin = h[i]; if (h[i] > zmax) zmax = h[i]; }
  if (!nOk) throw new Error('DTM tidak berisi nilai elevasi yang valid.');
  const hf0 = fillHoles(h, ok, nx, ny);
  const sx = wE / (nx - 1), sy = hN / (ny - 1);
  // medan ringkas memakai titik TERENDAH di sekitar tiap simpul, supaya tidak pernah berada di atas tanah asli
  busy('Menyiapkan medan ringkas…');
  const F = 3, fnx = (nx - 1) * F + 1, fny = (ny - 1) * F + 1;
  const fine = await D.dtm.heights(b.minx, b.miny, b.maxx, b.maxy, fnx, fny);
  const hf = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let m = Infinity;
    for (let v = Math.max(0, j * F - F); v <= Math.min(fny - 1, j * F + F); v++) for (let u = Math.max(0, i * F - F); u <= Math.min(fnx - 1, i * F + F); u++) { const o = v * fnx + u; if (fine.ok[o] && fine.h[o] < m) m = fine.h[o]; }
    const o = j * nx + i; hf[o] = (m < Infinity ? Math.min(m, hf0[o]) : hf0[o]) - 0.6;
  }
  // tekstur basis (juga untuk minimap)
  busy('Membaca foto udara ringkas…');
  const long = 2048, pw = wE >= hN ? long : Math.round(long * wE / hN), ph = wE >= hN ? Math.round(long * hN / wE) : long;
  let canvas;
  if (D.ortho) canvas = await D.ortho.image(b.minx, b.miny, b.maxx, b.maxy, pw, ph);
  else canvas = hypsoCanvas(hf, ok, nx, ny, zmin, zmax, pw, ph);
  // mesh basis
  const pos = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i, [x, z] = toWorld(b.minx + i * sx, b.maxy - j * sy);
    pos[o * 3] = x; pos[o * 3 + 1] = hf[o]; pos[o * 3 + 2] = z; uv[o * 2] = i / (nx - 1); uv[o * 2 + 1] = 1 - j / (ny - 1);
  }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, c = a + 1, d = a + nx, e = d + 1; idx[k++] = a; idx[k++] = d; idx[k++] = c; idx[k++] = c; idx[k++] = d; idx[k++] = e; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  // masker petak: di petak yang sudah punya medan detail, medan ringkas tidak digambar (supaya tidak menutupi tanah)
  const ntx = Math.ceil(wE / TILE), nty = Math.ceil(hN / TILE);
  const maskData = new Uint8Array(ntx * nty), maskTex = new THREE.DataTexture(maskData, ntx, nty, THREE.RedFormat, THREE.UnsignedByteType);
  maskTex.magFilter = maskTex.minFilter = THREE.NearestFilter; maskTex.unpackAlignment = 1; maskTex.generateMipmaps = false; maskTex.needsUpdate = true; // lebar petak bisa ganjil (SMO: 45)
  const bmat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6 });
  bmat.onBeforeCompile = (sh) => {
    sh.uniforms.tileMask = { value: maskTex }; sh.uniforms.tileInfo = { value: new THREE.Vector4(D.cx - b.minx, D.cy - b.miny, ntx, nty) };
    sh.vertexShader = 'varying vec3 vBW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform sampler2D tileMask; uniform vec4 tileInfo; varying vec3 vBW;\n' + sh.fragmentShader.replace('void main() {', `void main() {
      vec2 ti = floor(vec2(vBW.x + tileInfo.x, tileInfo.y - vBW.z) / ${TILE}.0);
      if (ti.x >= 0.0 && ti.y >= 0.0 && ti.x < tileInfo.z && ti.y < tileInfo.w && texture2D(tileMask, (ti + 0.5) / tileInfo.zw).r > 0.5) discard;`);
  };
  const mesh = new THREE.Mesh(g, bmat);
  scene.add(mesh);
  // dataran luar (di bawah), tersamar kabut
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), new THREE.MeshStandardMaterial({ color: new THREE.Color(`rgb(${OUTSIDE})`), roughness: 1 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = zmin - 2; scene.add(outer);
  W.base = { nx, ny, sx, sy, h: hf, ok, zmin, zmax, canvas, mesh, cellArea: sx * sy, nOk, maskData, maskTex, ntx };
  // daftar petak aktif (yang berisi data)
  const tx = Math.ceil(wE / TILE), ty = Math.ceil(hN / TILE);
  for (let tj = 0; tj < ty; tj++) for (let ti = 0; ti < tx; ti++) {
    const e0 = b.minx + ti * TILE, n0 = b.miny + tj * TILE;
    const i0 = Math.floor((e0 - b.minx) / sx), i1 = Math.ceil((e0 + TILE - b.minx) / sx), j0 = Math.floor((b.maxy - n0 - TILE) / sy), j1 = Math.ceil((b.maxy - n0) / sy);
    let has = false;
    for (let j = Math.max(0, j0 - 1); j <= Math.min(ny - 1, j1 + 1) && !has; j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(nx - 1, i1 + 1); i++) if (ok[j * nx + i]) { has = true; break; }
    if (!has) continue;
    const [cxw, czw] = toWorld(e0 + TILE / 2, n0 + TILE / 2);
    const t = { key: ti + ',' + tj, ti, tj, e0, n0, cx: cxw, cz: czw, lod: -1, want: -1, loading: false, mesh: null, h: null, seg: 0 };
    W.tiles.set(t.key, t); W.active.push(t);
  }
}
function hypsoCanvas(h, ok, nx, ny, zmin, zmax, pw, ph) {
  const c = document.createElement('canvas'); c.width = pw; c.height = ph; const ctx = c.getContext('2d');
  const s = document.createElement('canvas'); s.width = nx; s.height = ny; const sc = s.getContext('2d'); const id = sc.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i, p = o * 4;
    if (!ok[o]) { id.data[p] = OUTSIDE[0]; id.data[p + 1] = OUTSIDE[1]; id.data[p + 2] = OUTSIDE[2]; id.data[p + 3] = 255; continue; }
    const t = (h[o] - zmin) / Math.max(1, zmax - zmin);
    const gx = (h[Math.min(o + 1, h.length - 1)] - h[Math.max(o - 1, 0)]), gy = (h[Math.min(o + nx, h.length - 1)] - h[Math.max(o - nx, 0)]);
    const sh = clamp(0.8 - (gx - gy) * 0.02, 0.4, 1.2);
    id.data[p] = (110 + 90 * t) * sh; id.data[p + 1] = (140 + 40 * (1 - t)) * sh; id.data[p + 2] = (80 + 30 * t) * sh; id.data[p + 3] = 255;
  }
  sc.putImageData(id, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(s, 0, 0, pw, ph); return c;
}

function baseH(e, n) {
  const B = W.base, b = D.dtm.bounds;
  const fx = clamp((e - b.minx) / B.sx, 0, B.nx - 1.001), fy = clamp((b.maxy - n) / B.sy, 0, B.ny - 1.001);
  const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, o = j * B.nx + i;
  return (B.h[o] * (1 - tx) + B.h[o + 1] * tx) * (1 - ty) + (B.h[o + B.nx] * (1 - tx) + B.h[o + B.nx + 1] * tx) * ty;
}
function hAtUTM(e, n) {
  const b = D.dtm.bounds;
  const t = W.tiles.get(Math.floor((e - b.minx) / TILE) + ',' + Math.floor((n - b.miny) / TILE));
  if (t && t.h) {
    const s = t.seg, step = TILE / s, n1 = s + 1;
    const fx = clamp((e - t.e0) / step, 0, s - 0.0001), fy = clamp((t.n0 + TILE - n) / step, 0, s - 0.0001);
    const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, o = j * n1 + i;
    return (t.h[o] * (1 - tx) + t.h[o + 1] * tx) * (1 - ty) + (t.h[o + n1] * (1 - tx) + t.h[o + n1 + 1] * tx) * ty;
  }
  return baseH(e, n);
}
const hAt = (x, z) => { const [e, n] = toUTM(x, z); return hAtUTM(e, n); };
function slopeAt(x, z) {
  const d = 2;
  const gx = (hAt(x + d, z) - hAt(x - d, z)) / (2 * d), gz = (hAt(x, z + d) - hAt(x, z - d)) / (2 * d);
  return Math.atan(Math.hypot(gx, gz)) * 180 / Math.PI;
}
function validAt(e, n) {
  const B = W.base, b = D.dtm.bounds;
  const i = Math.round((e - b.minx) / B.sx), j = Math.round((b.maxy - n) / B.sy);
  return i >= 0 && j >= 0 && i < B.nx && j < B.ny && !!B.ok[j * B.nx + i];
}


// ---------- jalan: pita menempel di medan, dibangun per petak ----------
const roadMat = addDetail(new THREE.MeshStandardMaterial({ color: '#b9a37f', roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
function prepRoads(lines) {
  const b = D.dtm.bounds, bins = new Map(), out = [];
  lines.forEach((L, li) => {
    const c = L.coords, pts = [];
    for (let i = 0; i < c.length - 1; i++) {
      const [x0, y0] = c[i], [x1, y1] = c[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
      for (let k = 0; k < n; k++) pts.push(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n);
    }
    const l = c[c.length - 1]; pts.push(l[0], l[1]);
    const P = new Float64Array(pts); out.push({ P, w: L.width || 7 });
    for (let i = 0; i < P.length; i += 2) {
      const k = Math.floor((P[i] - b.minx) / TILE) + ',' + Math.floor((P[i + 1] - b.miny) / TILE);
      let st = bins.get(k); if (!st) { st = new Set(); bins.set(k, st); } st.add(li);
    }
  });
  D.roads = out; D.roadBins = bins;
}
function roadMesh(t, hg, s) {
  const set = D.roadBins && D.roadBins.get(t.key); if (!set) return null;
  const step = TILE / s, n1 = s + 1, e0 = t.e0, n0 = t.n0, M = 2;
  const hT = (e, n) => { const fx = clamp((e - e0) / step, 0, s - 1e-4), fy = clamp((n0 + TILE - n) / step, 0, s - 1e-4), i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, o = j * n1 + i; return (hg[o] * (1 - tx) + hg[o + 1] * tx) * (1 - ty) + (hg[o + n1] * (1 - tx) + hg[o + n1 + 1] * tx) * ty; };
  const pos = [], uv = [], idx = [];
  for (const li of set) {
    const { P, w } = D.roads[li]; let run = [];
    const flush = () => {
      if (run.length >= 2) {
        const base = pos.length / 3; let acc = 0, ph = null;
        for (let k = 0; k < run.length; k++) {
          const hc = hT(run[k][0], run[k][1]);
          // ruas yang naik/turun tajam (garis jalan tidak cocok dengan DTM, mis. menabrak dinding tambang) tidak digambar
          const steep = k && Math.abs(hc - ph) > 0.6 * Math.max(1, Math.hypot(run[k][0] - run[k - 1][0], run[k][1] - run[k - 1][1]));
          ph = hc;
          const [e, n] = run[k], [pe, pn] = run[Math.max(0, k - 1)], [ne, nn] = run[Math.min(run.length - 1, k + 1)];
          let dx = ne - pe, dy = nn - pn; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
          if (k) acc += Math.hypot(e - run[k - 1][0], n - run[k - 1][1]);
          for (const sg of [1, -1]) { const ee = e - dy * w / 2 * sg, en = n + dx * w / 2 * sg, [x, z] = toWorld(ee, en); pos.push(x, hc + 0.12, z); uv.push(sg > 0 ? 0 : 1, acc / w); }
          if (k && !steep) { const a = base + (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
      }
      run = [];
    };
    for (let i = 0; i < P.length; i += 2) {
      const e = P[i], n = P[i + 1], inT = e >= e0 - M && e <= e0 + TILE + M && n >= n0 - M && n <= n0 + TILE + M;
      if (inT) run.push([e, n]); else if (run.length) { run.push([e, n]); flush(); }
    }
    flush();
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const nr = new Float32Array(pos.length); for (let i = 1; i < nr.length; i += 3) nr[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, roadMat); m.receiveShadow = true; m.renderOrder = 1; return m;
}
function disposeMesh(m) {
  scene.remove(m);
  m.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== roadMat) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
}

async function loadTile(t, lod) {
  const L = LODS[lod], s = L.seg, n1 = s + 1;
  const e0 = t.e0, n0 = t.n0;
  const [hd, img] = await Promise.all([
    D.dtm.heights(e0, n0, e0 + TILE, n0 + TILE, n1, n1),
    D.ortho ? D.ortho.image(e0, n0, e0 + TILE, n0 + TILE, L.tex, L.tex) : null,
  ]);
  const h = hd.h;
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) { const o = j * n1 + i; if (!hd.ok[o]) h[o] = baseH(e0 + i * TILE / s, n0 + TILE - j * TILE / s) - 0.3; }
  // geometri + rok (skirt) untuk menutup celah antar-LOD
  const nv = n1 * n1 + 4 * n1;
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = D.ortho ? null : new Float32Array(nv * 3);
  const step = TILE / s;
  const put = (o, i, j, y) => { const [x, z] = toWorld(e0 + i * step, n0 + TILE - j * step); pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; uv[o * 2] = i / s; uv[o * 2 + 1] = 1 - j / s; };
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) put(j * n1 + i, i, j, h[j * n1 + i]);
  const edge = []; // urutan tepi: atas, kanan, bawah, kiri
  for (let i = 0; i < n1; i++) edge.push([i, 0]); for (let j = 0; j < n1; j++) edge.push([s, j]);
  for (let i = s; i >= 0; i--) edge.push([i, s]); for (let j = s; j >= 0; j--) edge.push([0, j]);
  const idxArr = [];
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const a = j * n1 + i, c = a + 1, d = a + n1, e = d + 1; idxArr.push(a, d, c, c, d, e); }
  let so = n1 * n1; const skirtIdx = [];
  for (let k = 0; k < edge.length && so < nv; k++) { const [i, j] = edge[k]; put(so, i, j, h[j * n1 + i] - 6); skirtIdx.push([j * n1 + i, so]); so++; }
  for (let k = 0; k < skirtIdx.length - 1; k++) { const [a, b] = skirtIdx[k], [c, d] = skirtIdx[k + 1]; idxArr.push(a, b, c, c, b, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, so * 3), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv.subarray(0, so * 2), 2));
  g.setIndex(idxArr);
  // normal dihitung dari grid saja (tanpa rok) supaya tepi petak tidak tampak gelap
  const nrm = new Float32Array(so * 3);
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) {
    const hl = h[j * n1 + Math.max(0, i - 1)], hr = h[j * n1 + Math.min(s, i + 1)], hu = h[Math.max(0, j - 1) * n1 + i], hd2 = h[Math.min(s, j + 1) * n1 + i];
    const dx = (hr - hl) / (((i > 0) + (i < s)) * step), dz = (hd2 - hu) / (((j > 0) + (j < s)) * step); // z bertambah ke selatan
    const l = Math.hypot(dx, 1, dz), o = (j * n1 + i) * 3; nrm[o] = -dx / l; nrm[o + 1] = 1 / l; nrm[o + 2] = -dz / l;
  }
  for (const [a, b2] of skirtIdx) { nrm[b2 * 3] = nrm[a * 3]; nrm[b2 * 3 + 1] = nrm[a * 3 + 1]; nrm[b2 * 3 + 2] = nrm[a * 3 + 2]; }
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  let mat;
  if (img) {
    const tex = new THREE.CanvasTexture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    mat = addDetail(new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 }));
  } else {
    const B = W.base; const c = new THREE.Color();
    const ca = new Float32Array(so * 3);
    for (let o = 0; o < so; o++) { const t2 = (pos[o * 3 + 1] - B.zmin) / Math.max(1, B.zmax - B.zmin); c.setRGB(0.43 + 0.35 * t2, 0.55 - 0.15 * t2, 0.31 + 0.1 * t2, THREE.SRGBColorSpace); ca[o * 3] = c.r; ca[o * 3 + 1] = c.g; ca[o * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(ca, 3));
    mat = addDetail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  }
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true;
  if (lod <= 1 && D.roads) { const rm = roadMesh(t, h, s); if (rm) mesh.add(rm); }
  return { mesh, h, seg: s };
}
function hereTile() { const b = D.dtm.bounds, [E, N] = toUTM(player.x, player.z); return W.tiles.get(Math.floor((E - b.minx) / TILE) + ',' + Math.floor((N - b.miny) / TILE)); }
function setMask(t, v) { const B = W.base; if (!B || !B.maskData) return; B.maskData[t.tj * B.ntx + t.ti] = v; B.maskTex.needsUpdate = true; }
function disposeTile(t) {
  if (!t.mesh) return;
  disposeMesh(t.mesh);
  t.mesh = null; t.h = null; t.lod = -1; setMask(t, 0);
}
let inflight = 0;
const MAX_INFLIGHT = 3;
function updateTiles() {
  if (!W.base) return;
  const px = player.x, pz = player.z;
  const alt = player.fly ? Math.max(0, player.y - hAt(px, pz)) : 0;
  const k = 1 + alt / 250;
  const want = [];
  for (const t of W.active) {
    const d = Math.max(0, Math.hypot(t.cx - px, t.cz - pz) - TILE * 0.7);
    let lod = -1; for (let i = 0; i < LODS.length; i++) if (d < LODS[i].dist * k) { lod = i; break; }
    t.want = lod;
    if (lod < 0 && t.mesh && d > LODS[LODS.length - 1].dist * k * 1.15) disposeTile(t);
    if (lod >= 0 && lod !== t.lod && !t.loading && !(t.failAt && performance.now() - t.failAt < 8000)) want.push([d, t]);
  }
  want.sort((a, b) => a[0] - b[0]);
  W.queue = want.length;
  for (const [, t] of want) {
    if (inflight >= MAX_INFLIGHT) break;
    const lod = t.want; t.loading = true; inflight++;
    loadTile(t, lod).then(r => {
      inflight--; t.loading = false;
      if (t.want < 0) { disposeMesh(r.mesh); return; }
      const old = t.mesh; t.mesh = r.mesh; t.h = r.h; t.seg = r.seg; t.lod = lod; scene.add(r.mesh);
      if (old) disposeMesh(old);
      W.loaded++; setMask(t, 255);
    }).catch(err => { inflight--; t.loading = false; t.failAt = performance.now(); W.fail = (W.fail || 0) + 1; W.lastErr = String(err && err.message || err).slice(0, 80); console.error('Petak gagal dimuat', t.key, err); });
  }
}

// =====================================================================
// BATAS (GeoJSON)
// =====================================================================
function parseBatas(json, name) {
  const feats = [];
  for (const f of (json.features || [])) {
    const g = f.geometry; if (!g) continue;
    const props = f.properties || {};
    const jenis = String(props.jenis || props.JENIS || props.type || 'batas');
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const p of polys) feats.push({ jenis, rings: p, props });
  }
  return { name, features: feats };
}
function prepBatas(B) {
  for (const f of B.features) {
    f.bb = [1e18, 1e18, -1e18, -1e18];
    for (const [x, y] of f.rings[0]) { f.bb[0] = Math.min(f.bb[0], x); f.bb[1] = Math.min(f.bb[1], y); f.bb[2] = Math.max(f.bb[2], x); f.bb[3] = Math.max(f.bb[3], y); }
  }
  B.kinds = [...new Set(B.features.map(f => f.jenis))];
  for (const f of B.features) {
    f.ha = f.rings.reduce((a, r, i) => a + (i ? -1 : 1) * Math.abs(ringArea(r)), 0) / 1e4;
    if (!f.rec) f.rec = { props: f.props || {}, period: f.period || '', file: '' };
    f.rec.ha = (f.rec.ha || 0) + f.ha; (f.rec.parts = f.rec.parts || []).push(f);
  }
  B.recs = [...new Set(B.features.filter(f => /jamrek/i.test(f.jenis)).map(f => f.rec))];
  for (const r of B.recs) { r.info = jamrekInfo(r); let bx = [1e18, 1e18, -1e18, -1e18]; for (const f of r.parts) bx = [Math.min(bx[0], f.bb[0]), Math.min(bx[1], f.bb[1]), Math.max(bx[2], f.bb[2]), Math.max(bx[3], f.bb[3])]; r.bb = bx; const big = r.parts.reduce((a, f) => f.ha > a.ha ? f : a); r.lab = labelPoint(big); }
  return B;
}
function ringArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return a / 2; }
function labelPoint(f) {
  // titik label: pusat kotak bila di dalam poligon, jika tidak titik tengah garis horizontal terpanjang
  const [x0, y0, x1, y1] = f.bb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = f.rings[0];
  if (inRing(r, cx, cy)) return [cx, cy];
  let best = [r[0][0], r[0][1]], bl = 0;
  for (let k = 1; k < 10; k++) {
    const y = y0 + (y1 - y0) * k / 10, xs = [];
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi)); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > bl) { bl = xs[i + 1] - xs[i]; best = [(xs[i] + xs[i + 1]) / 2, y]; }
  }
  return best;
}
// ---------- informasi jamrek dari atribut SHP ----------
const SP_NAMES = { SENGON_LAU: 'Sengon Laut', SENGON_BUT: 'Sengon Buto', KAYU_PUTIH: 'Kayu Putih', KAYU_AFRIK: 'Kayu Afrika', BALIK_ANGI: 'Balik Angin', JARAK_PAYU: 'Jarak Payung', MACARANG: 'Mahang (Macaranga)' };
const NOT_SP = /^(OBJECTID|FID|ID|SITE|BLOK|NAMA|LUAS|TAHUN|BULAN|JARAK_TANA|KEBERHASIL|KETERANGAN|LAYER|EASTING|NORTHING|SHAPE|SPOT|JALUR|HYDRO|PATH|JUMLAH|TOTAL|PERSEN|KODE|NO\b)/i;
const firstOf = (P, keys) => { for (const k of keys) { const v = P[k]; if (v !== undefined && v !== null && String(v).trim() !== '' && String(v).trim() !== '0') return v; } return null; };
const pretty = (k) => SP_NAMES[k.toUpperCase()] || k.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
function jamrekInfo(rec) {
  const P = {}; for (const [k, v] of Object.entries(rec.props || {})) P[k.toUpperCase()] = typeof v === 'string' ? v.trim() : v;
  let th = firstOf(P, ['TAHUN_TANA', 'TAHUN_TANAM', 'THN_TANAM', 'TAHUN']);
  if (th) th = String(Math.round(+th) || th);
  if (!th) { const m = /(20\d\d)/.exec(String(P.PATH || '') + ' ' + (rec.file || '')); if (m && !/^\d{4}_\d{4}/.test(rec.file || '')) th = m[1]; else if (m && P.PATH) th = m[1]; }
  const luasAttr = +firstOf(P, ['LUAS_AREAL', 'LUAS_HA', 'LUAS', 'LUAS_ARE_1']) || null;
  const sp = [];
  for (const [k, v] of Object.entries(P)) { if (NOT_SP.test(k)) continue; const n = typeof v === 'number' ? v : (/^\s*\d+(\.0+)?\s*$/.test(String(v ?? '')) ? +v : NaN); if (n > 0) sp.push([pretty(k), Math.round(n)]); }
  sp.sort((a, b) => b[1] - a[1]);
  const jenisTeks = firstOf(P, ['JENIS_TANA', 'JENIS_TANAM', 'JENIS']);
  return {
    nama: firstOf(P, ['NAMA_AREA', 'NAMA', 'NAMA_BLOK']) || '', blok: firstOf(P, ['BLOK']) || '', tahun: th || '', luasAttr,
    bulan: firstOf(P, ['BULAN_TANA', 'BULAN_TANAM']) || '', jarak: firstOf(P, ['JARAK_TANA', 'JARAK_TANAM']) || '',
    hasil: firstOf(P, ['KEBERHASIL']) || '', sulam: firstOf(P, ['TAHUN_STL']) ? `${Math.round(+P.TAHUN_STL)}${P.BULAN_STL ? ' · ' + P.BULAN_STL : ''}` : '',
    sp, jenisTeks: jenisTeks ? String(jenisTeks).split(/\s*,\s*/).filter(Boolean) : [],
  };
}
function jamrekHTML(rec) {
  const I = rec.info, tot = I.sp.reduce((a, x) => a + x[1], 0);
  let h = `<div class="ck">AREA JAMREK</div><h3>${esc(I.nama || 'Tanpa nama')}</h3><div class="cs">${I.blok ? 'Blok ' + esc(I.blok) + ' · ' : ''}${esc(rec.period || '')}</div><table>
    <tr><td>Tahun tanam</td><td><b>${esc(I.tahun || '—')}</b>${I.bulan ? `<br><span class="cs">${esc(I.bulan)}</span>` : ''}</td></tr>
    <tr><td>Luas</td><td><b>${fmt(I.luasAttr || rec.ha, 2)} ha</b>${I.luasAttr ? `<br><span class="cs">dari atribut · luas gambar ${fmt(rec.ha, 2)} ha</span>` : '<br><span class="cs">dihitung dari batas</span>'}</td></tr>
    ${I.jarak ? `<tr><td>Jarak tanam</td><td>${esc(I.jarak)} m</td></tr>` : ''}${I.hasil ? `<tr><td>Keberhasilan</td><td>${esc(I.hasil)}</td></tr>` : ''}${I.sulam ? `<tr><td>Sulam</td><td>${esc(I.sulam)}</td></tr>` : ''}
    ${rec.parts.length > 1 ? `<tr><td>Bagian</td><td>${rec.parts.length} poligon</td></tr>` : ''}</table>`;
  if (I.sp.length) h += `<h4>Jenis & jumlah pohon</h4><table>${I.sp.map(([n, c]) => `<tr><td>${esc(n)}</td><td>${c.toLocaleString('id-ID')} batang</td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${tot.toLocaleString('id-ID')} batang</b>${(I.luasAttr || rec.ha) ? ` · ${fmt(tot / (I.luasAttr || rec.ha), 0)}/ha` : ''}</td></tr></table><div class="hint">Sumber: atribut boundary jamrek.</div>`;
  else if (I.jenisTeks.length) h += `<h4>Jenis tanaman</h4><div class="cs" style="margin-top:4px">${I.jenisTeks.map(esc).join(', ')}</div><div class="hint">Jumlah per jenis belum ada di atribut; nanti dihitung dari SHP titik tanam.</div>`;
  else h += `<div class="hint">Jenis & jumlah pohon belum ada; nanti dihitung dari SHP titik tanam.</div>`;
  return h;
}
function recAt(e, n) {
  if (!D.batas || !D.batas.recs) return null; let best = null;
  for (const f of D.batas.features) {
    if (!/jamrek/i.test(f.jenis) || e < f.bb[0] || e > f.bb[2] || n < f.bb[1] || n > f.bb[3]) continue;
    if (inRing(f.rings[0], e, n) && !f.rings.slice(1).some(h => inRing(h, e, n)) && (!best || f.ha < best.ha)) best = f;
  }
  return best ? best.rec : null;
}
function inRing(r, x, y) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function batasAt(e, n) {
  if (!D.batas) return null;
  const hit = new Set();
  for (const f of D.batas.features) {
    if (e < f.bb[0] || e > f.bb[2] || n < f.bb[1] || n > f.bb[3]) continue;
    if (inRing(f.rings[0], e, n) && !f.rings.slice(1).some(h => inRing(h, e, n))) hit.add(f.jenis);
  }
  return hit;
}
const BCOL = (j) => /jamrek/i.test(j) ? '#ffdf5a' : /buffer/i.test(j) ? 'rgba(95,200,255,.8)' : /koridor/i.test(j) ? 'rgba(95,200,255,.45)' : /iup/i.test(j) ? '#ff4b3e' : '#ff9f43';
const JNAME = (j) => /jamrek/i.test(j) ? 'area jamrek' : /buffer/i.test(j) ? 'buffer 200 m' : /koridor/i.test(j) ? 'koridor jalan' : j;

// =====================================================================
// PEMAIN / KONTROL (dari kit)
// =====================================================================
const player = { x: 0, z: 0, y: 0, vy: 0, yaw: 0, pitch: -0.08, fly: false, onGround: false };
const EYE = 1.65;
const keys = {};
let started = false, paused = true, dragLook = false, hudHidden = false, mapOpen = false, reportOpen = false;

addEventListener('keydown', (e) => {
  if (!started) return;
  if (e.code === 'Tab') { e.preventDefault(); toggleReport(); return; }
  keys[e.code] = true;
  if (paused && !dragLook) return;
  switch (e.code) {
    case 'KeyE': interact(); break;
    case 'KeyR': toast('Aksi sulam/pupuk aktif setelah titik tanam dimuat'); break;
    case 'KeyF': player.fly = !player.fly; player.vy = 0; if (player.fly) player.y += 25; toast(player.fly ? '🚁 Mode drone · Space naik, C turun, Shift cepat' : '🚶 Mode jalan kaki'); break;
    case 'KeyG': placeFlag(player.x, player.z); break;
    case 'KeyM': toggleMap(); break;
    case 'KeyH': hudHidden = !hudHidden; document.body.classList.toggle('nohud', hudHidden); break;
    case 'KeyB': toggleFlags(); break;
    case 'KeyK': if (Q.auto) { Q.auto = false; applyQuality(0, 'manual'); } else if (Q.level < 2) applyQuality(Q.level + 1, 'manual'); else { Q.auto = true; applyQuality(1, 'manual'); } break;
    case 'KeyV': if (forest) { forest.setVisible(!forest.visible); forest.update(camera.position, player.fly, true); toast(forest.visible ? '🌳 Pohon: tampil' : 'Pohon: sembunyi'); } break;
    case 'KeyQ': closeCard(); break;
    case 'BracketRight': case 'BracketLeft': toast('Prediksi per tahun aktif setelah titik tanam dimuat'); break;
    case 'Space': if (!player.fly && player.onGround) { player.vy = 5.2; player.onGround = false; } e.preventDefault(); break;
  }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const cvs = renderer.domElement;
function lockPointer() { try { const p = cvs.requestPointerLock && cvs.requestPointerLock(); if (p && p.catch) p.catch(() => enableDrag()); } catch (_) { enableDrag(); } }
function enableDrag() { if (!dragLook) { dragLook = true; toast('Klik-tahan & geser mouse untuk melihat sekeliling'); } setPaused(false); }
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === cvs) { dragLook = false; setPaused(false); }
  else if (!dragLook && !mapOpen && !reportOpen) setPaused(true);
});
document.addEventListener('pointerlockerror', enableDrag);
let dragging = false;
cvs.addEventListener('mousedown', (e) => {
  if (!started) return;
  if (document.pointerLockElement === cvs) { if (e.button === 0) interact(); return; }
  if (dragLook) dragging = true;
});
addEventListener('mouseup', () => dragging = false);
cvs.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', (e) => {
  const locked = document.pointerLockElement === cvs;
  if (!locked && !(dragLook && dragging)) return;
  const s = locked ? 0.0022 : 0.004;
  player.yaw -= e.movementX * s; player.pitch = clamp(player.pitch - e.movementY * s, -1.5, 1.5);
});
function setPaused(p) { paused = p; $('pause').classList.toggle('show', p && started && !mapOpen && !reportOpen); }
$('pause').onclick = () => lockPointer();

// ---------- penanda ----------
const flags = []; let flagsOn = true;
function placeFlag(x, z) {
  const y = hAt(x, z), sl = slopeAt(x, z);
  if (flags.some(f => Math.hypot(f.x - x, f.z - z) < 2.5)) { toast('Sudah ada penanda di dekat sini'); return; }
  const g = new THREE.Group(); g.position.set(x, y, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2, 6), new THREE.MeshStandardMaterial({ color: '#ddd' })); pole.position.y = 1; g.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshStandardMaterial({ color: sl > SLOPE_MAX ? '#e0322b' : '#f2c641', side: THREE.DoubleSide })); cloth.position.set(0.35, 1.75, 0); g.add(cloth);
  g.visible = flagsOn; scene.add(g);
  const [E, N] = toUTM(x, z); const zone = batasAt(E, N);
  const f = { x, z, y, slope: sl, E, N, obj: g, zone: zone && zone.size ? [...zone].join(', ') : 'di luar batas', id: 'P-' + String(flags.length + 1).padStart(2, '0') };
  flags.push(f);
  toast(`🚩 ${f.id}: lereng ${fmt(sl)}° ${sl > SLOPE_MAX ? '— melebihi batas ' + SLOPE_MAX + '°' : '— masih ≤ ' + SLOPE_MAX + '°'}`, sl > SLOPE_MAX ? 'bad' : 'ok');
}
function toggleFlags() { flagsOn = !flagsOn; flags.forEach(f => f.obj.visible = flagsOn); toast(flagsOn ? 'Penanda: tampil' : 'Penanda: sembunyi'); }

// ---------- periksa ----------
let target = null, cardRef = null;
const fwd = new THREE.Vector3();
function findTarget() {
  camera.getWorldDirection(fwd);
  const eye = camera.position; let best = null, bs = 1e9;
  for (const f of flags) {
    const p = new THREE.Vector3(f.x, f.y + 1.4, f.z), v = p.clone().sub(eye), d = v.length(); if (d > 8) continue;
    const ang = fwd.angleTo(v); if (ang > Math.atan2(0.7, d) + 0.05) continue; if (ang + d * 0.05 < bs) { bs = ang + d * 0.05; best = { kind: 'flag', ref: f, p }; }
  }
  if (!best) {
    for (let t = 0.5; t < 30; t += 0.25) {
      const x = eye.x + fwd.x * t, y = eye.y + fwd.y * t, z = eye.z + fwd.z * t;
      if (y <= hAt(x, z) + 0.05) { best = { kind: 'ground', p: new THREE.Vector3(x, y, z) }; break; }
    }
  }
  return best;
}
function promptText(c) { if (!c) return ''; if (c.kind === 'flag') return `<b>[E]</b> Periksa penanda <small>${c.ref.id}</small>`; return `<b>[E]</b> Periksa titik tanah`; }
function interact() {
  const c = target; if (!c) return;
  let html;
  if (c.kind === 'flag') {
    const f = c.ref; html = `<div class="ck">PENANDA</div><h3>${f.id}</h3><div class="cs">${f.zone}</div><table>
      <tr><td>Koordinat</td><td>E ${fmt(f.E, 1)} · N ${fmt(f.N, 1)}</td></tr><tr><td>Elevasi</td><td>${fmt(f.y, 2)} m</td></tr>
      <tr><td>Lereng</td><td><span class="pill ${f.slope > SLOPE_MAX ? 'bad' : 'ok'}">${fmt(f.slope)}°</span></td></tr></table>`;
  } else {
    const p = c.p; const [E, N] = toUTM(p.x, p.z); const sl = slopeAt(p.x, p.z); const z = batasAt(E, N);
    html = `<div class="ck">TITIK TANAH</div><h3>${fmt(hAt(p.x, p.z), 2)} m dpl</h3><div class="cs">${z && z.size ? [...z].join(', ') : validAt(E, N) ? 'di luar batas' : 'di luar data DTM'}</div><table>
      <tr><td>Koordinat</td><td>E ${fmt(E, 1)} · N ${fmt(N, 1)}</td></tr><tr><td>Lereng</td><td><span class="pill ${sl > SLOPE_MAX ? 'bad' : sl > 15 ? 'warn' : 'ok'}">${fmt(sl)}°</span> (${fmt(Math.tan(sl * Math.PI / 180) * 100, 0)}%)</td></tr>
      <tr><td>Jarak</td><td>${fmt(camera.position.distanceTo(p), 1)} m</td></tr></table>`;
    const rec = recAt(E, N); if (rec) { const I = rec.info; html += `<table><tr><td>Area jamrek</td><td><b>${esc(I.nama || '—')}</b></td></tr><tr><td>Tahun tanam</td><td>${esc(I.tahun || '—')}</td></tr><tr><td>Luas</td><td>${fmt(I.luasAttr || rec.ha, 2)} ha</td></tr></table><div class="hint">Detail jenis & jumlah pohon: buka peta (M) lalu klik area ini.</div>`; }
    else html += `<div class="hint">Tekan G untuk menancapkan penanda di posisi berdiri.</div>`;
  }
  cardRef = c; $('card').innerHTML = html; $('card').classList.add('show');
}
function closeCard() { cardRef = null; $('card').classList.remove('show'); }

// ---------- laporan ----------
function reportHTML() {
  const B = W.base; const ha = B.nOk * B.cellArea / 1e4;
  const steep = flags.filter(f => f.slope > SLOPE_MAX).length;
  let h = `<h2>Laporan · ${D.site}</h2><div class="cs">${new Date().toLocaleString('id-ID')} · 3D Maker Prediction ${VERSION}</div>
  <h4>Data</h4><table><tr><td>DTM</td><td>${D.dtm.name}</td></tr><tr><td>Ortho</td><td>${D.ortho ? D.ortho.name : '—'}</td></tr><tr><td>Batas</td><td>${D.batas ? D.batas.name : '—'}</td></tr>
  <tr><td>Sistem koordinat</td><td>${D.dtm.epsg ? 'EPSG:' + D.dtm.epsg : 'tidak diketahui'}</td></tr><tr><td>Luas berdata (perkiraan)</td><td>${fmt(ha, 0)} ha</td></tr>
  <tr><td>Rentang elevasi</td><td>${fmt(B.zmin, 1)} s.d. ${fmt(B.zmax, 1)} m</td></tr></table>
  <h4>Penanda lapangan (${flags.length}, ${steep} melebihi ${SLOPE_MAX}°)</h4>`;
  h += flags.length ? `<table>${flags.map(f => `<tr><td>${f.id}</td><td>E ${fmt(f.E, 1)} · N ${fmt(f.N, 1)} · ${fmt(f.y, 1)} m · lereng ${fmt(f.slope)}° · ${f.zone}</td></tr>`).join('')}</table>` : '<div class="cs">Belum ada penanda. Tekan G di lapangan.</div>';
  return h;
}
function reportText() { const d = document.createElement('div'); d.innerHTML = reportHTML().replace(/<\/tr>/g, '\n').replace(/<\/td><td>/g, ': ').replace(/<\/h[24]>/g, '\n'); return d.textContent; }
function toggleReport() {
  reportOpen = !reportOpen; $('report').classList.toggle('show', reportOpen);
  if (reportOpen) { if (document.pointerLockElement) document.exitPointerLock(); $('pause').classList.remove('show'); $('reportBody').innerHTML = reportHTML(); }
  else if (!dragLook) lockPointer();
}
$('reportClose').onclick = () => toggleReport();
$('reportCopy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(reportText()).then(() => toast('Laporan disalin', 'ok')).catch(() => toast('Gagal menyalin', 'bad')); };

// ---------- toast ----------
function toast(msg, cls = '') { const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = msg; $('toasts').appendChild(d); setTimeout(() => d.classList.add('out'), 3400); setTimeout(() => d.remove(), 3900); }

// ---------- peta ----------
const mm = $('minimap'), mctx = mm.getContext('2d');
const big = $('bigmap'), bctx = big.getContext('2d');
function drawBatas(ctx, toPx, lw) {
  if (D.roads) {
    ctx.strokeStyle = 'rgba(235,215,170,.9)'; ctx.lineWidth = Math.max(1.2, lw * 0.9);
    for (const r of D.roads) { ctx.beginPath(); for (let i = 0; i < r.P.length; i += 8) { const [u, v] = toPx(r.P[i], r.P[i + 1]); i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); } const L = r.P.length; const [u, v] = toPx(r.P[L - 2], r.P[L - 1]); ctx.lineTo(u, v); ctx.stroke(); }
  }
  if (!D.batas) return;
  for (const f of D.batas.features) {
    ctx.strokeStyle = BCOL(f.jenis); ctx.lineWidth = /buffer|koridor/i.test(f.jenis) ? 1 : /iup/i.test(f.jenis) ? lw * 1.6 : lw;
    ctx.setLineDash(/iup/i.test(f.jenis) ? [8, 5] : []);
    for (const r of f.rings) { ctx.beginPath(); r.forEach(([x, y], i) => { const [u, v] = toPx(x, y); i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); }); ctx.stroke(); }
  }
  ctx.setLineDash([]);
}
function drawFlags(ctx, toPx) { for (const f of flags) { const [u, v] = toPx(f.E, f.N); ctx.fillStyle = f.slope > SLOPE_MAX ? '#e0322b' : '#f2c641'; ctx.fillRect(u - 2, v - 7, 6, 4); ctx.fillStyle = '#fff'; ctx.fillRect(u - 2, v - 7, 1, 9); } }
function drawArrow(ctx, u, v, s = 1) {
  ctx.save(); ctx.translate(u, v); ctx.rotate(-player.yaw); ctx.fillStyle = '#ff7a1a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -9 * s); ctx.lineTo(6 * s, 7 * s); ctx.lineTo(0, 3 * s); ctx.lineTo(-6 * s, 7 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function drawMini() {
  const Wd = mm.width, R = 300, sc = Wd / (2 * R), b = D.dtm.bounds, c = W.base.canvas;
  const [E, N] = toUTM(player.x, player.z);
  mctx.fillStyle = `rgb(${OUTSIDE})`; mctx.fillRect(0, 0, Wd, Wd);
  const kx = c.width / (b.maxx - b.minx), ky = c.height / (b.maxy - b.miny);
  mctx.drawImage(c, (E - R - b.minx) * kx, (b.maxy - N - R) * ky, 2 * R * kx, 2 * R * ky, 0, 0, Wd, Wd);
  const toPx = (x, y) => [(x - E + R) * sc, (N - y + R) * sc];
  drawBatas(mctx, toPx, 1.5); drawFlags(mctx, toPx); drawArrow(mctx, Wd / 2, Wd / 2);
  mctx.fillStyle = '#fff'; mctx.font = 'bold 12px Segoe UI'; mctx.fillText('U', Wd / 2 - 4, 13);
}
// peta besar: zoom (roda / tombol), geser (seret), klik area = info, klik ganda = pindah
const MV = { e0: 0, n0: 0, e1: 1, n1: 1, sel: null, img: null, imgView: null, tm: 0, drag: null };
function mvFit() { const b = D.dtm.bounds; Object.assign(MV, { e0: b.minx, n0: b.miny, e1: b.maxx, n1: b.maxy }); mvAspect(); }
function mvAspect() { // samakan rasio view dengan kanvas
  const cx = (MV.e0 + MV.e1) / 2, cy = (MV.n0 + MV.n1) / 2, ar = big.width / big.height;
  let w = MV.e1 - MV.e0, h = MV.n1 - MV.n0; if (w / h > ar) h = w / ar; else w = h * ar;
  Object.assign(MV, { e0: cx - w / 2, e1: cx + w / 2, n0: cy - h / 2, n1: cy + h / 2 });
}
function bigToPx(x, y) { return [(x - MV.e0) / (MV.e1 - MV.e0) * big.width, (MV.n1 - y) / (MV.n1 - MV.n0) * big.height]; }
function pxToUTM(u, v) { return [MV.e0 + u / big.width * (MV.e1 - MV.e0), MV.n1 - v / big.height * (MV.n1 - MV.n0)]; }
function mvZoom(k, u = big.width / 2, v = big.height / 2) {
  const b = D.dtm.bounds, [E, N] = pxToUTM(u, v);
  const maxW = Math.max(b.maxx - b.minx, (b.maxy - b.miny) * big.width / big.height) * 1.2;
  let w = (MV.e1 - MV.e0) * k; w = clamp(w, 150, maxW); const f = w / (MV.e1 - MV.e0);
  Object.assign(MV, { e0: E - (E - MV.e0) * f, e1: E + (MV.e1 - E) * f, n0: N - (N - MV.n0) * f, n1: N + (MV.n1 - N) * f });
  drawBig(); mvOrtho();
}
function mvOrtho() { // foto udara tajam untuk tampilan yang sedang dilihat
  clearTimeout(MV.tm); if (!D.ortho) return;
  MV.tm = setTimeout(async () => {
    const v = { e0: MV.e0, n0: MV.n0, e1: MV.e1, n1: MV.n1 }, b = D.dtm.bounds;
    if (v.e1 - v.e0 > (b.maxx - b.minx) * 0.7) { MV.img = null; return; } // tampilan penuh: cukup gambar ringkas
    try { const c = await D.ortho.image(v.e0, v.n0, v.e1, v.n1, big.width, big.height); if (mapOpen && v.e0 === MV.e0 && v.n1 === MV.n1 && v.e1 === MV.e1) { MV.img = c; MV.imgView = v; drawBig(); } } catch (_) { }
  }, 300);
}
function drawBig() {
  const b = D.dtm.bounds, c = W.base.canvas, Wd = big.width, Hd = big.height;
  bctx.fillStyle = `rgb(${OUTSIDE})`; bctx.fillRect(0, 0, Wd, Hd);
  const kx = c.width / (b.maxx - b.minx), ky = c.height / (b.maxy - b.miny);
  const [u0, v0] = bigToPx(b.minx, b.maxy), [u1, v1] = bigToPx(b.maxx, b.miny);
  bctx.imageSmoothingEnabled = true; bctx.drawImage(c, 0, 0, c.width, c.height, u0, v0, u1 - u0, v1 - v0);
  if (MV.img) { const iv = MV.imgView, [a0, b0] = bigToPx(iv.e0, iv.n1), [a1, b1] = bigToPx(iv.e1, iv.n0); bctx.drawImage(MV.img, a0, b0, a1 - a0, b1 - b0); }
  void kx; void ky;
  const zoom = (b.maxx - b.minx) / (MV.e1 - MV.e0);
  drawBatas(bctx, bigToPx, zoom > 3 ? 2 : 1.5);
  if (MV.sel) { // sorot area terpilih
    bctx.fillStyle = 'rgba(255,223,90,.28)'; bctx.strokeStyle = '#fff'; bctx.lineWidth = 2.5;
    for (const f of MV.sel.parts) { bctx.beginPath(); for (const r of f.rings) r.forEach(([x, y], i) => { const [u, v] = bigToPx(x, y); i ? bctx.lineTo(u, v) : bctx.moveTo(u, v); }); bctx.fill('evenodd'); bctx.stroke(); }
  }
  if (D.batas && D.batas.recs && zoom > 2.2) { // label tahun tanam saat diperbesar
    bctx.font = `700 ${zoom > 6 ? 13 : 11}px Segoe UI, sans-serif`; bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
    for (const r of D.batas.recs) {
      const [u, v] = bigToPx(r.lab[0], r.lab[1]); if (u < -40 || v < -20 || u > Wd + 40 || v > Hd + 20) continue;
      const [ua] = bigToPx(r.bb[0], 0), [ub] = bigToPx(r.bb[2], 0); if (ub - ua < 26) continue;
      const t = r.info.tahun || '?', lab = zoom > 6 && r.info.nama ? `${t} · ${r.info.nama}` : t;
      const w = bctx.measureText(lab).width + 10; bctx.fillStyle = 'rgba(20,24,18,.72)'; bctx.fillRect(u - w / 2, v - 9, w, 18);
      bctx.fillStyle = '#ffdf5a'; bctx.fillText(lab, u, v);
    }
    bctx.textAlign = 'start'; bctx.textBaseline = 'alphabetic';
  }
  drawFlags(bctx, bigToPx);
  const [E, N] = toUTM(player.x, player.z); const [u, v] = bigToPx(E, N); drawArrow(bctx, u, v, 1.3);
  // skala
  const mpp = (MV.e1 - MV.e0) / Wd, nice = [50, 100, 200, 500, 1000, 2000, 5000].find(x => x / mpp > 70) || 5000, L = nice / mpp;
  bctx.fillStyle = 'rgba(20,24,18,.7)'; bctx.fillRect(10, Hd - 30, L + 20, 22); bctx.fillStyle = '#fff'; bctx.fillRect(20, Hd - 14, L, 3);
  bctx.font = '600 11px Segoe UI, sans-serif'; bctx.fillText(nice >= 1000 ? nice / 1000 + ' km' : nice + ' m', 20, Hd - 18);
}
function showSel(rec) {
  MV.sel = rec; const P = $('mapInfo');
  if (!rec) { P.classList.remove('show'); drawBig(); return; }
  P.innerHTML = jamrekHTML(rec) + `<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="selGo">Pindah ke sini</button><button class="btn sec" id="selZoom">Perbesar</button><button class="btn sec" id="selClose">Tutup</button></div>`;
  P.classList.add('show');
  $('selGo').onclick = () => { const [E, N] = rec.lab; teleport(E, N); toast('📍 Pindah ke ' + esc(rec.info.nama || 'area jamrek')); toggleMap(); };
  $('selZoom').onclick = () => { const m = 60; Object.assign(MV, { e0: rec.bb[0] - m, n0: rec.bb[1] - m, e1: rec.bb[2] + m, n1: rec.bb[3] + m }); mvAspect(); drawBig(); mvOrtho(); };
  $('selClose').onclick = () => showSel(null);
  drawBig();
}
function toggleMap() {
  mapOpen = !mapOpen; $('map').classList.toggle('show', mapOpen);
  if (mapOpen) {
    if (document.pointerLockElement) document.exitPointerLock(); $('pause').classList.remove('show');
    const b = D.dtm.bounds, ar = (b.maxx - b.minx) / (b.maxy - b.miny);
    let w = innerWidth * 0.9, h = w / ar; if (h > innerHeight * 0.82) { h = innerHeight * 0.82; w = h * ar; }
    w = Math.max(w, Math.min(innerWidth * 0.9, 760)); h = Math.min(innerHeight * 0.82, Math.max(h, 420));
    const first = big.width !== Math.round(w) || big.height !== Math.round(h) || !MV.init;
    big.width = Math.round(w); big.height = Math.round(h);
    if (first) { MV.init = true; mvFit(); MV.img = null; } else mvAspect();
    drawBig(); mvOrtho();
  } else { clearTimeout(MV.tm); if (!dragLook) lockPointer(); }
}
const evPx = (e) => { const rc = big.getBoundingClientRect(); return [(e.clientX - rc.left) * big.width / rc.width, (e.clientY - rc.top) * big.height / rc.height]; };
big.addEventListener('wheel', (e) => { e.preventDefault(); const [u, v] = evPx(e); mvZoom(Math.pow(1.0015, e.deltaY), u, v); }, { passive: false });
big.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; const [u, v] = evPx(e); MV.drag = { u, v, e0: MV.e0, n0: MV.n0, e1: MV.e1, n1: MV.n1, moved: false }; big.setPointerCapture(e.pointerId); });
big.addEventListener('pointermove', (e) => {
  const [u, v] = evPx(e);
  if (MV.drag) {
    const d = MV.drag; if (Math.hypot(u - d.u, v - d.v) > 4) { d.moved = true; big.style.cursor = 'grabbing'; }
    if (d.moved) { const k = (d.e1 - d.e0) / big.width, de = (u - d.u) * k, dn = (v - d.v) * k; Object.assign(MV, { e0: d.e0 - de, e1: d.e1 - de, n0: d.n0 + dn, n1: d.n1 + dn }); drawBig(); }
    return;
  }
  const [E, N] = pxToUTM(u, v); big.style.cursor = recAt(E, N) ? 'pointer' : 'default';
});
big.addEventListener('pointerup', (e) => {
  const d = MV.drag; MV.drag = null; big.style.cursor = 'default'; if (!d) return;
  if (d.moved) { mvOrtho(); return; }
  const [u, v] = evPx(e), [E, N] = pxToUTM(u, v); showSel(recAt(E, N));
});
big.addEventListener('dblclick', (e) => {
  const [u, v] = evPx(e), [E, N] = pxToUTM(u, v);
  if (!validAt(E, N)) { toast('Lokasi itu di luar data DTM', 'bad'); return; }
  teleport(E, N); toast('📍 Pindah lokasi'); drawBig();
});
$('mapZin').onclick = () => mvZoom(1 / 1.6); $('mapZout').onclick = () => mvZoom(1.6);
$('mapFit').onclick = () => { mvFit(); MV.img = null; drawBig(); };
$('mapMe').onclick = () => { const [E, N] = toUTM(player.x, player.z), w = 900; Object.assign(MV, { e0: E - w / 2, e1: E + w / 2, n0: N - w / 2, n1: N + w / 2 }); mvAspect(); drawBig(); mvOrtho(); };
$('mapClose').onclick = () => toggleMap();
addEventListener('keydown', (e) => { if (mapOpen && e.code === 'KeyM' && paused) toggleMap(); if (e.code === 'Escape' && (mapOpen || reportOpen)) { if (mapOpen && MV.sel) { showSel(null); return; } if (mapOpen) toggleMap(); if (reportOpen) toggleReport(); } });
function teleport(E, N) {
  const [x, z] = toWorld(E, N); player.x = x; player.z = z; player.vy = 0;
  player.y = hAt(x, z) + (player.fly ? 40 : 0);
  updateTiles();
}

// ---------- kompas ----------
function drawCompass() {
  const deg = ((Math.atan2(-Math.sin(player.yaw), Math.cos(player.yaw)) * 180 / Math.PI) + 360) % 360;
  const labels = { 0: 'U', 45: 'TL', 90: 'T', 135: 'TG', 180: 'S', 225: 'BD', 270: 'B', 315: 'BL' };
  let html = ''; const span = 100;
  for (let a = 0; a < 360; a += 15) { const d = ((a - deg + 540) % 360) - 180; if (Math.abs(d) > span) continue; const L = labels[a]; html += `<span style="left:${50 + d / span * 50}%" class="${L ? 'L' : ''}">${L || '·'}</span>`; }
  $('compass').innerHTML = html + `<b>${Math.round(deg)}°</b>`;
}


// ---------- kualitas grafis: Rendah / Sedang / Tinggi, otomatis menyesuaikan FPS ----------
const QUALITY = [
  { name: 'Rendah', pr: 0.75, shadow: false, lod: [170, 600, 1600], r0: 10, l0: 25, r1: 280, l1: 7000, fog: 2200 },
  { name: 'Sedang', pr: 1.0, shadow: true, map: 1024, lod: [220, 800, 2200], r0: 15, l0: 40, r1: 420, l1: 16000, fog: 3000 },
  { name: 'Tinggi', pr: 1.5, shadow: true, map: 2048, lod: [260, 900, 2800], r0: 19, l0: 60, r1: 560, l1: 26000, fog: 3800 },
];
const Q = { level: 1, auto: true, fogFar: 3000, lowT: 0, highT: 0 };
try { const sv = JSON.parse(localStorage.getItem('3dmp_q') || 'null'); if (sv) { Q.level = clamp(sv.level | 0, 0, 2); Q.auto = !!sv.auto; } } catch (_) { }
function applyQuality(lv, why) {
  Q.level = clamp(lv, 0, 2); const c = QUALITY[Q.level];
  renderer.setPixelRatio(Math.min(devicePixelRatio, c.pr)); renderer.setSize(innerWidth, innerHeight);
  if (sun.castShadow !== c.shadow) sun.castShadow = c.shadow;
  if (c.shadow && sun.shadow.mapSize.x !== c.map) { sun.shadow.mapSize.set(c.map, c.map); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  LODS.forEach((L, i) => L.dist = c.lod[i]);
  if (forest) { Object.assign(forest, { R0: c.r0, lim0: c.l0, R1: c.r1, lim1: c.l1 }); forest.update(camera.position, player.fly, true); }
  Q.fogFar = c.fog; Q.lowT = Q.highT = 0;
  try { localStorage.setItem('3dmp_q', JSON.stringify({ level: Q.level, auto: Q.auto })); } catch (_) { }
  if (why) toast(`Grafis: ${c.name}${Q.auto ? ' (otomatis)' : ''}${why === 'auto' ? ' · disesuaikan dengan kecepatan laptop' : ''}`);
}
function autoQuality(fpsNow) {
  if (!Q.auto || !started || paused && !dragLook) return;
  if (fpsNow < 24 && Q.level > 0) { if (++Q.lowT >= 3) applyQuality(Q.level - 1, 'auto'); } else Q.lowT = 0;
  if (fpsNow > 55 && Q.level < 2) { if (++Q.highT >= 15) applyQuality(Q.level + 1, 'auto'); } else Q.highT = 0;
}

// =====================================================================
// LOOP
// =====================================================================
let lastT = performance.now();
let tileT = 0, miniT = 0, fpsT0 = performance.now(), frames = 0, fps = 0;
function step(dt) {
  const f = keys.ShiftLeft || keys.ShiftRight;
  if (keys.ArrowLeft) player.yaw += 1.8 * dt; if (keys.ArrowRight) player.yaw -= 1.8 * dt;
  if (keys.ArrowUp) player.pitch = clamp(player.pitch + 1.2 * dt, -1.5, 1.5); if (keys.ArrowDown) player.pitch = clamp(player.pitch - 1.2 * dt, -1.5, 1.5);
  let mx = 0, mz = 0;
  if (keys.KeyW) mz += 1; if (keys.KeyS) mz -= 1; if (keys.KeyA) mx -= 1; if (keys.KeyD) mx += 1;
  const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l;
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  const sp = player.fly ? (f ? 120 : 30) : (f ? 9 : 4.3);
  const b = D.dtm.bounds; const [xmin, zmax] = toWorld(b.minx + 2, b.miny + 2), [xmax, zmin] = toWorld(b.maxx - 2, b.maxy - 2);
  player.x = clamp(player.x + (-sy * mz + cy * mx) * sp * dt, xmin, xmax);
  player.z = clamp(player.z + (-cy * mz - sy * mx) * sp * dt, zmin, zmax);
  if (!player.fly && forest) { const [cx2, cz2] = forest.collide(player.x, player.z); player.x = cx2; player.z = cz2; }
  const g = hAt(player.x, player.z);
  if (player.fly) {
    if (keys.Space) player.y += sp * 0.7 * dt; if (keys.KeyC || keys.ControlLeft) player.y -= sp * 0.7 * dt;
    player.y = clamp(player.y, g + 0.5, g + 1500); player.onGround = false;
  } else {
    player.vy -= 18 * dt; player.y += player.vy * dt;
    if (player.y <= g) { if (g - player.y < 0.6) player.y = g; else player.y += (g - player.y) * Math.min(1, dt * 12); player.vy = 0; player.onGround = true; }
    else player.onGround = player.y - g < 0.05;
  }
  const moving = (mx || mz) && player.onGround && !player.fly;
  step.bob = (step.bob || 0) + (moving ? dt * (f ? 13 : 9) : 0);
  const bob = moving ? Math.sin(step.bob) * (f ? 0.06 : 0.035) : 0;
  placeCamera(bob);
}
function placeCamera(bob = 0) {
  camera.position.set(player.x, player.y + (player.fly ? 0 : EYE) + bob, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
  scene.userData.sky.position.copy(camera.position);
  const alt = player.fly ? player.y - hAt(player.x, player.z) : 0;
  const ext = clamp(70 + alt * 1.2, 70, 260), g0 = hAt(player.x, player.z);
  // snap ke grid agar bayangan tidak berkedip
  const sn = ext * 2 / 2048, tx = Math.round(player.x / sn) * sn, tz = Math.round(player.z / sn) * sn;
  sun.target.position.set(tx, g0, tz); sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 450);
  if (Math.abs(sun.shadow.camera.right - ext) > 5) { Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sun.shadow.camera.updateProjectionMatrix(); }
  scene.fog.far = Q.fogFar + alt * 6; scene.fog.near = Math.min(700, Q.fogFar * 0.25) + alt * 2;
}
function hud() {
  target = findTarget();
  $('prompt').innerHTML = promptText(target); $('prompt').classList.toggle('show', !!target && target.kind === 'flag');
  $('cross').classList.toggle('hot', !!target && target.kind === 'flag');
  if (cardRef && cardRef.p && camera.position.distanceTo(cardRef.p) > 40) closeCard();
  const [E, N] = toUTM(player.x, player.z); const g = hAt(player.x, player.z); const sl = slopeAt(player.x, player.z);
  $('coord').textContent = `E ${fmt(E, 1)} · N ${fmt(N, 1)}`;
  $('elev').textContent = `${fmt(g, 2)} m` + (player.fly ? ` · tinggi terbang ${fmt(player.y - g, 0)} m` : '');
  $('slope').textContent = `${fmt(sl)}°  (${fmt(Math.tan(sl * Math.PI / 180) * 100, 0)}%)`;
  $('slopebox').classList.toggle('bad', sl > SLOPE_MAX); $('slopebox').classList.toggle('warn', sl > 15 && sl <= SLOPE_MAX);
  $('mode').textContent = player.fly ? '🚁 Drone' : '🚶 Jalan';
  const z = batasAt(E, N); const hasIup = D.batas && D.batas.kinds.some(k => /iup/i.test(k));
  const inn = z ? [...z].filter(j => !/iup/i.test(j)) : [];
  $('where').textContent = (inn.length ? 'Dalam ' + [...new Set(inn.map(JNAME))].sort().join(' · ') : (validAt(E, N) ? 'Di luar batas' : 'Di luar data DTM')) + (hasIup && !(z && [...z].some(j => /iup/i.test(j))) ? ' · ⚠ luar IUP' : '');
  drawCompass();
  const fs = forest && forest.stats ? ` · pohon 3D ${forest.stats.near}, jauh ${fmt(forest.stats.imp, 0)}` : '';
  $('load').textContent = (W.queue || inflight ? `Memuat petak medan… (${W.queue} antre)` : `Petak termuat: ${W.active.filter(t => t.mesh).length} dari ${W.active.length}`) + (W.fail ? ` · ⚠ ${W.fail} gagal (${W.lastErr})` : '') + (hereTile() && !hereTile().mesh ? ' · petak di posisimu belum termuat' : '') + fs;
}
function loop() {
  const nowT = performance.now(), dt = Math.min((nowT - lastT) / 1000, 0.05); lastT = nowT;
  if (D && W.base) {
    if (started && (!paused || dragLook) && !mapOpen && !reportOpen) step(dt);
    else if (!started) { player.yaw += dt * 0.05; placeCamera(); }
    tileT += dt; if (tileT > 0.25) { tileT = 0; updateTiles(); if (forest) forest.update(camera.position, player.fly); }
    if (forest) forest.tick(nowT / 1000);
    if (started) { hud(); miniT += dt; if (miniT > 0.08) { miniT = 0; drawMini(); } }
  }
  frames++; const now = performance.now(); if (now - fpsT0 > 1000) { fps = Math.round(frames * 1000 / (now - fpsT0)); frames = 0; fpsT0 = now; autoQuality(fps); $('tag').textContent = `3D Maker Prediction · ${VERSION} · ${fps} FPS · grafis ${QUALITY[Q.level].name}${Q.auto ? ' (otomatis)' : ''} · K ganti`; }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// =====================================================================
// LAYAR AWAL: pilih file
// =====================================================================
const picked = { dtm: null, ortho: null, batas: null };
function setPicked(k, file) {
  picked[k] = file;
  const box = { dtm: 'fDtm', ortho: 'fOrtho', batas: 'fBatas' }[k];
  $(box).classList.toggle('ok', !!file); $(box).querySelector('.nm').textContent = file ? `${file.name} · ${fmt(file.size / 1048576, 1)} MB` : '';
  $('startBtn').disabled = !picked.dtm;
}
document.querySelectorAll('.fi input').forEach(inp => inp.addEventListener('change', () => { if (inp.files[0]) setPicked(inp.dataset.k, inp.files[0]); }));
async function classify(file) {
  if (/\.(geo)?json$/i.test(file.name)) return 'batas';
  if (!/\.tiff?$/i.test(file.name)) return null;
  try { const g = await openGeoTiff(file); return g.spp >= 3 ? 'ortho' : 'dtm'; } catch (_) { return null; }
}
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('dragover'); });
addEventListener('dragleave', () => document.body.classList.remove('dragover'));
addEventListener('drop', async (e) => {
  e.preventDefault(); document.body.classList.remove('dragover'); if (started) return;
  for (const f of e.dataTransfer.files) { const k = await classify(f); if (k) setPicked(k, f); else toast(`${f.name}: format tidak dikenali`, 'bad'); }
});
function busy(msg) { $('busy').classList.add('show'); $('busyMsg').textContent = msg; }
function idle() { $('busy').classList.remove('show'); }

const polysOf = (g) => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const linesOf = (g) => g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
let rootInfo = null;
async function openData(mode, site) {
  try {
    busy('Membaca data…');
    let dtm, ortho = null, batas = null, siteName, source = 'File lokal', roads = [], periods = [];
    if (mode === 'demo') { const d = makeDemo(); dtm = d.dtm; ortho = d.ortho; batas = prepBatas(d.batas); siteName = 'Data contoh (dummy)'; source = 'Data contoh'; }
    else if (mode === 'local') {
      const g = await openGeoTiff(picked.dtm);
      if (g.spp !== 1) throw new Error('File DTM harus berisi 1 band elevasi.');
      dtm = makeDtmSource(g);
      if (picked.ortho) { const o = await openGeoTiff(picked.ortho); if (o.spp < 3) throw new Error('File ortho harus berisi band RGB.'); ortho = makeOrthoSource(o); if (o.epsg && g.epsg && o.epsg !== g.epsg) toast('Peringatan: sistem koordinat ortho berbeda dengan DTM', 'bad'); }
      if (picked.batas) batas = prepBatas(parseBatas(JSON.parse(await picked.batas.text()), picked.batas.name));
      siteName = (picked.dtm.name.split(/[_\s.]/)[0] || 'Area').toUpperCase();
    } else {
      busy(`Membaca daftar file ${site.name} di Drive…`);
      const F = await siteFiles(site);
      const dasar = F['00_dasar'] || [];
      const tifs = dasar.filter(f => /\.tiff?$/i.test(f.name));
      const dtmF = tifs.find(f => /dtm|dem/i.test(f.name)), orthoF = tifs.find(f => /ortho/i.test(f.name));
      if (!dtmF) throw new Error(`Folder ${site.name}/00_dasar di Drive belum berisi file DTM.`);
      busy('Membuka DTM dari Drive…');
      dtm = makeDtmSource(await openTiff(await tiffFromDrive(dtmF), dtmF.name, +dtmF.size));
      if (orthoF) { busy('Membuka foto udara dari Drive…'); ortho = makeOrthoSource(await openTiff(await tiffFromDrive(orthoF), orthoF.name, +orthoF.size)); }
      busy('Membaca batas, jamrek, jalan, IUP…');
      const feats = [], jamSets = groupShp(F['02_jamrek'] || []);
      const bj = dasar.find(f => /\.(geo)?json$/i.test(f.name));
      if (bj) { const B0 = parseBatas(JSON.parse(new TextDecoder().decode(await getBytes(bj))), bj.name); feats.push(...B0.features.filter(f => !(jamSets.length && /jamrek/i.test(f.jenis)))); }
      for (const set of jamSets) {
        const r = await readShp(set), p = periodOf(set.base); periods.push(p);
        for (const f of r.feats) { const rec = { props: f.properties, period: p.label, file: set.base }; for (const rings of polysOf(f.geometry)) feats.push({ jenis: 'jamrek', period: p.label, rings, rec }); }
      }
      for (const set of groupShp(F['06_pendukung'] || []).filter(x => /jalan|road/i.test(x.base))) {
        const r = await readShp(set);
        for (const f of r.feats) for (const c of linesOf(f.geometry)) if (c.length > 1) roads.push({ coords: c, width: +(f.properties.LEBAR_M || f.properties.lebar_m) || 7 });
      }
      const umum = rootInfo.kids.find(k => /^00_umum$/i.test(k.name));
      if (umum) {
        for (const set of groupShp(await children(umum.id)).filter(x => /iup|tambang/i.test(x.base))) {
          const r = await readShp(set);
          for (const f of r.feats) for (const rings of polysOf(f.geometry)) feats.push({ jenis: 'IUP', rings });
        }
      }
      batas = feats.length ? prepBatas({ name: `Drive · ${ROOT_NAME}/${site.name}`, features: feats }) : null;
      siteName = site.name.toUpperCase(); source = 'Google Drive';
      try { localStorage.setItem('3dmp_site', site.name); } catch (_) { }
    }
    const b = dtm.bounds;
    D = { dtm, ortho, batas, site: siteName, source, periods, cx: Math.round((b.minx + b.maxx) / 2), cy: Math.round((b.miny + b.maxy) / 2) };
    if (roads.length) prepRoads(roads);
    await buildBase(busy);
    // posisi awal: pusat area jamrek terbesar, atau sel valid terdekat
    let sE = D.cx, sN = D.cy;
    const jams = batas ? batas.features.filter(f => /jamrek/i.test(f.jenis)) : [];
    if (jams.length) { const j = jams.reduce((a, f) => ((f.bb[2] - f.bb[0]) * (f.bb[3] - f.bb[1]) > (a.bb[2] - a.bb[0]) * (a.bb[3] - a.bb[1]) ? f : a)); sE = (j.bb[0] + j.bb[2]) / 2; sN = (j.bb[1] + j.bb[3]) / 2; }
    if (!validAt(sE, sN)) {
      const B = W.base; let best = 1e18, bE = sE, bN = sN;
      for (let j = 0; j < B.ny; j++) for (let i = 0; i < B.nx; i++) if (B.ok[j * B.nx + i]) { const e = b.minx + i * B.sx, n = b.maxy - j * B.sy, d = (e - sE) ** 2 + (n - sN) ** 2; if (d < best) { best = d; bE = e; bN = n; } }
      sE = bE; sN = bN;
    }
    busy('Menyiapkan pohon…');
    if (!forest) { forest = new Forest(scene, renderer, hAt); await forest.build(); }
    applyQuality(Q.level);
    D.trees = forest.plantInPolygons(jams.length ? jams : (batas ? batas.features.filter(f => !/buffer|koridor|iup/i.test(f.jenis)) : []), toWorld, 4, 'ilustrasi', D.roads);
    teleport(sE, sN);
    player.fly = true; player.y = hAt(player.x, player.z) + 60; player.pitch = -0.35;
    // panel info
    const B = W.base;
    $('siteName').textContent = D.site;
    const row = (a, v) => `<div class="r"><span>${a}</span><span>${v}</span></div>`;
    const per = [...new Map(periods.map(p => [p.key, p])).values()].sort((x, y) => x.sort - y.sort).map(p => p.label);
    $('info').innerHTML = row('Sumber', source + (auth.user && source === 'Google Drive' ? ` · ${esc(auth.user.emailAddress)}` : '')) +
      row('DTM', `${fmt(dtm.res, 1)} m · ${dtm.epsg ? 'EPSG:' + dtm.epsg : 'CRS ?'}`) + row('Ortho', ortho ? `${fmt(ortho.res, 2)} m` : 'tidak ada') +
      row('Luas berdata', `±${fmt(B.nOk * B.cellArea / 1e4, 0)} ha`) + row('Elevasi', `${fmt(B.zmin, 0)} s.d. ${fmt(B.zmax, 0)} m`) +
      row('Jamrek', jams.length ? `${jams.length} polygon${per.length ? ' · ' + esc(per.join(', ')) : ''}` : '—') +
      row('Jalan', D.roads ? `${D.roads.length} ruas` : '—') + row('Batas IUP', batas && batas.kinds.some(k => /iup/i.test(k)) ? 'ada' : '—') +
      row('Pohon', D.trees ? `${fmt(D.trees, 0)} · <span class="warn">ilustrasi</span>` : 'belum ada (perlu batas/titik tanam)');
    $('year').innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<span class="${i === 0 ? 'on' : ''}">Th-${i}</span>`).join('');
    if (dtm.epsg && dtm.epsg !== 32650) toast(`Sistem koordinat EPSG:${dtm.epsg} (bukan UTM 50N). Koordinat tetap ditampilkan apa adanya.`);
    busy('Membangun medan 3D…');
    updateTiles();
    const t0 = performance.now();
    while (performance.now() - t0 < 20000) { await new Promise(r => setTimeout(r, 150)); updateTiles(); const near = W.active.filter(t => t.want === 0); if (near.length && near.every(t => t.lod === 0)) break; }
    idle();
    started = true; document.body.classList.remove('pre'); $('start').classList.remove('show');
    lockPointer();
    toast(`Selamat datang di ${esc(D.site)}. Mulai dari udara (mode drone) · tekan F untuk turun berjalan`);
    if (D.trees) setTimeout(() => toast('🌳 Pohon yang tampil adalah ilustrasi di area jamrek, bukan data titik tanam'), 1500);
  } catch (err) { console.error(err); idle(); toast('Gagal membuka data: ' + esc(err.message), 'bad'); }
}
const esc = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- login Google + pilih site ----------
const onVercel = /(^|\.)3d-maker-prediction\.vercel\.app$/.test(location.hostname) || location.hostname === 'localhost';
if (!onVercel) $('gMsg').textContent = 'Login Google hanya aktif di https://3d-maker-prediction.vercel.app. Di sini, gunakan file lokal atau data contoh.';
else preloadGis();
async function doLogin() {
  try {
    $('gBtn').disabled = true; $('gMsg').textContent = 'Menunggu login Google…';
    await signIn('');
    const u = await whoAmI(); $('gUser').textContent = u.emailAddress;
    $('gMsg').textContent = `Mencari folder "${ROOT_NAME}" di Drive…`;
    rootInfo = await findRoot();
    $('gMsg').textContent = 'Pilih site:';
    let last = null; try { last = localStorage.getItem('3dmp_site'); } catch (_) { }
    $('sites').innerHTML = rootInfo.sites.map((s, i) => `<button class="btn site${s.name === last ? ' last' : ''}" data-i="${i}">${esc(s.name)}</button>`).join('');
    $('sites').querySelectorAll('button').forEach(bt => bt.onclick = () => openData('drive', rootInfo.sites[+bt.dataset.i]));
    $('gBtn').textContent = 'Ganti akun'; $('gBtn').disabled = false;
  } catch (e) { $('gBtn').disabled = false; $('gMsg').textContent = 'Gagal: ' + e.message; }
}
$('gBtn').onclick = () => { if (!onVercel) { toast('Buka https://3d-maker-prediction.vercel.app untuk login Google', 'bad'); return; } if (rootInfo) { rootInfo = null; $('sites').innerHTML = ''; signIn('select_account').then(doLogin).catch(e => $('gMsg').textContent = 'Gagal: ' + e.message); } else doLogin(); };
auth.onExpired = () => { $('relogin').classList.add('show'); };
$('reloginBtn').onclick = async () => { try { await signIn(''); $('relogin').classList.remove('show'); W.active.forEach(t => { t.failAt = 0; }); toast('Login diperbarui', 'ok'); } catch (e) { toast('Gagal login: ' + esc(e.message), 'bad'); } };
$('startBtn').onclick = () => openData('local');
$('demoBtn').onclick = () => openData('demo');

// kamera awal di layar judul
camera.position.set(0, 200, 400); camera.lookAt(0, 0, 0);
loop();
window.__app = { driveTest: async () => { auth.token = 'test'; auth.exp = Date.now() + 3e6; auth.headers.Authorization = 'Bearer test'; rootInfo = await findRoot(); return rootInfo.sites.map(x => x.name); }, openDrive: (i) => openData('drive', rootInfo.sites[i]), prepRoads, get forest() { return forest; }, keys, get state() { return { started, paused, dragLook, mapOpen, reportOpen }; }, player, W, get D() { return D; }, step, updateTiles, hAt, slopeAt, teleport, placeFlag, toggleMap, toggleReport, interact, get fps() { return fps; }, openData, setPicked, scene, camera, renderer };
