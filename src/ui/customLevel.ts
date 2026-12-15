import { t } from '../i18n';
import type { LevelDef } from '../core/level';
import type { BlockType, DragonId, Sensor } from '../core/types';
import type { CustomLevel, Profile } from '../save/schema';
import { CAMPAIGN } from '../content/worlds';

const ORDER: BlockType[] = ['F', 'L', 'R', 'J', 'H', 'P', 'repeat', 'spell', 'if', 'until'];

/** Blocks the player has met in levels they finished (always at least walk + turn). */
export function unlockedBlocks(p: Profile): BlockType[] {
  const set = new Set<BlockType>(['F', 'L', 'R']);
  for (const l of CAMPAIGN) if (p.levels[l.id]?.rescued || p.unlockAll) l.palette.forEach((b) => set.add(b));
  return ORDER.filter((b) => set.has(b));
}

export function customToLevel(c: CustomLevel, p: Profile): LevelDef {
  const owned = Object.keys(p.dragons) as DragonId[];
  const palette = unlockedBlocks(p).filter((b) => b !== 'P' || owned.length > 0);
  const sensors: Sensor[] = ['blocked', 'crate', 'hole', 'spikes', 'water', 'boulder', 'ice', 'red', 'blue'];
  return {
    id: c.id,
    world: 'custom',
    name: c.name,
    map: c.map,
    facing: c.facing,
    dragon: owned[Math.floor(Math.random() * owned.length)] ?? 'ember',
    palette,
    sensors: palette.includes('if') ? sensors : undefined,
    par: 99,
    pickCompanion: owned.length > 0,
    concept: 'sequence',
    say: t('customSay'),
    solution: '',
  };
}
