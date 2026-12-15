import { describe, expect, it } from 'vitest';
import { ALL_LEVELS, CAMPAIGN } from './worlds';
import { parseMap } from '../core/level';
import { programFromDsl } from '../core/dsl';
import { run } from '../core/interpreter';
import { countBlocks, programSize, walk } from '../core/program';
import { DRAGON_BY_ID } from './dragons';
import type { BlockType, DragonId, Sensor } from '../core/types';

describe('levels', () => {
  it('have unique ids', () => {
    const ids = ALL_LEVELS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const level of ALL_LEVELS) {
    describe(level.id, () => {
      const start = parseMap(level.map, level.facing);
      const program = programFromDsl(level.solution, level.solutionSpell ?? '');
      const companionId = level.companion ?? level.solutionCompanion;
      const companion = companionId ? DRAGON_BY_ID[companionId].element : null;

      it('map rows have equal width', () => {
        const w = level.map[0].length;
        level.map.forEach((r) => expect(r.length, r).toBe(w));
      });

      it('solution rescues the dragon and collects every crystal', () => {
        const r = run(program, start, companion);
        expect(r.outcome, `end=${r.end} at step ${r.trace.length}`).toBe('rescue');
        expect(r.final.crystals).toBe(start.totalCrystals);
      });

      it('par matches the reference solution size', () => {
        expect(programSize(program)).toBe(level.par);
      });

      it('fits the block limits', () => {
        if (level.maxBlocks) expect(countBlocks(program.main)).toBeLessThanOrEqual(level.maxBlocks);
        if (level.spellMax) expect(countBlocks(program.spell)).toBeLessThanOrEqual(level.spellMax);
        if (program.spell.length) expect(level.palette).toContain('spell');
      });

      it('only uses blocks and sensors from its palette', () => {
        const used = new Set<BlockType>();
        const sensors = new Set<Sensor>();
        const f = (b: { type: BlockType; sensor?: Sensor }) => {
          used.add(b.type);
          if (b.sensor) sensors.add(b.sensor);
        };
        walk(program.main, f);
        walk(program.spell, f);
        for (const u of used) expect(level.palette).toContain(u);
        for (const s of sensors) expect(level.sensors ?? []).toContain(s);
        if (used.has('P')) expect(companionId, 'power needs a companion').toBeTruthy();
      });

      if (level.start) {
        it('debug start program does not already solve it', () => {
          const broken = programFromDsl(level.start!, level.startSpell ?? '');
          expect(run(broken, start, companion).outcome).not.toBe('rescue');
        });
      }
    });
  }

  it('companions are rescued before they are needed', () => {
    const seen = new Set<DragonId>();
    for (const level of CAMPAIGN) {
      const c = level.companion ?? level.solutionCompanion;
      if (c) expect(seen.has(c), `${level.id} needs ${c}`).toBe(true);
      seen.add(level.dragon);
    }
  });

  it('every dragon can reach 6 hearts (5 campaign levels + mastery)', () => {
    const counts: Record<string, number> = {};
    for (const l of CAMPAIGN) counts[l.dragon] = (counts[l.dragon] ?? 0) + 1;
    for (const d of Object.keys(DRAGON_BY_ID)) {
      if (d === 'aurora') continue;
      expect(counts[d] ?? 0, d).toBeGreaterThanOrEqual(5);
      expect(ALL_LEVELS.some((l) => l.mastery === d), `mastery for ${d}`).toBe(true);
    }
  });
});
