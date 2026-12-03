// Strategic AI for all non-human countries. Works directly on simulation data (never touches UI).
import {S, hooks, rnd, key} from './core.js';
import * as K from './core.js';
import {UNITS} from './data.js';
const DM = {easy: {rec: .7, war: 3, bld: .12}, normal: {rec: 1, war: 2, bld: .25}, hard: {rec: 1.2, war: 1.5, bld: .35}, expert: {rec: 1.35, war: 1.25, bld: .45}};
const PM = {aggressive: .0055, expansionist: .005, defensive: .0042, balanced: .0032, opportunistic: .0036, diplomatic: .0024, economic: .0022, isolationist: .003};
const BW = {economic: ['factory', 'trade', 'univ', 'power', 'port', 'rail'], aggressive: ['barracks', 'base', 'factory', 'fort', 'road'], defensive: ['fort', 'barracks', 'road', 'factory', 'hosp'], expansionist: ['barracks', 'rail', 'port', 'factory', 'base'], default: ['factory', 'farm', 'mine', 'road', 'univ', 'hosp', 'port', 'rail', 'power', 'trade']};
const RW = {aggressive: ['mil', 'avi', 'ind', 'nav'], defensive: ['mil', 'agr', 'med', 'com'], economic: ['eco', 'ind', 'sci', 'com'], expansionist: ['mil', 'nav', 'ind', 'avi'], default: ['sci', 'eco', 'ind', 'agr', 'med', 'ene', 'com', 'mil']};
import {BR} from './data.js';
const pw = c => K.milPower(c) + 1;
const blocPower = c => { let s = pw(c); for (const x of K.allies(c.i)) if (S.C[x].alive) s += pw(S.C[x]) * .6; return s; };
function aiEconomy(c, dm) {
  if (c.money < 0) { c.tax = Math.min(.4, c.tax + .01); K.cutArmy(c, .06); } else if (c.money > c.rev * 12 && c.tax > .2) c.tax -= .003;
  if (c.res.b < 0 && c.money > c.rev) { const l = RW[c.pers] || RW.default; const order = l.map(b => BR.indexOf(b)).filter(i => c.tech[i] < 5).sort((a, b) => c.tech[a] - c.tech[b]); if (order.length) K.research(c, order[0]); }
  if (rnd() < dm.bld && c.money > c.rev * 3) { const ps = c.pl.filter(id => S.P[id].ctl === c.i && S.P[id].bq.length < 2); if (ps.length) { const id = ps[Math.floor(rnd() * ps.length)]; const l = BW[c.pers] || BW.default; K.build(c, id, l[Math.floor(rnd() * l.length)]); } }
  const war = K.atWarAny(c.i); const tgt = Math.min(c.mpMax * .9, Math.sqrt(c.popM * 1000) * (c.mil0 / 100) * 1.2 * (.5 + .5 * Math.min(1, c.gdp / Math.max(.1, c.popM) / 20)) * (PM[c.pers] / .0032) * dm.rec * (war ? 1.5 : 1)); const u = c.units;
  if (u < tgt * .9 && c.money > c.rev * 2) { const n = Math.max(1, Math.min(tgt * .06 + 1, tgt - u)); const r = rnd(); const kind = r < .22 && K.canUnit(c, 'arm') ? 'arm' : r < .35 && K.canUnit(c, 'art') ? 'art' : r < .42 && K.canUnit(c, 'air') ? 'air' : 'inf'; K.recruit(c, c.cap.p, kind, n); }
  else if (u > tgt * 1.35 && !war) K.cutArmy(c, .03);
}
function aiDiplomacy(c) {
  const nb = K.neighbors(c); if (nb.length && c.infl >= 6) { const n = nb[Math.floor(rnd() * nb.length)]; if (!S.hum.includes(n) && !K.atWar(c.i, n)) { if (!K.pact(c.i, n).nap && c.pers !== 'aggressive') K.propose('nap', c.i, n); else if (!K.pact(c.i, n).tr) K.propose('tr', c.i, n); } }
  if (c.pers !== 'isolationist' && c.infl >= 12 && K.allies(c.i).length < 4) { const k = Math.floor(rnd() * S.C.length); const o = S.C[k]; if (o && o.alive && k !== c.i && !S.hum.includes(k) && K.rel(c.i, k) > 30 && !K.atWar(c.i, k) && o.vas < 0) K.propose('al', c.i, k); }
}
function aiWar(c, dm) {
  if (c.vas >= 0 || c.exh > 20 || c.units < 3 || c.money < 0) return; const wars = K.enemies(c.i).length; if (wars >= (c.pers === 'aggressive' ? 2 : 1) || S.wars.length > 12) return;
  const f = {aggressive: .8, expansionist: .9, opportunistic: 1, balanced: 1.6, defensive: 3, economic: 3, diplomatic: 3.5, isolationist: 4}[c.pers]; const my = blocPower(c);
  let best = null, bs = 0; for (const n of K.neighbors(c)) { const o = S.C[n]; if (!o.alive || K.isAlly(c.i, n) || K.hasTruce(c.i, n) || o.vas === c.i || K.rel(c.i, n) > 30) continue; let r = my / blocPower(o); if (K.atWarAny(n)) r *= 1.25; const need = dm.war * f; if (r > need && r > bs) { bs = r; best = n; } }
  if (best !== null && rnd() < (c.pers === 'aggressive' ? .35 : .18)) K.declareWar(c.i, best);
}
function aiArmies(c) {
  const mine = S.A.filter(a => a.o === c.i); if (!mine.length) return; const en = K.enemies(c.i); if (!en.length) return; const big = mine.reduce((m, a) => K.asz(a) > K.asz(m) ? a : m, mine[0]);
  let obj = K.nearestWhere(big, p => p.own === c.i && p.ctl !== c.i && K.atWar(c.i, p.ctl), 16) || K.nearestWhere(big, p => K.atWar(c.i, p.ctl), 18);
  const goal = obj ? obj[obj.length - 1] : -1;
  for (const a of mine) { if (a.wait) continue; if (a.mor < 28 && S.P[a.p].ctl === c.i) { a.path = []; continue; }
    if (goal >= 0) { const nxt = a.path.length ? a.path[a.path.length - 1] : -1; if (nxt !== goal) { if (!K.order(a, goal)) { const o2 = K.nearestWhere(a, p => K.atWar(c.i, p.ctl), 18); a.path = o2 || []; } }
      if (a.path.length) { const nx = S.P[a.path[0]]; const foe = nx.ar.filter(x => K.atWar(x.o, c.i)); if (foe.length) { const fs = foe.reduce((s, x) => s + K.aStrength(x, 0), 0), ms = K.aStrength(a, 0); const lim = S.diff === 'expert' ? 1.2 : S.diff === 'easy' ? .6 : .85; if (ms < fs * lim && big !== a) a.path = []; else if (ms < fs * lim && big === a && S.P[a.p].ctl !== c.i) a.path = []; } } }
    else if (S.P[a.p].ctl !== c.i && !K.isAlly(c.i, S.P[a.p].ctl)) { const h = K.nearestWhere(a, p => p.ctl === c.i, 20); a.path = h || []; } }
}
hooks.ai = list => { const dm = DM[S.diff] || DM.normal; for (const c of list) { if (!c.alive) continue; aiEconomy(c, dm); if ((S.turn + c.i) % 4 === 0) aiDiplomacy(c); if ((S.turn + c.i) % 3 === 0) aiWar(c, dm); aiArmies(c); } };
hooks.aiPeace = () => {
  for (const w of S.wars.slice()) { if (!S.wk[key(w.a, w.b)]) continue; const a = w.a, b = w.b, ha = S.hum.includes(a), hb = S.hum.includes(b); if ((S.turn - w.t0) < 3) continue;
    if (!ha && !hb) { const pa = K.pressure(a, b), pb = K.pressure(b, a); const lo = pa > pb ? a : b, hi = lo === a ? b : a; const pr = Math.max(pa, pb); if (pr > 10 && rnd() < .35) { const kinds = K.lossFrac(lo, hi) > .12 ? ['vassal', 'annex', 'white'] : ['white']; for (const k of kinds) { if (K.peaceAccept(lo, hi, k).ok) { K.peaceDeal(hi, lo, k); break; } } } else if (S.turn - w.t0 > 60 && S.C[a].exh > 35 && S.C[b].exh > 35 && K.peaceAccept(b, a, 'white').ok) K.peaceDeal(a, b, 'white'); }
    else { const h = ha ? a : b, ai = ha ? b : a; if ((S.turn - w.t0) % 3 || S.pend.some(e => e.k === 'offer' && e.c === h && e.from === ai)) continue; if (K.pressure(ai, h) >= 22) S.pend.push({k: 'offer', c: h, from: ai, kind: 'white'}); else if (K.pressure(h, ai) >= 35) S.pend.push({k: 'demand', c: h, from: ai, kind: K.lossFrac(h, ai) > .2 ? 'annex' : 'white'}); } }
};
