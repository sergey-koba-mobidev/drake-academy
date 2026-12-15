import { describe, expect, it } from 'vitest';
import { compose, STYLES } from './music';
import { ALL_LEVELS } from '../content/worlds';

describe('soundtrack', () => {
  it('every level has its own playable tune', () => {
    const seen = new Set<string>();
    for (const l of ALL_LEVELS) {
      const song = compose(l.id, l.world);
      expect(STYLES[l.world]).toBeDefined();
      expect(song.lead).toHaveLength(128);
      expect(song.bass).toHaveLength(128);
      const notes = song.lead.filter((n): n is number => n !== null);
      expect(notes.length).toBeGreaterThan(40);
      for (const n of [...notes, ...song.bass.filter((n): n is number => n !== null)]) {
        expect(n).toBeGreaterThan(24);
        expect(n).toBeLessThan(100);
      }
      seen.add(song.lead.join(','));
    }
    expect(seen.size).toBe(ALL_LEVELS.length);
  });

  it('is deterministic', () => {
    expect(compose('w2-03', 'w2')).toEqual(compose('w2-03', 'w2'));
  });
});
