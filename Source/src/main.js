import {loadWorld, newGame, S} from './core.js';
import './ai.js';
import {initMap, setData} from './map.js';
import {loadCfg, wire, showMenu, applyCfg} from './ui.js';
const stage = (s, t) => window.__stage && window.__stage(s, t);
const frame = () => new Promise(r => setTimeout(r, 30));
const get = async (u, bin) => { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + u); return bin ? r.arrayBuffer() : r.json(); };
async function main() {
  stage('fonts', 'Loading fonts…'); try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all([document.fonts.load('14px Vazirmatn'), document.fonts.load('bold 14px Vazirmatn')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  stage('world', 'Loading world…'); await frame(); const w = await get('data/world.json'); loadWorld(w);
  stage('terrain', 'Loading provinces…'); await frame(); const prov = new Uint16Array(await get('data/prov.bin', 1));
  stage('terrain2', 'Loading terrain…'); await frame(); const terr = new Uint8Array(await get('data/terr.bin', 1)); const hgt = new Uint8Array(await get('data/height.bin', 1));
  stage('canvas', 'Preparing map…'); await frame(); newGame({scn: 'modern', pl: [0], seed: 2025}); S.pl = -1; initMap(document.getElementById('cv')); loadCfg(); wire(); setData(prov, terr, hgt);
  stage('menu', 'Starting…'); await frame(); applyCfg(); showMenu(); window.__bootDone(); window.__ready = true; if (/debug/.test(location.search)) { import('./core.js').then(K => { window.EON = K; }); import('./map.js').then(X => { window.EONM = X; }); }
}
main().catch(e => { window.__boot.err = (e && e.stack || e.message || String(e)).slice(0, 300); const d = document.getElementById('bd'); if (d) d.textContent = window.__bootInfo(); });
