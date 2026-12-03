// Renders store screenshots (1600x900) from the real game running in Chromium (phone-sized viewport 800x450 @2x). These are simulations, not photos of a phone.
import {chromium} from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('assets/www'); const out = path.resolve(process.argv[2] || '../Screenshots'); const mime = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2'};
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': mime[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); }).listen(8780);
const b = await chromium.launch();
for (const lang of ['fa', 'en']) {
  const dir = path.join(out, lang === 'fa' ? 'Persian_fa' : 'English_en'); fs.mkdirSync(dir, {recursive: true});
  const ctx = await b.newContext({viewport: {width: 800, height: 450}, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'});
  await ctx.addInitScript(l => { localStorage.setItem('eon_cfg', JSON.stringify({lang: l, gfx: 'ultra', scale: 1, theme: 'dark', music: 0, sfx: 0, labels: true, autosave: false})); }, lang);
  const pg = await ctx.newPage(); await pg.goto('http://localhost:8780/index.html?debug'); await pg.waitForFunction(() => window.__ready === true && window.EON && window.EONM, null, {timeout: 60000});
  let n = 0; const shot = async (name, wait = 900) => { await pg.waitForTimeout(wait); n++; await pg.screenshot({path: path.join(dir, `${String(n).padStart(2, '0')}_${name}.png`)}); };
  const clear = async () => { for (let k = 0; k < 6; k++) { const b1 = await pg.$('#ev:not([hidden]) [data-a="evc"], #ev:not([hidden]) [data-a="evn"]'); if (!b1) break; await b1.click(); await pg.waitForTimeout(200); } };
  await shot('main_menu', 1500);
  await pg.click('[data-a="new"]'); await shot('new_game');
  await pg.click('[data-a="tosel"]'); await pg.fill('.sel .in', 'Germany'); await pg.waitForTimeout(300); await pg.click('.sel .lst .row'); await shot('choose_country', 1800);
  await pg.click('.sel [data-a="pick"]'); await pg.waitForTimeout(3800); await pg.evaluate(() => { EONM.focus(1200, 520, EONM.minZ() * 1.05); }); await shot('world_political', 1500);
  await pg.evaluate(() => { const S = EON.S; const c = S.C[S.pl]; EONM.focus(c.cap.x, c.cap.y, 3.4); }); await pg.waitForTimeout(1200); await pg.mouse.click(400, 225); await shot('province_panel', 1200);
  await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="dip"]'); await pg.click('[data-a="dipf"][data-v="all"]'); await pg.fill('#mbody .in', 'France'); await pg.waitForTimeout(300); await pg.click('#mbody .lst .row'); await shot('diplomacy'); await pg.click('[data-a="close"]');
  await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="tech"]'); await pg.click('.tc.av >> nth=0'); await shot('technology', 3600); await pg.click('[data-a="close"]');
  await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="eco"]'); await shot('economy', 3600); await pg.click('[data-a="close"]');
  // war scene: new game as Brazil, declare war on Argentina, simulate 14 months
  await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="quit"]'); await pg.waitForTimeout(700); await pg.click('[data-a="new"]'); await pg.click('[data-a="tosel"]'); await pg.fill('.sel .in', 'Brazil'); await pg.waitForTimeout(300); await pg.click('.sel .lst .row'); await pg.click('.sel [data-a="pick"]'); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { const K = EON, S = K.S; const idx = n => S.C.findIndex(c => c.n === n); const a = idx('Brazil'), b = idx('Argentina'); K.declareWar(a, b); for (let i = 0; i < 13; i++) K.processTurn(); S.pend = []; S.over = null; });
  await pg.click('#endb'); await pg.waitForTimeout(1500); await clear(); await pg.click('[data-a="layers"]'); await pg.click('[data-a="layer"][data-v="military"]'); await pg.click('[data-a="layers"]');
  await pg.evaluate(() => { const S = EON.S, idx = n => S.C.findIndex(c => c.n === n); const A = S.C[idx('Argentina')].cap, B = S.C[idx('Brazil')].cap; EONM.focus((A.x * 2 + B.x) / 3 - 70, (A.y * 2 + B.y) / 3 - 30, 1.4); EON.S.fx = EON.S.P.filter(p => p && p.ar.length > 1).slice(0, 3).map(p => ({p: p.id, t: EON.S.turn})); EONM.M.fxUntil = performance.now() + 5000; }); await pg.waitForTimeout(500); await shot('war_military_map', 600);
  await pg.click('[data-a="layers"]'); await pg.click('[data-a="layer"][data-v="terrain"]'); await pg.click('[data-a="layers"]'); await pg.evaluate(() => { EONM.focus(1480, 520, 1.1); }); await shot('terrain_map', 1500);
  await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="stat"]'); await pg.click('[data-a="tab"][data-v="stat:chart"]'); await shot('statistics_charts'); await pg.click('[data-a="close"]');
  await ctx.close();
}
await b.close(); srv.close(); console.log('screenshots done');
