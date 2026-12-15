import type { LevelDef, WorldId } from '../core/level';
import type { DragonId } from '../core/types';
import { W1 } from './levels/w1';
import { W2 } from './levels/w2';
import { W3 } from './levels/w3';
import { W4 } from './levels/w4';
import { W5 } from './levels/w5';
import { W6 } from './levels/w6';
import { FINALE } from './levels/finale';
import { MASTERY } from './levels/mastery';

export type WallStyle =
  | 'tree' | 'pine' | 'bush' | 'hill' | 'stump' | 'rock' | 'cliff' | 'cactus' | 'crystal' | 'stalagmite' | 'mushroom'
  | 'metal' | 'barrel' | 'anvil' | 'pillar' | 'cloud' | 'statue' | 'deadtree' | 'reeds' | 'toadstool';

export interface Theme {
  floor: string;
  floor2: string;
  speck: string;
  /** obstacle styles mixed on the map (first one is the most common) */
  walls: WallStyle[];
  wallMain: string;
  wallDark: string;
  wallLight: string;
  bg: string;
}

export interface WorldDef {
  id: WorldId;
  name: string;
  subtitle: string;
  icon: string;
  theme: Theme;
  levels: LevelDef[];
  dragons: DragonId[];
}

export const THEMES: Record<WorldId, Theme> = {
  w1: { floor: '#5fbf4a', floor2: '#4fa83c', speck: '#a7f070', walls: ['tree', 'bush', 'tree', 'hill', 'pine', 'stump'], wallMain: '#2f8f3a', wallDark: '#1d5c2a', wallLight: '#6fd06a', bg: '#3e8948' },
  w2: { floor: '#c9a46a', floor2: '#b89058', speck: '#e8cc94', walls: ['rock', 'cliff', 'cactus', 'rock', 'hill'], wallMain: '#8b8f9c', wallDark: '#565a68', wallLight: '#c2c3c7', bg: '#8f6b44' },
  w3: { floor: '#4a3a6e', floor2: '#3e305e', speck: '#73eff7', walls: ['crystal', 'stalagmite', 'mushroom', 'crystal'], wallMain: '#5d4a8a', wallDark: '#2e2350', wallLight: '#c77dff', bg: '#241a3e' },
  w4: { floor: '#5a5f6e', floor2: '#4e5260', speck: '#7b8090', walls: ['metal', 'barrel', 'anvil', 'metal'], wallMain: '#94b0c2', wallDark: '#566c86', wallLight: '#d8e4ec', bg: '#2b2e38' },
  w5: { floor: '#c8dcf0', floor2: '#b4cce6', speck: '#ffffff', walls: ['pillar', 'cloud', 'statue', 'pillar'], wallMain: '#e8e4dc', wallDark: '#a8a49c', wallLight: '#ffffff', bg: '#6a8fc8' },
  w6: { floor: '#4f6b4a', floor2: '#45603f', speck: '#7f9c6a', walls: ['deadtree', 'reeds', 'toadstool', 'stump'], wallMain: '#5a4a3a', wallDark: '#3a2e24', wallLight: '#7a6a52', bg: '#2e3d33' },
  finale: { floor: '#f0d8ff', floor2: '#e4c8f8', speck: '#ffffff', walls: ['crystal', 'cloud', 'pillar'], wallMain: '#ff77a8', wallDark: '#b13e8a', wallLight: '#ffe14d', bg: '#5a3a8a' },
  mastery: { floor: '#e8d8b0', floor2: '#dccb9e', speck: '#fff4d0', walls: ['pillar', 'statue', 'rock'], wallMain: '#c8a868', wallDark: '#8a6c38', wallLight: '#ffe8a8', bg: '#6b4a2a' },
  custom: { floor: '#5fbf4a', floor2: '#4fa83c', speck: '#a7f070', walls: ['tree', 'bush', 'tree', 'hill', 'pine', 'stump'], wallMain: '#2f8f3a', wallDark: '#1d5c2a', wallLight: '#6fd06a', bg: '#3e8948' },
};

export const WORLDS: WorldDef[] = [
  { id: 'w1', name: 'Ember Meadow', subtitle: 'Steps and turns', icon: '🌼', theme: THEMES.w1, levels: W1, dragons: ['ember', 'fern'] },
  { id: 'w2', name: 'Rocky Hills', subtitle: 'Jump, hit and powers', icon: '⛰️', theme: THEMES.w2, levels: W2, dragons: ['pebble', 'mudge'] },
  { id: 'w3', name: 'Crystal Caves', subtitle: 'Repeat loops', icon: '💎', theme: THEMES.w3, levels: W3, dragons: ['prism', 'frost'] },
  { id: 'w4', name: 'Iron Forge', subtitle: 'Loops in loops', icon: '⚙️', theme: THEMES.w4, levels: W4, dragons: ['rivet', 'onyx'] },
  { id: 'w5', name: 'Storm Tower', subtitle: 'Magic spells', icon: '⚡', theme: THEMES.w5, levels: W5, dragons: ['zap', 'gust'] },
  { id: 'w6', name: 'Shadow Swamp', subtitle: 'Clever choices', icon: '🌙', theme: THEMES.w6, levels: W6, dragons: ['umbra', 'splash'] },
  { id: 'finale', name: 'Rainbow Peak', subtitle: 'The legend', icon: '🌈', theme: THEMES.finale, levels: FINALE, dragons: ['aurora'] },
];

export const CAMPAIGN: LevelDef[] = WORLDS.flatMap((w) => w.levels);
export const ALL_LEVELS: LevelDef[] = [...CAMPAIGN, ...MASTERY];
export const LEVEL_BY_ID: Record<string, LevelDef> = Object.fromEntries(ALL_LEVELS.map((l) => [l.id, l]));
export const MASTERY_BY_DRAGON: Partial<Record<DragonId, LevelDef>> = Object.fromEntries(
  MASTERY.map((l) => [l.mastery as DragonId, l]),
);
export const worldOf = (level: LevelDef) => WORLDS.find((w) => w.id === level.world);
