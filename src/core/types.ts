/** Facing direction: 0 = North (up), 1 = East, 2 = South, 3 = West. */
export type Dir = 0 | 1 | 2 | 3;
export const DIR_LETTERS = ['N', 'E', 'S', 'W'] as const;
export type DirLetter = (typeof DIR_LETTERS)[number];
export const DX = [0, 1, 0, -1];
export const DY = [-1, 0, 1, 0];

export type Tile =
  | 'floor'
  | 'wall'
  | 'hole'
  | 'spikes'
  | 'water'
  | 'lava'
  | 'ice'
  | 'crate'
  | 'boulder'
  | 'fire'
  | 'red'
  | 'blue'
  | 'switch'
  | 'gate'
  | 'gateOpen'
  | 'ghost'
  | 'dark'
  | 'vine'
  | 'icepath'
  | 'trap';

export type Item = 'crystal' | 'egg';

export type Element =
  | 'fire'
  | 'water'
  | 'earth'
  | 'nature'
  | 'stone'
  | 'steel'
  | 'obsidian'
  | 'ice'
  | 'storm'
  | 'wind'
  | 'crystal'
  | 'shadow'
  | 'rainbow';

export type DragonId =
  | 'ember'
  | 'splash'
  | 'mudge'
  | 'fern'
  | 'pebble'
  | 'rivet'
  | 'onyx'
  | 'frost'
  | 'zap'
  | 'gust'
  | 'prism'
  | 'umbra'
  | 'aurora';

export type Tier = 'child' | 'teen' | 'adult';
export const TIERS: Tier[] = ['child', 'teen', 'adult'];

/** Atomic hero actions. */
export type Action = 'F' | 'L' | 'R' | 'J' | 'H' | 'P';

export type BlockType = Action | 'repeat' | 'spell' | 'if' | 'until';

export type Sensor = 'blocked' | 'crate' | 'hole' | 'spikes' | 'water' | 'boulder' | 'ice' | 'red' | 'blue';

export interface Block {
  id: string;
  type: BlockType;
  /** repeat count */
  n?: number;
  /** condition for `if` */
  sensor?: Sensor;
  /** body for repeat / if / until */
  body?: Block[];
}

export interface Program {
  main: Block[];
  spell: Block[];
}

export interface Status {
  shield: boolean;
  lava: boolean;
  ghost: boolean;
}

export interface Hero {
  x: number;
  y: number;
  dir: Dir;
}

export interface WorldState {
  w: number;
  h: number;
  tiles: Tile[];
  items: (Item | null)[];
  hero: Hero;
  status: Status;
  crystals: number;
  totalCrystals: number;
  egg: boolean;
  rescued: boolean;
  switchOn: boolean;
}

export type FailReason = 'bump' | 'fall' | 'splash' | 'burn' | 'hurt' | 'dark' | 'dizzy';
export type EndReason = 'rescue' | FailReason;

export type GameEvent =
  | { type: 'move'; from: [number, number]; to: [number, number] }
  | { type: 'jump'; from: [number, number]; to: [number, number] }
  | { type: 'turn'; dir: Dir }
  | { type: 'bump'; at: [number, number]; reason: FailReason }
  | { type: 'collect'; at: [number, number]; item: Item }
  | { type: 'transform'; at: [number, number]; from: Tile; to: Tile; effect: Element | 'hit' }
  | { type: 'push'; from: [number, number]; to: [number, number]; filled: boolean }
  | { type: 'status'; status: keyof Status; element: Element }
  | { type: 'fizzle'; element: Element | null; hint?: Element }
  | { type: 'swoosh' }
  | { type: 'rescue'; at: [number, number] };

export interface StepResult {
  state: WorldState;
  events: GameEvent[];
  end?: EndReason;
}
