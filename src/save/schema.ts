import type { DirLetter, DragonId, Tier } from '../core/types';
import type { Lang } from '../i18n';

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

export type Slot = 'head' | 'weapon' | 'shield' | 'cape';
export type Equipment = Partial<Record<Slot, string>>;

export interface Profile {
  id: string;
  name: string;
  heroColor: string;
  created: string;
  levels: Record<string, LevelProgress>;
  dragons: Partial<Record<DragonId, DragonProgress>>;
  achievements: Record<string, string>;
  eggs: string[];
  stats: { runs: number; fails: number; playMs: number; customWins: number };
  seenConcepts: string[];
  unlockAll: boolean;
  customLevels: CustomLevel[];
  /** crystals that can be spent in the shop */
  wallet: number;
  owned: string[];
  equip: Equipment;
  /** tutorial parts already shown: home, map, level */
  tours: string[];
  /** Story Book stories already opened and looked at */
  storiesRead: string[];
}

export interface Settings {
  lang: Lang;
  voice: boolean;
  voiceRate: number;
  music: boolean;
  sfx: boolean;
  breakMinutes: number;
  /** languages for which the grown-up already saw the "add a voice" help */
  voiceHelpSeen: string[];
}

export interface SaveData {
  version: 2;
  profiles: Profile[];
  activeId: string | null;
  settings: Settings;
}

export const HERO_COLORS = ['#3b5dc9', '#b13e53', '#38b764', '#ef7d57', '#7b3fb5', '#29a0a0'];

/** Crystals earned for every new star (on top of collected crystals). */
export const STAR_BONUS = 3;

export const TOURS = ['home', 'map', 'level'] as const;

function guessLang(): Lang {
  const l = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase();
  if (l.startsWith('uk')) return 'uk';
  if (l.startsWith('pl')) return 'pl';
  return 'en';
}

export const defaultSettings = (): Settings => ({
  lang: guessLang(),
  voice: true,
  voiceRate: 0.9,
  music: true,
  sfx: true,
  breakMinutes: 20,
  voiceHelpSeen: [],
});

export const emptySave = (): SaveData => ({ version: 2, profiles: [], activeId: null, settings: defaultSettings() });

export function newProfile(name: string, heroColor: string): Profile {
  return {
    id: `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
    name,
    heroColor,
    created: new Date().toISOString(),
    levels: {},
    dragons: {},
    achievements: {},
    eggs: [],
    stats: { runs: 0, fails: 0, playMs: 0, customWins: 0 },
    seenConcepts: [],
    unlockAll: false,
    customLevels: [],
    wallet: 0,
    owned: [],
    equip: {},
    tours: [],
    storiesRead: [],
  };
}

type OldProfile = Partial<Profile> & { medals?: Record<string, string>; hat?: string };

/** Upgrade older saves; fills in missing fields so new features never crash old saves. */
export function migrate(raw: unknown): SaveData {
  const base = emptySave();
  if (!raw || typeof raw !== 'object') return base;
  const data = raw as Partial<SaveData>;
  const profiles = (Array.isArray(data.profiles) ? data.profiles : []) as OldProfile[];
  return {
    version: 2,
    activeId: typeof data.activeId === 'string' ? data.activeId : null,
    settings: { ...base.settings, ...(data.settings ?? {}) },
    profiles: profiles.map((p) => {
      const fresh = newProfile(p.name ?? 'Player', p.heroColor ?? HERO_COLORS[0]);
      const levels = p.levels ?? {};
      const { medals, hat, ...rest } = p;
      const owned = p.owned ?? (hat && hat !== 'none' ? [hat] : []);
      const equip = p.equip ?? (hat && hat !== 'none' ? { head: hat } : {});
      // v1 saves had no wallet: give them what they would have earned
      const wallet =
        p.wallet ??
        Object.values(levels).reduce((a, l) => a + (l.crystals ?? 0) + (l.stars ?? 0) * STAR_BONUS, 0);
      return {
        ...fresh,
        ...rest,
        stats: { ...fresh.stats, ...(p.stats ?? {}) },
        levels,
        dragons: p.dragons ?? {},
        achievements: p.achievements ?? medals ?? {},
        eggs: p.eggs ?? [],
        seenConcepts: p.seenConcepts ?? [],
        customLevels: p.customLevels ?? [],
        wallet,
        owned,
        equip,
        // players who already started need no tutorial
        tours: p.tours ?? (Object.keys(levels).length ? [...TOURS] : []),
        storiesRead: p.storiesRead ?? [],
      };
    }),
  };
}
