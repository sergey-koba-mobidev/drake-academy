import type { LevelDef } from './level';
import type { RunResult } from './interpreter';
import type { StarResult } from './stars';
import type { DragonId, Program, Tier } from './types';
import type { DragonProgress, LevelProgress, Profile } from '../save/schema';
import { HEARTS_FOR_ADULT, HEARTS_FOR_TEEN } from '../content/dragons';
import { CAMPAIGN, MASTERY_BY_DRAGON, WORLDS } from '../content/worlds';
import { uses, walk } from './program';
import { evaluateAchievements } from '../content/achievements';
import { MEDALS, levelsCompleted, type MedalTier } from '../content/medals';
import { STAR_BONUS } from '../save/schema';
import { STORIES, storyStars } from '../content/stories';

export interface Rewards {
  stars: StarResult;
  starsBefore: number;
  firstClear: boolean;
  crystalsGained: number;
  dragon: DragonId;
  newDragon: boolean;
  heart: boolean;
  hearts: number;
  evolvedTo?: Tier;
  shiny: boolean;
  egg: boolean;
  newAchievements: string[];
  /** level-count medal earned with this level */
  newMedal?: MedalTier;
  /** crystals added to the wallet */
  walletGained: number;
  /** Story Book stories opened by the new stars */
  newStories: string[];
  auroraEvolved?: Tier;
}

export function tierFor(p: DragonProgress, id: DragonId, profile: Profile): Tier {
  if (id === 'aurora') {
    const adults = Object.entries(profile.dragons).filter(([k, d]) => k !== 'aurora' && d?.tier === 'adult').length;
    return adults >= 12 ? 'adult' : adults >= 6 ? 'teen' : 'child';
  }
  if (p.hearts >= HEARTS_FOR_ADULT && p.mastery) return 'adult';
  if (p.hearts >= HEARTS_FOR_TEEN) return 'teen';
  return 'child';
}

export function isLevelUnlocked(profile: Profile, level: LevelDef): boolean {
  if (profile.unlockAll) return true;
  if (level.world === 'custom') return true;
  if (level.world === 'mastery') {
    const d = level.mastery ? profile.dragons[level.mastery] : undefined;
    return !!d && d.tier !== 'child';
  }
  const idx = CAMPAIGN.indexOf(level);
  if (idx <= 0) return true;
  return !!profile.levels[CAMPAIGN[idx - 1].id]?.rescued;
}

export function isWorldUnlocked(profile: Profile, worldIndex: number): boolean {
  const first = WORLDS[worldIndex]?.levels[0];
  return !!first && isLevelUnlocked(profile, first);
}

export function nextLevel(level: LevelDef): LevelDef | undefined {
  const i = CAMPAIGN.indexOf(level);
  return i >= 0 ? CAMPAIGN[i + 1] : undefined;
}

export const totalStars = (p: Profile) => Object.values(p.levels).reduce((a, l) => a + l.stars, 0);
export const totalCrystals = (p: Profile) => Object.values(p.levels).reduce((a, l) => a + l.crystals, 0);

function hasNested(program: Program): boolean {
  let nested = false;
  const check = (list: Program['main'], depth: number) => {
    for (const b of list) {
      if (b.type === 'repeat' || b.type === 'until') {
        if (depth > 0) nested = true;
        check(b.body ?? [], depth + 1);
      } else if (b.body) check(b.body, depth);
    }
  };
  check(program.main, 0);
  check(program.spell, 0);
  return nested;
}

/** Applies a finished run to the profile. Pure: returns a new profile. */
export function applyLevelResult(
  profile: Profile,
  level: LevelDef,
  stars: StarResult,
  program: Program,
  result: RunResult,
  rng: () => number = Math.random,
): { profile: Profile; rewards: Rewards } {
  const p: Profile = structuredClone(profile);
  const doneBefore = levelsCompleted(p);
  const storyBefore = storyStars(p);
  const prev = p.levels[level.id];
  const starsBefore = prev?.stars ?? 0;
  const firstClear = !prev?.rescued;
  const crystals = result.final.crystals;
  const crystalsGained = Math.max(0, crystals - (prev?.crystals ?? 0));
  let spellCalls = 0;
  walk(program.main, (b) => {
    if (b.type === 'spell') spellCalls++;
  });

  const lp: LevelProgress = {
    stars: Math.max(starsBefore, stars.count),
    rescued: true,
    allCrystals: !!prev?.allCrystals || stars.allCrystals,
    tiny: !!prev?.tiny || stars.tiny,
    crystals: Math.max(prev?.crystals ?? 0, crystals),
    plays: (prev?.plays ?? 0) + 1,
    usedRepeat: prev?.usedRepeat || uses(program, 'repeat') > 0,
    usedNested: prev?.usedNested || hasNested(program),
    usedIf: prev?.usedIf || uses(program, 'if') > 0,
    usedUntil: prev?.usedUntil || uses(program, 'until') > 0,
    spellCalls: Math.max(prev?.spellCalls ?? 0, spellCalls),
  };
  if (level.world !== 'custom') p.levels[level.id] = lp;

  // Custom levels: no dragon progress, only a win counter.
  const dragon = level.dragon;
  let newDragon = false;
  let heart = false;
  let shiny = false;
  let evolvedTo: Tier | undefined;
  let auroraEvolved: Tier | undefined;
  if (level.world !== 'custom') {
    let d = p.dragons[dragon];
    if (!d) {
      newDragon = true;
      heart = true;
      d = { hearts: 1, tier: 'child', mastery: false, shiny: false, showShiny: false, rescuedAt: new Date().toISOString() };
      p.dragons[dragon] = d;
    } else if (firstClear || stars.count > starsBefore) {
      heart = true;
      d.hearts++;
    }
    if (level.mastery === dragon && !d.mastery) d.mastery = true;
    if (!newDragon && stars.count === 3 && !d.shiny && !firstClear && rng() < 0.05) {
      d.shiny = true;
      d.showShiny = true;
      shiny = true;
    }
    const before = d.tier;
    d.tier = tierFor(d, dragon, p);
    if (d.tier !== before) evolvedTo = d.tier;
    const aurora = p.dragons.aurora;
    if (aurora && dragon !== 'aurora') {
      const ab = aurora.tier;
      aurora.tier = tierFor(aurora, 'aurora', p);
      if (aurora.tier !== ab) auroraEvolved = aurora.tier;
    }
  } else {
    p.stats.customWins++;
  }

  let egg = false;
  if (result.final.egg && !p.eggs.includes(level.id)) {
    p.eggs.push(level.id);
    egg = true;
  }

  // spendable crystals: new crystals + a bonus for every new star (not for custom levels)
  const walletGained = level.world === 'custom' ? 0 : crystalsGained + Math.max(0, stars.count - starsBefore) * STAR_BONUS;
  p.wallet += walletGained;

  const doneAfter = levelsCompleted(p);
  const newMedal = MEDALS.find((m) => doneBefore < m.levels && doneAfter >= m.levels)?.id;

  const storyAfter = storyStars(p);
  const newStories = STORIES.filter((s) => s.stars > storyBefore && s.stars <= storyAfter).map((s) => s.id);

  const newAchievements = evaluateAchievements(p);
  const now = new Date().toISOString();
  for (const m of newAchievements) p.achievements[m] = now;

  return {
    profile: p,
    rewards: {
      stars,
      starsBefore,
      firstClear,
      crystalsGained,
      dragon,
      newDragon,
      heart,
      hearts: p.dragons[dragon]?.hearts ?? 0,
      evolvedTo,
      shiny,
      egg,
      newAchievements,
      newMedal,
      walletGained,
      newStories,
      auroraEvolved,
    },
  };
}

export function masteryAvailable(profile: Profile, id: DragonId): LevelDef | undefined {
  const lvl = MASTERY_BY_DRAGON[id];
  if (!lvl) return undefined;
  return isLevelUnlocked(profile, lvl) ? lvl : undefined;
}
