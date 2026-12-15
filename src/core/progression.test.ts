import { describe, expect, it } from 'vitest';
import { applyLevelResult, isLevelUnlocked } from './progression';
import { newProfile, migrate } from '../save/schema';
import { LEVEL_BY_ID, CAMPAIGN } from '../content/worlds';
import { parseMap } from './level';
import { programFromDsl } from './dsl';
import { run } from './interpreter';
import { evaluateStars } from './stars';
import { DRAGON_BY_ID } from '../content/dragons';
import type { Profile } from '../save/schema';

function win(p: Profile, id: string) {
  const level = LEVEL_BY_ID[id];
  const program = programFromDsl(level.solution, level.solutionSpell ?? '');
  const comp = level.companion ?? level.solutionCompanion;
  const res = run(program, parseMap(level.map, level.facing), comp ? DRAGON_BY_ID[comp].element : null);
  return applyLevelResult(p, level, evaluateStars(level, res, program), program, res, () => 1);
}

describe('progression', () => {
  it('rescues a new dragon, then gives hearts and evolves', () => {
    let p = newProfile('Kid', '#000');
    const first = win(p, 'w1-01');
    expect(first.rewards.newDragon).toBe(true);
    expect(first.rewards.stars.count).toBe(3);
    expect(first.rewards.newMedals).toContain('first-steps');
    p = first.profile;
    p = win(p, 'w1-02').profile;
    const third = win(p, 'w1-04');
    expect(third.rewards.evolvedTo).toBe('teen');
    expect(third.profile.dragons.ember?.hearts).toBe(3);
    // replaying without improving gives no heart
    expect(win(third.profile, 'w1-04').rewards.heart).toBe(false);
  });

  it('unlocks levels in order and mastery at teen', () => {
    let p = newProfile('Kid', '#000');
    expect(isLevelUnlocked(p, CAMPAIGN[0])).toBe(true);
    expect(isLevelUnlocked(p, CAMPAIGN[1])).toBe(false);
    p = win(p, 'w1-01').profile;
    expect(isLevelUnlocked(p, CAMPAIGN[1])).toBe(true);
    expect(isLevelUnlocked(p, LEVEL_BY_ID['m-ember'])).toBe(false);
    p = win(win(p, 'w1-02').profile, 'w1-04').profile;
    expect(isLevelUnlocked(p, LEVEL_BY_ID['m-ember'])).toBe(true);
  });

  it('adult needs 6 hearts and the trial', () => {
    let p = newProfile('Kid', '#000');
    for (const id of ['w1-01', 'w1-02', 'w1-04', 'w1-06', 'w1-08']) p = win(p, id).profile;
    expect(p.dragons.ember?.tier).toBe('teen');
    const r = win(p, 'm-ember');
    expect(r.rewards.evolvedTo).toBe('adult');
    expect(r.rewards.newMedals).toContain('grown-up');
  });

  it('migrates partial saves', () => {
    const m = migrate({ profiles: [{ name: 'Old', levels: { 'w1-01': { stars: 2 } } }] });
    expect(m.profiles[0].eggs).toEqual([]);
    expect(m.settings.voice).toBe(true);
    expect(migrate(null).profiles).toEqual([]);
  });
});
