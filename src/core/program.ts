import type { Block, BlockType, Program, Sensor } from './types';

let counter = 0;
export const newId = () => `b${Date.now().toString(36)}${(counter++).toString(36)}`;

export const isContainer = (t: BlockType) => t === 'repeat' || t === 'if' || t === 'until';

export function makeBlock(type: BlockType, sensor: Sensor = 'blocked'): Block {
  const b: Block = { id: newId(), type };
  if (type === 'repeat') b.n = 2;
  if (type === 'if') b.sensor = sensor;
  if (isContainer(type)) b.body = [];
  return b;
}

export const emptyProgram = (): Program => ({ main: [], spell: [] });

export function countBlocks(list: Block[]): number {
  let n = 0;
  for (const b of list) {
    n++;
    if (b.body) n += countBlocks(b.body);
  }
  return n;
}

export const programSize = (p: Program) => countBlocks(p.main) + countBlocks(p.spell);

export function walk(list: Block[], fn: (b: Block) => void) {
  for (const b of list) {
    fn(b);
    if (b.body) walk(b.body, fn);
  }
}

export function uses(p: Program, type: BlockType): number {
  let n = 0;
  const f = (b: Block) => {
    if (b.type === type) n++;
  };
  walk(p.main, f);
  walk(p.spell, f);
  return n;
}

export function cloneBlocks(list: Block[], freshIds = false): Block[] {
  return list.map((b) => ({
    ...b,
    id: freshIds ? newId() : b.id,
    body: b.body ? cloneBlocks(b.body, freshIds) : undefined,
  }));
}

export const cloneProgram = (p: Program, freshIds = false): Program => ({
  main: cloneBlocks(p.main, freshIds),
  spell: cloneBlocks(p.spell, freshIds),
});

/** Path to a list inside the program: row + indices of containers. */
export interface ListRef {
  row: 'main' | 'spell';
  path: number[];
}

export function getList(p: Program, ref: ListRef): Block[] | null {
  let list: Block[] = p[ref.row];
  for (const i of ref.path) {
    const b = list[i];
    if (!b || !b.body) return null;
    list = b.body;
  }
  return list;
}

export function findBlock(p: Program, id: string): { ref: ListRef; index: number } | null {
  const search = (list: Block[], ref: ListRef): { ref: ListRef; index: number } | null => {
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.id === id) return { ref, index: i };
      if (b.body) {
        const r = search(b.body, { row: ref.row, path: [...ref.path, i] });
        if (r) return r;
      }
    }
    return null;
  };
  return search(p.main, { row: 'main', path: [] }) ?? search(p.spell, { row: 'spell', path: [] });
}

/** Flatten blocks in pre-order (used by "build together" help). */
export function preorder(list: Block[]): Block[] {
  const out: Block[] = [];
  walk(list, (b) => out.push(b));
  return out;
}
