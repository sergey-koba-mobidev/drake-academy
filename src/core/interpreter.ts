import type { Action, Block, Element, EndReason, GameEvent, Program, WorldState } from './types';
import { sense, step } from './rules';

export const STEP_CAP = 400;

export interface LoopInfo {
  id: string;
  i: number;
  n: number;
}

export interface TraceStep {
  /** block that produced this step */
  blockId: string;
  /** spell block that called into the spell row, if any */
  callIds: string[];
  /** atomic action (undefined for condition checks) */
  action?: Action;
  /** result of a condition check */
  check?: boolean;
  loops: LoopInfo[];
  state: WorldState;
  events: GameEvent[];
  end?: EndReason;
}

export type Outcome = 'rescue' | 'fail' | 'incomplete';

export interface RunResult {
  trace: TraceStep[];
  outcome: Outcome;
  end?: EndReason;
  /** block where things went wrong */
  failBlockId?: string;
  final: WorldState;
}

class Stop extends Error {}

export function run(program: Program, start: WorldState, companion: Element | null): RunResult {
  const trace: TraceStep[] = [];
  let state = start;
  let end: EndReason | undefined;
  let failBlockId: string | undefined;
  const loops: LoopInfo[] = [];
  const calls: string[] = [];

  const push = (b: Block, extra: Partial<TraceStep>) => {
    if (trace.length >= STEP_CAP) {
      end = 'dizzy';
      failBlockId = b.id;
      throw new Stop();
    }
    trace.push({
      blockId: b.id,
      callIds: calls.slice(),
      loops: loops.map((l) => ({ ...l })),
      state,
      events: [],
      ...extra,
    });
  };

  const exec = (list: Block[], depth: number) => {
    for (const b of list) {
      switch (b.type) {
        case 'repeat': {
          const n = b.n ?? 1;
          const info = { id: b.id, i: 0, n };
          loops.push(info);
          for (let i = 0; i < n; i++) {
            info.i = i + 1;
            exec(b.body ?? [], depth);
          }
          loops.pop();
          break;
        }
        case 'until': {
          const info = { id: b.id, i: 0, n: 0 };
          loops.push(info);
          // Runs until the dragon is rescued (which throws Stop) or the step cap is hit.
          for (;;) {
            info.i++;
            const before = trace.length;
            exec(b.body ?? [], depth);
            if (trace.length === before) push(b, { check: false }); // empty body still counts as a step
          }
        }
        case 'if': {
          const ok = sense(state, b.sensor ?? 'blocked');
          push(b, { check: ok });
          if (ok) exec(b.body ?? [], depth);
          break;
        }
        case 'spell': {
          if (depth > 20) {
            end = 'dizzy';
            failBlockId = b.id;
            throw new Stop();
          }
          calls.push(b.id);
          exec(program.spell, depth + 1);
          calls.pop();
          break;
        }
        default: {
          const r = step(state, b.type, companion);
          state = r.state;
          push(b, { action: b.type, state, events: r.events, end: r.end });
          if (r.end) {
            end = r.end;
            if (r.end !== 'rescue') failBlockId = b.id;
            throw new Stop();
          }
        }
      }
    }
  };

  try {
    exec(program.main, 0);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
  }

  const outcome: Outcome = end === 'rescue' ? 'rescue' : end ? 'fail' : 'incomplete';
  return { trace, outcome, end, failBlockId, final: state };
}
