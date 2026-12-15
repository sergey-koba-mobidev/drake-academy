import { describe, expect, it } from 'vitest';
import { parseMap } from './level';
import { step } from './rules';
import { run, STEP_CAP } from './interpreter';
import { parseDsl, programFromDsl, toDsl } from './dsl';
import { countBlocks } from './program';

const world = (map: string[], facing: 'N' | 'E' | 'S' | 'W' = 'E') => parseMap(map, facing);

describe('rules', () => {
  it('moves forward and collects crystals', () => {
    const s = world(['H.cD']);
    const a = step(s, 'F', null).state;
    const b = step(a, 'F', null);
    expect(b.state.hero.x).toBe(2);
    expect(b.state.crystals).toBe(1);
    expect(b.events.some((e) => e.type === 'collect')).toBe(true);
  });

  it('bumps into walls and the edge', () => {
    expect(step(world(['H#D']), 'F', null).end).toBe('bump');
    expect(step(world(['DH']), 'F', null).end).toBe('bump');
  });

  it('turns relative to facing', () => {
    const s = world(['H.D'], 'N');
    expect(step(s, 'R', null).state.hero.dir).toBe(1);
    expect(step(s, 'L', null).state.hero.dir).toBe(3);
  });

  it('jumps over holes and spikes but not walls', () => {
    expect(step(world(['HO.D']), 'J', null).state.hero.x).toBe(2);
    expect(step(world(['H^.D']), 'J', null).state.hero.x).toBe(2);
    expect(step(world(['H#.D']), 'J', null).end).toBe('bump');
    expect(step(world(['HOOD']), 'J', null).end).toBe('fall');
  });

  it('falls, splashes, burns and gets hurt', () => {
    expect(step(world(['HOD']), 'F', null).end).toBe('fall');
    expect(step(world(['H~D']), 'F', null).end).toBe('splash');
    expect(step(world(['HLD']), 'F', null).end).toBe('burn');
    expect(step(world(['H^D']), 'F', null).end).toBe('hurt');
  });

  it('hits crates and rescues by walking into the trap', () => {
    const r = step(world(['HXD']), 'H', null);
    expect(r.state.tiles[1]).toBe('floor');
    expect(step(world(['HD']), 'F', null).end).toBe('rescue');
    expect(step(world(['HD']), 'H', null).end).toBe('rescue');
  });

  it('applies dragon powers', () => {
    expect(step(world(['HID']), 'P', 'fire').state.tiles[1]).toBe('floor');
    expect(step(world(['HID']), 'P', 'water').events[0].type).toBe('fizzle');
    expect(step(world(['H~D']), 'P', 'nature').state.tiles[1]).toBe('vine');
    expect(step(world(['H~D']), 'P', 'ice').state.tiles[1]).toBe('icepath');
    expect(step(world(['HOD']), 'P', 'earth').state.tiles[1]).toBe('floor');
    expect(step(world(['HBD']), 'P', 'stone').state.tiles[1]).toBe('floor');
    expect(step(world(['HFD']), 'P', 'water').state.tiles[1]).toBe('floor');
    expect(step(world(['H^D']), 'P', 'steel').state.status.shield).toBe(true);
    expect(step(world(['HLD']), 'P', 'obsidian').state.status.lava).toBe(true);
    expect(step(world(['HgD']), 'P', 'shadow').state.status.ghost).toBe(true);
    const zapped = step(world(['SH', 'GD'], 'W'), 'P', 'storm').state;
    expect(zapped.tiles[2]).toBe('gateOpen');
    const blown = step(world(['HXOD']), 'P', 'wind').state;
    expect(blown.tiles.slice(1, 3)).toEqual(['floor', 'floor']);
    const lit = step(world(['HKKD']), 'P', 'crystal').state;
    expect(lit.tiles.slice(1, 3)).toEqual(['floor', 'floor']);
  });
});

describe('interpreter', () => {
  it('runs repeat loops and reports loop progress', () => {
    const r = run(programFromDsl('3(F)'), world(['H...D']), null);
    expect(r.outcome).toBe('incomplete');
    expect(r.trace[2].loops[0]).toMatchObject({ i: 3, n: 3 });
    expect(run(programFromDsl('4(F)'), world(['H...D']), null).outcome).toBe('rescue');
  });

  it('calls the spell row', () => {
    const r = run(programFromDsl('S S', 'F F'), world(['H...D']), null);
    expect(r.outcome).toBe('rescue');
    expect(r.trace[0].callIds.length).toBe(1);
  });

  it('evaluates if-sensors', () => {
    expect(run(programFromDsl('U(?hole(J) F)'), world(['H.O..D']), null).outcome).toBe('rescue');
  });

  it('marks the failing block', () => {
    const p = programFromDsl('F F F');
    const r = run(p, world(['H.#D']), null);
    expect(r.outcome).toBe('fail');
    expect(r.failBlockId).toBe(p.main[1].id);
  });

  it('stops endless loops', () => {
    const r = run(programFromDsl('U(L)'), world(['H#D']), null);
    expect(r.end).toBe('dizzy');
    expect(r.trace.length).toBe(STEP_CAP);
    const r2 = run(programFromDsl('U()'), world(['H#D']), null);
    expect(r2.end).toBe('dizzy');
    const r3 = run(programFromDsl('S', 'S'), world(['H#D']), null);
    expect(r3.end).toBe('dizzy');
  });
});

describe('dsl', () => {
  it('round-trips', () => {
    const src = 'P 3(F ?blocked(R) 2(F)) U(S) J H L';
    expect(toDsl(parseDsl(src))).toBe(src);
    expect(countBlocks(parseDsl('3(F R)'))).toBe(3);
  });
  it('rejects junk', () => {
    expect(() => parseDsl('F X')).toThrow();
  });
});
