// Oyunu 13 KB'lık js13k paketine çevirir: npm run pack [slug]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { minify } from 'terser';
import { Packer } from 'roadroller';
import { zipSync } from 'fflate';
import advzip from 'advzip-bin';
import { inline } from './inline.mjs';

const LIMIT = 13 * 1024;
const games = JSON.parse(fs.readFileSync('games/games.json', 'utf8'));
const only = process.argv[2];

for (const g of games.filter(g => !only || g.slug === only)) {
  const dir = `games/${g.slug}`;
  const src = inline(`${dir}/index.html`);
  const css = src.match(/<style>([\s\S]*?)<\/style>/)[1];
  const js = src.match(/<script>([\s\S]*?)<\/script>/)[1];

  const min = (await minify(js, { toplevel: true, ecma: 2020, compress: { passes: 3, unsafe_math: true, ecma: 2020 } })).code.trim().replace(/;$/, '');
  const packer = new Packer([{ data: min, type: 'js', action: 'eval' }], {});
  await packer.optimize(2);
  const { firstLine, secondLine } = packer.makeDecoder();

  const style = css.replace(/\n+/g, '').replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}')
    .replace(/and\(/g, 'and (').replace(/@media\(/g, '@media (');
  const html = src.replace(css, '\0').replace(js, '\x01').replace(/>\s+</g, '><')
    .replace('\0', () => style).replace('\x01', () => firstLine + secondLine);

  const out = `${dir}/${g.zip}`;
  fs.writeFileSync(out, zipSync({ 'index.html': [new TextEncoder().encode(html), { level: 9, mtime: new Date('2026-01-01T00:00:00') }] }));
  execFileSync(advzip.default ?? advzip, ['-z', '-4', '-i', '200', out]);
  const size = fs.statSync(out).size;
  console.log(`${g.slug}: ${size} bayt, kalan ${LIMIT - size}`);
  if (size > LIMIT) { console.error('13 KB aşıldı.'); process.exitCode = 1; }
}
