import type { Profile } from '../save/schema';
import { ALL_LEVELS } from './worlds';

export type MedalTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'crystal';

export interface MedalDef {
  id: MedalTier;
  name: string;
  /** levels to complete */
  levels: number;
  colors: [string, string, string];
}

/** Medals for the number of levels completed (campaign + trials). */
export const MEDALS: MedalDef[] = [
  { id: 'bronze', name: 'Bronze medal', levels: 5, colors: ['#e0a070', '#b8703c', '#7a4420'] },
  { id: 'silver', name: 'Silver medal', levels: 15, colors: ['#ffffff', '#c2c8d4', '#7b8494'] },
  { id: 'gold', name: 'Gold medal', levels: 30, colors: ['#fff1a8', '#ffcd34', '#c48a10'] },
  { id: 'platinum', name: 'Platinum medal', levels: 50, colors: ['#f0fbff', '#b8e0e8', '#6a9aa8'] },
  { id: 'crystal', name: 'Crystal medal', levels: ALL_LEVELS.length, colors: ['#f6e0ff', '#c77dff', '#73eff7'] },
];

export const levelsCompleted = (p: Profile) => ALL_LEVELS.filter((l) => p.levels[l.id]?.rescued).length;

export const medalsEarned = (p: Profile) => MEDALS.filter((m) => levelsCompleted(p) >= m.levels);

export const nextMedal = (p: Profile) => MEDALS.find((m) => levelsCompleted(p) < m.levels);
