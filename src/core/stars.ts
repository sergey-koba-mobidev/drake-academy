import type { LevelDef } from './level';
import type { RunResult } from './interpreter';
import type { Program } from './types';
import { programSize } from './program';

export interface StarResult {
  rescued: boolean;
  allCrystals: boolean;
  tiny: boolean;
  count: number;
}

export function evaluateStars(level: LevelDef, result: RunResult, program: Program): StarResult {
  const rescued = result.outcome === 'rescue';
  const allCrystals = rescued && result.final.crystals >= result.final.totalCrystals;
  const tiny = rescued && programSize(program) <= level.par;
  return { rescued, allCrystals, tiny, count: (rescued ? 1 : 0) + (allCrystals ? 1 : 0) + (tiny ? 1 : 0) };
}
