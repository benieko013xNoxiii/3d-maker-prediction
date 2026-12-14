// Pohon realistis: model 3D (ez-tree) untuk jarak dekat + impostor (gambar silang) untuk jarak menengah/jauh.
import * as THREE from 'three';
import { Tree, TreePreset } from '@dgreenheck/ez-tree';

// Arketipe bentuk tajuk (mendekati jenis tropis). Dipetakan dari kolom BENTUK_TAJUK nanti.
export const ARCH = [
  { key: 'payung', label: 'Tajuk payung', base: 'Ash Medium', w: 0.30, mod: o => { o.leaves.type = 'ash'; o.branch.angle['1'] = 68; o.branch.angle['2'] = 70; o.branch.start['1'] = 0.38; o.leaves.count = 8; o.leaves.size *= 1.35; } },
  { key: 'bulat', label: 'Tajuk bulat', base: 'Oak Medium', w: 0.25, mod: o => { o.leaves.count = 8; o.leaves.size *= 1.3; o.leaves.tint = 0xd8e8d0; } },
  { key: 'lonjong', label: 'Tajuk lonjong', base: 'Aspen Medium', w: 0.18, mod: o => { o.leaves.type = 'ash'; o.bark.type = 'oak'; o.bark.tint = 0xb8a890; o.leaves.count = 12; o.leaves.size *= 1.5; o.leaves.tint = 0xffffff; } },
  { key: 'kerucut', label: 'Tajuk kerucut', base: 'Pine Medium', w: 0.09, mod: o => { o.leaves.count = 12; o.branch.children['0'] = 38; o.leaves.size *= 1.3; } },
  { key: 'semak', label: 'Semak / bibit', base: 'Bush 1', w: 0.18, mod: o => { o.leaves.count = 6; o.leaves.size *= 1.25; } },
];

function lighten(o) {
  o.leaves.size *= Math.sqrt(o.leaves.count / Math.max(4, Math.round(o.leaves.count * 0.55))); o.leaves.count = Math.max(4, Math.round(o.leaves.count * 0.55));
  const L = o.branch.levels; if (L >= 3 && o.branch.children[String(L - 1)] > 3) o.branch.children[String(L - 1)] = 3;
  for (const k in o.branch.sections) o.branch.sections[k] = Math.max(2, Math.round(o.branch.sections[k] * 0.45));
  for (const k in o.branch.segments) o.branch.segments[k] = Math.max(3, Math.round(o.branch.segments[k] * 0.6));
}

function hash1(i) { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

export class Forest {
  constructor(scene, renderer, hAt) {
    this.scene = scene; this.renderer = renderer; this.hAt = hAt;
    this.models = []; this.ready = false; this.visible = true;
    this.n = 0; this.data = null; this.label = '';
    this.near = []; this.imp = null;
    this.R0 = 19; this.R1 = 560; this.CAP0 = 60; this.CAP1 = 26000; this.lim0 = 60; this.lim1 = 26000;
    this.last = new THREE.Vector3(1e9, 0, 0);
  }

  // ---------- model & impostor ----------
  async build() {
    for (const a of ARCH) {
      const o = JSON.parse(JSON.stringify(TreePreset[a.base]));
      a.mod(o); lighten(o);
      const t = new Tree(); t.loadFromJson(o);
      const bb = new THREE.Box3().setFromObject(t);
      const H = bb.max.y - bb.min.y, W = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
      const cx = (bb.max.x + bb.min.x) / 2, cz = (bb.max.z + bb.min.z) / 2;
      // normalisasi: tinggi 1, dasar di y=0, batang di tengah
      for (const m of [t.branchesMesh, t.leavesMesh]) { m.geometry.translate(-cx, -bb.min.y, -cz); m.geometry.scale(1 / H, 1 / H, 1 / H); m.geometry.computeBoundingSphere(); }
      const ob = t.branchesMesh.material, ol = t.leavesMesh.material;
      // material sendiri: mendukung instancing (shader angin bawaan tidak) dan lebih ringan
      const bMat = new THREE.MeshLambertMaterial({ map: ob.map, color: ob.color });
      const lMat = new THREE.MeshLambertMaterial({ map: ol.map, color: ol.color, alphaTest: 0.5, side: THREE.DoubleSide });
      const tris = (t.branchesMesh.geometry.index.count + t.leavesMesh.geometry.index.count) / 3;
      this.models.push({ arch: a, tree: t, aspect: W / H, tris, bGeo: t.branchesMesh.geometry, bMat, lGeo: t.leavesMesh.geometry, lMat });
    }
    await this.waitTextures();
    this.makeImpostors();
    for (const m of this.models) {
      const b = new THREE.InstancedMesh(m.bGeo, m.bMat, this.CAP0), l = new THREE.InstancedMesh(m.lGeo, m.lMat, this.CAP0);
      for (const im of [b, l]) { im.count = 0; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; this.scene.add(im); }
      this.near.push({ b, l });
    }
    this.ready = true;
  }
  async waitTextures() {
    const texs = [];
    for (const m of this.models) for (const mat of [m.bMat, m.lMat]) for (const k of ['map', 'normalMap', 'aoMap']) if (mat[k]) texs.push(mat[k]);
    const t0 = performance.now();
    while (performance.now() - t0 < 8000) {
      if (texs.every(t => t.image && (t.image.complete === undefined || t.image.complete) && (t.image.width || t.image.naturalWidth))) break;
      await new Promise(r => setTimeout(r, 50));
    }
  }
  makeImpostors() {
    const N = this.models.length, S = 256;
    const rt = new THREE.WebGLRenderTarget(S * N, S, { samples: 4 });
    rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight('#f2f7ff', '#6a7552', 2.6));
    const d = new THREE.DirectionalLight('#fff4e0', 2.4); d.position.set(0.4, 1, 1.2); sc.add(d);
    const r = this.renderer, oldClear = r.getClearColor(new THREE.Color()), oldA = r.getClearAlpha(), oldTM = r.toneMapping;
    r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear();
    this.models.forEach((m, i) => {
      const g = new THREE.Group(); g.add(new THREE.Mesh(m.bGeo, m.bMat), new THREE.Mesh(m.lGeo, m.lMat)); sc.add(g);
      const half = Math.max(0.5, m.aspect / 2) * 1.04;
      const cam = new THREE.OrthographicCamera(-half, half, 1.02, -0.02, -10, 10); cam.position.set(0, 0, 3); cam.lookAt(0, 0, 0);
      m.impW = half * 2; m.impH = 1.04;
      r.setViewport(i * S, 0, S, S); r.setScissor(i * S, 0, S, S); r.setScissorTest(true);
      r.render(sc, cam); sc.remove(g);
    });
    r.setScissorTest(false); r.setRenderTarget(null); r.setClearColor(oldClear, oldA); r.toneMapping = oldTM;
    r.setViewport(0, 0, r.domElement.width / r.getPixelRatio(), r.domElement.height / r.getPixelRatio());
    // geometri silang (2 bidang) dengan atribut arketipe per instance
    const p1 = new THREE.PlaneGeometry(1, 1); p1.translate(0, 0.5, 0);
    const p2 = p1.clone(); p2.rotateY(Math.PI / 2);
    const g = mergeGeoms([p1, p2]);
    const arch = new THREE.InstancedBufferAttribute(new Float32Array(this.CAP1), 1); g.setAttribute('aArch', arch);
    const mat = new THREE.MeshLambertMaterial({ map: rt.texture, alphaTest: 0.42, side: THREE.DoubleSide, color: new THREE.Color(1.55, 1.6, 1.5) });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'attribute float aArch;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv.x = (vMapUv.x + aArch) / ${N}.0;`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);');
    };
    const im = new THREE.InstancedMesh(g, mat, this.CAP1); im.count = 0; im.frustumCulled = false; im.castShadow = true; im.receiveShadow = false;
    im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: rt.texture, alphaTest: 0.42 });
    im.customDepthMaterial.onBeforeCompile = mat.onBeforeCompile;
    this.scene.add(im); this.imp = im; this.impArch = arch; this.atlas = rt;
  }

  // ---------- titik pohon ----------
  // fitur: [{rings:[[ [E,N],... ], ...]}] dalam UTM; toWorld(E,N)->[x,z]
  plantInPolygons(features, toWorld, spacing = 4, label = 'ilustrasi', roads = null) {
    if (!features.length) { this.n = 0; return 0; }
    let minx = 1e18, miny = 1e18, maxx = -1e18, maxy = -1e18;
    for (const f of features) for (const r of f.rings) for (const [x, y] of r) { if (x < minx) minx = x; if (y < miny) miny = y; if (x > maxx) maxx = x; if (y > maxy) maxy = y; }
    const cols = Math.ceil((maxx - minx) / spacing), rows = Math.ceil((maxy - miny) / spacing);
    const c = document.createElement('canvas'); c.width = cols; c.height = rows; const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    for (const f of features) { ctx.beginPath(); for (const r of f.rings) r.forEach(([x, y], i) => { const u = (x - minx) / spacing, v = (maxy - y) / spacing; i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); }); ctx.fill('evenodd'); }
    if (roads) { // kosongkan badan jalan
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const r of roads) { ctx.lineWidth = (r.w + 4) / spacing; ctx.beginPath(); for (let i = 0; i < r.P.length; i += 2) { const u = (r.P[i] - minx) / spacing, v = (maxy - r.P[i + 1]) / spacing; i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); } ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
    }
    const px = ctx.getImageData(0, 0, cols, rows).data;
    let cnt = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 127) cnt++;
    const D = new Float32Array(cnt * 6); // x, z, h, arch, rot, seed
    const wsum = ARCH.reduce((s, a) => s + a.w, 0);
    let k = 0, id = 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++, id++) {
      if (px[id * 4 + 3] <= 127) continue;
      const r1 = hash1(id * 7 + 1), r2 = hash1(id * 7 + 2), r3 = hash1(id * 7 + 3), r4 = hash1(id * 7 + 4), r5 = hash1(id * 7 + 5);
      const E = minx + (i + 0.5 + (r1 - 0.5) * 0.35) * spacing, N = maxy - (j + 0.5 + (r2 - 0.5) * 0.35) * spacing;
      const [x, z] = toWorld(E, N);
      let a = 0, acc = r3 * wsum; while (a < ARCH.length - 1 && acc > ARCH[a].w) { acc -= ARCH[a].w; a++; }
      const h = ARCH[a].key === 'semak' ? 0.8 + r4 * 2.2 : 2 + Math.pow(r4, 1.6) * 11;
      D[k++] = x; D[k++] = z; D[k++] = h; D[k++] = a; D[k++] = r5 * Math.PI * 2; D[k++] = r1;
    }
    this.data = D; this.n = cnt; this.label = label; this.spacing = spacing;
    // bin spasial 64 m
    const B = 64; let bx0 = 1e18, bz0 = 1e18, bx1 = -1e18, bz1 = -1e18;
    for (let i = 0; i < cnt; i++) { const x = D[i * 6], z = D[i * 6 + 1]; if (x < bx0) bx0 = x; if (z < bz0) bz0 = z; if (x > bx1) bx1 = x; if (z > bz1) bz1 = z; }
    const nbx = Math.floor((bx1 - bx0) / B) + 1, nbz = Math.floor((bz1 - bz0) / B) + 1;
    const start = new Uint32Array(nbx * nbz + 1), cell = new Uint32Array(cnt);
    for (let i = 0; i < cnt; i++) { const b = Math.floor((D[i * 6 + 1] - bz0) / B) * nbx + Math.floor((D[i * 6] - bx0) / B); cell[i] = b; start[b + 1]++; }
    for (let b = 0; b < nbx * nbz; b++) start[b + 1] += start[b];
    const idx = new Uint32Array(cnt), fill = start.slice(0, nbx * nbz);
    for (let i = 0; i < cnt; i++) idx[fill[cell[i]]++] = i;
    this.bins = { B, bx0, bz0, nbx, nbz, start, idx };
    this.last.set(1e9, 0, 0);
    return cnt;
  }

  setVisible(v) { this.visible = v; if (!this.ready) return; this.imp.visible = v; for (const n of this.near) { n.b.visible = v; n.l.visible = v; } }

  // ---------- pembaruan per posisi kamera ----------
  update(cam, flying, force = false) {
    if (!this.ready || !this.n || !this.visible) return;
    if (!force && cam.distanceToSquared(this.last) < 4) return;
    this.last.copy(cam);
    const D = this.data, bn = this.bins, hAt = this.hAt;
    const alt = Math.max(0, cam.y - hAt(cam.x, cam.z));
    const R0 = flying ? Math.max(0, this.R0 - alt * 0.6) : this.R0, R1 = this.R1 + alt * 1.5;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    const nearCnt = this.near.map(() => 0); let ic = 0;
    const b0 = Math.max(0, Math.floor((cam.x - R1 - bn.bx0) / bn.B)), b1 = Math.min(bn.nbx - 1, Math.floor((cam.x + R1 - bn.bx0) / bn.B));
    const c0 = Math.max(0, Math.floor((cam.z - R1 - bn.bz0) / bn.B)), c1 = Math.min(bn.nbz - 1, Math.floor((cam.z + R1 - bn.bz0) / bn.B));
    const thinFrom = R1 * 0.45;
    for (let bz = c0; bz <= c1; bz++) for (let bx = b0; bx <= b1; bx++) {
      const b = bz * bn.nbx + bx;
      for (let q = bn.start[b]; q < bn.start[b + 1]; q++) {
        const i = bn.idx[q], o = i * 6, x = D[o], z = D[o + 1];
        const dx = x - cam.x, dz = z - cam.z, d = Math.sqrt(dx * dx + dz * dz);
        if (d > R1) continue;
        if (d > thinFrom && D[o + 5] < (d - thinFrom) / (R1 - thinFrom) * 0.7) continue;
        const h = D[o + 2], a = D[o + 3] | 0, y = hAt(x, z) - 0.05;
        Q.setFromAxisAngle(Y, D[o + 4]); P.set(x, y, z);
        if (d < R0 && nearCnt[a] < this.lim0) {
          S.set(h, h, h); M.compose(P, Q, S);
          const n = this.near[a]; n.b.setMatrixAt(nearCnt[a], M); n.l.setMatrixAt(nearCnt[a], M); nearCnt[a]++;
        } else if (ic < this.lim1) {
          const m = this.models[a]; S.set(h * m.impW, h * m.impH, h * m.impW); M.compose(P, Q, S);
          this.imp.setMatrixAt(ic, M); this.impArch.array[ic] = a; ic++;
        }
      }
    }
    this.near.forEach((n, a) => { n.b.count = n.l.count = nearCnt[a]; n.b.instanceMatrix.needsUpdate = n.l.instanceMatrix.needsUpdate = true; });
    this.imp.count = ic; this.imp.instanceMatrix.needsUpdate = true; this.impArch.needsUpdate = true;
    this.stats = { near: nearCnt.reduce((s, v) => s + v, 0), imp: ic };
  }
  tick() {}
  // dorong posisi keluar dari batang pohon terdekat (tabrakan sederhana)
  collide(x, z) {
    if (!this.n || !this.visible) return [x, z];
    const bn = this.bins, D = this.data, bx = Math.floor((x - bn.bx0) / bn.B), bz = Math.floor((z - bn.bz0) / bn.B);
    for (let cz = bz - 1; cz <= bz + 1; cz++) for (let cx = bx - 1; cx <= bx + 1; cx++) {
      if (cx < 0 || cz < 0 || cx >= bn.nbx || cz >= bn.nbz) continue;
      const b = cz * bn.nbx + cx;
      for (let q = bn.start[b]; q < bn.start[b + 1]; q++) {
        const o = bn.idx[q] * 6; if (D[o + 2] < 2.5) continue;
        const rr = 0.25 + D[o + 2] * 0.02, dx = x - D[o], dz = z - D[o + 1], d = Math.hypot(dx, dz);
        if (d < rr && d > 1e-4) { x = D[o] + dx / d * rr; z = D[o + 1] + dz / d * rr; }
      }
    }
    return [x, z];
  }
}

function mergeGeoms(gs) {
  const pos = [], nor = [], uv = [], idx = []; let off = 0;
  for (const g of gs) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u.getX(i), u.getY(i)); }
    for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off);
    off += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
