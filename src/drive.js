// Login Google + baca data dari Google Drive (folder "3D Maker Prediction").
import { fromCustomClient, BaseClient, BaseResponse } from 'geotiff';
import { parseShp, parseDbf } from 'shpjs';
import proj4 from 'proj4';

export const CLIENT_ID = '832986581030-aj4s2ngjclpu0q00kf2pndb6fr3jjl2a.apps.googleusercontent.com';
export const ROOT_NAME = '3D Maker Prediction';
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const API = 'https://www.googleapis.com/drive/v3';
const FOLDER = 'application/vnd.google-apps.folder';
const UTM50 = '+proj=utm +zone=50 +datum=WGS84 +units=m +no_defs';

export const auth = { token: null, exp: 0, headers: {}, client: null, user: null, onExpired: null };

function loadGis() {
  return new Promise((res, rej) => {
    if (window.google && google.accounts && google.accounts.oauth2) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(new Error('Layanan login Google tidak bisa dimuat (cek internet)'));
    document.head.appendChild(s);
  });
}
export async function preloadGis() { try { await loadGis(); } catch (_) { } }
export function signIn(prompt = '') {
  return new Promise(async (res, rej) => {
    try { await loadGis(); } catch (e) { return rej(e); }
    if (!auth.client) auth.client = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: SCOPE, callback: () => { } });
    auth.client.callback = (r) => {
      if (r.error) return rej(new Error(r.error_description || r.error));
      auth.token = r.access_token; auth.exp = Date.now() + (Number(r.expires_in || 3600) - 60) * 1000;
      auth.headers.Authorization = 'Bearer ' + r.access_token;
      res(r);
    };
    auth.client.error_callback = (e) => rej(new Error(e && e.type === 'popup_closed' ? 'Jendela login ditutup' : (e && (e.message || e.type)) || 'Login gagal'));
    auth.client.requestAccessToken({ prompt });
  });
}
export const tokenValid = () => auth.token && Date.now() < auth.exp;
function expired() { if (auth.onExpired) auth.onExpired(); }

async function api(path, params = {}) {
  const u = new URL(API + path);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: auth.headers });
  if (r.status === 401) { expired(); throw new Error('Sesi login habis'); }
  if (!r.ok) { let m = r.status + ''; try { m = (await r.json()).error.message; } catch (_) { } throw new Error('Drive: ' + m); }
  return r.json();
}
export async function whoAmI() { const j = await api('/about', { fields: 'user(displayName,emailAddress)' }); auth.user = j.user; return j.user; }
export async function list(q) {
  const out = []; let tok;
  do {
    const j = await api('/files', { q, pageToken: tok, pageSize: 1000, supportsAllDrives: true, includeItemsFromAllDrives: true, fields: 'nextPageToken,files(id,name,mimeType,size,modifiedTime)' });
    out.push(...j.files); tok = j.nextPageToken;
  } while (tok);
  return out;
}
export const children = (id) => list(`'${id}' in parents and trashed=false`);
export async function getBytes(f) {
  const r = await fetch(`${API}/files/${f.id}?alt=media&supportsAllDrives=true`, { headers: auth.headers });
  if (r.status === 401) { expired(); throw new Error('Sesi login habis'); }
  if (!r.ok) throw new Error(`Gagal mengunduh ${f.name} (${r.status})`);
  return r.arrayBuffer();
}

// ---------- struktur folder ----------
export const SITE_RE = /^(BMO\s?1|BMO\s?2|GMO|LMO|SMO)$/i;
export async function findRoot() {
  const roots = await list(`name='${ROOT_NAME}' and mimeType='${FOLDER}' and trashed=false`);
  if (!roots.length) throw new Error(`Folder "${ROOT_NAME}" tidak ditemukan di Drive akun ini. Minta pemilik data membagikan folder tersebut.`);
  let best = null;
  for (const r of roots) {
    const kids = await children(r.id);
    const sites = kids.filter(k => k.mimeType === FOLDER && SITE_RE.test(k.name));
    if (sites.length && (!best || sites.length > best.sites.length)) best = { root: r, kids, sites };
  }
  if (!best) throw new Error(`Folder "${ROOT_NAME}" ditemukan, tapi tidak berisi folder site (BMO1, BMO2, GMO, LMO, SMO).`);
  best.sites.sort((a, b) => a.name.localeCompare(b.name));
  return best;
}
// isi satu site: daftar file per subfolder (00_dasar, 02_jamrek, ...)
export async function siteFiles(site) {
  const subs = (await children(site.id)).filter(k => k.mimeType === FOLDER);
  const out = {};
  await Promise.all(subs.map(async s => { out[s.name] = (await children(s.id)).filter(f => f.mimeType !== FOLDER); }));
  return out;
}

// ---------- GeoTIFF lewat Range request ----------
class DriveResponse extends BaseResponse {
  constructor(r, cr) { super(); this.r = r; this.cr = cr; }
  get status() { return this.r.status; }
  getHeader(name) {
    const n = name.toLowerCase(), v = this.r.headers.get(n);
    if (n === 'content-range') return v || this.cr;
    if (n === 'content-type') return v || 'application/octet-stream';
    return v || undefined;
  }
  async getData() { return this.r.arrayBuffer(); }
}
class DriveClient extends BaseClient {
  constructor(f) { super(`${API}/files/${f.id}?alt=media&supportsAllDrives=true`); this.size = Number(f.size || 0); }
  async request({ headers = {}, signal } = {}) {
    const r = await fetch(this.url, { headers: { ...headers, ...auth.headers }, signal });
    if (r.status === 401) expired();
    let cr;
    const m = /bytes=(\d+)-(\d+)/.exec(headers.Range || headers.range || '');
    if (m && r.status === 206 && this.size) cr = `bytes ${m[1]}-${Math.min(+m[2], this.size - 1)}/${this.size}`;
    return new DriveResponse(r, cr);
  }
}
export function tiffFromDrive(f) { return fromCustomClient(new DriveClient(f), { blockSize: 128 * 1024, cacheSize: 300 }); }

// ---------- Shapefile ----------
// kelompokkan file per nama dasar: {base: {shp, dbf, prj, cpg}}
export function groupShp(files) {
  const g = {};
  for (const f of files) {
    const m = /^(.*)\.(shp|dbf|prj|cpg)$/i.exec(f.name); if (!m) continue;
    (g[m[1]] = g[m[1]] || {})[m[2].toLowerCase()] = f;
  }
  return Object.entries(g).filter(([, v]) => v.shp).map(([base, v]) => ({ base, ...v }));
}
function makeTransform(prjText) {
  if (!prjText) return null; // anggap sudah UTM 50N
  const t = prjText.toUpperCase();
  if (t.includes('PROJCS') && /UTM[_ ]ZONE[_ ]50N|ZONE 50N/.test(t)) return null;
  try { const p = proj4(prjText, UTM50); return (c) => p.forward(c); } catch (_) { return null; }
}
function mapCoords(g, fn) {
  const m = (c) => typeof c[0] === 'number' ? fn(c) : c.map(m);
  return { ...g, coordinates: m(g.coordinates) };
}
const sane = (g) => { let ok = true; const chk = (c) => { if (typeof c[0] === 'number') { if (!(Math.abs(c[0]) < 1e8 && Math.abs(c[1]) < 1e8)) ok = false; } else c.forEach(chk); }; chk(g.coordinates); return ok; };
// baca satu set shapefile (dari Drive file atau File lokal) -> fitur GeoJSON dalam UTM 50N
export async function readShp(set, read = getBytes) {
  const [shp, dbf, prj, cpg] = await Promise.all([set.shp, set.dbf, set.prj, set.cpg].map(f => f ? read(f) : null));
  const prjText = prj ? new TextDecoder().decode(prj) : null;
  const geoms = parseShp(shp);
  const props = dbf ? parseDbf(dbf, cpg ? new TextDecoder().decode(cpg) : undefined) : [];
  const tf = makeTransform(prjText);
  const feats = [];
  geoms.forEach((g, i) => {
    if (!g || !g.coordinates) return;
    let gg = { type: g.type, coordinates: g.coordinates };
    gg = mapCoords(gg, c => [c[0], c[1]]);
    if (tf) gg = mapCoords(gg, tf);
    if (!sane(gg)) return;
    feats.push({ geometry: gg, properties: props[i] || {} });
  });
  return { name: set.base, feats, crsNote: prjText ? (tf ? 'diubah ke UTM 50N' : 'UTM 50N') : 'tanpa .prj (dianggap UTM 50N)' };
}
// awalan periode dari nama file: 2612_..., 2017_2024_...
export function periodOf(name) {
  let m = /^(\d{4})_(\d{4})/.exec(name); if (m) return { key: m[1] + '-' + m[2], label: `${m[1]}–${m[2]}`, sort: +m[2] * 100 + 12 };
  m = /^(\d{2})(\d{2})[_\s-]/.exec(name); if (m && +m[2] >= 1 && +m[2] <= 12) { const y = 2000 + +m[1]; return { key: m[1] + m[2], label: `${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][+m[2] - 1]} ${y}`, sort: y * 100 + +m[2] }; }
  return { key: name, label: name, sort: 0 };
}
