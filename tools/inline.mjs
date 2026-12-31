// Ortak kiti (games/_kit) oyunun içine gömer. Oyun dosyasında /*KITCSS*/ ve /*KIT*/ işaretleri bulunur.
import fs from 'node:fs';
export const inline = file => fs.readFileSync(file, 'utf8')
  .replace('/*KITCSS*/', () => fs.readFileSync('games/_kit/kit.css', 'utf8'))
  .replace('/*KIT*/', () => fs.readFileSync('games/_kit/kit.js', 'utf8'));
