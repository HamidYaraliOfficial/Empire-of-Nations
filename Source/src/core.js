// Core simulation. No DOM access here: logic is independent from rendering.
import {RES, GOV, POLICY, UNITS, UK, BR, BLD, PERS, CD, BLOCS, RIVALS, EVENTS, VICT} from './data.js';
import {faCountry, getLang} from './i18n.js';
export const hooks = {};
export const WD = {countries: [], provinces: [], sea: [], W: 0, H: 0};
export const S = {};
export const CAPN = 420;
const DENS = {AS: 120, EU: 95, AF: 45, NA: 22, SA: 24, OC: 6}, PCI = {AS: 9000, EU: 32000, AF: 3000, NA: 16000, SA: 8500, OC: 22000};
export const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
export function rnd() { let t = S.seed = (S.seed + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const hsh = n => { let h = Math.imul(n + 1, 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
export const cl = (v, a, b) => v < a ? a : v > b ? b : v;
export function loadWorld(w) { WD.W = w.W; WD.H = w.H; WD.countries = w.countries; WD.provinces = w.provinces; WD.sea = w.sea;
  const g = {}; WD.provinces.forEach(p => { (g[p.c + p.dir] = g[p.c + p.dir] || []).push(p); }); WD.lab = [];
  for (const k in g) g[k].forEach((p, i) => { WD.lab[p.id] = g[k].length > 1 ? p.dir + (i + 1) : p.dir; }); }
export function cname(i, lang) { const c = S.C[i]; if (!c) return '?'; lang = lang || getLang(); return c.nm ? c.nm[lang === 'fa' ? 1 : 0] : lang === 'fa' ? faCountry(c.n) : c.n; }
export const lg = (k, en, fa, ...a) => { S.log.unshift({t: S.turn, y: S.y, m: S.m, k, en, fa, a}); if (S.log.length > 300) S.log.pop(); };
export const hum = c => S.hum.includes(c.i || c);
export const atWar = (a, b) => !!S.wk[key(a, b)];
export const isAlly = (a, b) => a === b || !!(S.pk[key(a, b)] && S.pk[key(a, b)].al);
export const rel = (a, b) => S.rel[a * CAPN + b];
export const setRel = (a, b, v, base) => { v = cl(v | 0, -100, 100); S.rel[a * CAPN + b] = S.rel[b * CAPN + a] = v; if (base) S.rb[a * CAPN + b] = S.rb[b * CAPN + a] = cl(base | 0, -100, 100); };
export const addRel = (a, b, d) => { setRel(a, b, rel(a, b) + d, S.rb[a * CAPN + b] + d * .3); };
export const pact = (a, b) => S.pk[key(a, b)] || (S.pk[key(a, b)] = {});
const wageOf = c => cl(c.gdp / Math.max(.1, c.popM) / 30, .1, 1.2);
export function units(c) { let u = 0; for (const a of S.A) if (a.o === c.i) u += asz(a); return u; }
export const asz = a => a.c[0] + a.c[1] + a.c[2] + a.c[3] + a.c[4];
export const tk = (c, b) => c.tech[BR.indexOf(b)];
export const canUnit = (c, k) => { const r = UNITS[k].r; return !r || tk(c, r[0]) >= r[1]; };
export const techCost = (b, L) => Math.round(25 * Math.pow(L, 1.8));
// ---------------- new game ----------------
function baseStats(w) {
  const cd = CD[w.n]; const lat = 90 - w.cy / WD.H * 180; const area = w.px * 277 * Math.max(.25, Math.cos(lat * Math.PI / 180)); const r = hsh(w.px + w.cx);
  let popM, gdp, mil, gov, pers; if (cd) { [popM, gdp, mil, gov, pers] = cd; } else {
    popM = Math.min(160, Math.max(.05, area / 1e6 * DENS[w.cont] * (.25 + 1.6 * hsh(w.cx * 7 + w.cy)))); const pc = PCI[w.cont] * (.35 + 1.5 * hsh(w.cy * 13 + w.px)); gdp = popM * pc / 1000;
    mil = Math.round(10 + 26 * r + Math.min(26, Math.pow(gdp, .3) * 2));
    const gl = w.cont === 'EU' ? ['republic', 'democracy', 'constmon', 'federal', 'republic'] : w.cont === 'AF' ? ['republic', 'dictatorship', 'military', 'republic', 'tribal', 'monarchy'] : w.cont === 'AS' ? ['republic', 'monarchy', 'dictatorship', 'socialist', 'theocracy', 'democracy', 'military'] : ['republic', 'democracy', 'federal', 'dictatorship', 'republic', 'constmon'];
    gov = gl[Math.floor(hsh(w.px * 3 + w.cx) * gl.length)]; const pr = hsh(w.cx * 5 + w.px * 11); pers = PERS[Math.floor(pr * PERS.length)]; }
  return {popM, gdp, mil, gov, pers};
}
export function newGame(o) {
  Object.keys(S).forEach(k => delete S[k]);
  Object.assign(S, {v: 1, seed: (o.seed || Date.now()) >>> 0, turn: 0, y: o.y || 2025, m: 1, diff: o.diff || 'normal', mode: o.mode || 'single', vic: o.vic || 'free', scn: o.scn || 'modern', C: [], P: [0], A: [], aid: 1, wars: [], wk: {}, pk: {}, emb: {}, truce: {}, log: [], pend: [], offers: [], hist: [], ach: {}, price: RES.map(r => r.p), wp: new Float64Array(11), rec: 0, hum: [], cur: 0, rel: new Int8Array(CAPN * CAPN), rb: new Int8Array(CAPN * CAPN), blocs: [], pm: 0});
  const P = S.P;
  WD.provinces.forEach(sp => { P[sp.id] = {id: sp.id, own: -1, ctl: -1, o0: sp.c, n: sp.n, cx: sp.cx, cy: sp.cy, bb: sp.bb, t: sp.t, h: sp.h, co: sp.co, nb: sp.nb, sl: [], rs: sp.r, rich: sp.rich, pop: 0, gdp: 0, dev: 0, infra: 0, stab: 60, pen: 0, b: {}, bq: [], sg: null, ar: []}; });
  WD.sea.forEach(([a, b]) => { P[a].sl.push(b); P[b].sl.push(a); });
  const ncs = WD.countries.length; const tmp = [];
  WD.countries.forEach((w, i) => { const bs = baseStats(w); tmp.push(bs); const c = {i, n: w.n, cont: w.cont, col: hue(i), pl: w.pl.slice(), oc: [], gov: bs.gov, pers: bs.pers, mil0: bs.mil, money: 0, debt: 0, tax: .25, soc: 1, sec: 1, rd: 1, pol: 'mixed', tech: BR.map(() => 0), res: {b: -1, prog: 0}, infl: 10, stab: 60, exh: 0, alive: true, vas: -1, popM: bs.popM, gdp: bs.gdp, rev: 0, net: 0, units: 0, evCd: {}, cap: w.cap, tariff: 0, nm: null, mpMax: 0, exp: 0, trd: 0, prodv: null};
    S.C.push(c);
    let tw = 0; const wts = w.pl.map(id => { const sp = WD.provinces[id - 1]; const wgt = sp.n * (.7 + .6 * hsh(id)) * (id === w.cap.p ? 2.5 : 1) * (sp.co ? 1.15 : 1) * (sp.t === 3 || sp.t === 5 ? .5 : 1); tw += wgt; return wgt; });
    const pc = bs.gdp / bs.popM * 1000;
    w.pl.forEach((id, k) => { const p = P[id]; p.own = p.ctl = i; p.pop = bs.popM * wts[k] / tw; p.gdp = bs.gdp * wts[k] / tw * (.8 + .4 * hsh(id * 3)); const capb = id === w.cap.p ? 1 : 0;
      p.dev = cl(15 + 55 * Math.min(1, pc / 40000) + hsh(id) * 14 + capb * 15, 5, 98); p.infra = cl(p.dev * .8 + capb * 10 + hsh(id + 9) * 10, 5, 98); p.stab = 60 + hsh(id * 5) * 12; }); });
  // scenario
  if (o.scn === 'fragment') fragment(); else if (o.scn === 'equal') equalize(); else if (o.scn && o.scn.startsWith('custom:') && o.custom) applyCustom(o.custom);
  S.C.forEach(c => finishCountry(c, tmp[c.i] || null));
  // relations
  const n = S.C.length; const idx = {}; S.C.forEach(c => { if (c.i < ncs) idx[c.n] = c.i; });
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { let v = Math.round((hsh(a * 977 + b) - .5) * 30); setRel(a, b, v, v); }
  const adjC = {}; S.P.forEach(p => { if (p) p.nb.forEach(q => { const o2 = S.P[q].own; if (o2 !== p.own && p.own >= 0 && o2 >= 0) adjC[key(p.own, o2)] = 1; }); });
  for (const k in adjC) { const [a, b] = k.split('|').map(Number); const v = rel(a, b) - 6; setRel(a, b, v, v); }
  if (o.scn !== 'fragment') BLOCS.forEach(bl => { const ms = bl.m.map(nm => idx[nm]).filter(x => x !== undefined); if (ms.length < 2) return; S.blocs.push({id: bl.id, en: bl.en, fa: bl.fa, m: ms.slice(), lead: ms[0]});
    for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) { pact(ms[i], ms[j]).al = 1; pact(ms[i], ms[j]).tr = 1; setRel(ms[i], ms[j], 62 + Math.round(hsh(i * 31 + j) * 20), 62); } });
  RIVALS.forEach(([x, y]) => { if (idx[x] !== undefined && idx[y] !== undefined && o.scn !== 'fragment') setRel(idx[x], idx[y], -55, -55); });
  for (let a = 0; a < n; a++) { for (let b = a + 1; b < n; b++) { if (rel(a, b) > 20 && !pact(a, b).tr && hsh(a + b * 3) < .3 && S.C[a].alive && S.C[b].alive) pact(a, b).tr = 1; } }
  S.C.forEach(c => c.alive && econ(c, false)); S.wp.fill(1); econ0(); S.C.forEach(c => c.alive && (c.money = c.rev * 5 + 2));
  S.hum = o.pl.slice(); S.pl = S.hum[0]; if (o.mode === 'sandbox') S.C[S.pl].money *= 20; if (o.mode === 'challenge') { S.C[S.pl].money = 1; S.C[S.pl].tax = .3; }
  lg('start', 'The world awaits your command.', 'جهان منتظر فرمان شماست.');
  return S;
}
function hue(i) { const h = (i * 137.508) % 360, s = 42 + (i * 7) % 20, l = 46 + (i * 11) % 14; return hsl(h, s, l); }
export function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]; }
function fragment() {
  const N0 = S.C.length; for (let i = 0; i < N0; i++) { const c = S.C[i]; if (c.pl.length < 6) continue; const m = c.pl.length >= 14 ? 3 : 2; const ps = c.pl.map(id => S.P[id]); const xs = ps.map(p => p.cx), ys = ps.map(p => p.cy); const sp = (a) => Math.max(...a) - Math.min(...a);
    const horiz = sp(xs) >= sp(ys); const sorted = ps.slice().sort((a, b) => horiz ? a.cx - b.cx : a.cy - b.cy); const sz = Math.ceil(sorted.length / m); const dn = horiz ? [['Western', 'غربی'], ['Central', 'مرکزی'], ['Eastern', 'شرقی']] : [['Northern', 'شمالی'], ['Central', 'مرکزی'], ['Southern', 'جنوبی']]; if (m === 2) dn.splice(1, 1);
    for (let g = 1; g < m; g++) { const grp = sorted.slice(g * sz, (g + 1) * sz).map(p => p.id); if (!grp.length) continue; spawn(c, grp, [dn[g][0] + ' ' + cname(i, 'en'), dn[g][1] + ' ' + cname(i, 'fa')], true); }
    const keep = sorted.slice(0, sz).map(p => p.id); c.pl = keep; c.nm = [dn[0][0] + ' ' + c.n, dn[0][1] + ' ' + faCountry(c.n)]; recap(c); } }
function equalize() { S.C.forEach(c => { c.pl.forEach(id => { const p = S.P[id]; p.gdp = 5 + p.n * .01; p.pop = 1 + p.n * .004; p.dev = 40; p.infra = 40; }); c.mil0 = 40; c.gov = 'republic'; }); }
function applyCustom(cu) { (cu.own || []).forEach(([pid, ci]) => { const p = S.P[pid]; if (!p || !S.C[ci]) return; const old = S.C[p.own]; old.pl = old.pl.filter(x => x !== pid); S.C[ci].pl.push(pid); p.own = p.ctl = ci; });
  S.C.forEach(c => recap(c)); (cu.cty || []).forEach(([ci, f]) => { const c = S.C[ci]; if (!c) return; if (f.gov) c.gov = f.gov; if (f.nm) c.nm = f.nm; if (f.mil) c.mil0 = f.mil; if (f.mul) c.pl.forEach(id => { S.P[id].gdp *= f.mul; S.P[id].pop *= f.mul; }); }); if (cu.y) S.y = cu.y; }
function recap(c) { c.pl = c.pl.filter(id => S.P[id].own === c.i); if (!c.pl.length) { c.alive = false; return; } if (!c.pl.includes(c.cap && c.cap.p)) { let b = c.pl[0]; c.pl.forEach(id => { if (S.P[id].pop > S.P[b].pop) b = id; }); c.cap = {p: b, x: S.P[b].cx, y: S.P[b].cy}; } }
function spawn(parent, ids, nm, quiet) {
  const i = S.C.length; if (i >= CAPN - 2) return null; const bs = {popM: 0, gdp: 0};
  const c = {i, n: nm[0], cont: parent.cont, col: hue(i * 3 + 5), pl: ids.slice(), oc: [], gov: 'republic', pers: PERS[Math.floor(rnd() * PERS.length)], mil0: Math.max(14, parent.mil0 * .6), money: 0, debt: 0, tax: .25, soc: 1, sec: 1, rd: 1, pol: 'mixed', tech: parent.tech.map(t => Math.max(0, t - 1)), res: {b: -1, prog: 0}, infl: 10, stab: 55, exh: 0, alive: true, vas: -1, popM: 0, gdp: 0, rev: 0, net: 0, units: 0, evCd: {}, cap: null, tariff: 0, nm, mpMax: 0, exp: 0, trd: 0};
  S.C.push(c); ids.forEach(id => { const p = S.P[id]; p.own = p.ctl = i; }); parent.pl = parent.pl.filter(x => !ids.includes(x)); parent.oc = parent.oc.filter(x => !ids.includes(x)); recap(c);
  for (let j = 0; j < S.C.length - 1; j++) { const v = Math.round((rnd() - .5) * 30); setRel(i, j, v, v); } if (!quiet) setRel(i, parent.i, -60, -60);
  if (S.C[0] && S.econReady) econ(c, false); return c; }
function finishCountry(c, bs) {
  if (!c.alive) return; recap(c); if (!c.alive) return; econ(c, false); const gpc = c.gdp / Math.max(.05, c.popM) * 1000;
  c.tech = BR.map((b, k) => cl(Math.floor(gpc / 16000 + hsh(c.i * 17 + k) * 1.4 + (b === 'mil' ? c.mil0 / 70 : 0) - (b === 'nav' || b === 'avi' ? .3 : 0)), 0, 5));
  c.pl.forEach(id => { const p = S.P[id]; const hasF = p.rs.includes(9), hasM = p.rs.some(r => r !== 9 && r !== 8); const cap = id === c.cap.p;
    p.b = {factory: Math.floor(p.dev / 35), farm: hasF ? 1 : 0, mine: hasM ? 1 : 0, port: p.co && hsh(id * 7) < .5 ? 1 : 0, barracks: cap || hsh(id * 3) < .2 ? 1 : 0, power: p.dev > 50 ? 1 : 0, univ: cap && gpc > 7000 ? 1 : 0, hosp: p.dev > 45 ? 1 : 0, fort: p.nb.some(q => S.P[q].own !== c.i) && hsh(id * 11) < .35 ? 1 : 0, road: p.dev > 30 ? 1 : 0}; });
  c.res = {b: -1, prog: 0}; const U = Math.sqrt(c.popM * 1000) * (c.mil0 / 100) * 1.2 * (.5 + .5 * Math.min(1, gpc / 20000)); const tot = Math.max(2, U);
  const border = c.pl.filter(id => S.P[id].nb.some(q => S.P[q].own !== c.i)); const spots = [c.cap.p, ...border.filter(id => id !== c.cap.p).sort((a, b) => hsh(a) - hsh(b))]; const na = Math.max(1, Math.min(spots.length, Math.min(10, Math.round(tot / 18))));
  for (let k = 0; k < na; k++) mkArmy(c.i, spots[k], tot / na);
}
export function mkArmy(o, pid, n, mixOverride) {
  const c = S.C[o]; const mix = mixOverride || [.78 - (tk(c, 'mil') >= 2 ? .1 : 0), tk(c, 'mil') >= 1 ? .1 : 0, tk(c, 'mil') >= 2 ? .1 : 0, tk(c, 'avi') >= 1 ? .03 : 0, S.P[pid].co && tk(c, 'nav') >= 1 && S.P[pid].b.port ? .03 : 0];
  const s = mix.reduce((x, y) => x + y, 0); const a = {id: S.aid++, o, p: pid, c: mix.map(m => n * m / s), mor: 70, exp: 10 + rnd() * 20, cmd: .85 + rnd() * .4, path: [], wait: 0, mv: 0, sup: 1};
  S.A.push(a); S.P[pid].ar.push(a); return a; }
// merge into an existing friendly army in the province (used for recruitment)
function addUnits(o, pid, k, n) { let a = S.P[pid].ar.find(x => x.o === o && !x.path.length && !x.wait); if (!a) { a = mkArmy(o, pid, 1, [0, 0, 0, 0, 0]); a.c = [0, 0, 0, 0, 0]; a.mor = 80; } a.c[UK.indexOf(k)] += n; }
// ---------------- province control ----------------
export function setCtl(p, o) { const old = p.ctl; if (old === o) return; const co = S.C[old]; if (co) co.oc = co.oc.filter(x => x !== p.id); p.ctl = o; p.sg = null; if (o !== p.own) S.C[o].oc.push(p.id); else p.pen = (p.pen || 0) + 8; }
export function setOwner(p, o) { const old = S.C[p.own]; if (old) { old.pl = old.pl.filter(x => x !== p.id); } const oc = S.C[p.ctl]; if (oc) oc.oc = oc.oc.filter(x => x !== p.id); p.own = p.ctl = o; S.C[o].pl.push(p.id); p.pen = 30; p.b.fort = Math.max(0, (p.b.fort || 0) - 0); p.bq = []; }
function kill(c) { c.alive = false; S.A.filter(a => a.o === c.i).forEach(a => rmArmy(a)); for (const k of Object.keys(S.wk)) { const [a, b] = k.split('|').map(Number); if (a === c.i || b === c.i) delete S.wk[k]; } S.wars = S.wars.filter(w => w.a !== c.i && w.b !== c.i); S.pend = S.pend.filter(e => e.c !== c.i);
  for (const k of Object.keys(S.pk)) { const [a, b] = k.split('|').map(Number); if (a === c.i || b === c.i) delete S.pk[k]; } S.blocs.forEach(b => { b.m = b.m.filter(x => x !== c.i); }); S.C.forEach(v => { if (v.vas === c.i) v.vas = -1; });
  lg('fall', '{0} has been eliminated.', '{0} از صحنه حذف شد.', c.i); }
export function rmArmy(a) { const i = S.A.indexOf(a); if (i >= 0) S.A.splice(i, 1); const p = S.P[a.p]; if (p) { const j = p.ar.indexOf(a); if (j >= 0) p.ar.splice(j, 1); } }
// ---------------- economy ----------------
function resAmt(p, rid, c) { let v = p.n / 800 * (p.rich ? 1.8 : 1) * (1 + .4 * (p.b.mine || 0)); if (rid === 9) v *= (1 + .3 * (p.b.farm || 0)) * (1 + .12 * tk(c, 'agr')); if (rid <= 2) v *= 1 + .1 * tk(c, 'ene'); return v; }
function econ0() { const wp = new Float64Array(11); S.C.forEach(c => { if (!c.alive) return; c.pl.forEach(id => { const p = S.P[id]; p.rs.forEach(r => { wp[r] += resAmt(p, r, c); }); }); }); S.wp = wp; S.gdp0 = S.C.reduce((s, c) => s + (c.alive ? c.gdp : 0), 0); S.pop0 = S.C.reduce((s, c) => s + (c.alive ? c.popM : 0), 0); S.econReady = 1; }
export function econ(c, apply) {
  const gv = GOV[c.gov], po = POLICY[c.pol]; let gdp = 0, pop = 0, rev = 0, bup = 0; const prod = new Float64Array(11); const stF = .65 + .35 * c.stab / 100; const eM = gv.e * po.i * (1 + .04 * tk(c, 'eco')) * stF; let univ = 0, lab = 0;
  for (const id of c.pl) { const p = S.P[id]; pop += p.pop; if (p.ctl === c.i) { gdp += p.gdp; rev += p.gdp / 12 * c.tax * eM; for (const r of p.rs) prod[r] += resAmt(p, r, c); }
    for (const k in p.b) { bup += p.b[k] * BLD[k].u; } univ += p.b.univ || 0; lab += p.b.lab || 0; }
  for (const id of c.oc) { const p = S.P[id]; rev += p.gdp / 12 * c.tax * .2; for (const r of p.rs) prod[r] += resAmt(p, r, c) * .5; }
  const wage = cl(gdp / Math.max(.1, pop) / 30, .1, 1.2); c.gdp = gdp; c.popM = pop; c.wage = wage; c.rev = rev;
  const gs = gdp / Math.max(1, S.gdp0), ps = pop / Math.max(1, S.pop0); let tr = 0; const deals = Math.min(5, tradeDeals(c)); const embN = Math.min(6, embargoedBy(c)); const exM = po.t * (1 + .04 * deals) * (1 - .1 * embN) * (1 + .03 * tk(c, 'com'));
  for (let r = 0; r < 11; r++) { const dem = S.wp[r] * (r === 9 ? ps : .5 * gs + .5 * ps); const net = prod[r] - dem; tr += net * S.price[r] * .4 * (net > 0 ? exM : 1.0 + .05 * embN); }
  c.dem = c.dem || new Float64Array(11); c.prodv = prod; c.foodR = prod[9] / Math.max(.01, S.wp[9] * ps); tr *= 1 - c.tariff * .5; tr += c.tariff * Math.abs(Math.min(0, tr)) * .3; c.trd = tr;
  const u = units(c); c.units = u; let upk = 0; for (const a of S.A) if (a.o === c.i) for (let k = 0; k < 5; k++) upk += a.c[k] * UNITS[UK[k]].u; upk = upk * wage / 12 * (atWarAny(c.i) ? 1.4 : 1); c.upk = upk;
  const spend = rev * (.42 + .04 * c.soc + .03 * c.sec + .03 * c.rd); c.spend = spend; const bu = bup * wage / 12; c.bup = bu; const dp = c.debt > 0 ? Math.min(c.debt, Math.max(c.debt / 12, .01)) : 0; c.dpay = dp; const trib = c.vas >= 0 ? rev * .2 : 0; c.trib = trib;
  const vt = S.C.reduce((s, v) => s + (v.alive && v.vas === c.i ? v.rev * .2 : 0), 0); c.vtrib = vt;
  c.net = rev + tr - upk - spend - bu - dp - trib + vt; c.mpMax = pop * 1000 * .025 * gv.m;
  c.rp = (1 + Math.sqrt(Math.max(0, gdp)) / 5) * (.6 + .2 * c.rd) * (1 + .18 * tk(c, 'sci')) * gv.r + 1.5 * univ + 3 * lab;
  if (apply) { c.money += c.net; if (c.debt > 0) c.debt = Math.max(0, c.debt - dp); }
  return c;
}
const tradeDeals = c => { let n = 0; for (const k in S.pk) { if (!S.pk[k].tr) continue; const [a, b] = k.split('|'); if (+a === c.i || +b === c.i) n++; } return n; };
const embargoedBy = c => { let n = 0; for (const a in S.emb) if (S.emb[a][c.i]) n++; return n; };
export const atWarAny = i => { for (const k in S.wk) { const [a, b] = k.split('|'); if (+a === i || +b === i) return true; } return false; };
export const enemies = i => { const r = []; for (const k in S.wk) { const [a, b] = k.split('|').map(Number); if (a === i) r.push(b); else if (b === i) r.push(a); } return r; };
export const allies = i => { const r = []; for (const k in S.pk) { if (!S.pk[k].al) continue; const [a, b] = k.split('|').map(Number); if (a === i) r.push(b); else if (b === i) r.push(a); } return r; };
export function neighbors(c) { const s = new Set(); for (const id of c.pl) { const p = S.P[id]; for (const q of p.nb) { const o = S.P[q].own; if (o !== c.i && S.C[o] && S.C[o].alive) s.add(o); } if (p.sl.length && (p.b.port || 0)) for (const q of p.sl) { const o = S.P[q].own; if (o !== c.i && S.C[o] && S.C[o].alive) s.add(o); } } return [...s]; }
export function milPower(c) { let s = 0; const m = 1 + .12 * tk(c, 'mil'); for (const a of S.A) if (a.o === c.i) s += aStrength(a, 0) * m; return s; }
export function aStrength(a, mode) { let s = 0; for (let k = 0; k < 5; k++) { if (k === 4 && !S.P[a.p].co) continue; const u = UNITS[UK[k]]; s += a.c[k] * (mode === 1 ? u.a : mode === 2 ? u.d : (u.a + u.d) / 2); } return s; }
export function rankList(f) { return S.C.filter(c => c.alive).map(c => ({c, v: f(c)})).sort((a, b) => b.v - a.v); }
export const rankOf = (c, f) => rankList(f).findIndex(x => x.c === c) + 1;
// ---------------- army actions ----------------
export function recruit(c, pid, kind, n) {
  const p = S.P[pid]; if (!p || p.ctl !== c.i || p.own !== c.i) return {ok: 0, m: 'Not your province.'}; if (!canUnit(c, kind)) return {ok: 0, m: 'Technology required.'};
  if (!(p.b.barracks || p.b.base || pid === c.cap.p)) return {ok: 0, m: 'Needs barracks or base.'}; if (kind === 'nav' && !(p.b.port || p.b.navalbase)) return {ok: 0, m: 'Needs a port.'}; if (kind === 'air' && !(p.b.airport || p.b.base || pid === c.cap.p)) return {ok: 0, m: 'Needs airport or base.'};
  econ(c, false); if (c.units + n > c.mpMax) return {ok: 0, m: 'Not enough manpower.'}; const cost = UNITS[kind].c * n * c.wage * (p.b.barracks ? .9 : 1); if (c.money < cost) return {ok: 0, m: 'Not enough money.'};
  c.money -= cost; addUnits(c.i, pid, kind, n); return {ok: 1, cost}; }
export function cutArmy(c, f) { for (const a of S.A) if (a.o === c.i) for (let k = 0; k < 5; k++) a.c[k] *= 1 - f; }
export function disband(a, f) { for (let k = 0; k < 5; k++) a.c[k] *= 1 - f; if (asz(a) < .3) rmArmy(a); }
export function splitArmy(a) { if (asz(a) < 2) return null; const b = mkArmy(a.o, a.p, 1, [1, 0, 0, 0, 0]); b.c = a.c.map(x => x / 2); a.c = a.c.map(x => x / 2); b.mor = a.mor; b.exp = a.exp; return b; }
export function mergeAt(o, pid) { const ars = S.P[pid].ar.filter(a => a.o === o && !a.wait); if (ars.length < 2) return; const m = ars[0]; for (let i = 1; i < ars.length; i++) { const a = ars[i]; const ta = asz(m), tb = asz(a); m.mor = (m.mor * ta + a.mor * tb) / (ta + tb); m.exp = (m.exp * ta + a.exp * tb) / (ta + tb); m.cmd = Math.max(m.cmd, a.cmd); for (let k = 0; k < 5; k++) m.c[k] += a.c[k]; rmArmy(a); } }
const stamp = new Int32Array(2600); let gen = 0; const prev = new Int32Array(2600);
export function canEnter(o, p) { const ctl = p.ctl; if (ctl === o || isAlly(o, ctl) || atWar(o, ctl)) return true; const pk = S.pk[key(o, ctl)]; if (pk && pk.ac) return true; const cc = S.C[ctl]; return !!(cc && (cc.vas === o || S.C[o].vas === ctl)); }
export function canSail(a, p) { return !!(p.co && (p.b.port || p.b.navalbase || a.c[4] > .5)); }
export function path(a, goal, maxD) { // BFS over land links + sea links; returns array of province ids
  const o = S.C[a.o]; gen++; const q = [a.p]; stamp[a.p] = gen; prev[a.p] = 0; let qi = 0; maxD = maxD || 60; const dist = {}; dist[a.p] = 0;
  while (qi < q.length) { const id = q[qi++]; if (id === goal) break; const p = S.P[id]; if (dist[id] >= maxD) continue;
    const lst = p.nb.concat(canSail(a, p) ? p.sl : []); for (const nx of lst) { if (stamp[nx] === gen) continue; const np = S.P[nx]; if (!canEnter(a.o, np)) continue; stamp[nx] = gen; prev[nx] = id; dist[nx] = dist[id] + 1; q.push(nx); } }
  if (stamp[goal] !== gen) return null; const r = []; let cur = goal; while (cur !== a.p) { r.push(cur); cur = prev[cur]; } return r.reverse(); }
export function order(a, goal) { const pth = path(a, goal); if (!pth) return false; a.path = pth; return true; }
export function nearestWhere(a, test, maxD) { // BFS: nearest province (by path) satisfying test
  gen++; const q = [a.p]; stamp[a.p] = gen; prev[a.p] = 0; const dist = {}; dist[a.p] = 0; let qi = 0;
  while (qi < q.length) { const id = q[qi++]; const p = S.P[id]; if (id !== a.p && test(p)) { const r = []; let cur = id; while (cur !== a.p) { r.push(cur); cur = prev[cur]; } return r.reverse(); } if (dist[id] >= (maxD || 14)) continue;
    for (const nx of p.nb.concat(canSail(a, p) ? p.sl : [])) { if (stamp[nx] === gen) continue; const np = S.P[nx]; if (!canEnter(a.o, np)) continue; stamp[nx] = gen; prev[nx] = id; dist[nx] = dist[id] + 1; q.push(nx); } }
  return null; }
function moveArmies() {
  for (const a of S.A) a.mv = 0;
  for (const a of S.A.slice()) { if (a.wait > 0) { a.wait--; continue; } if (!a.path.length) continue; const nx = a.path[0]; const from = S.P[a.p], to = S.P[nx]; if (!canEnter(a.o, to)) { a.path = []; continue; }
    const sea = !from.nb.includes(nx); if (sea && !canSail(a, from)) { a.path = []; continue; }
    const j = from.ar.indexOf(a); if (j >= 0) from.ar.splice(j, 1); a.p = nx; to.ar.push(a); a.path.shift(); a.mv = 1; if (sea) a.wait = 1; if (to.sg && to.sg.by !== a.o) { } } }
// ---------------- battles ----------------
function hostile(o1, o2) { return atWar(o1, o2); }
function battles() {
  for (const p of S.P) { if (!p || p.ar.length < 2) continue; const owners = [...new Set(p.ar.map(a => a.o))]; if (owners.length < 2) continue; let any = false; for (let i = 0; i < owners.length; i++) for (let j = i + 1; j < owners.length; j++) if (hostile(owners[i], owners[j])) any = true; if (!any) continue;
    let seed = owners.find(o => o === p.ctl) ?? (p.ar.find(a => !a.mv) || p.ar[0]).o; const sideA = owners.filter(o => !hostile(o, seed) && (o === seed || isAlly(o, seed) || S.C[o].vas === seed || S.C[seed].vas === o)); const sideB = owners.filter(o => !sideA.includes(o) && sideA.some(x => hostile(o, x)));
    if (!sideB.length) continue; const A = p.ar.filter(a => sideA.includes(a.o)), B = p.ar.filter(a => sideB.includes(a.o)); const fort = Math.max(...A.map(a => S.P[a.p].b.fort || 0)), terr = [0, 1, 1.15, 1.05, 1.4, 1.1, 1.25, 1][p.t] || 1;
    const pw = (ars, dm) => { let s = 0, air = 0, tot = 0; for (const a of ars) { const c = S.C[a.o]; const m = (1 + .12 * tk(c, 'mil')) * (.5 + .5 * a.mor / 100) * (1 + .2 * a.exp / 100) * a.cmd * a.sup; s += aStrength(a, 0) * m; air += a.c[3]; tot += asz(a); } const ab = 1 + Math.min(.5, air / Math.max(1, tot) * 2.5); return s * ab * dm; };
    const dA = terr * (1 + .25 * fort) * (p.ctl === seed || sideA.includes(p.ctl) ? 1.1 : 1); const sA = pw(A, dA), sB = pw(B, 1); if (sA <= 0 || sB <= 0) continue;
    const fA = cl(.09 * Math.pow(sB / sA, .6), .01, .45) * (.85 + rnd() * .3), fB = cl(.09 * Math.pow(sA / sB, .6), .01, .45) * (.85 + rnd() * .3);
    const hit = (ars, f, win) => { for (const a of ars) { const lost = asz(a) * f; for (let k = 0; k < 5; k++) a.c[k] *= 1 - f; a.mor = cl(a.mor + (win ? -2 : -12), 0, 100); a.exp = Math.min(100, a.exp + 3); const c = S.C[a.o]; c.exh = Math.min(100, c.exh + lost / Math.max(5, c.units) * 40); } };
    hit(A, fA, sA >= sB); hit(B, fB, sB > sA); p.pm = 1; S.fx = S.fx || []; S.fx.push({p: p.id, t: S.turn});
    const losers = sA >= sB ? B : A; const winners = sA >= sB ? A : B; const ratio = Math.min(sA, sB) / Math.max(sA, sB);
    for (const a of losers.slice()) { if (asz(a) < .4 || a.mor < 15 || (ratio < .6 && a.mor < 40)) retreat(a, winners); }
    S.C[S.hum[0]] && (S.fxlog = 1); }
}
function retreat(a, enemies) { const p = S.P[a.p]; const opts = p.nb.filter(q => { const np = S.P[q]; return !np.ar.some(x => enemies.some(e => e.o === x.o)) && canEnter(a.o, np) && (np.ctl === a.o || isAlly(a.o, np.ctl)); }); const dest = opts.length ? opts[Math.floor(rnd() * opts.length)] : -1;
  if (dest < 0) { rmArmy(a); return; } const i = p.ar.indexOf(a); p.ar.splice(i, 1); a.p = dest; S.P[dest].ar.push(a); a.path = []; a.mor = Math.max(5, a.mor - 8); }
function sieges() {
  for (const p of S.P) { if (!p || !p.ar.length) continue; const ctl = p.ctl; const mine = p.ar.filter(a => a.o === ctl || isAlly(a.o, ctl)); if (mine.length && mine.some(a => a.o === ctl || isAlly(a.o, ctl))) { p.sg = null; if (p.own !== ctl && mine.some(a => a.o === p.own || (isAlly(a.o, p.own) && atWar(a.o, ctl)))) { } continue; }
    const inv = p.ar.filter(a => atWar(a.o, ctl) && a.wait === 0); if (!inv.length) continue; const lib = inv.find(a => a.o === p.own || isAlly(a.o, p.own)); const by = (lib || inv[0]).o; const sz = inv.reduce((s, a) => s + asz(a), 0);
    if (lib && ctl !== p.own) { setCtl(p, p.own); if (!hum(by)) { } continue; }
    const need = 1 + 2 * (p.b.fort || 0) + (p.id === S.C[p.own].cap.p ? 1 : 0) + (p.t === 4 ? 1 : 0); if (!p.sg || p.sg.by !== by) p.sg = {by, n: 0, need}; p.sg.need = need; p.sg.n += sz >= 20 ? 2 : 1;
    if (p.sg.n >= need) { const prevCtl = p.ctl; setCtl(p, by); S.C[by].exh = Math.max(0, S.C[by].exh - 1); if (p.id === S.C[p.own].cap.p) S.C[p.own].exh = Math.min(100, S.C[p.own].exh + 15); S.C[p.own].exh = Math.min(100, S.C[p.own].exh + 1.5);
      lg('occ', '{0} occupied {1} ({2}).', '{0} استان {1} ({2}) را اشغال کرد.', by, p.own, p.id); if (hum(by)) S.ach.first = 1; if (S.C[p.own].pl.every(id => S.P[id].ctl !== p.own)) { S.C[p.own].alive && S.C[p.own].exh > 0; } } }
}
// ---------------- diplomacy ----------------
export const hasTruce = (a, b) => (S.truce[key(a, b)] || 0) > S.turn;
export function declareWar(a, b, why) {
  const A = S.C[a], B = S.C[b]; if (a === b || !A.alive || !B.alive || atWar(a, b) || isAlly(a, b) || A.vas === b || B.vas === a) return false;
  if (hasTruce(a, b)) { A.stab -= 6; addRel(a, b, -20); } const pk = S.pk[key(a, b)]; if (pk && pk.nap) { pk.nap = 0; for (const c of S.C) if (c.alive && c.i !== a) addRel(a, c.i, -3); }
  if (pk) { pk.tr = 0; pk.ac = 0; } S.wk[key(a, b)] = {a, b, t0: S.turn}; S.wars.push({a, b, t0: S.turn}); addRel(a, b, -40); lg('war', '{0} declared war on {1}!', '{0} به {1} اعلان جنگ داد!', a, b);
  for (const x of allies(b)) if (x !== a && !atWar(x, a) && !isAlly(x, a) && S.C[x].alive) { if (hum(x) ? false : rel(x, b) > 10 + (S.C[x].pers === 'isolationist' ? 30 : 0) || rnd() < .35) { joinWar(x, a); } else if (hum(x)) S.pend.push({k: 'call', c: x, a: b, b: a}); }
  for (const x of allies(a)) if (x !== b && !atWar(x, b) && !isAlly(x, b) && S.C[x].alive) { if (!hum(x) && rel(x, a) > 30 && rnd() < .5 && S.C[x].pers !== 'defensive' && S.C[x].pers !== 'isolationist') joinWar(x, b); else if (hum(x)) S.pend.push({k: 'call', c: x, a: a, b: b}); }
  return true; }
export function joinWar(x, e) { if (atWar(x, e) || isAlly(x, e)) return; const pk = S.pk[key(x, e)]; if (pk) { pk.nap = 0; pk.tr = 0; pk.ac = 0; } S.wk[key(x, e)] = {a: x, b: e, t0: S.turn}; S.wars.push({a: x, b: e, t0: S.turn}); addRel(x, e, -25); lg('join', '{0} joined the war against {1}.', '{0} در جنگ علیه {1} شرکت کرد.', x, e); }
export function warValue(c) { let v = 0; for (const id of c.pl) v += S.P[id].gdp + S.P[id].pop * 3 + 5; return v; }
export function lossFrac(of, by) { let t = 0, l = 0; for (const id of S.C[of].pl) { const p = S.P[id]; const v = p.gdp + p.pop * 3 + 5; t += v; if (p.ctl === by) l += v; } return t ? l / t : 0; }
export function peaceDeal(a, b, kind) { // a is the victor/proposer; kind: white | annex | vassal | repar
  const A = S.C[a], B = S.C[b]; const occB = B.pl.filter(id => S.P[id].ctl === a), occA = A.pl.filter(id => S.P[id].ctl === b);
  if (kind === 'annex') { occB.forEach(id => setOwner(S.P[id], a)); occA.forEach(id => setCtl(S.P[id], A.i)); }
  else if (kind === 'vassal') { occB.forEach(id => setCtl(S.P[id], B.i)); occA.forEach(id => setCtl(S.P[id], A.i)); B.vas = a; B.exh = 0; }
  else { occB.forEach(id => setCtl(S.P[id], B.i)); occA.forEach(id => setCtl(S.P[id], A.i)); if (kind === 'repar') { const v = Math.min(B.money + B.rev * 2, A.rev * 6); B.money -= v; A.money += v; } }
  delete S.wk[key(a, b)]; S.wars = S.wars.filter(w => !((w.a === a && w.b === b) || (w.a === b && w.b === a))); S.truce[key(a, b)] = S.turn + 12; S.A.filter(x => (x.o === a || x.o === b)).forEach(x => { const p = S.P[x.p]; if (p.ctl !== x.o && !isAlly(x.o, p.ctl) && p.ctl !== -1) { const home = nearestWhere(x, q => q.ctl === x.o, 20); x.path = home || []; } });
  A.exh = Math.max(0, A.exh - 15); B.exh = Math.max(0, B.exh - 15); S.C.forEach(c => { if (c.alive && c.pl.length === 0) kill(c); }); lg('peace', 'Peace between {0} and {1} ({2}).', 'صلح میان {0} و {1} ({2}).', a, b, kind); if (kind === 'annex' || kind === 'vassal') addRel(a, b, -10); else addRel(a, b, 15); }
export function pressure(tgt, prop) { const T = S.C[tgt]; const w = S.wk[key(tgt, prop)]; const months = w ? S.turn - w.t0 : 0; const lf = lossFrac(tgt, prop); const capOcc = S.P[T.cap.p] && S.P[T.cap.p].ctl === prop ? 40 : 0; return T.exh * .6 + lf * 160 + capOcc + months * .6 - S.C[prop].exh * .25; }
export function severity(tgt, prop, kind) { if (kind === 'white') return 10; if (kind === 'repar') return 25; const T = S.C[tgt]; if (kind === 'annex') { const lf = lossFrac(tgt, prop); return lf > 0 ? 20 + lf * 90 : 999; } if (kind === 'vassal') return 105; return 999; }
export function peaceAccept(tgt, prop, kind) { if (hum(tgt)) return {ok: 1}; const pr = pressure(tgt, prop), sv = severity(tgt, prop, kind) * (S.diff === 'easy' ? .85 : S.diff === 'hard' ? 1.1 : S.diff === 'expert' ? 1.2 : 1); return {ok: pr >= sv, pr, sv}; }
const INF = {nap: 5, tr: 5, al: 10, ac: 5, aid: 3, imp: 5, emb: 5};
export function propose(type, a, b) {
  const A = S.C[a], B = S.C[b]; if (!B.alive) return {ok: 0, m: 'Country no longer exists.'}; if (atWar(a, b)) return {ok: 0, m: 'At war.'}; const cost = INF[type] || 0; if (A.infl < cost) return {ok: 0, m: 'Not enough influence.'};
  const pk = pact(a, b); const r = rel(b, a); let sc = -999, why = '';
  if (type === 'nap') { sc = r + 20 + (B.pers === 'diplomatic' ? 10 : 0) - (B.pers === 'aggressive' ? 15 : 0) - 15; why = 'Relations too low.'; if (pk.nap) return {ok: 0, m: 'Already signed.'}; }
  else if (type === 'tr') { sc = r + 10 + (B.pers === 'economic' ? 15 : 0) - (B.pers === 'isolationist' ? 25 : 0) - 5; why = 'No interest in trade.'; if (pk.tr) return {ok: 0, m: 'Already signed.'}; }
  else if (type === 'al') { const ce = enemies(a).filter(e => enemies(b).includes(e)).length; sc = r - 25 + ce * 15 + (milPower(A) > milPower(B) ? 6 : 0) - (B.pers === 'isolationist' ? 35 : 0) + (B.pers === 'diplomatic' ? 8 : 0) + (pk.nap ? 8 : 0) + (pk.tr ? 6 : 0) - 8; why = 'They do not trust you enough.'; if (pk.al) return {ok: 0, m: 'Already allied.'}; }
  else if (type === 'ac') { sc = r - 15; why = 'They refuse passage.'; if (pk.ac) return {ok: 0, m: 'Already granted.'}; }
  else if (type === 'imp') { A.infl -= cost; addRel(a, b, 8); return {ok: 1, m: 'Relations improved.'}; }
  if (!hum(b) && sc < 0) { if (type !== 'imp') { A.infl -= Math.ceil(cost / 2); } return {ok: 0, m: why, sc}; }
  A.infl -= cost; pk[type] = 1; if (type === 'al') A.pm = (A.pm || 0) + 1; addRel(a, b, type === 'al' ? 15 : 6); lg('pact', '{0} and {1} signed a ' + ({nap: 'non-aggression pact', tr: 'trade agreement', al: 'military alliance', ac: 'military access agreement'}[type]) + '.', '{0} و {1} ' + ({nap: 'پیمان عدم تجاوز', tr: 'قرارداد تجاری', al: 'اتحاد نظامی', ac: 'توافق عبور نیروها'}[type]) + ' امضا کردند.', a, b); return {ok: 1, m: 'Accepted.', sc}; }
export function breakPact(a, b, type) { const pk = pact(a, b); if (!pk[type]) return; pk[type] = 0; addRel(a, b, type === 'al' ? -25 : -12); if (type === 'al' || type === 'nap') for (const c of S.C) if (c.alive && c.i !== a && c.i !== b) addRel(a, c.i, -2); }
export function aid(a, b, amt) { const A = S.C[a]; if (A.money < amt || A.infl < 3) return false; A.money -= amt; A.infl -= 3; S.C[b].money += amt; addRel(a, b, Math.min(25, 4 + amt / Math.max(1, S.C[b].rev) * 6)); return true; }
export function toggleEmbargo(a, b) { S.emb[a] = S.emb[a] || {}; if (S.emb[a][b]) { delete S.emb[a][b]; return false; } if (S.C[a].infl < 5) return null; S.C[a].infl -= 5; S.emb[a][b] = 1; addRel(a, b, -20); return true; }
export function createUnion(c, name) { const al = allies(c.i); if (al.length < 1) return null; const m = [c.i, ...al]; const b = {id: 'u' + S.turn + c.i, en: name || cname(c.i, 'en') + ' Union', fa: name || 'اتحادیهٔ ' + cname(c.i, 'fa'), m, lead: c.i}; S.blocs.push(b); for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const pk = pact(m[i], m[j]); pk.al = 1; pk.tr = 1; addRel(m[i], m[j], 8); } return b; }
export function changeGov(c, g) { if (c.infl < 15) return false; c.infl -= 15; c.gov = g; c.stab -= 12; return true; }
export const api = { cutArmy, richen: c => { const ps = c.pl.map(id => S.P[id]); const p = ps[Math.floor(rnd() * ps.length)]; p.rich = 1; if (!p.rs.length) p.rs.push(Math.floor(rnd() * 11)); }, popHit: (c, f) => c.pl.forEach(id => { S.P[id].pop *= 1 - f; }), neighbors, relNeighbor: (c, d) => neighbors(c).forEach(n => addRel(c.i, n, d)),
  mobilize: (c, f) => { const u = Math.max(2, units(c) * f); addUnits(c.i, c.cap.p, 'inf', u); }, calmWorst: (c, v) => { let w = null; c.pl.forEach(id => { const p = S.P[id]; if (!w || p.stab < w.stab) w = p; }); if (w) w.pen = Math.max(0, (w.pen || 0) - v); c.stab += 1; },
  devBoost: (c, n) => c.pl.forEach(id => { S.P[id].dev = Math.min(100, S.P[id].dev + n); }), moraleAll: (c, n) => S.A.forEach(a => { if (a.o === c.i) a.mor = Math.min(100, a.mor + n); }) };
// ---------------- construction & research ----------------
export function buildCost(c, k) { return BLD[k].c * (.3 + (c.wage || .5)); }
export function build(c, pid, k) { const p = S.P[pid]; if (!p || p.own !== c.i || p.ctl !== c.i) return {ok: 0, m: 'Not your province.'}; if (p.bq.length >= 3) return {ok: 0, m: 'Queue is full.'}; if (k === 'port' && !p.co || k === 'navalbase' && !(p.co && p.b.port)) return {ok: 0, m: 'Needs a coastline/port.'};
  if ((p.b[k] || 0) + p.bq.filter(x => x.k === k).length >= 3) return {ok: 0, m: 'Maximum level.'}; const cost = buildCost(c, k); if (c.money < cost) return {ok: 0, m: 'Not enough money.'}; c.money -= cost; p.bq.push({k, left: BLD[k].t}); return {ok: 1, cost}; }
export function research(c, b) { const L = c.tech[b] + 1; if (L > 5) return false; c.res = {b, prog: c.res.b === b ? c.res.prog : 0}; return true; }
function stepBuild(c) { for (const id of c.pl) { const p = S.P[id]; if (!p.bq.length) continue; const q = p.bq[0]; if (--q.left <= 0) { p.b[q.k] = (p.b[q.k] || 0) + 1; if (q.k === 'rail') p.infra = Math.min(100, p.infra + 10); if (q.k === 'road') p.infra = Math.min(100, p.infra + 5); if (q.k === 'factory') p.dev = Math.min(100, p.dev + 1); p.bq.shift(); if (hum(c)) lg('built', 'Construction finished in province {0}.', 'ساخت‌وساز در استان {0} تمام شد.', p.id); } } }
function stepResearch(c) { if (c.res.b < 0) return; c.res.prog += c.rp || 1; const L = c.tech[c.res.b] + 1; if (L > 5) { c.res = {b: -1, prog: 0}; return; } const cost = techCost(c.res.b, L); if (c.res.prog >= cost) { c.tech[c.res.b]++; if (hum(c)) { lg('tech', 'Research complete: {0}.', 'پژوهش کامل شد: {0}.', c.res.b * 10 + L); c.rc = (c.rc || 0) + 1; } c.res = {b: -1, prog: c.res.prog - cost > 0 && false ? 0 : 0}; } }
// ---------------- monthly processing ----------------
function growth(c) { const gv = GOV[c.gov], po = POLICY[c.pol]; const war = atWarAny(c.i); const recess = S.rec > 0 ? .25 : 1; const gpc = c.gdp / Math.max(.05, c.popM) * 1000; const cat = 1.5 - Math.min(1, gpc / 60000);
  const hosp = tk(c, 'med'); for (const id of c.pl) { const p = S.P[id]; const occ = p.ctl !== c.i; const g = (.025 / 12) * gv.e * po.g * (1 + .06 * tk(c, 'ind')) * (1 + .1 * p.infra / 100) * (.6 + .4 * p.stab / 100) * cat * recess * (1 + .08 * (p.b.factory || 0) + .03 * (p.b.trade || 0)) * (occ ? -1.2 : 1) * (war ? .85 : 1);
    p.gdp = Math.max(.01, p.gdp * (1 + g)); const food = c.foodR || 1; const pg = (.009 / 12) * (1 + .1 * hosp + .08 * (p.b.hosp || 0)) * (p.stab > 40 ? 1 : .4) * cat * (food < .75 ? .3 : 1); p.pop = Math.max(.001, p.pop * (1 + pg - (occ ? .002 : 0)));
    p.dev = Math.min(100, p.dev + .01 * (1 + tk(c, 'sci') * .2)); p.pen = Math.max(0, (p.pen || 0) - 1); }
  const ps = p => 0; }
function stability(c) { const gv = GOV[c.gov], po = POLICY[c.pol]; const occ = c.pl.filter(id => S.P[id].ctl !== c.i).length / Math.max(1, c.pl.length);
  let t = 55 + gv.s + c.soc * 4 + c.sec * 1.2 + po.s - Math.max(0, c.tax - .25) * 90 - c.exh * .28 - occ * 35 + (c.money < 0 ? -14 : 0) + (c.foodR < .75 ? -8 : 0) + tk(c, 'med') * .8 + (c.libertyHit ? -3 : 0) - (c.units > c.mpMax * .8 ? 4 : 0) + (c.pers === 'isolationist' ? 2 : 0); if (c.vas >= 0) t -= 4;
  c.stab = cl(c.stab + (t - c.stab) * .12, 0, 100); c.pl.forEach(id => { const p = S.P[id]; p.stab = cl(c.stab + (id % 7 - 3) * 2.2 - (p.pen || 0) - (p.ctl !== c.i ? 15 : 0), 0, 100); }); }
function rebellion(c) { if (c.stab > 28 || c.pl.length < 2 || rnd() > (30 - c.stab) / 120) return; let w = null; c.pl.forEach(id => { const p = S.P[id]; if (id !== c.cap.p && p.ctl === c.i && (!w || p.stab < w.stab)) w = p; }); if (!w) return; const grp = [w.id]; w.nb.forEach(q => { const np = S.P[q]; if (np.own === c.i && np.ctl === c.i && np.id !== c.cap.p && np.stab < 45 && grp.length < Math.max(1, Math.floor(c.pl.length * .4))) grp.push(q); });
  const nn = cname(c.i, 'en'), nf = cname(c.i, 'fa'); const s = spawn(c, grp, ['Free ' + nn, 'آزاد ' + nf]); if (!s) return; s.money = s.rev * 4 + 1; s.gov = 'republic'; s.tech = c.tech.map(t => Math.max(0, t - 1)); for (const id of grp) { const p = S.P[id]; p.pen = 0; mkArmy(s.i, id, Math.max(2, p.pop * 1000 * .004)); }
  S.wk[key(s.i, c.i)] = {a: s.i, b: c.i, t0: S.turn}; S.wars.push({a: s.i, b: c.i, t0: S.turn}); c.stab += 4; lg('rebel', 'Rebellion! {0} broke away from {1}.', 'قیام! {0} از {1} جدا شد.', s.i, c.i); }
function pickEvent(c, glob) { const tot = []; let sum = 0; for (const e of EVENTS) { if (glob && !e.glob) continue; if (c.evCd[e.id] > S.turn) continue; let ok = false; try { ok = e.cond(c, S, api); } catch (x) { ok = false; } if (ok) { tot.push(e); sum += e.w; } } let r = rnd() * sum; for (const e of tot) { if ((r -= e.w) < 0) return e; } return null; }
function events(c) { if (!c.alive) return; econ(c, false); const h = hum(c); if (rnd() < (h ? .15 : .035)) { const e = pickEvent(c); if (!e) return; c.evCd[e.id] = S.turn + 14; if (h) S.pend.push({k: 'event', c: c.i, e: e.id}); else { const ch = e.ch[Math.floor(rnd() * e.ch.length)]; try { ch.fx(c, S, api); } catch (x) {} } } }
export function applyEvent(c, eid, ci) { const e = EVENTS.find(x => x.id === eid); if (e && e.ch[ci]) e.ch[ci].fx(c, S, api); econ(c, false); }
function relDrift() { const n = S.C.length; for (let a = 0; a < n; a++) { if (!S.C[a].alive) continue; for (let b = a + 1; b < n; b++) { const i = a * CAPN + b; const d = S.rb[i] - S.rel[i]; if (d) { const v = Math.round(S.rel[i] + d * .04 + (d > 0 ? .3 : -.3)); S.rel[i] = S.rel[b * CAPN + a] = v; } } } }
function prices() { for (let r = 0; r < 11; r++) { const base = RES[r].p; const wars = S.wars.length; let t = base * (1 + (r <= 2 ? Math.min(.4, wars * .02) : 0)) * (S.rec > 0 ? .85 : 1); S.price[r] += (t - S.price[r]) * .1 + (rnd() - .5) * .04 * base; S.price[r] = cl(S.price[r], base * .5, base * 2.2); } }
export function processTurn() {
  S.turn++; S.m++; if (S.m > 12) { S.m = 1; S.y++; } S.fx = []; if (S.rec > 0) S.rec--; else if (rnd() < .004) { S.rec = 12; lg('glob', 'A global recession begins.', 'رکود جهانی آغاز شد.'); S.C.forEach(c => { if (c.alive && hum(c)) { const e = EVENTS.find(x => x.id === 'recession'); S.pend.push({k: 'event', c: c.i, e: e.id}); } }); }
  const live = S.C.filter(c => c.alive); const wp = new Float64Array(11);
  for (const c of live) { econ(c, true); for (let r = 0; r < 11; r++) wp[r] += c.prodv[r]; if (c.money < -c.rev * 6 && !hum(c)) { cutArmy(c, .1); c.money += c.rev; } stepBuild(c); stepResearch(c); growth(c); c.infl = Math.min(40 + tk(c, 'com') * 5, c.infl + 2 + (c.pers === 'diplomatic' ? 1 : 0) + tk(c, 'com') * .3); if (c.exh > 0) c.exh = Math.max(0, c.exh - (atWarAny(c.i) ? -.25 : 1.5)); if (c.exh > 100) c.exh = 100; c.libertyHit = 0; }
  S.wp = wp; if (hooks.ai) hooks.ai(live.filter(c => !hum(c))); moveArmies(); battles(); sieges();
  for (const c of live) { if (!c.alive) continue; if (c.pl.length === 0) { kill(c); continue; } if (c.pl.every(id => S.P[id].ctl !== c.i) && c.pl.length) { /* fully occupied */ c.exh = 100; } }
  if (hooks.aiPeace) hooks.aiPeace();
  for (const c of S.C.filter(x => x.alive)) { stability(c); rebellion(c); events(c); }
  for (const a of S.A) { a.sup = cl(.55 + S.P[a.p].infra / 220 + (S.P[a.p].ctl === a.o || isAlly(a.o, S.P[a.p].ctl) ? .3 : 0), .3, 1); a.mor = Math.min(100, a.mor + (S.P[a.p].ctl === a.o ? 2.5 : .8)); if (a.sup < .6) for (let k = 0; k < 5; k++) a.c[k] *= .99; }
  for (const a of S.A.slice()) if (asz(a) < .15) rmArmy(a); S.C.forEach(c => { if (c.alive && !hum(c)) mergeAllAI(c); });
  if (S.turn % 3 === 0) relDrift(); prices(); S.C.forEach(c => { if (c.alive && hum(c)) { const e = econ(c, false); S.hist.push({t: S.turn, c: c.i, gdp: c.gdp, pop: c.popM, mil: milPower(c), rank: rankOf(c, x => x.gdp) }); } }); if (S.hist.length > 1500) S.hist.splice(0, 100);
  checkVictory(); S.C.forEach(c => { if (c.alive && c.pl.length === 0) kill(c); });
}
function mergeAllAI(c) { const seen = new Set(); for (const a of S.A) if (a.o === c.i && !seen.has(a.p)) { seen.add(a.p); mergeAt(c.i, a.p); } }
// ---------------- victory / achievements ----------------
export function worldShare(c) { const tot = S.P.length - 1; return c.pl.length / tot; }
export function checkVictory() {
  for (const hid of S.hum) { const c = S.C[hid]; if (!c.alive || c.pl.length === 0) { if (!S.over) S.over = {t: 'lose', c: hid}; continue; } econ(c, false); const sh = worldShare(c); const ac = S.ach;
    if (c.units >= 1000) ac.army = 1; if ((c.rc || 0) >= 1 && c.tech.some(t => t >= 5)) ac.tech = 1; if ((c.rc || 0) >= 10) ac.ind = 1; if ((c.pm || 0) >= 3) ac.dip = 1; if (sh >= .5) ac.dom = 1; if (S.turn >= 12 && rankOf(c, x => x.gdp) <= 3) ac.rich = 1; if (S.turn - (c.lastWar || 0) >= 60 && !atWarAny(hid)) ac.peace = 1; if (atWarAny(hid)) c.lastWar = S.turn;
    const cont = S.C.filter(x => x.alive && x.cont === c.cont).length; const tp = S.P.filter(p => p && S.C[p.own] && S.C[p.own].cont === c.cont).length; const mine = S.P.filter(p => p && p.own === hid && S.C[p.o0 !== undefined ? 0 : 0]).length; if (tp && c.pl.filter(id => true).length / tp > .7 && cont >= 1) ac.cont = 1;
    let won = false; const v = S.vic; if (v === 'dom' && sh >= .6) won = true; if (v === 'eco' && rankOf(c, x => x.gdp) === 1 && S.turn > 12) won = true; if (v === 'mil' && rankOf(c, milPower) === 1 && S.turn > 12) won = true; if (v === 'reg' && ac.cont) won = true; if (v === 'surv' && S.y >= 2075) won = true;
    if (won && !S.over) { S.over = {t: 'win', c: hid}; if (S.hardPick) ac.surv = 1; } }
}
// ---------------- save / load ----------------
const b64 = a => { let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i] + 128); return btoa(s); };
const unb64 = (s, n) => { const r = atob(s), a = new Int8Array(n); for (let i = 0; i < n && i < r.length; i++) a[i] = (r.charCodeAt(i) - 128) << 24 >> 24; return a; };
export function serialize() { const r = Math.round; return JSON.stringify({v: 1, S: {seed: S.seed, turn: S.turn, y: S.y, m: S.m, diff: S.diff, mode: S.mode, vic: S.vic, scn: S.scn, aid: S.aid, wars: S.wars, wk: S.wk, pk: S.pk, emb: S.emb, truce: S.truce, log: S.log.slice(0, 60), pend: S.pend, offers: S.offers, hist: S.hist.slice(-300), ach: S.ach, price: S.price, rec: S.rec, hum: S.hum, pl: S.pl, blocs: S.blocs, over: S.over || null, hardPick: S.hardPick || 0, wp: Array.from(S.wp), gdp0: S.gdp0, pop0: S.pop0},
  C: S.C.map(c => { const o = Object.assign({}, c); delete o.prodv; delete o.dem; return o; }), P: S.P.map(p => p && [p.own, p.ctl, +p.pop.toFixed(4), +p.gdp.toFixed(3), +p.dev.toFixed(1), +p.infra.toFixed(1), +p.stab.toFixed(1), r(p.pen || 0), p.b, p.bq, p.sg, p.rich, p.rs]), A: S.A.map(a => ({id: a.id, o: a.o, p: a.p, c: a.c.map(x => +x.toFixed(3)), mor: r(a.mor), exp: r(a.exp), cmd: +a.cmd.toFixed(2), path: a.path, wait: a.wait})), rel: b64(S.rel.subarray(0, S.C.length * CAPN)), rb: b64(S.rb.subarray(0, S.C.length * CAPN)), nC: S.C.length}); }
export function deserialize(txt) { const d = JSON.parse(txt); const s = d.S; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, s); S.wp = Float64Array.from(s.wp); S.C = d.C.map(c => { c.prodv = null; return c; }); S.rel = new Int8Array(CAPN * CAPN); S.rb = new Int8Array(CAPN * CAPN); S.rel.set(unb64(d.rel, d.nC * CAPN)); S.rb.set(unb64(d.rb, d.nC * CAPN)); S.fx = []; S.econReady = 1;
  S.P = [0]; WD.provinces.forEach(sp => { const q = d.P[sp.id]; S.P[sp.id] = {id: sp.id, own: q[0], ctl: q[1], o0: sp.c, n: sp.n, cx: sp.cx, cy: sp.cy, bb: sp.bb, t: sp.t, h: sp.h, co: sp.co, nb: sp.nb, sl: [], rs: q[12], rich: q[11], pop: q[2], gdp: q[3], dev: q[4], infra: q[5], stab: q[6], pen: q[7], b: q[8], bq: q[9], sg: q[10], ar: []}; }); WD.sea.forEach(([a, b]) => { S.P[a].sl.push(b); S.P[b].sl.push(a); });
  S.A = d.A.map(a => { a.mv = 0; a.sup = 1; S.P[a.p].ar.push(a); return a; }); S.C.forEach(c => { if (c.alive) econ(c, false); }); return S; }
