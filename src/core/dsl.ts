import type { Block, Program, Sensor } from './types';
import { newId } from './program';

/**
 * Tiny text format for programs, used for level solutions and debug levels.
 *
 *   F L R J H P      forward, left, right, jump, hit, power
 *   S                cast the spell
 *   3(F F R)         repeat 3 times
 *   U(F)             repeat until the dragon is reached
 *   ?blocked(R)      if <sensor> then ...
 */
const SENSORS: Sensor[] = ['blocked', 'crate', 'hole', 'spikes', 'water', 'boulder', 'ice', 'red', 'blue'];

export function parseDsl(src: string): Block[] {
  const tokens = src.match(/\d+\(|U\(|\?[a-z]+\(|\)|[FLRJHPS]/g) ?? [];
  const cleaned = src.replace(/\d+\(|U\(|\?[a-z]+\(|\)|[FLRJHPS]|\s/g, '');
  if (cleaned.length) throw new Error(`Bad program text: "${src}" (unknown: "${cleaned}")`);
  let i = 0;
  const parseList = (): Block[] => {
    const out: Block[] = [];
    while (i < tokens.length) {
      const t = tokens[i++];
      if (t === ')') return out;
      if (t === 'S') out.push({ id: newId(), type: 'spell' });
      else if (t === 'U(') out.push({ id: newId(), type: 'until', body: parseList() });
      else if (t.startsWith('?')) {
        const sensor = t.slice(1, -1) as Sensor;
        if (!SENSORS.includes(sensor)) throw new Error(`Unknown sensor ${sensor}`);
        out.push({ id: newId(), type: 'if', sensor, body: parseList() });
      } else if (t.endsWith('(')) out.push({ id: newId(), type: 'repeat', n: parseInt(t, 10), body: parseList() });
      else out.push({ id: newId(), type: t as Block['type'] });
    }
    return out;
  };
  return parseList();
}

export const programFromDsl = (main: string, spell = ''): Program => ({ main: parseDsl(main), spell: parseDsl(spell) });

export function toDsl(list: Block[]): string {
  return list
    .map((b) => {
      switch (b.type) {
        case 'repeat':
          return `${b.n}(${toDsl(b.body ?? [])})`;
        case 'until':
          return `U(${toDsl(b.body ?? [])})`;
        case 'if':
          return `?${b.sensor}(${toDsl(b.body ?? [])})`;
        case 'spell':
          return 'S';
        default:
          return b.type;
      }
    })
    .join(' ');
}
