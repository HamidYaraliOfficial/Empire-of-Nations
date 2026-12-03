// Builds the static world dataset (run once; output is committed to assets/www/data).
// Source geometry: Natural Earth via the "world-atlas" npm package (public domain).
// Provinces are PROCEDURAL subdivisions (k-means inside each country) - not official admin borders.
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const topo = require('topojson-client'); const atlas = require('world-atlas/countries-50m.json');
const W = 2400, H = 1200, N = W * H, PXPER = 800, MAXPROV = 60;
const out = path.resolve('assets/www/data'); fs.mkdirSync(out, {recursive: true});
const rngf = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = rngf(20251);
const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H;
const LON = x => x / W * 360 - 180, LAT = y => 90 - y / H * 180;

// ---------- 1. rasterize countries ----------
const SKIP = new Set(['Antarctica', 'Fr. S. Antarctic Lands', 'Heard I. and McDonald Is.', 'Siachen Glacier', 'Indian Ocean Ter.', 'Ashmore and Cartier Is.', 'S. Geo. and the Is.', 'Br. Indian Ocean Ter.']);
const MERGE = {'Somaliland': 'Somalia', 'N. Cyprus': 'Cyprus', 'Macedonia': 'North Macedonia'};
const feats = topo.feature(atlas, atlas.objects.countries).features.filter(f => !SKIP.has(f.properties.name));
const cid = new Int16Array(N); const names = []; const nameIdx = {};
function idxOf(nm) { nm = MERGE[nm] || nm; if (!(nm in nameIdx)) { nameIdx[nm] = names.length; names.push(nm); } return nameIdx[nm]; }
for (const f of feats) {
  const ci = idxOf(f.properties.name) + 1; const rows = new Map();
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) for (const ring of poly) {
    const xs = []; let off = 0; for (let i = 0; i < ring.length; i++) { if (i) { const d = ring[i][0] - ring[i - 1][0]; if (d > 180) off -= W; else if (d < -180) off += W; } xs.push(X(ring[i][0]) + off); }
    for (let i = 0; i < ring.length - 1; i++) {
      let [x1, y1] = [xs[i], Y(ring[i][1])], [x2, y2] = [xs[i + 1], Y(ring[i + 1][1])];
      if (y1 === y2) continue; if (y1 > y2) { [x1, x2] = [x2, x1]; [y1, y2] = [y2, y1]; }
      for (let y = Math.max(0, Math.ceil(y1 - 0.5)); y <= Math.min(H - 1, Math.ceil(y2 - 0.5) - 1); y++) {
        const x = x1 + (x2 - x1) * ((y + 0.5 - y1) / (y2 - y1)); let a = rows.get(y); if (!a) rows.set(y, a = []); a.push(x);
      }
    }
  }
  for (const [y, a] of rows) { a.sort((p, q) => p - q); for (let k = 0; k + 1 < a.length; k += 2) { const s0 = Math.ceil(a[k] - 0.5), e0 = Math.ceil(a[k + 1] - 0.5) - 1; if (e0 - s0 > W) continue; for (let x = s0; x <= e0; x++) cid[y * W + ((x % W) + W) % W] = ci; } }
}
console.log('countries raster', names.length);

// ---------- 2. terrain / height ----------
const hash2 = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const sm = t => t * t * (3 - 2 * t);
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
const fbm = (x, y) => (vnoise(x, y) * .5 + vnoise(x * 2.1, y * 2.1) * .25 + vnoise(x * 4.3, y * 4.3) * .125 + vnoise(x * 8.7, y * 8.7) * .0625) / .9375;
const RANGES = [ // [points lon/lat], width(deg), amplitude
  [[[72, 35.5], [78, 33], [84, 28.5], [90, 28], [96, 28.5], [98, 27]], 2.2, .95], [[[68, 36], [72, 36], [76, 36.5]], 1.8, .8], [[[70, 40], [78, 42], [85, 43], [92, 43]], 2, .7],
  [[[85, 49], [92, 50], [98, 50]], 1.5, .55], [[[59, 52], [60, 58], [62, 64], [66, 68]], 1, .45], [[[38, 44], [44, 42.5], [49, 41]], 1.2, .75], [[[6, 44.5], [8, 46], [11, 46.5], [14, 47]], 1.4, .8],
  [[[-2, 43], [3, 42.6]], .8, .6], [[[19, 49], [23, 48], [25, 46], [23, 45.3]], 1.2, .5], [[[14, 45.5], [19, 43], [21, 41]], 1.2, .5], [[[-9, 31], [-4, 33], [2, 35], [8, 35.5]], 1.4, .6],
  [[[36, 12], [39, 9], [40, 6]], 2.2, .6], [[[28, -30], [30, -27]], 1.5, .5], [[[44, 37], [48, 33], [52, 30], [57, 27]], 1.5, .65], [[[49, 37], [54, 36.5], [58, 37]], 1, .6],
  [[[-72, -54], [-71, -45], [-71, -35], [-70, -25], [-69, -18], [-72, -12], [-77, -5], [-78, 0], [-76, 5], [-72, 9]], 2, .9], [[[-150, 62], [-135, 58], [-125, 53], [-115, 48], [-110, 42], [-106, 36], [-106, 32]], 2.6, .8],
  [[[-122, 48], [-121, 42], [-119, 37]], 1.2, .6], [[[-84, 34], [-80, 37], [-77, 40], [-72, 44]], 1.5, .4], [[[-108, 29], [-105, 24], [-101, 20], [-97, 18]], 1.6, .6], [[[6, 59], [9, 62], [14, 65], [20, 68]], 1.6, .55],
  [[[145, -16], [148, -24], [150, -33], [147, -37]], 1.3, .35], [[[168, -46], [171, -43.5]], .8, .7], [[[137, 36], [139, 38]], .8, .5], [[[30, 37], [36, 37.5], [42, 38.5]], 1.2, .6], [[[100, 24], [102, 30], [103, 34]], 1.8, .7],
  [[[96, 52], [104, 51.5]], 1.2, .5], [[[128, 66], [134, 62]], 1.5, .5], [[[36, 28], [39, 22], [43, 16]], 1.5, .45], [[[96, 5], [102, -2], [106, -6]], 1, .5], [[[134, -3], [142, -5.5], [150, -6.5]], 1.2, .65], [[[-152, 63], [-145, 62]], 1.5, .8]];
const BLOBS = [[88, 33, 12, 4, .6], [36, -3, 3, 3, .5], [-105, 40, 4, 6, .35], [47, 5, 3, 3, .3], [-100, 20, 5, 3, .45], [78, 12, 4, 6, .22]];
const ell = (lo, la, cx, cy, rx, ry, n) => ((lo - cx) / rx) ** 2 + ((la - cy) / ry) ** 2 < 1 + n;
function segD(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); const qx = ax + t * dx - px, qy = ay + t * dy - py; return qx * qx + qy * qy; }
const terr = new Uint8Array(N), hgt = new Uint8Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x; if (!cid[i]) continue; const lo = LON(x), la = LAT(y); const n1 = fbm(x / 60, y / 60), n2 = fbm(x / 25 + 50, y / 25 + 90), nb = (n2 - .5) * .5;
  let r = 0; for (const [pts, w, a] of RANGES) { let md = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const d = segD(lo, la, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]); if (d < md) md = d; } const v = a * Math.exp(-md / (w * w)); if (v > r) r = v; }
  for (const [cx, cy, rx, ry, a] of BLOBS) { const d = ((lo - cx) / rx) ** 2 + ((la - cy) / ry) ** 2; const v = a * Math.exp(-d); if (v > r) r = v; }
  let h = Math.min(1, .2 + .18 * n1 + r * (.7 + .3 * n2) + Math.abs(la) / 90 * .04); hgt[i] = h * 255 | 0;
  const nz = nb; let c = 1; const al = Math.abs(la);
  const inGreen = lo > -75 && lo < -10 && la > 59;
  if (al > 66 + nz * 6 || inGreen) c = 5;
  else if (h > .62 + nz * .1) c = 4;
  else if (ell(lo, la, 5, 23, 30, 7.5, nz) || ell(lo, la, 46, 23, 12, 7, nz) || ell(lo, la, 58, 38, 8, 3, nz) || ell(lo, la, 83, 39, 5, 2.5, nz) || ell(lo, la, 104, 42.5, 10, 3, nz) || ell(lo, la, 71, 27, 4, 3, nz) || ell(lo, la, 20, -24, 9, 6, nz) || ell(lo, la, 133, -25, 14, 6.5, nz) || ell(lo, la, -70, -23, 2, 5, nz) || ell(lo, la, -113, 35, 7, 5, nz) || ell(lo, la, 45, 7, 4, 4, nz) || ell(lo, la, 52, 31, 7, 4, nz) || ell(lo, la, 40, 33, 6, 3, nz)) c = 3;
  else if (ell(lo, la, -62, -4, 14, 8, nz) || ell(lo, la, 21, 0, 9, 6, nz) || ell(lo, la, 105, 10, 12, 9, nz) || (la > -11 && la < 8 && lo > 95 && lo < 155) || ell(lo, la, -5, 6, 8, 3, nz) || (la > 8 && la < 18 && lo > -92 && lo < -77) || ell(lo, la, 48, -18, 2, 5, nz) || ell(lo, la, 92, 25, 4, 3, nz)) c = 6;
  else if (ell(lo, la, -69, -42, 4, 6, nz) || ell(lo, la, 65, 49, 22, 5, nz) || ell(lo, la, 105, 47, 12, 4, nz) || ell(lo, la, -100, 42, 7, 7, nz) || (la > 11 && la < 17 && lo > -17 && lo < 40) || ell(lo, la, 40, 0, 6, 6, nz) || ell(lo, la, 25, -14, 12, 5, nz) || ell(lo, la, 30, 48, 12, 3, nz)) c = 7;
  else if ((al > 49 && al < 67 && !(lo > -10 && lo < 30 && al < 56)) || (lo > -95 && lo < -65 && la > 30 && la < 48 && n1 > .45) || (lo > 100 && lo < 145 && la > 24 && la < 48 && n1 > .45) || (lo > -10 && lo < 40 && la > 44 && la < 60 && n1 > .5) || (la < -36 && lo < -65) || ((lo > 166) && la < -37) || (n1 > .62 && al < 40)) c = 2;
  terr[i] = c;
}
// ---------- 3. connected components, provinces (k-means inside each country) ----------
const comp = new Int32Array(N).fill(-1); const compInfo = []; const q = new Int32Array(N);
for (let s = 0; s < N; s++) {
  if (!cid[s] || comp[s] >= 0) continue; const id = compInfo.length; let qh = 0, qt = 0; q[qt++] = s; comp[s] = id; const px = [];
  while (qh < qt) { const p = q[qh++]; px.push(p); const x = p % W; const nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p >= W ? p - W : -1, p < N - W ? p + W : -1]; for (const m of nb) if (m >= 0 && cid[m] === cid[s] && comp[m] < 0) { comp[m] = id; q[qt++] = m; } }
  compInfo.push({c: cid[s], px: Int32Array.from(px)});
}
const prov = new Uint16Array(N); const P = []; // province records
const byC = names.map(() => []); compInfo.forEach(ci => byC[ci.c - 1].push(ci));
const cosl = y => Math.max(.25, Math.cos(LAT(y) * Math.PI / 180));
for (let c = 0; c < names.length; c++) {
  const comps = byC[c].sort((a, b) => b.px.length - a.px.length); const total = comps.reduce((s, k) => s + k.px.length, 0); if (total < 6) continue;
  const K = Math.max(1, Math.min(MAXPROV, Math.round(total / PXPER)));
  const big = comps.filter(k => k.px.length >= 40); if (!big.length) big.push(comps[0]); const bigTot = big.reduce((s, k) => s + k.px.length, 0);
  let alloc = big.map(k => Math.max(1, Math.round(K * k.px.length / bigTot))); const seeds = []; // seeds: {pid, x, y}
  big.forEach((k, bi) => {
    const n = k.px.length, kk = Math.min(alloc[bi], Math.max(1, Math.floor(n / 25))); const step = Math.max(1, Math.floor(n / 3000)); const S = []; for (let j = 0; j < n; j += step) S.push(k.px[j]);
    const cs = []; cs.push(S[Math.floor(rnd() * S.length)]);
    while (cs.length < kk) { let best = -1, bd = -1; for (const p of S) { let md = 1e18; for (const s of cs) { const dx = (p % W - s % W) * cosl(p / W | 0), dy = (p / W | 0) - (s / W | 0); const d = dx * dx + dy * dy; if (d < md) md = d; } if (md > bd) { bd = md; best = p; } } cs.push(best); }
    let ctr = cs.map(p => [p % W, p / W | 0]);
    for (let it = 0; it < 6; it++) { const sx = ctr.map(() => 0), sy = ctr.map(() => 0), cn = ctr.map(() => 0); for (const p of S) { const px_ = p % W, py_ = p / W | 0, cf = cosl(py_); let bj = 0, bd = 1e18; for (let j = 0; j < ctr.length; j++) { const dx = (px_ - ctr[j][0]) * cf, dy = py_ - ctr[j][1]; const d = dx * dx + dy * dy; if (d < bd) { bd = d; bj = j; } } sx[bj] += px_; sy[bj] += py_; cn[bj]++; } ctr = ctr.map((c0, j) => cn[j] ? [sx[j] / cn[j], sy[j] / cn[j]] : c0); }
    ctr.forEach(cc => { P.push({c, x: cc[0], y: cc[1], comp: bi}); seeds.push(P.length); });
    for (let a = 0; a < n; a++) { const p = k.px[a]; const px_ = p % W, py_ = p / W | 0, cf = cosl(py_); let bj = 0, bd = 1e18; for (let j = 0; j < ctr.length; j++) { const dx = (px_ - ctr[j][0]) * cf, dy = py_ - ctr[j][1]; const d = dx * dx + dy * dy; if (d < bd) { bd = d; bj = j; } } prov[p] = seeds[seeds.length - ctr.length + bj]; }
  });
  const bigSet = new Set(big);
  for (const k of comps) { if (bigSet.has(k)) continue; // tiny islands: join nearest province of same country
    const mine = seeds.map(id => P[id - 1]); const p0 = k.px[0]; const x0 = p0 % W, y0 = p0 / W | 0; let bj = 0, bd = 1e18; mine.forEach((m, j) => { const d = (m.x - x0) ** 2 + (m.y - y0) ** 2; if (d < bd) { bd = d; bj = j; } }); for (const p of k.px) prov[p] = seeds[bj]; }
}
console.log('provinces', P.length);
// ---------- 4. province stats ----------
const nP = P.length; const st = P.map(() => ({n: 0, sx: 0, sy: 0, x0: W, y0: H, x1: 0, y1: 0, ter: new Uint32Array(8), hs: 0, coast: 0}));
for (let i = 0; i < N; i++) { const id = prov[i]; if (!id) continue; const s = st[id - 1], x = i % W, y = i / W | 0; s.n++; s.sx += x; s.sy += y; if (x < s.x0) s.x0 = x; if (x > s.x1) s.x1 = x; if (y < s.y0) s.y0 = y; if (y > s.y1) s.y1 = y; s.ter[terr[i]]++; s.hs += hgt[i]; }
// centroid snapped to an actual province pixel
P.forEach((p, k) => { const s = st[k]; const mx = s.sx / s.n, my = s.sy / s.n; let bi = -1, bd = 1e18; const step = Math.max(1, Math.floor(s.n / 4000)); let cnt = 0; for (let y = s.y0; y <= s.y1; y++) for (let x = s.x0; x <= s.x1; x++) { if (prov[y * W + x] !== k + 1) continue; if ((cnt++) % step) continue; const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; bi = y * W + x; } } p.cx = bi % W; p.cy = bi / W | 0; });
const adj = new Set(); const coastPt = P.map(() => ({d: 1e18, x: -1, y: -1}));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, a = prov[i]; if (!a) continue;
  if (x < W - 1) { const b = prov[i + 1]; if (b && b !== a) adj.add(Math.min(a, b) * 4096 + Math.max(a, b)); }
  if (y < H - 1) { const b = prov[i + W]; if (b && b !== a) adj.add(Math.min(a, b) * 4096 + Math.max(a, b)); }
  const oc = (x > 0 && !cid[i - 1]) || (x < W - 1 && !cid[i + 1]) || (y > 0 && !cid[i - W]) || (y < H - 1 && !cid[i + W]);
  if (oc) { const s = st[a - 1]; s.coast++; const d = (x - P[a - 1].cx) ** 2 + (y - P[a - 1].cy) ** 2; if (d < coastPt[a - 1].d) coastPt[a - 1] = {d, x, y}; }
}
const nb = P.map(() => []); for (const k of adj) { const a = k >> 12, b = k & 4095; nb[a - 1].push(b); nb[b - 1].push(a); }
// ---------- 5. sea links (connect islands/continents) ----------
const par = P.map((_, i) => i); const find = a => par[a] === a ? a : par[a] = find(par[a]); P.forEach((_, i) => nb[i].forEach(b => { par[find(i)] = find(b - 1); }));
const cand = []; const portIdx = P.map((_, i) => i).filter(i => coastPt[i].x >= 0);
const gd = (a, b) => { const dx = (coastPt[a].x - coastPt[b].x), dy = coastPt[a].y - coastPt[b].y; return Math.sqrt(dx * dx * .6 + dy * dy) * 360 / W; };
for (const a of portIdx) { const L = []; for (const b of portIdx) { if (a === b || find(a) === find(b)) continue; const d = gd(a, b); if (d < 22) L.push([d, a, b]); } L.sort((p, q) => p[0] - q[0]); cand.push(...L.slice(0, 3)); }
cand.sort((p, q) => p[0] - q[0]); const sea = []; const seaDeg = P.map(() => 0);
for (const [d, a, b] of cand) { const uni = find(a) !== find(b); if (uni || (d < 9 && seaDeg[a] < 2 && seaDeg[b] < 3)) { if (uni) par[find(a)] = find(b); sea.push([a + 1, b + 1]); seaDeg[a]++; seaDeg[b]++; } }
const roots = new Set(P.map((_, i) => find(i))); console.log('sea links', sea.length, 'remaining isolated groups', roots.size);
// ---------- 6. continents, capitals, resources ----------
const L = s => new Set(s.split(','));
const AF = L('Algeria,Angola,Benin,Botswana,Burkina Faso,Burundi,Cabo Verde,Cameroon,Central African Rep.,Chad,Comoros,Congo,Dem. Rep. Congo,Djibouti,Egypt,Eq. Guinea,Eritrea,eSwatini,Ethiopia,Gabon,Gambia,Ghana,Guinea,Guinea-Bissau,Côte d\'Ivoire,Kenya,Lesotho,Liberia,Libya,Madagascar,Malawi,Mali,Mauritania,Mauritius,Morocco,Mozambique,Namibia,Niger,Nigeria,Rwanda,São Tomé and Principe,Senegal,Seychelles,Sierra Leone,Somalia,South Africa,S. Sudan,Sudan,Tanzania,Togo,Tunisia,Uganda,W. Sahara,Zambia,Zimbabwe,Saint Helena');
const EU = L('Albania,Andorra,Austria,Belarus,Belgium,Bosnia and Herz.,Bulgaria,Croatia,Cyprus,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Ireland,Italy,Kosovo,Latvia,Liechtenstein,Lithuania,Luxembourg,Malta,Moldova,Monaco,Montenegro,Netherlands,North Macedonia,Norway,Poland,Portugal,Romania,Russia,San Marino,Serbia,Slovakia,Slovenia,Spain,Sweden,Switzerland,Ukraine,United Kingdom,Vatican,Jersey,Guernsey,Isle of Man,Faeroe Is.,Åland');
const OC = L('Australia,Fiji,Kiribati,Marshall Is.,Micronesia,Nauru,New Zealand,Palau,Papua New Guinea,Samoa,Solomon Is.,Tonga,Tuvalu,Vanuatu,Guam,N. Mariana Is.,American Samoa,Pitcairn Is.,Niue,Cook Is.,Fr. Polynesia,New Caledonia,Wallis and Futuna Is.,Norfolk Island');
const SA = L('Argentina,Bolivia,Brazil,Chile,Colombia,Ecuador,Guyana,Paraguay,Peru,Suriname,Uruguay,Venezuela,Falkland Is.');
const contOf = (n, lon) => AF.has(n) ? 'AF' : EU.has(n) ? 'EU' : OC.has(n) ? 'OC' : SA.has(n) ? 'SA' : lon < -30 ? 'NA' : 'AS';
const CAPS = `United States of America|Washington, D.C.|-77|38.9|واشینگتن;Canada|Ottawa|-75.7|45.4|اتاوا;Mexico|Mexico City|-99.1|19.4|مکزیکوسیتی;Brazil|Brasília|-47.9|-15.8|برازیلیا;Argentina|Buenos Aires|-58.4|-34.6|بوئنوس‌آیرس;Chile|Santiago|-70.7|-33.4|سانتیاگو;Peru|Lima|-77|-12|لیما;Colombia|Bogotá|-74.1|4.7|بوگوتا;Venezuela|Caracas|-66.9|10.5|کاراکاس;United Kingdom|London|-0.1|51.5|لندن;France|Paris|2.35|48.9|پاریس;Germany|Berlin|13.4|52.5|برلین;Spain|Madrid|-3.7|40.4|مادرید;Italy|Rome|12.5|41.9|رم;Poland|Warsaw|21|52.2|ورشو;Ukraine|Kyiv|30.5|50.4|کیف;Russia|Moscow|37.6|55.8|مسکو;Turkey|Ankara|32.9|39.9|آنکارا;Iran|Tehran|51.4|35.7|تهران;Iraq|Baghdad|44.4|33.3|بغداد;Saudi Arabia|Riyadh|46.7|24.7|ریاض;Israel|Jerusalem|35.2|31.8|اورشلیم;Egypt|Cairo|31.2|30|قاهره;Nigeria|Abuja|7.5|9.1|ابوجا;South Africa|Pretoria|28.2|-25.7|پرتوریا;Ethiopia|Addis Ababa|38.7|9|آدیس‌آبابا;Kenya|Nairobi|36.8|-1.3|نایروبی;Algeria|Algiers|3|36.8|الجزایر;Morocco|Rabat|-6.8|34|رباط;India|New Delhi|77.2|28.6|دهلی نو;Pakistan|Islamabad|73|33.7|اسلام‌آباد;China|Beijing|116.4|39.9|پکن;Japan|Tokyo|139.7|35.7|توکیو;South Korea|Seoul|127|37.6|سئول;North Korea|Pyongyang|125.8|39|پیونگ‌یانگ;Indonesia|Jakarta|106.8|-6.2|جاکارتا;Australia|Canberra|149.1|-35.3|کانبرا;New Zealand|Wellington|174.8|-41.3|ولینگتون;Kazakhstan|Astana|71.4|51.2|آستانه;Afghanistan|Kabul|69.2|34.5|کابل;Thailand|Bangkok|100.5|13.8|بانکوک;Vietnam|Hanoi|105.8|21|هانوی;Philippines|Manila|121|14.6|مانیل;Sweden|Stockholm|18.1|59.3|استکهلم;Norway|Oslo|10.7|59.9|اسلو;Finland|Helsinki|24.9|60.2|هلسینکی;Netherlands|Amsterdam|4.9|52.4|آمستردام;Greece|Athens|23.7|38|آتن;Syria|Damascus|36.3|33.5|دمشق;Libya|Tripoli|13.2|32.9|طرابلس;Sudan|Khartoum|32.5|15.6|خارطوم;DR Congo|Kinshasa|15.3|-4.3|کینشاسا;Dem. Rep. Congo|Kinshasa|15.3|-4.3|کینشاسا;Angola|Luanda|13.2|-8.8|لواندا;Tanzania|Dodoma|35.7|-6.2|دودوما;Cuba|Havana|-82.4|23.1|هاوانا;Mongolia|Ulaanbaatar|106.9|47.9|اولان‌باتور;Myanmar|Naypyidaw|96.1|19.8|نایپیداو;Bangladesh|Dhaka|90.4|23.8|داکا;Malaysia|Kuala Lumpur|101.7|3.1|کوالالامپور;Uzbekistan|Tashkent|69.2|41.3|تاشکند;Romania|Bucharest|26.1|44.4|بخارست;Portugal|Lisbon|-9.1|38.7|لیسبون;Austria|Vienna|16.4|48.2|وین;Switzerland|Bern|7.4|46.9|برن;Belgium|Brussels|4.4|50.8|بروکسل;Denmark|Copenhagen|12.6|55.7|کپنهاگ;Ireland|Dublin|-6.3|53.3|دوبلین;Czechia|Prague|14.4|50.1|پراگ;Hungary|Budapest|19|47.5|بوداپست;Belarus|Minsk|27.6|53.9|مینسک;Yemen|Sana'a|44.2|15.4|صنعا;Oman|Muscat|58.4|23.6|مسقط;United Arab Emirates|Abu Dhabi|54.4|24.5|ابوظبی;Qatar|Doha|51.5|25.3|دوحه;Jordan|Amman|35.9|31.9|عمان;Lebanon|Beirut|35.5|33.9|بیروت;Azerbaijan|Baku|49.9|40.4|باکو;Georgia|Tbilisi|44.8|41.7|تفلیس;Armenia|Yerevan|44.5|40.2|ایروان;Turkmenistan|Ashgabat|58.4|37.9|عشق‌آباد;Ghana|Accra|-0.2|5.6|آکرا;Senegal|Dakar|-17.4|14.7|داکار;Ecuador|Quito|-78.5|-0.2|کیتو;Bolivia|Sucre|-65.3|-19|سوکره;Uruguay|Montevideo|-56.2|-34.9|مونته‌ویدئو;Paraguay|Asunción|-57.6|-25.3|آسونسیون;Greenland|Nuuk|-51.7|64.2|نوک;Iceland|Reykjavik|-21.9|64.1|ریکیاویک;Madagascar|Antananarivo|47.5|-18.9|آنتاناناریو;Taiwan|Taipei|121.5|25|تایپه;Sri Lanka|Colombo|79.9|6.9|کلمبو;Nepal|Kathmandu|85.3|27.7|کاتماندو;Kuwait|Kuwait City|47.98|29.4|کویت;Tunisia|Tunis|10.2|36.8|تونس;Somalia|Mogadishu|45.3|2|مقدیشو;Mali|Bamako|-8|12.6|باماکو;Niger|Niamey|2.1|13.5|نیامی;Chad|N'Djamena|15|12.1|انجامنا;Zambia|Lusaka|28.3|-15.4|لوساکا;Mozambique|Maputo|32.6|-25.9|ماپوتو;Zimbabwe|Harare|31|-17.8|هراره;Namibia|Windhoek|17.1|-22.6|ویندهوک;Cameroon|Yaoundé|11.5|3.9|یائوندی;Uganda|Kampala|32.6|0.3|کامپالا;Haiti|Port-au-Prince|-72.3|18.5|پورتوپرنس;Dominican Rep.|Santo Domingo|-69.9|18.5|سانتو دومینگو;Guatemala|Guatemala City|-90.5|14.6|گواتمالا سیتی;Bulgaria|Sofia|23.3|42.7|صوفیه;Serbia|Belgrade|20.5|44.8|بلگراد;Croatia|Zagreb|16|45.8|زاگرب`;
const capTab = {}; CAPS.split(';').forEach(r => { const [n, en, lo, la, fa] = r.split('|'); capTab[n] = {en, fa, lo: +lo, la: +la}; });
const RES = ['oil', 'gas', 'coal', 'iron', 'gold', 'uranium', 'copper', 'aluminum', 'timber', 'food', 'rare'];
const WT = {1: [[9, 6], [2, 3], [3, 3], [1, 2], [8, 1]], 2: [[8, 6], [2, 3], [3, 2], [9, 2], [1, 1]], 3: [[0, 6], [1, 4], [10, 1], [5, 1], [6, 1]], 4: [[3, 4], [6, 4], [4, 3], [5, 2], [10, 2], [2, 2]], 5: [[1, 4], [0, 3], [10, 2], [4, 1]], 6: [[8, 5], [4, 2], [7, 3], [9, 2], [0, 1]], 7: [[9, 5], [0, 2], [2, 3], [1, 2], [5, 1]]};
const BOOST = [[44, 56, 24, 33, 0], [60, 85, 58, 68, 1], [-100, -90, 26, 33, 0], [-72, -62, 7, 10.5, 0], [3, 9, 4, 7, 0], [-120, -110, 54, 59, 0], [27, 40, 46, 51, 9], [24, 30, -13, -8, 6], [-71, -68, -29, -20, 6], [26, 29, -28, -25, 4], [115, 122, -26, -20, 3], [-46, -42, -21, -17, 3], [64, 70, 42, 48, 5], [-108, -102, 56, 59, 5], [105, 118, 36, 42, 10], [86, 114, 50, 66, 8], [110, 125, 28, 36, 9], [-98, -88, 38, 44, 9], [-65, -55, -38, -30, 9]];
const pickRes = (p, r) => { let ter = 1, b = 0; st[p].ter.forEach((v, t) => { if (t > 0 && v > b) { b = v; ter = t; } }); const tb = WT[ter]; let tot = tb.reduce((s, a) => s + a[1], 0), x = r() * tot; for (const [ri, w] of tb) { if ((x -= w) < 0) return ri; } return tb[0][0]; };
const countries = []; const cIndex = {}; // dense country index (only those with provinces)
names.forEach((nm, ci) => { const ps = P.map((p, i) => p.c === ci ? i : -1).filter(i => i >= 0); if (!ps.length) return; cIndex[ci] = countries.length; countries.push({n: nm, ps}); });
const provOut = []; const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
countries.forEach((C, k) => {
  let sx = 0, sy = 0, tn = 0; C.ps.forEach(i => { sx += st[i].sx; sy += st[i].sy; tn += st[i].n; }); const mx = sx / tn, my = sy / tn; C.cx = Math.round(mx); C.cy = Math.round(my); C.px = tn;
  C.cont = contOf(C.n, LON(mx)); let x0 = W, y0 = H, x1 = 0, y1 = 0; C.ps.forEach(i => { const s = st[i]; x0 = Math.min(x0, s.x0); y0 = Math.min(y0, s.y0); x1 = Math.max(x1, s.x1); y1 = Math.max(y1, s.y1); }); C.bb = [x0, y0, x1, y1];
  const cp = capTab[C.n]; let capP = C.ps[0], bd = 1e18; const tx = cp ? X(cp.lo) : mx, ty = cp ? Y(cp.la) : my;
  C.ps.forEach(i => { const d = (P[i].cx - tx) ** 2 + (P[i].cy - ty) ** 2; if (d < bd) { bd = d; capP = i; } });
  if (cp) { C.cap = {en: cp.en, fa: cp.fa, p: capP + 1, x: Math.round(tx), y: Math.round(ty)}; } else C.cap = {p: capP + 1, x: P[capP].cx, y: P[capP].cy};
  delete C.ps; C.pl = []; });
P.forEach((p, i) => { const s = st[i]; const k = cIndex[p.c]; const C = countries[k]; C.pl.push(i + 1);
  let ter = 1, b = 0; s.ter.forEach((v, t) => { if (t > 0 && v > b) { b = v; ter = t; } });
  const r = rngf(i * 7919 + 13); let r1 = pickRes(i, r); const lo = LON(p.cx), la = LAT(p.cy); let rich = 0; for (const bx of BOOST) if (lo > bx[0] && lo < bx[1] && la > bx[2] && la < bx[3]) { r1 = bx[4]; rich = 1; break; }
  const rs = [r1]; if (r() < .5) { const r2 = pickRes(i, r); if (r2 !== r1) rs.push(r2); }
  const ang = Math.atan2(-(p.cy - countries[k].cy), p.cx - countries[k].cx); const d8 = DIRS[(Math.round(((Math.PI / 2 - ang) / (Math.PI / 4)) + 8) % 8)];
  const dist = Math.hypot(p.cx - countries[k].cx, (p.cy - countries[k].cy)) ; provOut.push({id: i + 1, c: k, n: s.n, cx: p.cx, cy: p.cy, bb: [s.x0, s.y0, s.x1, s.y1], t: ter, h: Math.round(s.hs / s.n), co: s.coast > 0 ? 1 : 0, nb: nb[i].sort((a, b) => a - b), r: rs, rich, dir: dist < 6 && countries[k].pl.length < 3 ? 'C' : d8, dd: dist});
});
// "C" (center) label for the province nearest country centroid when country has several provinces
countries.forEach(C => { if (C.pl.length > 1) { let best = null, bd = 1e18; C.pl.forEach(id => { const d = provOut[id - 1].dd; if (d < bd) { bd = d; best = id; } }); provOut[best - 1].dir = 'C'; } });
provOut.forEach(p => delete p.dd);
const world = {W, H, countries, provinces: provOut, sea, note: 'Procedural provinces; terrain/resources are stylised approximations.'};
fs.writeFileSync(path.join(out, 'world.json'), JSON.stringify(world));
fs.writeFileSync(path.join(out, 'prov.bin'), Buffer.from(prov.buffer)); fs.writeFileSync(path.join(out, 'terr.bin'), Buffer.from(terr)); fs.writeFileSync(path.join(out, 'height.bin'), Buffer.from(hgt));
console.log('countries', countries.length, 'provinces', provOut.length, 'json KB', (JSON.stringify(world).length / 1024) | 0);
