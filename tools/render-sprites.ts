// Renders every sprite into one PNG sheet for visual review: npm run sprites
import { mkdirSync } from 'node:fs';
import { Pix } from '../src/art/pix';
import { drawDragon, drawHero, drawItemIcon, drawMedal, drawOwl, drawTrap, DRAGON_SIZE } from '../src/art/sprites';
import { drawItem, drawTile } from '../src/art/tiles';
import { DRAGONS } from '../src/content/dragons';
import { THEMES } from '../src/content/worlds';
import { SHOP } from '../src/content/shop';
import { MEDALS } from '../src/content/medals';
import type { Tile } from '../src/core/types';
import { writePng } from './png';

mkdirSync('tools/out', { recursive: true });
const S = 4;
const sheet = new Pix(26 * 3 * S + 40, 16 * 26 * S);
sheet.rect(0, 0, sheet.w, sheet.h, '#6a7a8a');
let y = 4;
for (const d of DRAGONS) {
  let x = 4;
  for (const tier of ['child', 'teen', 'adult'] as const) {
    sheet.blit(drawDragon(d.id, tier), x, y + (24 - DRAGON_SIZE[tier]) * S, S);
    x += 26 * S;
  }
  y += 25 * S;
}
// shiny + silhouette
sheet.blit(drawDragon('ember', 'adult', { shiny: true }), 4, y, S);
sheet.blit(drawDragon('ember', 'teen', { silhouette: true }), 4 + 26 * S, y, S);
writePng('tools/out/dragons.png', sheet.w, sheet.h, sheet.data);

const tiles: Tile[] = ['floor', 'wall', 'hole', 'spikes', 'water', 'lava', 'ice', 'crate', 'boulder', 'fire', 'red', 'blue', 'switch', 'gate', 'gateOpen', 'ghost', 'dark', 'vine', 'icepath'];
const themes = Object.entries(THEMES).slice(0, 8);
const t = new Pix((tiles.length + 1) * 17 * S, (themes.length + 2) * 17 * S);
t.rect(0, 0, t.w, t.h, '#333333');
themes.forEach(([, th], row) => tiles.forEach((tile, i) => t.blit(drawTile(tile, th, i), i * 17 * S, row * 17 * S, S)));
const r2 = themes.length * 17 * S;
[0, 1, 2, 3].forEach((d) => t.blit(drawHero(d as 0, '#3b5dc9', { head: 'knight', weapon: 'ironsword', shield: 'dragonshield', cape: 'royalcape' }), d * 17 * S, r2, S));
t.blit(drawOwl(), 4 * 17 * S, r2, S);
t.blit(drawItem('crystal'), 5 * 17 * S, r2, S);
t.blit(drawItem('egg'), 6 * 17 * S, r2, S);
(['ice', 'cage', 'thorns', 'rubble', 'bubble', 'crystal', 'cloud', 'shell'] as const).forEach((k, i) => {
  const cell = new Pix(16, 16);
  cell.blit(drawDragon('ember', 'child'), 0, 0);
  cell.blit(drawTrap(k), 0, 0);
  t.blit(cell, (7 + i) * 17 * S, r2, S);
});
writePng('tools/out/tiles.png', t.w, t.h, t.data);

// every obstacle of every theme, then hero gear
const ob = new Pix(8 * 17 * S, (themes.length + 6) * 17 * S);
ob.rect(0, 0, ob.w, ob.h, '#333333');
themes.forEach(([, th], row) => th.walls.forEach((_, i) => ob.blit(drawTile('wall', th, i), i * 17 * S, row * 17 * S, S)));
const slots = ['head', 'weapon', 'shield', 'cape'] as const;
slots.forEach((slot, si) =>
  SHOP.filter((it) => it.slot === slot).forEach((it, i) => ob.blit(drawHero(2, '#3b5dc9', { [slot]: it.id }), i * 17 * S, (themes.length + si) * 17 * S, S)),
);
SHOP.slice(0, 8).forEach((it, i) => ob.blit(drawItemIcon(it.id), i * 17 * S, (themes.length + 4) * 17 * S, S));
MEDALS.forEach((m, i) => ob.blit(drawMedal(m.colors, '#e83b3b'), i * 17 * S, (themes.length + 5) * 17 * S, S));
writePng('tools/out/obstacles.png', ob.w, ob.h, ob.data);
console.log('wrote tools/out/dragons.png, tiles.png and obstacles.png');

// level-picker trails, side by side
{
  const { drawTrail, drawHazard, trailLayout } = await import('../src/art/trail');
  const { WORLDS } = await import('../src/content/worlds');
  const pics = WORLDS.map((w) => {
    const L = trailLayout(w);
    const pic = drawTrail(w, L);
    L.hazards.forEach((hz) => pic.blit(drawHazard(hz.kind, w.theme), Math.round(hz.at.x * 16 - 8), Math.round(hz.at.y * 16 - 8)));
    L.nodes.forEach((n) => pic.circle(n.x * 16, n.y * 16, 8, '#fff8e7'));
    L.spots.forEach((n) => pic.circle(n.x * 16, n.y * 16, 3, '#ff00ff'));
    return pic;
  });
  const sheetT = new Pix(pics.reduce((a, p) => a + p.w + 8, 0), Math.max(...pics.map((p) => p.h)));
  let x0 = 0;
  for (const pic of pics) {
    sheetT.blit(pic, x0, 0);
    x0 += pic.w + 8;
  }
  const big = new Pix(sheetT.w * 3, sheetT.h * 3);
  big.blit(sheetT, 0, 0, 3);
  writePng('tools/out/trails.png', big.w, big.h, big.data);
}

// story book pictures
{
  const { drawStoryArt } = await import('../src/art/storyArt');
  const { STORIES } = await import('../src/content/stories');
  const S2 = 6;
  const cols = 5;
  const sh = new Pix(cols * 34 * S2, Math.ceil(STORIES.length / cols) * 34 * S2);
  sh.rect(0, 0, sh.w, sh.h, '#222222');
  STORIES.forEach((s, i) => sh.blit(drawStoryArt(s.id), (i % cols) * 34 * S2, Math.floor(i / cols) * 34 * S2, S2));
  writePng('tools/out/stories.png', sh.w, sh.h, sh.data);
}
