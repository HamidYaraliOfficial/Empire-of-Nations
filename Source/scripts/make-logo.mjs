// Generates the app logo (a real orthographic globe from Natural Earth data) as SVG.
import fs from 'fs'; import {createRequire} from 'module'; const require = createRequire(import.meta.url);
const topo = require('topojson-client'); const d3 = require('d3-geo'); const atlas = require('world-atlas/countries-110m.json');
const feats = topo.feature(atlas, atlas.objects.countries).features.filter(f => f.properties.name !== 'Antarctica');
const PAL = ['#e9c872', '#d98a5f', '#82c27c', '#c984ad', '#8fa9de', '#e3b66f', '#7ec7c0', '#d6a0a0', '#b5cf7a'];
function globe({R = 330, cx = 512, cy = 512, rot = [-28, -22], full = true, id = 'a'}) {
  const proj = d3.geoOrthographic().translate([cx, cy]).scale(R).rotate(rot).clipAngle(90).precision(.4); const path = d3.geoPath(proj);
  const land = feats.map((f, i) => `<path d="${path(f) || ''}" fill="${PAL[(i * 7 + (f.id | 0)) % PAL.length]}" stroke="#0a2c4f" stroke-width="1.4" stroke-linejoin="round"/>`).join('');
  const grat = path(d3.geoGraticule10());
  const ticks = []; for (let a = 0; a < 360; a += 5) { const r1 = R * 1.08, r2 = R * (a % 45 === 0 ? 1.2 : a % 15 === 0 ? 1.15 : 1.12), rad = a * Math.PI / 180; ticks.push(`<line x1="${cx + Math.sin(rad) * r1}" y1="${cy - Math.cos(rad) * r1}" x2="${cx + Math.sin(rad) * r2}" y2="${cy - Math.cos(rad) * r2}" stroke="#d9b25f" stroke-width="${a % 45 === 0 ? 4 : 2}" opacity=".85"/>`); }
  const star = (ang, len, w) => { const rad = ang * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), px = -uy, py = ux, b = R * 1.1; const P = (k, s) => [cx + ux * k + px * s, cy + uy * k + py * s]; const pts = [P(b + len, 0), P(b, w), P(b - 6, 0), P(b, -w)]; return `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="url(#gold${id})" stroke="#6b4a10" stroke-width="2"/>`; };
  return `<defs><radialGradient id="oc${id}" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#4fb0dc"/><stop offset=".55" stop-color="#17608f"/><stop offset="1" stop-color="#082a52"/></radialGradient>
<radialGradient id="glow${id}" cx="50%" cy="50%" r="50%"><stop offset=".7" stop-color="#4fb0dc" stop-opacity=".55"/><stop offset="1" stop-color="#4fb0dc" stop-opacity="0"/></radialGradient>
<linearGradient id="gold${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset=".5" stop-color="#d9b25f"/><stop offset="1" stop-color="#9a7228"/></linearGradient>
<radialGradient id="spec${id}" cx="30%" cy="24%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="shade${id}" cx="64%" cy="70%" r="70%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#001228" stop-opacity=".62"/></radialGradient></defs>
<circle cx="${cx}" cy="${cy}" r="${R * 1.32}" fill="url(#glow${id})"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#oc${id})"/><path d="${grat}" fill="none" stroke="#bfe3f5" stroke-width="1" opacity=".28"/>${land}
<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#shade${id})"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#spec${id})"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#gold${id})" stroke-width="12"/><circle cx="${cx}" cy="${cy}" r="${R * 1.065}" fill="none" stroke="#d9b25f" stroke-width="3" opacity=".8"/>${ticks.join('')}
${star(0, R * .46, 34)}${star(90, R * .3, 24)}${star(180, R * .3, 24)}${star(270, R * .3, 24)}${star(45, R * .2, 14)}${star(135, R * .2, 14)}${star(225, R * .2, 14)}${star(315, R * .2, 14)}`; }
const bg = `<defs><radialGradient id="bgg" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#1b4a86"/><stop offset=".6" stop-color="#0d2650"/><stop offset="1" stop-color="#050d20"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#bgg)"/>`;
const svg = (inner, bgOn) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${bgOn ? bg : ''}${inner}</svg>`;
fs.writeFileSync('../Logo/logo-full.svg', svg(globe({R: 300, cy: 524}), true));
fs.writeFileSync('../Logo/logo-foreground.svg', svg(globe({R: 215, cy: 512, id: 'f'}), false));
fs.writeFileSync('../Logo/logo-background.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${bg}</svg>`);
console.log('logo svg ok');
