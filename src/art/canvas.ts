import type { DragonId, Tier, Tile } from '../core/types';
import type { Equipment } from '../save/schema';
import type { Theme, WorldDef } from '../content/worlds';
import { drawHazard, drawScenery, drawTrail } from './trail';
import { drawLockedStory, drawStoryArt } from './storyArt';
import { Pix } from './pix';
import { drawDragon, drawHero, drawItemIcon, drawMedal, drawOwl, drawTrap } from './sprites';
import { drawItem, drawTile } from './tiles';
import { DRAGON_BY_ID } from '../content/dragons';

export function pixToCanvas(p: Pix, scale = 1): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = p.w * scale;
  c.height = p.h * scale;
  const ctx = c.getContext('2d')!;
  const img = new ImageData(new Uint8ClampedArray(p.data), p.w, p.h);
  if (scale === 1) {
    ctx.putImageData(img, 0, 0);
    return c;
  }
  const tmp = document.createElement('canvas');
  tmp.width = p.w;
  tmp.height = p.h;
  tmp.getContext('2d')!.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, c.width, c.height);
  return c;
}

const urlCache = new Map<string, string>();
function cached(key: string, make: () => Pix, scale = 1): string {
  let url = urlCache.get(key);
  if (!url) {
    url = pixToCanvas(make(), scale).toDataURL();
    urlCache.set(key, url);
  }
  return url;
}

export const dragonUrl = (id: DragonId, tier: Tier, opts: { shiny?: boolean; silhouette?: boolean } = {}) =>
  cached(`d-${id}-${tier}-${!!opts.shiny}-${!!opts.silhouette}`, () => drawDragon(id, tier, opts), 4);

export const trappedUrl = (id: DragonId) =>
  cached(`trapped-${id}`, () => {
    const p = new Pix(16, 16);
    p.blit(drawDragon(id, 'child'), 0, 0);
    p.blit(drawTrap(DRAGON_BY_ID[id].trap), 0, 0);
    return p;
  }, 4);

const equipKey = (e: Equipment) => [e.head, e.weapon, e.shield, e.cape].join('.');
export const heroUrl = (dir: 0 | 1 | 2 | 3, color: string, equip: Equipment = {}) =>
  cached(`h-${dir}-${color}-${equipKey(equip)}`, () => drawHero(dir, color, equip), 4);
export const itemIconUrl = (id: string) => cached(`icon-${id}`, () => drawItemIcon(id), 4);
export const medalUrl = (colors: [string, string, string], ribbon: string, locked = false) =>
  cached(`medal-${colors[1]}-${locked}`, () => drawMedal(colors, ribbon, locked), 4);
export const owlUrl = (blink = false) => cached(`owl-${blink}`, () => drawOwl(blink), 4);
export const itemUrl = (item: 'crystal' | 'egg') => cached(`i-${item}`, () => drawItem(item), 4);

let themeKey = 0;
const themeIds = new WeakMap<Theme, number>();
export const tileUrl = (tile: Tile, theme: Theme, variant = 0) => {
  if (!themeIds.has(theme)) themeIds.set(theme, themeKey++);
  return cached(`t-${tile}-${themeIds.get(theme)}-${variant}`, () => drawTile(tile, theme, variant), 4);
};

export const trailUrl = (world: WorldDef) => cached(`trail-${world.id}`, () => drawTrail(world), 1);
export const hazardUrl = (kind: Tile, theme: Theme) => {
  if (!themeIds.has(theme)) themeIds.set(theme, themeKey++);
  return cached(`hz-${kind}-${themeIds.get(theme)}`, () => drawHazard(kind, theme), 4);
};
export const sceneryUrl = (world: WorldDef) => cached(`scenery-${world.id}`, () => drawScenery(world), 1);
export const storyArtUrl = (id: string, locked = false) =>
  locked ? cached('story-locked', drawLockedStory, 4) : cached(`story-${id}`, () => drawStoryArt(id), 4);
