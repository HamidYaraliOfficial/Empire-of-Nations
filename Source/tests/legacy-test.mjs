import {open} from './ui-test.mjs'; import {chromium} from 'playwright';
// 1) remove modern APIs before any script runs
const strip = () => { try { delete window.WeakRef; delete window.FinalizationRegistry; delete Element.prototype.replaceChildren; delete Array.prototype.flat; delete Array.prototype.flatMap; delete Array.prototype.at; delete Object.fromEntries; delete String.prototype.replaceAll; delete Promise.allSettled; } catch (e) {} };
const {pg, errs, close} = await open(851, 393, strip);
const missing = await pg.evaluate(() => ({wr: typeof WeakRef, at: typeof [].at, ofe: typeof Object.fromEntries}));
await pg.click('[data-a="new"]'); await pg.click('[data-a="tosel"]'); await pg.fill('.sel .in', 'Japan'); await pg.waitForTimeout(300); await pg.click('.sel .lst .row'); await pg.click('.sel [data-a="pick"]'); await pg.waitForTimeout(1200);
await pg.click('#endb'); await pg.waitForTimeout(1200);
console.log('legacy: polyfilled types', JSON.stringify(missing), 'game screen:', await pg.evaluate(() => !!document.querySelector('#top .who b')), 'errors', errs); await close();
// 2) corrupt game.js -> boot.js must show diagnostics
import http from 'http'; import fs from 'fs'; import path from 'path'; const root = path.resolve('assets/www');
const srv = http.createServer((q, r) => { let p = path.join(root, q.url.split('?')[0]); if (p.endsWith('game.js')) { r.writeHead(200, {'content-type': 'text/javascript'}); r.end('window.__stage("canvas");throw new Error("deliberate test failure");'); return; } fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream'}); r.end(d); }); }).listen(8777);
const b = await chromium.launch(); const pg2 = await b.newPage({viewport: {width: 851, height: 393}}); await pg2.goto('http://localhost:8777/index.html'); await pg2.waitForTimeout(13500); console.log('--- error page text ---\n' + await pg2.evaluate(() => document.getElementById('bd').textContent)); await pg2.screenshot({path: '/tmp/errpage.png'}); await b.close(); srv.close();
