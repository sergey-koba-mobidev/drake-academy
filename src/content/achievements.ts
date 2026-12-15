import type { Profile } from '../save/schema';
import { CAMPAIGN, LEVEL_BY_ID, WORLDS } from './worlds';

export interface AchievementDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  /** trophy color */
  metal: 'bronze' | 'silver' | 'gold' | 'rainbow';
  check: (p: Profile) => boolean;
}

const levelsWhere = (p: Profile, f: (id: string, l: Profile['levels'][string]) => boolean) =>
  Object.entries(p.levels).filter(([id, l]) => l.rescued && f(id, l)).length;
const worldDone = (p: Profile, i: number) => WORLDS[i].levels.every((l) => p.levels[l.id]?.rescued);
const stars = (p: Profile) => Object.values(p.levels).reduce((a, l) => a + l.stars, 0);
const crystals = (p: Profile) => Object.values(p.levels).reduce((a, l) => a + l.crystals, 0);
const dragonCount = (p: Profile) => Object.keys(p.dragons).length;
const debugFixed = (p: Profile) => levelsWhere(p, (id) => !!LEVEL_BY_ID[id]?.debug);

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-steps', name: 'First Steps', icon: '👣', desc: 'Finish your very first level', metal: 'bronze', check: (p) => !!p.levels['w1-01']?.rescued },
  { id: 'turn-master', name: 'Turn Master', icon: '🔄', desc: 'Finish Ember Meadow', metal: 'silver', check: (p) => worldDone(p, 0) },
  { id: 'jumping-jack', name: 'Jumping Jack', icon: '🦘', desc: 'Finish Rocky Hills', metal: 'silver', check: (p) => worldDone(p, 1) },
  { id: 'loop-wizard', name: 'Loop Wizard', icon: '🔁', desc: 'Solve 5 levels using Repeat', metal: 'gold', check: (p) => levelsWhere(p, (_, l) => !!l.usedRepeat) >= 5 },
  { id: 'loop-in-loop', name: 'Loop-de-Loop', icon: '🌀', desc: 'Solve a level with a loop inside a loop', metal: 'gold', check: (p) => levelsWhere(p, (_, l) => !!l.usedNested) >= 1 },
  { id: 'spell-caster', name: 'Spell Caster', icon: '📜', desc: 'Cast a spell 3 times in one level', metal: 'gold', check: (p) => levelsWhere(p, (_, l) => (l.spellCalls ?? 0) >= 3) >= 1 },
  { id: 'clever-dragon', name: 'Clever Dragon', icon: '🤔', desc: 'Solve a level with an If block', metal: 'gold', check: (p) => levelsWhere(p, (_, l) => !!l.usedIf) >= 1 },
  { id: 'never-give-up', name: 'Never Give Up', icon: '🏃', desc: 'Solve a level with Repeat Until', metal: 'gold', check: (p) => levelsWhere(p, (_, l) => !!l.usedUntil) >= 1 },
  { id: 'bug-hunter-1', name: 'Bug Hunter', icon: '🐞', desc: 'Fix 2 broken programs', metal: 'bronze', check: (p) => debugFixed(p) >= 2 },
  { id: 'bug-hunter-2', name: 'Bug Detective', icon: '🔍', desc: 'Fix 5 broken programs', metal: 'silver', check: (p) => debugFixed(p) >= 5 },
  { id: 'bug-hunter-3', name: 'Bug Master', icon: '🦸', desc: 'Fix 10 broken programs', metal: 'gold', check: (p) => debugFixed(p) >= 10 },
  { id: 'tiny-code', name: 'Tiny Code', icon: '🤏', desc: 'Get the tiny-code star in 10 levels', metal: 'silver', check: (p) => levelsWhere(p, (_, l) => l.tiny) >= 10 },
  { id: 'crystals-1', name: 'Crystal Finder', icon: '💎', desc: 'Collect 25 crystals', metal: 'bronze', check: (p) => crystals(p) >= 25 },
  { id: 'crystals-2', name: 'Crystal Hoarder', icon: '💰', desc: 'Collect 100 crystals', metal: 'silver', check: (p) => crystals(p) >= 100 },
  { id: 'crystals-3', name: 'Crystal King', icon: '👑', desc: 'Collect 200 crystals', metal: 'gold', check: (p) => crystals(p) >= 200 },
  { id: 'stars-50', name: 'Star Catcher', icon: '⭐', desc: 'Earn 50 stars', metal: 'silver', check: (p) => stars(p) >= 50 },
  { id: 'stars-150', name: 'Superstar', icon: '🌟', desc: 'Earn 150 stars', metal: 'gold', check: (p) => stars(p) >= 150 },
  { id: 'friends-6', name: 'Dragon Friend', icon: '🐲', desc: 'Rescue 6 different dragons', metal: 'silver', check: (p) => dragonCount(p) >= 6 },
  { id: 'friends-12', name: 'Dragon Keeper', icon: '🏰', desc: 'Rescue 12 different dragons', metal: 'gold', check: (p) => dragonCount(p) >= 12 },
  { id: 'grown-up', name: 'All Grown Up', icon: '🐉', desc: 'Raise a dragon to adult', metal: 'gold', check: (p) => Object.values(p.dragons).some((d) => d?.tier === 'adult') },
  { id: 'explorer', name: 'Explorer', icon: '🥚', desc: 'Find a hidden egg', metal: 'bronze', check: (p) => p.eggs.length >= 1 },
  { id: 'egg-hunter', name: 'Egg Hunter', icon: '🧺', desc: 'Find 5 hidden eggs', metal: 'gold', check: (p) => p.eggs.length >= 5 },
  { id: 'shiny', name: 'Sparkle Spotter', icon: '✨', desc: 'Find a shiny dragon', metal: 'rainbow', check: (p) => Object.values(p.dragons).some((d) => d?.shiny) },
  { id: 'builder', name: 'Level Builder', icon: '🛠️', desc: 'Build and beat your own level', metal: 'silver', check: (p) => p.stats.customWins >= 1 },
  { id: 'legend', name: 'Legend', icon: '🌈', desc: 'Rescue Aurora on Rainbow Peak', metal: 'rainbow', check: (p) => !!p.dragons.aurora },
  { id: 'shopper', name: 'First Purchase', icon: '🛒', desc: 'Buy something in the hero shop', metal: 'bronze', check: (p) => p.owned.length >= 1 },
  { id: 'knight', name: 'Shining Knight', icon: '⚔️', desc: 'Wear a helmet, a sword, a shield and a cape', metal: 'gold', check: (p) => !!(p.equip.head && p.equip.weapon && p.equip.shield && p.equip.cape) },
  { id: 'all-forms', name: 'Dragon Scholar', icon: '📚', desc: 'Discover 20 dragon forms', metal: 'gold', check: (p) => Object.values(p.dragons).reduce((a, d) => a + (d ? ['child', 'teen', 'adult'].indexOf(d.tier) + 1 : 0), 0) >= 20 },
  { id: 'perfect', name: 'Perfect Coder', icon: '🏆', desc: 'Get 3 stars on every level', metal: 'rainbow', check: (p) => CAMPAIGN.every((l) => p.levels[l.id]?.stars === 3) },
];

export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((m) => [m.id, m]));

/** Returns ids of achievements newly earned by this profile. */
export function evaluateAchievements(p: Profile): string[] {
  return ACHIEVEMENTS.filter((m) => !p.achievements[m.id] && m.check(p)).map((m) => m.id);
}
