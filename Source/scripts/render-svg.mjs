import {chromium} from 'playwright'; import fs from 'fs';
// usage: node render-svg.mjs in.svg out.png size [transparent]
const [,, inp, out, size, tr] = process.argv; const s = +size; const svg = fs.readFileSync(inp, 'utf8');
const b = await chromium.launch(); const pg = await b.newPage({viewport: {width: s, height: s}}); await pg.setContent(`<html><body style="margin:0;background:transparent"><div style="width:${s}px;height:${s}px">${svg.replace(/width="1024" height="1024"/, `width="${s}" height="${s}"`)}</div></body></html>`);
await pg.screenshot({path: out, omitBackground: !!tr, clip: {x: 0, y: 0, width: s, height: s}}); await b.close();
