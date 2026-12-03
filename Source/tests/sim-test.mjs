import fs from 'fs'; import {S, WD, loadWorld, newGame, processTurn, econ, milPower, rankList, atWarAny, serialize, deserialize} from '../src/core.js'; import '../src/ai.js';
loadWorld(JSON.parse(fs.readFileSync('assets/www/data/world.json')));
const scn = process.argv[2] || 'modern', turns = +process.argv[3] || 120;
newGame({scn, diff: 'normal', pl: [WD.countries.findIndex(c => c.n === 'Germany')], seed: 7});
const t0 = Date.now(); const rep = () => { const live = S.C.filter(c => c.alive); const prov = S.P.filter(p => p); console.log(`T${S.turn} ${S.y}-${S.m} alive ${live.length} wars ${S.wars.length} armies ${S.A.length} units ${live.reduce((s, c) => s + c.units, 0) | 0} negMoney ${live.filter(c => c.money < 0).length} nan ${live.filter(c => !isFinite(c.money) || !isFinite(c.gdp)).length} worldGDP ${live.reduce((s, c) => s + c.gdp, 0) | 0} ms ${Date.now() - t0}`); };
let rb=0; rep(); for (let i = 0; i < turns; i++) { processTurn(); if ((i + 1) % 20 === 0) rep(); }
const us = S.C[WD.countries.findIndex(c => c.n === 'United States of America')], de = S.C[S.pl]; console.log('US', us.gdp | 0, us.rev | 0, us.net | 0, us.units | 0, 'DE', de.gdp | 0, de.rev | 0, de.net | 0, de.units | 0, de.money | 0, 'stab', de.stab | 0);
console.log('rebels',S.log.filter(l=>l.k==='rebel').length,'peace',S.log.filter(l=>l.k==='peace').length,'wars declared',S.log.filter(l=>l.k==='war').length);console.log('top gdp', rankList(c => c.gdp).slice(0, 6).map(x => x.c.n + ':' + (x.v | 0)).join(', ')); console.log('top mil', rankList(milPower).slice(0, 5).map(x => x.c.n + ':' + (x.v | 0)).join(', '));
const s = serialize(); console.log('save KB', s.length / 1024 | 0); deserialize(s); processTurn(); console.log('reload ok', S.turn);
