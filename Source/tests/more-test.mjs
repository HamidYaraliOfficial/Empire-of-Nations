import {open} from './ui-test.mjs';
const {pg, errs, close} = await open(851, 393);
const clear = async () => { for (let k = 0; k < 8; k++) { const p1 = await pg.$('#pass:not([hidden]) [data-a="passok"]'); if (p1) { await p1.click(); continue; } const b = await pg.$('#ev:not([hidden]) [data-a="evc"], #ev:not([hidden]) [data-a="evn"]'); if (!b) break; await b.click(); await pg.waitForTimeout(150); } };
const shot = async n => { await pg.waitForTimeout(500); await pg.screenshot({path: `/tmp/m_${n}.png`}); };
// hotseat 2 players
await pg.click('[data-a="new"]'); await pg.click('[data-a="su"][data-k="mode"][data-v="hotseat"]'); await pg.click('[data-a="tosel"]');
for (const nm of ['France', 'Spain']) { await pg.fill('.sel .in', nm); await pg.waitForTimeout(250); await pg.click('.sel .lst .row'); await pg.click('.sel [data-a="pick"]'); await pg.waitForTimeout(400); }
await pg.waitForTimeout(1200); await pg.click('#endb'); await pg.waitForTimeout(500); await shot('pass'); await pg.click('[data-a="passok"]'); console.log('P2', await pg.evaluate(() => document.querySelector('#top .who b').textContent));
await pg.click('#endb'); await pg.waitForTimeout(1500); await clear(); console.log('back to P1', await pg.evaluate(() => document.querySelector('#top .who b').textContent));
// skip 12 x3
for (let i = 0; i < 3; i++) { await pg.click('[data-a="skip"]'); await pg.waitForFunction(() => document.getElementById('busy').hidden, null, {timeout: 120000}); await clear(); }
await clear(); await shot('skip'); console.log('date', await pg.evaluate(() => document.querySelector('#stats .st b').textContent));
// layers
await pg.click('[data-a="layers"]'); await pg.click('[data-a="layer"][data-v="terrain"]'); await shot('terrain'); await pg.click('[data-a="layer"][data-v="resource"]'); await shot('resource');
// menu -> editor
await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="quit"]'); await pg.waitForTimeout(500); await pg.click('[data-a="edit"]'); await pg.waitForTimeout(1200); await pg.mouse.click(440, 215); await pg.waitForTimeout(300); await shot('editor');
await pg.click('[data-a="ed"][data-v="up"]'); await pg.fill('#edname', 'Test'); await pg.click('[data-a="ed"][data-v="save"]'); await pg.click('#edbar [data-a="menu"]'); await pg.waitForTimeout(600); await pg.click('[data-a="new"]'); await shot('newcustom');
console.log('custom scn present', await pg.evaluate(() => [...document.querySelectorAll('[data-a="su"][data-k="scn"]')].map(e => e.dataset.v).join(',')));
console.log('errs', errs); await close();
