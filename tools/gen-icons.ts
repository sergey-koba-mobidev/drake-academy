// Generates PWA icons from the pixel-art dragon: npm run icons
import { mkdirSync } from 'node:fs';
import { Pix } from '../src/art/pix';
import { drawDragon, drawItem } from '../src/art/sprites-node';
import { writePng } from './png';

function icon(size: number, padding: number, round: boolean): Pix {
  const p = new Pix(size, size);
  const r = size / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const inside = !round || Math.hypot(x - r + 0.5, y - r + 0.5) <= r || (Math.abs(x - r) < r * 0.8 && Math.abs(y - r) < r * 0.8);
      if (!inside) continue;
      const t = y / size;
      p.set(x, y, t < 0.6 ? '#29366f' : '#3b5dc9');
    }
  const dragon = drawDragon('ember', 'adult');
  const scale = Math.max(1, Math.floor((size - padding * 2) / 24));
  const off = Math.floor((size - 24 * scale) / 2);
  p.blit(dragon, off, off, scale);
  const gem = drawItem('crystal');
  const gs = Math.max(1, Math.floor(scale / 2));
  p.blit(gem, size - padding - 14 * gs, size - padding - 14 * gs, gs);
  return p;
}

mkdirSync('public/icons', { recursive: true });
const out: [string, number, number, boolean][] = [
  ['public/icons/icon-192.png', 192, 12, true],
  ['public/icons/icon-512.png', 512, 32, true],
  ['public/icons/icon-maskable-512.png', 512, 96, false],
  ['public/icons/apple-touch-icon.png', 180, 14, false],
  ['public/favicon.png', 64, 2, true],
];
for (const [path, size, pad, round] of out) {
  const p = icon(size, pad, round);
  writePng(path, size, size, p.data);
  console.log('wrote', path);
}
