import type { BlockType, DirLetter, DragonId, Item, Sensor, Tile, WorldState, Dir } from './types';
import { DIR_LETTERS } from './types';

export type WorldId = 'w1' | 'w2' | 'w3' | 'w4' | 'w5' | 'w6' | 'finale' | 'mastery' | 'custom';

export type Concept = 'sequence' | 'turns' | 'actions' | 'power' | 'debug' | 'loops' | 'nested' | 'spells' | 'ifs' | 'until';

export interface LevelDef {
  id: string;
  world: WorldId;
  name: string;
  /** ASCII map, see LEGEND */
  map: string[];
  facing: DirLetter;
  /** dragon trapped at 'D' */
  dragon: DragonId;
  palette: BlockType[];
  sensors?: Sensor[];
  /** block count for the "tiny code" star */
  par: number;
  /** hard limit of blocks in the main row */
  maxBlocks?: number;
  /** hard limit of blocks in the spell row */
  spellMax?: number;
  /** fixed helper dragon for the Power block */
  companion?: DragonId;
  /** let the child pick a helper among rescued dragons */
  pickCompanion?: boolean;
  /** what the owl says at the start */
  say: string;
  /** concept this level teaches (for parent dashboard) */
  concept: Concept;
  /** pre-built program (debug levels), DSL */
  start?: string;
  startSpell?: string;
  debug?: boolean;
  /** reference solution, DSL; must rescue the dragon and collect every crystal */
  solution: string;
  solutionSpell?: string;
  /** companion used by the reference solution (if pickCompanion) */
  solutionCompanion?: DragonId;
  /** mastery level for this dragon (unlocks adult tier) */
  mastery?: DragonId;
}

/**
 * Map legend
 *  .  floor        #  wall (tree/rock, themed)   H  hero start   D  trapped dragon
 *  c  crystal      e  hidden egg                 O  hole         ^  spikes
 *  ~  water        L  lava                       I  ice block    X  crate
 *  B  boulder      F  fire                       r  red tile     b  blue tile
 *  S  switch       G  gate (closed)              g  ghost wall   K  darkness
 */
export const LEGEND: Record<string, { tile: Tile; item?: Item }> = {
  '.': { tile: 'floor' },
  '#': { tile: 'wall' },
  H: { tile: 'floor' },
  D: { tile: 'trap' },
  c: { tile: 'floor', item: 'crystal' },
  e: { tile: 'floor', item: 'egg' },
  O: { tile: 'hole' },
  '^': { tile: 'spikes' },
  '~': { tile: 'water' },
  L: { tile: 'lava' },
  I: { tile: 'ice' },
  X: { tile: 'crate' },
  B: { tile: 'boulder' },
  F: { tile: 'fire' },
  r: { tile: 'red' },
  b: { tile: 'blue' },
  S: { tile: 'switch' },
  G: { tile: 'gate' },
  g: { tile: 'ghost' },
  K: { tile: 'dark' },
};

export function parseMap(map: string[], facing: DirLetter): WorldState {
  const h = map.length;
  const w = Math.max(...map.map((r) => r.length));
  const tiles: Tile[] = [];
  const items: (Item | null)[] = [];
  let hero = { x: 0, y: 0, dir: DIR_LETTERS.indexOf(facing) as Dir };
  let heroes = 0;
  let traps = 0;
  let totalCrystals = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = map[y][x] ?? '#';
      const def = LEGEND[ch];
      if (!def) throw new Error(`Unknown map char '${ch}' at ${x},${y}`);
      tiles.push(def.tile);
      items.push(def.item ?? null);
      if (def.item === 'crystal') totalCrystals++;
      if (ch === 'H') {
        hero = { x, y, dir: hero.dir };
        heroes++;
      }
      if (ch === 'D') traps++;
    }
  }
  if (heroes !== 1) throw new Error(`Map needs exactly one hero, found ${heroes}`);
  if (traps !== 1) throw new Error(`Map needs exactly one dragon, found ${traps}`);
  return {
    w,
    h,
    tiles,
    items,
    hero,
    status: { shield: false, lava: false, ghost: false },
    crystals: 0,
    totalCrystals,
    egg: false,
    rescued: false,
    switchOn: false,
  };
}

export function levelHasEgg(level: LevelDef): boolean {
  return level.map.some((r) => r.includes('e'));
}
