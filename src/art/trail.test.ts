import { describe, expect, it } from 'vitest';
import { WORLDS } from '../content/worlds';
import { drawTrail, trailLayout } from './trail';

describe('level trail', () => {
  it.each(WORLDS.map((w) => [w.id, w] as const))('%s: nodes fit, are spaced, and traps sit between them', (_, w) => {
    const L = trailLayout(w);
    expect(L.nodes).toHaveLength(w.levels.length);
    expect(L.hazards).toHaveLength(w.levels.length - 1);
    for (const p of [...L.nodes, ...L.spots]) {
      expect(p.x).toBeGreaterThan(0.7);
      expect(p.x).toBeLessThan(L.w - 0.7);
      expect(p.y).toBeGreaterThan(0.7);
      expect(p.y).toBeLessThan(L.h - 0.7);
    }
    for (let i = 1; i < L.nodes.length; i++)
      expect(Math.hypot(L.nodes[i].x - L.nodes[i - 1].x, L.nodes[i].y - L.nodes[i - 1].y)).toBeGreaterThan(2);
    const pic = drawTrail(w, L);
    expect([pic.w, pic.h]).toEqual([L.w * 16, L.h * 16]);
  });
});
