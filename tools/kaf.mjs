// Kaf Dağı'nın Ardı: kaynak modülleri tek dosyada toplar → games/kaf/build (npm run kaf)
import fs from 'node:fs';
import { build } from 'esbuild';
const D = 'games/kaf'; fs.mkdirSync(`${D}/build`, { recursive: true });
const r = await build({ entryPoints: [`${D}/src/main.js`], bundle: true, minify: !process.argv.includes('--dev'), format: 'iife', target: ['es2022'], outfile: `${D}/build/kaf.js`, legalComments: 'eof', charset: 'utf8', metafile: true });
const css = fs.readFileSync(`${D}/src/style.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n/g, '');
fs.writeFileSync(`${D}/build/index.html`, fs.readFileSync(`${D}/index.html`, 'utf8').replace('/*CSS*/', () => css));
for (const f of fs.readdirSync(`${D}/assets`)) fs.copyFileSync(`${D}/assets/${f}`, `${D}/build/${f}`);
console.log(Object.keys(r.metafile.inputs).length, 'modül,', (fs.statSync(`${D}/build/kaf.js`).size / 1024).toFixed(0), 'KB');
