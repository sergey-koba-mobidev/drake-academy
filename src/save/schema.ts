import type { DirLetter, DragonId, Tier } from '../core/types';

export interface LevelProgress {
  stars: number;
  rescued: boolean;
  allCrystals: boolean;
  tiny: boolean;
  crystals: number;
  plays: number;
  usedRepeat?: boolean;
  usedNested?: boolean;
  usedIf?: boolean;
  usedUntil?: boolean;
  spellCalls?: number;
}

export interface DragonProgress {
  hearts: number;
  tier: Tier;
  mastery: boolean;
  shiny: boolean;
  showShiny: boolean;
  rescuedAt: string;
}

export interface CustomLevel {
  id: string;
  name: string;
  map: string[];
  facing: DirLetter;
  created: string;
}

export type HatId = 'none' | 'flower' | 'cap' | 'crown' | 'wizard' | 'helmet' | 'horns';

export interface Profile {
  id: string;
  name: string;
  heroColor: string;
  hat: HatId;
  created: string;
  levels: Record<string, LevelProgress>;
  dragons: Partial<Record<DragonId, DragonProgress>>;
  medals: Record<string, string>;
  eggs: string[];
  stats: { runs: number; fails: number; playMs: number; customWins: number };
  seenConcepts: string[];
  unlockAll: boolean;
  customLevels: CustomLevel[];
}

export interface Settings {
  voice: boolean;
  voiceRate: number;
  music: boolean;
  sfx: boolean;
  breakMinutes: number;
}

export interface SaveData {
  version: 1;
  profiles: Profile[];
  activeId: string | null;
  settings: Settings;
}

export const HERO_COLORS = ['#3b5dc9', '#b13e53', '#38b764', '#ef7d57', '#7b3fb5', '#29a0a0'];

export const defaultSettings = (): Settings => ({
  voice: true,
  voiceRate: 0.9,
  music: true,
  sfx: true,
  breakMinutes: 20,
});

export const emptySave = (): SaveData => ({ version: 1, profiles: [], activeId: null, settings: defaultSettings() });

export function newProfile(name: string, heroColor: string): Profile {
  return {
    id: `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
    name,
    heroColor,
    hat: 'none',
    created: new Date().toISOString(),
    levels: {},
    dragons: {},
    medals: {},
    eggs: [],
    stats: { runs: 0, fails: 0, playMs: 0, customWins: 0 },
    seenConcepts: [],
    unlockAll: false,
    customLevels: [],
  };
}

/** Upgrade older saves; fills in missing fields so new features never crash old saves. */
export function migrate(raw: unknown): SaveData {
  const base = emptySave();
  if (!raw || typeof raw !== 'object') return base;
  const data = raw as Partial<SaveData>;
  const profiles = Array.isArray(data.profiles) ? data.profiles : [];
  return {
    version: 1,
    activeId: typeof data.activeId === 'string' ? data.activeId : null,
    settings: { ...base.settings, ...(data.settings ?? {}) },
    profiles: profiles.map((p) => {
      const fresh = newProfile(p.name ?? 'Player', p.heroColor ?? HERO_COLORS[0]);
      return {
        ...fresh,
        ...p,
        stats: { ...fresh.stats, ...(p.stats ?? {}) },
        levels: p.levels ?? {},
        dragons: p.dragons ?? {},
        medals: p.medals ?? {},
        eggs: p.eggs ?? [],
        seenConcepts: p.seenConcepts ?? [],
        customLevels: p.customLevels ?? [],
      };
    }),
  };
}
