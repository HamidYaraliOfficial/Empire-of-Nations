import {open} from './ui-test.mjs';
const {pg, errs, close} = await open(851, 393);
const clear = async () => { for (let k = 0; k < 6; k++) { const b = await pg.$('#ev:not([hidden]) [data-a="evc"], #ev:not([hidden]) [data-a="evn"]'); if (!b) break; await b.click(); await pg.waitForTimeout(150); } };
const shot = async n => { await pg.waitForTimeout(700); await pg.screenshot({path: `/tmp/f_${n}.png`}); };
await shot('menu');
await pg.click('[data-a="new"]'); await shot('new');
await pg.click('[data-a="tosel"]'); await shot('select');
await pg.click('[data-a="css"][data-v="name"]');
await pg.fill('.sel .in', 'Ger'); await pg.waitForTimeout(300); await pg.click('.sel .lst .row'); await shot('select2');
await pg.click('[data-a="pick"]'); await pg.waitForTimeout(1500); await shot('game');
console.log('screen', await pg.evaluate(() => document.querySelector("#top .who b").textContent));
await pg.click('#endb'); await pg.waitForTimeout(1500); await shot('turn1');
await clear();
for (const m of ['ov', 'dip', 'mil', 'eco', 'tech', 'bld', 'stat']) { await clear(); await pg.click('[data-a="open"][data-v="game"]'); await pg.click(`.mi[data-v="${m}"]`); await shot('m_' + m); await pg.click('[data-a="close"]'); }
console.log('errs', errs); await close();
