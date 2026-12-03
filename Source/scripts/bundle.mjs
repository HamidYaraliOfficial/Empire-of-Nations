import esbuild from 'esbuild'; import fs from 'fs';
await esbuild.build({entryPoints: ['src/main.js'], bundle: true, minify: !process.env.DEV, format: 'iife', target: 'chrome61', outfile: 'assets/www/js/game.js', legalComments: 'none'});
console.log('bundle KB', (fs.statSync('assets/www/js/game.js').size / 1024) | 0);
