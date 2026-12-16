import { describe, expect, it } from 'vitest';
import { STORIES, nextStory, storiesOpen, storyStars } from './stories';
import { STORY_ART_IDS } from '../art/storyArt';
import { ALL_LEVELS } from './worlds';
import { newProfile } from '../save/schema';

describe('story book', () => {
  it('has unique stories with rising star costs that can all be reached', () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
    for (let i = 1; i < STORIES.length; i++) expect(STORIES[i].stars).toBeGreaterThan(STORIES[i - 1].stars);
    expect(STORIES[0].stars).toBe(1);
    expect(STORIES.at(-1)!.stars).toBeLessThanOrEqual(ALL_LEVELS.length * 3);
  });
  it('every story has its own picture and a short kid-sized text', () => {
    for (const s of STORIES) {
      expect(STORY_ART_IDS).toContain(s.id);
      expect(s.text.split(/[.!?]\s/).length).toBeLessThanOrEqual(4);
    }
  });
  it('counts campaign stars only and opens stories by threshold', () => {
    const p = newProfile('A', '#fff');
    p.levels['w1-01'] = { stars: 3, rescued: true, allCrystals: true, tiny: true, crystals: 1, plays: 1 };
    p.levels['custom-xyz'] = { stars: 3, rescued: true, allCrystals: true, tiny: true, crystals: 0, plays: 1 };
    expect(storyStars(p)).toBe(3);
    expect(storiesOpen(3).map((s) => s.id)).toEqual(['ada']);
    expect(nextStory(3)?.id).toBe('loom');
    expect(nextStory(999)).toBeUndefined();
  });
});
