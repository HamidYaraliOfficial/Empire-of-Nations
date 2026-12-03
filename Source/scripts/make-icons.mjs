// Renders launcher icons (legacy + adaptive layers) and the 512px store icon from the logo SVGs.
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path';
const res = 'android/app/src/main/res'; const L = '../Logo';
const D = {mdpi: [48, 108], hdpi: [72, 162], xhdpi: [96, 216], xxhdpi: [144, 324], xxxhdpi: [192, 432]};
const b = await chromium.launch(); const pg = await b.newPage();
async function render(svgFile, size, out, transparent) { const svg = fs.readFileSync(svgFile, 'utf8').replace(/width="1024" height="1024"/, `width="${size}" height="${size}"`); await pg.setViewportSize({width: size, height: size}); await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`); fs.mkdirSync(path.dirname(out), {recursive: true}); await pg.screenshot({path: out, omitBackground: !!transparent, clip: {x: 0, y: 0, width: size, height: size}}); }
for (const [d, [leg, ad]] of Object.entries(D)) { const dir = `${res}/mipmap-${d}`; await render(`${L}/logo-full.svg`, leg, `${dir}/ic_launcher.png`); await render(`${L}/logo-foreground.svg`, ad, `${dir}/ic_foreground.png`, true); await render(`${L}/logo-background.svg`, ad, `${dir}/ic_background.png`); }
await render(`${L}/logo-full.svg`, 512, `${L}/app-icon-512.png`); await render(`${L}/logo-full.svg`, 1024, `${L}/app-icon-1024.png`); await render(`${L}/logo-foreground.svg`, 1024, `${L}/logo-transparent-1024.png`, true);
await b.close(); console.log('icons ok');
