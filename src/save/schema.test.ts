import { describe, expect, it } from 'vitest';
import { migrate, newProfile, TOURS } from './schema';

describe('tutorial tours in saves', () => {
  it('new players start with the tutorial', () => {
    expect(newProfile('A', '#fff').tours).toEqual([]);
  });
  it('players who already played skip it; untouched players get it', () => {
    const played = { ...newProfile('A', '#fff'), levels: { 'w1-01': { stars: 3, rescued: true } } } as Record<string, unknown>;
    const fresh = newProfile('B', '#fff') as unknown as Record<string, unknown>;
    delete played.tours;
    delete fresh.tours;
    const s = migrate({ profiles: [played, fresh] });
    expect(s.profiles[0].tours).toEqual([...TOURS]);
    expect(s.profiles[1].tours).toEqual([]);
  });
});
