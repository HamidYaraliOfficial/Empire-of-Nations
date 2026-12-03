import {open} from './ui-test.mjs';
const {pg, errs, close} = await open(851, 393);
await pg.evaluate(() => { window.__go = true; });
const shot = async n => { await pg.waitForTimeout(600); await pg.screenshot({path: `/tmp/p_${n}.png`}); };
await pg.click('[data-a="new"]'); await pg.click('[data-a="tosel"]'); await pg.fill('.sel .in', 'Poland'); await pg.waitForTimeout(300); await pg.click('.sel .lst .row'); await pg.click('.sel [data-a="pick"]'); await pg.waitForTimeout(1500);
// tap on a Polish province on map center
await pg.mouse.click(425, 200); await pg.waitForTimeout(500); await shot('sel');
// open diplomacy, find Germany, declare war twice
await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="dip"]'); await pg.click('[data-a="dipf"][data-v="all"]'); await pg.fill('#mbody .in', 'Belar'); await pg.waitForTimeout(300); await pg.click('#mbody .lst .row'); await shot('dip');
await pg.click('[data-a="dact"][data-v^="war:"]'); await pg.click('[data-a="dact"][data-v^="war:"]'); await shot('dipwar'); await pg.click('[data-a="close"]');
// recruit
await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="mil"]'); await pg.click('[data-a="recn"][data-v="20"]'); await pg.click('[data-a="recruit"]'); await shot('mil'); await pg.click('[data-a="close"]');
for (let i = 0; i < 8; i++) { await pg.click('#endb'); await pg.waitForTimeout(900); const ev = await pg.$('#ev:not([hidden]) [data-a="evc"]'); if (ev) { await shot('event'); await ev.click(); } const ev2 = await pg.$('#ev:not([hidden]) [data-a="evn"]'); if (ev2) await ev2.click(); }
await shot('after8');
// save & load
await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="save"]'); await pg.click('[data-a="save"][data-v="1"]'); await shot('save'); await pg.click('[data-a="load"][data-v="1"]'); await shot('loaded');
// English + portrait
await pg.click('[data-a="open"][data-v="game"]'); await pg.click('.mi[data-v="set"]'); await pg.click('[data-a="set"][data-v="lang:en"]'); await shot('en_set'); await pg.click('[data-a="close"]'); await shot('en_game');
await pg.setViewportSize({width: 393, height: 851}); await shot('portrait');
console.log('errs', errs); await close();
