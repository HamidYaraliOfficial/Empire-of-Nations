// Map renderer (canvas). Reads simulation state, never mutates it.
import {S, WD, cname, milPower, rankList, rel, atWar, isAlly, asz, hsl} from './core.js';
import {RES, TERR} from './data.js';
import {t, getLang} from './i18n.js';
export const M = {cam: {x: 1200, y: 480, z: .4}, layer: 'political', q: 'high', labels: true, sel: null, selC: null, path: null, demo: false, ready: false, dpr: 1, w: 800, h: 400, dirty: true, paintDirty: true, onTap: null, onMove: null, pulse: 0, fxUntil: 0, hlC: null};
let cv, ctx, off, octx, img, d32, prov, terr, hgt, shd, edge, W = 2400, H = 1200, lut, cc, hl, sil, lastDraw = 0, raf = 0, vel = {x: 0, y: 0}, labelCache = {key: '', list: []};
const pk = (r, g, b) => 0xFF000000 | (b << 16) | (g << 8) | r;
const TPAL = TERR.map(x => x ? pk(...x.c) : 0);
export function initMap(canvas) {
  cv = canvas; ctx = cv.getContext('2d', {alpha: false}); bindInput(); resize(); window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 250)); }
export function setData(p, tr, h) {
  prov = p; terr = tr; hgt = h; const N = W * H; shd = new Uint8Array(N); edge = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, id = prov[i]; if (!id) continue; const a = hgt[(y > 0 && x > 0 && prov[i - W - 1] ? i - W - 1 : i)], b = hgt[(y < H - 1 && x < W - 1 && prov[i + W + 1] ? i + W + 1 : i)]; shd[i] = Math.max(60, Math.min(190, 128 + (a - b) * 1.1));
    let e = 0; const nb = [x > 0 ? prov[i - 1] : id, x < W - 1 ? prov[i + 1] : id, y > 0 ? prov[i - W] : id, y < H - 1 ? prov[i + W] : id]; for (let k = 0; k < 4; k++) { if (nb[k] === 0) e |= 2; else if (nb[k] !== id) e |= 1; } edge[i] = e; }
  off = document.createElement('canvas'); off.width = W; off.height = H; octx = off.getContext('2d'); img = octx.createImageData(W, H); d32 = new Uint32Array(img.data.buffer); lut = new Uint32Array(1500); cc = new Int16Array(1500);
  sil = document.createElement('canvas'); sil.width = W / 4; sil.height = H / 4; M.ready = true; M.paintDirty = true; fit(); }
export function resize() { if (!cv) return; const q = M.q; M.dpr = q === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, q === 'ultra' ? 2 : 1.5); const r = cv.parentElement.getBoundingClientRect(); M.w = r.width; M.h = r.height; cv.width = Math.round(M.w * M.dpr); cv.height = Math.round(M.h * M.dpr); cv.style.width = M.w + 'px'; cv.style.height = M.h + 'px'; clampCam(); M.dirty = true; kick(); }
export const minZ = () => Math.max(M.w / W, M.h / H) * .92;
function fit() { M.cam.z = minZ() * 1.02; M.cam.x = W / 2; M.cam.y = H * .46; clampCam(); }
function clampCam() { const c = M.cam; c.z = Math.max(minZ(), Math.min(6.5, c.z)); const hw = M.w / 2 / c.z, hh = M.h / 2 / c.z; c.x = W * c.z <= M.w ? W / 2 : Math.max(hw, Math.min(W - hw, c.x)); c.y = H * c.z <= M.h ? H / 2 : Math.max(hh, Math.min(H - hh, c.y)); }
export function focus(x, y, z, smooth) { M.target = {x, y, z: z || M.cam.z}; kick(); }
export function focusProv(pid, z) { const p = S.P[pid]; if (p) focus(p.cx, p.cy, z || Math.max(M.cam.z, 1.6)); }
export function focusCountry(ci) { const c = S.C[ci]; if (!c || !c.pl.length) return; let x0 = W, y0 = H, x1 = 0, y1 = 0; c.pl.forEach(id => { const b = S.P[id].bb; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); });
  const z = Math.min(M.w * .6 / Math.max(40, x1 - x0), M.h * .55 / Math.max(30, y1 - y0), 4); focus((x0 + x1) / 2, (y0 + y1) / 2, Math.max(minZ(), z)); }
export const invalidate = () => { M.paintDirty = true; M.dirty = true; labelCache.key = ''; kick(); };
export const redraw = () => { M.dirty = true; kick(); };
export function setSel(pid, ci) { M.sel = pid; M.selC = ci; buildHL(); M.dirty = true; kick(); }
// ---------- colouring ----------
const ramp = (v) => { v = Math.max(0, Math.min(1, v)); const st = [[28, 42, 74], [47, 127, 143], [224, 195, 90], [217, 80, 58]]; const f = v * 3, i = Math.min(2, f | 0), u = f - i; return pk(...st[i].map((c, k) => Math.round(c + (st[i + 1][k] - c) * u))); };
const mix = (a, b, u) => pk(...[0, 8, 16].map(s => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u)));
export function legend() { const L = M.layer; if (L === 'political') return null; if (L === 'terrain') return TERR.slice(1).map(x => [`rgb(${x.c})`, t(x.id[0].toUpperCase() + x.id.slice(1))]); if (L === 'resource') return RES.map(r => [r.c, t(r.id[0].toUpperCase() + r.id.slice(1))]);
  if (L === 'diplomacy') return [['#d9503a', t('Hostile')], ['#8a8f99', t('Neutral')], ['#4fbf6a', t('Friendly')], ['#3aa0e0', t('You / allies')]]; return [['rgb(28,42,74)', t('Low')], ['rgb(224,195,90)', t('Medium')], ['rgb(217,80,58)', t('High')]]; }
function colorize() {
  const P = S.P; const L = M.layer; const pl = S.pl; let mx = 1e-9; const vals = new Float64Array(P.length); const maxId = P.length - 1;
  for (let id = 1; id <= maxId; id++) { const p = P[id]; cc[id] = p.ctl; }
  const pc = S.C[pl]; const cv_ = {};
  if (L === 'military') { rankList(milPower).forEach(x => { cv_[x.c.i] = Math.log(1 + x.v); }); mx = Math.max(...Object.values(cv_), 1); }
  else if (L === 'technology') S.C.forEach(c => { cv_[c.i] = c.tech.reduce((a, b) => a + b, 0) / 50; });
  else if (L === 'trade') { S.C.forEach(c => { cv_[c.i] = c.trd || 0; }); }
  for (let id = 1; id <= maxId; id++) { const p = P[id]; const c = S.C[p.ctl]; let col;
    if (L === 'political' || L === 'terrain') { const k = c.col; col = pk(k[0], k[1], k[2]); if (p.ctl !== p.own && S.C[p.own]) { const o = S.C[p.own].col; col = mix(col, pk(o[0], o[1], o[2]), .4); } }
    else if (L === 'population') col = ramp(Math.log(1 + p.pop / p.n * 4000) / 5);
    else if (L === 'economy') col = ramp(Math.log(1 + p.gdp / p.n * 800) / 5);
    else if (L === 'military') { let a = 0; p.ar.forEach(x => { a += asz(x); }); col = ramp(((cv_[p.ctl] || 0) / mx) * .8 + Math.min(.2, a / 60)); }
    else if (L === 'diplomacy') { if (p.ctl === pl) col = pk(58, 160, 224); else if (pc && S.pk[Math.min(p.ctl, pl) + '|' + Math.max(p.ctl, pl)] && isAlly(p.ctl, pl)) col = pk(58, 160, 224); else if (atWar(p.ctl, pl)) col = pk(217, 80, 58); else { const r = rel(pl, p.ctl); col = r >= 0 ? mix(pk(138, 143, 153), pk(79, 191, 106), r / 80) : mix(pk(138, 143, 153), pk(217, 80, 58), -r / 80); } }
    else if (L === 'resource') col = pk(...hex(RES[p.rs[0]] ? RES[p.rs[0]].c : '#777777'));
    else if (L === 'infrastructure') col = ramp(p.infra / 100);
    else if (L === 'stability') col = ramp(1 - p.stab / 100);
    else if (L === 'supply') { const mine = p.ctl === pl || isAlly(p.ctl, pl); col = mine ? ramp(1 - (p.infra / 100) * .9) : atWar(p.ctl, pl) ? pk(120, 40, 40) : pk(60, 66, 80); }
    else if (L === 'trade') col = ramp(.5 + Math.max(-1, Math.min(1, (cv_[p.ctl] || 0) / 40)) * .5);
    else if (L === 'technology') col = ramp(cv_[p.ctl] || 0);
    else col = pk(100, 100, 100);
    lut[id] = col; }
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function paint() {
  if (!S.P || S.P.length < 2) { M.paintDirty = false; return; } colorize(); const N = W * H; const q = M.q; const k = q === 'low' ? .3 : q === 'ultra' ? 1.45 : 1; const sh = new Int16Array(256); for (let i = 0; i < 256; i++) sh[i] = Math.max(40, Math.min(220, 128 + (i - 128) * k)); const terrL = M.layer === 'terrain'; const dark = q === 'low' ? 1 : 1;
  for (let i = 0; i < N; i++) { const id = prov[i]; if (!id) { d32[i] = 0; continue; } const col = terrL ? TPAL[terr[i]] : lut[id]; const s = sh[shd[i]]; let r = (col & 255) * s >> 7, g = ((col >> 8) & 255) * s >> 7, b = ((col >> 16) & 255) * s >> 7; const e = edge[i];
    if (e) { if (e & 2) { r = r * .5 | 0; g = g * .5 | 0; b = b * .55 | 0; } else { const x = i % W; const ci = cc[id]; let cb = false; if (x > 0 && prov[i - 1] && cc[prov[i - 1]] !== ci) cb = true; else if (x < W - 1 && prov[i + 1] && cc[prov[i + 1]] !== ci) cb = true; else if (i >= W && prov[i - W] && cc[prov[i - W]] !== ci) cb = true; else if (i < N - W && prov[i + W] && cc[prov[i + W]] !== ci) cb = true;
        const f = cb ? .38 : .78; r = r * f | 0; g = g * f | 0; b = b * f | 0; } }
    d32[i] = 0xFF000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r); }
  octx.putImageData(img, 0, 0);
  if (q === 'ultra') { const sc = sil.getContext('2d'); sc.globalCompositeOperation = 'source-over'; sc.clearRect(0, 0, sil.width, sil.height); sc.drawImage(off, 0, 0, sil.width, sil.height); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#000'; sc.fillRect(0, 0, sil.width, sil.height); }
  M.paintDirty = false; labelCache.key = ''; }
function buildHL() { hl = null; let ids = []; let b; if (M.selC != null && S.C[M.selC]) { const c = S.C[M.selC]; ids = c.pl; let x0 = W, y0 = H, x1 = 0, y1 = 0; c.pl.forEach(id => { const bb = S.P[id].bb; x0 = Math.min(x0, bb[0]); y0 = Math.min(y0, bb[1]); x1 = Math.max(x1, bb[2]); y1 = Math.max(y1, bb[3]); }); b = [x0, y0, x1, y1]; }
  else if (M.sel) { ids = [M.sel]; b = S.P[M.sel].bb; } else return; const set = new Set(ids); const w = b[2] - b[0] + 3, h = b[3] - b[1] + 3; const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x2 = c2.getContext('2d'); const im = x2.createImageData(w, h); const d = new Uint32Array(im.data.buffer);
  for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const i = y * W + x; if (!set.has(prov[i])) continue; const o = (y - b[1] + 1) * w + (x - b[0] + 1); const e = edge[i]; let own = false; if (e & 1) { const ids2 = [x > 0 ? prov[i - 1] : 0, x < W - 1 ? prov[i + 1] : 0, y > 0 ? prov[i - W] : 0, y < H - 1 ? prov[i + W] : 0]; own = ids2.some(v => v && !set.has(v)); } d[o] = (e & 2) || own ? 0xFFF0D890 : 0x55FFFFFF; }
  x2.putImageData(im, 0, 0); hl = {c: c2, x: b[0] - 1, y: b[1] - 1}; }
// ---------- draw ----------
let timer = 0;
export function kick() { if (raf || timer) return; raf = requestAnimationFrame(frame); }
function frame(ts) {
  raf = 0; if (!M.ready || !ctx) { return; } const c = M.cam; const q = M.q;
  if (M.target) { const T = M.target; c.x += (T.x - c.x) * .18; c.y += (T.y - c.y) * .18; c.z += (T.z - c.z) * .18; if (Math.abs(T.x - c.x) + Math.abs(T.y - c.y) < .8 && Math.abs(T.z - c.z) < .004) M.target = null; clampCam(); M.dirty = true; }
  if (Math.abs(vel.x) + Math.abs(vel.y) > .01) { c.x -= vel.x / c.z; c.y -= vel.y / c.z; vel.x *= .93; vel.y *= .93; clampCam(); M.dirty = true; } else vel.x = vel.y = 0;
  if (M.demo) { c.x += .25; if (c.x > W - M.w / 2 / c.z) c.x = M.w / 2 / c.z; M.dirty = true; }
  const anim = (M.sel || M.selC != null || ts < M.fxUntil) && q !== 'low'; const gap = q === 'low' ? 66 : q === 'ultra' ? 33 : 40;
  if (M.paintDirty) { paint(); M.dirty = true; }
  if (M.dirty || anim) { if (ts - lastDraw >= (M.dirty && !anim ? 0 : gap) || M.dirty) { lastDraw = ts; draw(ts); M.dirty = false; } }
  if (M.dirty || anim || M.target || vel.x || vel.y || M.demo) { if (M.demo || anim) timer = setTimeout(() => { timer = 0; kick(); }, M.demo && q === 'low' ? 60 : gap); else raf = requestAnimationFrame(frame); } }
function draw(ts) {
  const d = M.dpr, c = M.cam, z = c.z * d, cw = cv.width, ch = cv.height; ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0d2442'); g.addColorStop(1, '#0a1a33'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  const ox = cw / 2 - c.x * z, oy = ch / 2 - c.y * z; ctx.setTransform(z, 0, 0, z, ox, oy);
  if (M.q !== 'low') { ctx.strokeStyle = 'rgba(120,170,220,.13)'; ctx.lineWidth = 1 / z; ctx.beginPath(); for (let lo = -150; lo <= 180; lo += 30) { const x = (lo + 180) / 360 * W; ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let la = -60; la <= 80; la += 30) { const y = (90 - la) / 180 * H; ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = M.q === 'low' ? 'low' : 'high';
  if (M.q === 'ultra') { ctx.globalAlpha = .4; ctx.drawImage(sil, 3, 5, W, H); ctx.globalAlpha = 1; }
  ctx.drawImage(off, 0, 0);
  if (hl) { const pulse = M.q === 'low' ? .85 : .65 + .35 * Math.sin(ts / 280); ctx.globalAlpha = pulse; ctx.drawImage(hl.c, hl.x, hl.y); ctx.globalAlpha = 1; }
  if (M.path && M.path.length) { ctx.strokeStyle = '#f0d890'; ctx.lineWidth = 2.4 / z * d; ctx.setLineDash([6 / z * d, 5 / z * d]); ctx.beginPath(); M.path.forEach((id, k) => { const p = S.P[id]; k ? ctx.lineTo(p.cx, p.cy) : ctx.moveTo(p.cx, p.cy); }); ctx.stroke(); ctx.setLineDash([]); const e = S.P[M.path[M.path.length - 1]]; ctx.fillStyle = '#f0d890'; ctx.beginPath(); ctx.arc(e.cx, e.cy, 5 / z * d, 0, 7); ctx.fill(); }
  if (ts < M.fxUntil && S.fx) { S.fx.forEach(f => { const p = S.P[f.p]; const k = ((ts % 700) / 700); ctx.strokeStyle = `rgba(230,70,50,${1 - k})`; ctx.lineWidth = 3 / z * d; ctx.beginPath(); ctx.arc(p.cx, p.cy, (6 + k * 16) / z * d * 2, 0, 7); ctx.stroke(); }); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); drawOverlay(z, ox, oy, d); }
function drawOverlay(z, ox, oy, d) {
  const zc = M.cam.z; const sx = x => x * z + ox, sy = y => y * z + oy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const fam = getComputedStyle(document.body).fontFamily;
  // capitals
  if (zc > 1.5 && M.labels) { S.C.forEach(c => { if (!c.alive || !c.cap) return; const p = S.P[c.cap.p]; if (!p || p.ctl < 0) return; const x = sx(c.cap.x || p.cx), y = sy(c.cap.y || p.cy); if (x < -20 || y < -20 || x > cv.width + 20 || y > cv.height + 20) return; ctx.fillStyle = '#f6e7b4'; ctx.strokeStyle = '#1a1205'; ctx.lineWidth = 1.5 * d; ctx.beginPath(); ctx.arc(x, y, 3.2 * d, 0, 7); ctx.fill(); ctx.stroke(); if (zc > 2.2 && c.cap.en) { ctx.font = `${10.5 * d}px ${fam}`; ctx.lineWidth = 3 * d; ctx.strokeText(getLang() === 'fa' ? c.cap.fa : c.cap.en, x, y - 9 * d); ctx.fillText(getLang() === 'fa' ? c.cap.fa : c.cap.en, x, y - 9 * d); } }); }
  // armies
  const showAll = zc > .95 || M.layer === 'military'; S.P.forEach(p => { if (!p || !p.ar.length) return; const x = sx(p.cx), y = sy(p.cy); if (x < -30 || y < -30 || x > cv.width + 30 || y > cv.height + 30) return; const by = {}; p.ar.forEach(a => { by[a.o] = (by[a.o] || 0) + asz(a); }); let k = 0;
    for (const o in by) { if (!showAll && +o !== S.pl) continue; const col = S.C[o].col; const txt = by[o] >= 1000 ? (by[o] / 1000).toFixed(1) + 'M' : by[o] >= 10 ? Math.round(by[o]) + '' : by[o].toFixed(1); const w = (txt.length * 5.6 + 12) * d, h = 14 * d, bx = x - w / 2, by2 = y - h / 2 + k * (h + 2 * d) - 6 * d; ctx.fillStyle = `rgb(${col})`; ctx.strokeStyle = +o === S.pl ? '#f0d890' : 'rgba(0,0,0,.65)'; ctx.lineWidth = (+o === S.pl ? 2 : 1.2) * d; rr(bx, by2, w, h, 4 * d); ctx.fill(); ctx.stroke();
      const lum = col[0] * .3 + col[1] * .59 + col[2] * .11; ctx.fillStyle = lum > 140 ? '#111' : '#fff'; ctx.font = `700 ${9.5 * d}px ${fam}`; ctx.fillText(txt, x, by2 + h / 2 + .5 * d); k++; if (k > 2) break; } });
  // country labels
  if (M.labels) { const key = [S.turn, S.P.length, Math.round(zc * 10), getLang(), M.layer].join(); if (labelCache.key !== key) { labelCache.key = key; labelCache.list = layoutLabels(zc); }
    labelCache.list.forEach(l => { const x = sx(l.x), y = sy(l.y); if (x < -80 || y < -30 || x > cv.width + 80 || y > cv.height + 30) return; ctx.font = `700 ${l.f * d}px ${fam}`; ctx.lineWidth = 3.2 * d; ctx.strokeStyle = 'rgba(8,14,28,.85)'; ctx.strokeText(l.s, x, y); ctx.fillStyle = 'rgba(250,244,225,.96)'; ctx.fillText(l.s, x, y); }); }
  if (zc > 3.4 && M.labels) { ctx.font = `600 ${10 * d}px ${fam}`; S.P.forEach(p => { if (!p) return; const cw_ = WD.countries[p.o0]; if (cw_ && cw_.cap && cw_.cap.p === p.id && cw_.cap.en) return; const x = sx(p.cx), y = sy(p.cy) + 12 * d; if (x < 0 || y < 0 || x > cv.width || y > cv.height) return; ctx.lineWidth = 2.5 * d; ctx.strokeStyle = 'rgba(8,14,28,.8)'; const s = pname(p.id); ctx.strokeText(s, x, y); ctx.fillStyle = 'rgba(235,225,190,.9)'; ctx.fillText(s, x, y); }); } }
export function pname(id) { const p = S.P[id]; const sp = WD.provinces[id - 1]; const w = WD.countries[sp.c]; if (w.cap && w.cap.p === id && w.cap.en) return getLang() === 'fa' ? w.cap.fa : w.cap.en; const lab = WD.lab[id]; const dn = {N: 'North', NE: 'North-East', E: 'East', SE: 'South-East', S: 'South', SW: 'South-West', W: 'West', NW: 'North-West', C: 'Central'}; const m = /^([A-Z]+)(\d*)$/.exec(lab); return t(dn[m[1]]) + (m[2] ? ' ' + m[2] : '') + ' ' + cname(sp.c); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function layoutLabels(zc) { const out = [], boxes = []; const minF = M.q === 'low' ? 10 : 8; const list = S.C.filter(c => c.alive && c.pl.length).map(c => { let sx_ = 0, sy_ = 0, n = 0; c.pl.forEach(id => { const p = S.P[id]; sx_ += p.cx * p.n; sy_ += p.cy * p.n; n += p.n; }); sx_ /= n; sy_ /= n; let b = null, bd = 1e18; c.pl.forEach(id => { const p = S.P[id]; const dd = (p.cx - sx_) ** 2 + (p.cy - sy_) ** 2; if (dd < bd) { bd = dd; b = p; } }); return {c, n, x: Math.round((b.cx + sx_) / 2), y: Math.round((b.cy + sy_) / 2)}; }).sort((a, b) => b.n - a.n);
  for (const o of list) { const f = Math.min(24, Math.sqrt(o.n) * zc * .46); if (f < minF) continue; const s = cname(o.c.i); const w = s.length * f * .56, h = f * 1.15; const X = o.x * zc, Y = o.y * zc; if (boxes.some(b => Math.abs(b[0] - X) < (b[2] + w) / 2 && Math.abs(b[1] - Y) < (b[3] + h) / 2)) continue; boxes.push([X, Y, w, h]); out.push({s, x: o.x, y: o.y, f}); }
  return out; }
// ---------- picking ----------
export function pick(sx_, sy_) { const c = M.cam; const x = c.x + (sx_ - M.w / 2) / c.z, y = c.y + (sy_ - M.h / 2) / c.z; if (x < 0 || y < 0 || x >= W || y >= H) return 0; let id = prov[(y | 0) * W + (x | 0)]; if (id) return id; const rmax = Math.min(14, 14 / c.z + 2); for (let r = 2; r <= rmax; r += 2) for (let a = 0; a < 8; a++) { const xx = (x + Math.cos(a * .785) * r) | 0, yy = (y + Math.sin(a * .785) * r) | 0; if (xx >= 0 && yy >= 0 && xx < W && yy < H) { id = prov[yy * W + xx]; if (id) return id; } } return 0; }
// ---------- input ----------
function bindInput() {
  const ptrs = new Map(); let down = null, lastTap = 0, lastTapPos = null, pinch = null;
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY}); vel.x = vel.y = 0; M.target = null; if (ptrs.size === 1) down = {x: e.clientX, y: e.clientY, t: performance.now(), moved: false, lx: e.clientX, ly: e.clientY}; else { const [a, b] = [...ptrs.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y), z: M.cam.z}; if (down) down.moved = true; } });
  cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const p = ptrs.get(e.pointerId); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; const c = M.cam;
    if (ptrs.size >= 2 && pinch) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const nz = Math.max(minZ(), Math.min(6.5, pinch.z * d / pinch.d)); const mx = (a.x + b.x) / 2 - cv.getBoundingClientRect().left, my = (a.y + b.y) / 2 - cv.getBoundingClientRect().top; zoomAt(mx, my, nz); }
    else if (down) { if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true; if (down.moved) { c.x -= dx / c.z; c.y -= dy / c.z; vel.x = dx * .6 + vel.x * .4; vel.y = dy * .6 + vel.y * .4; clampCam(); M.dirty = true; kick(); if (M.onMove) M.onMove(); } } });
  const up = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (down && !down.moved && ptrs.size === 0) { const now = performance.now(); const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      if (now - lastTap < 320 && lastTapPos && Math.hypot(x - lastTapPos.x, y - lastTapPos.y) < 30) { zoomAt(x, y, Math.min(6.5, M.cam.z * 1.9), true); lastTap = 0; } else { lastTap = now; lastTapPos = {x, y}; const id = pick(x, y); if (M.onTap) M.onTap(id, x, y); } } if (!ptrs.size) down = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, M.cam.z * (e.deltaY < 0 ? 1.18 : .85)); }, {passive: false}); }
function zoomAt(mx, my, nz, anim) { const c = M.cam; nz = Math.max(minZ(), Math.min(6.5, nz)); const wx = c.x + (mx - M.w / 2) / c.z, wy = c.y + (my - M.h / 2) / c.z; if (anim) { M.target = {x: wx - (mx - M.w / 2) / nz, y: wy - (my - M.h / 2) / nz, z: nz}; } else { c.z = nz; c.x = wx - (mx - M.w / 2) / nz; c.y = wy - (my - M.h / 2) / nz; clampCam(); } M.dirty = true; kick(); }
export const zoomBy = f => zoomAt(M.w / 2, M.h / 2, M.cam.z * f, true);
// ---------- flags ----------
const flagCache = {};
export function flag(i) { if (flagCache[i]) return flagCache[i]; const c = S.C[i]; if (!c) return ''; const cn = document.createElement('canvas'); cn.width = 60; cn.height = 40; const x = cn.getContext('2d'); const h = k => { let v = Math.imul(i * 31 + k * 97 + 13, 2654435761); v ^= v >>> 15; return ((v >>> 0) % 1000) / 1000; };
  const a = c.col, A = `rgb(${a})`, hu = (h(1) * 360) | 0; const B = `hsl(${hu},55%,${35 + h(2) * 25}%)`, Cc = h(3) < .5 ? '#f4efe0' : `hsl(${(hu + 160) % 360},60%,55%)`, D = '#f4efe0'; const ty = Math.floor(h(4) * 8);
  const fill = (col, X, Y, w, hh) => { x.fillStyle = col; x.fillRect(X, Y, w, hh); };
  if (ty === 0) { fill(A, 0, 0, 60, 14); fill(D, 0, 13, 60, 14); fill(B, 0, 26, 60, 14); } else if (ty === 1) { fill(A, 0, 0, 20, 40); fill(D, 20, 0, 20, 40); fill(B, 40, 0, 20, 40); } else if (ty === 2) { fill(A, 0, 0, 60, 40); fill(D, 14, 0, 9, 40); fill(D, 0, 15, 60, 9); fill(B, 16, 0, 5, 40); fill(B, 0, 17, 60, 5); }
  else if (ty === 3) { fill(A, 0, 0, 60, 40); x.fillStyle = B; x.beginPath(); x.moveTo(60, 0); x.lineTo(60, 40); x.lineTo(0, 40); x.closePath(); x.fill(); } else if (ty === 4) { fill(A, 0, 0, 60, 40); x.fillStyle = D; x.beginPath(); x.arc(30, 20, 11, 0, 7); x.fill(); x.fillStyle = B; x.beginPath(); x.arc(30, 20, 6, 0, 7); x.fill(); }
  else if (ty === 5) { fill(B, 0, 0, 60, 40); fill(A, 0, 12, 60, 16); fill(D, 0, 18, 60, 4); } else if (ty === 6) { fill(A, 0, 0, 60, 20); fill(D, 0, 20, 60, 20); x.fillStyle = B; x.beginPath(); x.moveTo(0, 0); x.lineTo(26, 20); x.lineTo(0, 40); x.closePath(); x.fill(); } else { fill(B, 0, 0, 60, 40); x.strokeStyle = A; x.lineWidth = 8; x.beginPath(); x.moveTo(0, 0); x.lineTo(60, 40); x.moveTo(60, 0); x.lineTo(0, 40); x.stroke(); x.strokeStyle = D; x.lineWidth = 2.5; x.stroke(); }
  if (h(5) < .5 && ty !== 4) { x.fillStyle = Cc; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3.5 : 8, an = -1.57 + k * .628; x.lineTo(30 + Math.cos(an) * r, 20 + Math.sin(an) * r); } x.closePath(); x.fill(); }
  x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; x.strokeRect(0, 0, 60, 40); return flagCache[i] = cn.toDataURL(); }
