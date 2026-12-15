import { signal } from '@preact/signals';
import type { Block, BlockType, Program, Sensor } from '../../core/types';
import {
  cloneProgram,
  countBlocks,
  emptyProgram,
  findBlock,
  getList,
  isContainer,
  makeBlock,
  type ListRef,
} from '../../core/program';

export interface Cursor extends ListRef {
  index: number;
}

const sameRef = (a: ListRef, b: ListRef) => a.row === b.row && a.path.length === b.path.length && a.path.every((v, i) => v === b.path[i]);

export class EditorState {
  program = signal<Program>(emptyProgram());
  cursor = signal<Cursor>({ row: 'main', path: [], index: 0 });
  /** shakes the row that refused a block */
  full = signal<'main' | 'spell' | null>(null);
  private history: Program[] = [];
  onChange: () => void = () => undefined;

  constructor(
    public maxBlocks: number | undefined,
    public spellMax: number | undefined,
    public sensors: Sensor[],
    public hasSpell: boolean,
  ) {}

  load(p: Program) {
    this.program.value = cloneProgram(p, true);
    this.history = [];
    this.cursor.value = { row: 'main', path: [], index: this.program.value.main.length };
  }

  get canUndo() {
    return this.history.length > 0;
  }

  rowCount(row: 'main' | 'spell') {
    return countBlocks(this.program.value[row]);
  }

  rowLimit(row: 'main' | 'spell') {
    return row === 'main' ? this.maxBlocks : this.spellMax;
  }

  private rowHasRoom(row: 'main' | 'spell', adding: number) {
    const limit = this.rowLimit(row);
    return limit === undefined || this.rowCount(row) + adding <= limit;
  }

  private commit(next: Program, cursor?: Cursor) {
    this.history.push(this.program.value);
    if (this.history.length > 50) this.history.shift();
    this.program.value = next;
    if (cursor) this.cursor.value = cursor;
    this.normalizeCursor();
    this.onChange();
  }

  private normalizeCursor() {
    const c = this.cursor.value;
    const list = getList(this.program.value, c);
    if (!list) {
      this.cursor.value = { row: 'main', path: [], index: this.program.value.main.length };
    } else if (c.index > list.length) {
      this.cursor.value = { ...c, index: list.length };
    }
  }

  private flashFull(row: 'main' | 'spell') {
    this.full.value = row;
    setTimeout(() => (this.full.value = null), 500);
  }

  /** Insert a new block at the cursor. Returns false if there is no room. */
  insert(type: BlockType): boolean {
    return this.insertAt(makeBlock(type, this.sensors[0] ?? 'blocked'), this.cursor.value, this.cursor.value.index);
  }

  insertAt(block: Block, ref: ListRef, index: number): boolean {
    if (!this.rowHasRoom(ref.row, countBlocks([block]))) {
      this.flashFull(ref.row);
      return false;
    }
    const next = cloneProgram(this.program.value);
    const list = getList(next, ref);
    if (!list) return false;
    list.splice(index, 0, block);
    // after a container, keep adding inside it; otherwise move past the new block
    const cursor: Cursor = isContainer(block.type) && !(block.body && block.body.length)
      ? { row: ref.row, path: [...ref.path, index], index: 0 }
      : { ...ref, path: [...ref.path], index: index + 1 };
    this.commit(next, cursor);
    return true;
  }

  /** Delete the block just before the cursor (or the enclosing empty container). */
  backspace() {
    const c = this.cursor.value;
    if (c.index > 0) {
      const next = cloneProgram(this.program.value);
      const list = getList(next, c)!;
      list.splice(c.index - 1, 1);
      this.commit(next, { ...c, index: c.index - 1 });
    } else if (c.path.length) {
      // at the start of a container body: step out to before the container
      const parentPath = c.path.slice(0, -1);
      const idx = c.path[c.path.length - 1];
      const next = cloneProgram(this.program.value);
      const parent = getList(next, { row: c.row, path: parentPath })!;
      const container = parent[idx];
      if (container && (!container.body || container.body.length === 0)) {
        parent.splice(idx, 1);
        this.commit(next, { row: c.row, path: parentPath, index: idx });
      } else this.cursor.value = { row: c.row, path: parentPath, index: idx };
    }
  }

  removeById(id: string) {
    const next = cloneProgram(this.program.value);
    const at = findBlock(next, id);
    if (!at) return;
    getList(next, at.ref)!.splice(at.index, 1);
    const c = this.cursor.value;
    // keep the cursor sensible if it was after the removed block in the same list
    const cursor = sameRef(c, at.ref) && c.index > at.index ? { ...c, index: c.index - 1 } : undefined;
    this.commit(next, cursor);
  }

  move(id: string, to: ListRef, index: number) {
    const cur = this.program.value;
    const at = findBlock(cur, id);
    if (!at) return;
    // can't drop a container inside itself
    const sourcePath = [...at.ref.path, at.index];
    if (to.row === at.ref.row && to.path.length >= sourcePath.length && sourcePath.every((v, i) => to.path[i] === v)) return;
    const block = getList(cur, at.ref)![at.index];
    if (to.row !== at.ref.row && !this.rowHasRoom(to.row, countBlocks([block]))) {
      this.flashFull(to.row);
      return;
    }
    const next = cloneProgram(cur);
    getList(next, at.ref)!.splice(at.index, 1);
    let target = index;
    let toPath = [...to.path];
    if (sameRef(at.ref, to) && at.index < index) target--;
    // if the removed block came before a container in the target path, shift that index
    if (at.ref.row === to.row && at.ref.path.length < toPath.length && at.ref.path.every((v, i) => toPath[i] === v)) {
      const depth = at.ref.path.length;
      if (toPath[depth] > at.index) toPath = toPath.map((v, i) => (i === depth ? v - 1 : v));
    }
    const list = getList(next, { row: to.row, path: toPath });
    if (!list) return;
    list.splice(target, 0, block);
    this.commit(next, { row: to.row, path: toPath, index: target + 1 });
  }

  update(id: string, fn: (b: Block) => void) {
    const next = cloneProgram(this.program.value);
    const at = findBlock(next, id);
    if (!at) return;
    fn(getList(next, at.ref)![at.index]);
    this.commit(next);
  }

  cycleN(id: string) {
    this.update(id, (b) => {
      b.n = (b.n ?? 2) >= 9 ? 2 : (b.n ?? 2) + 1;
    });
  }

  cycleSensor(id: string) {
    if (this.sensors.length < 2) return;
    this.update(id, (b) => {
      const i = this.sensors.indexOf(b.sensor ?? this.sensors[0]);
      b.sensor = this.sensors[(i + 1) % this.sensors.length];
    });
  }

  clear() {
    if (!this.program.value.main.length && !this.program.value.spell.length) return;
    this.commit(emptyProgram(), { row: 'main', path: [], index: 0 });
  }

  undo() {
    const prev = this.history.pop();
    if (!prev) return;
    this.program.value = prev;
    this.normalizeCursor();
    this.onChange();
  }

  setProgram(p: Program) {
    this.commit(p, { row: 'main', path: [], index: p.main.length });
  }

  cursorAfter(id: string) {
    const at = findBlock(this.program.value, id);
    if (at) this.cursor.value = { ...at.ref, index: at.index + 1 };
  }

  cursorInside(id: string) {
    const at = findBlock(this.program.value, id);
    if (!at) return;
    const b = getList(this.program.value, at.ref)![at.index];
    this.cursor.value = { row: at.ref.row, path: [...at.ref.path, at.index], index: b.body?.length ?? 0 };
  }

  cursorEnd(row: 'main' | 'spell') {
    this.cursor.value = { row, path: [], index: this.program.value[row].length };
  }

  isCursor(ref: ListRef, index: number) {
    const c = this.cursor.value;
    return sameRef(c, ref) && c.index === index;
  }
}

/** Builds the first k blocks (pre-order) of a program, for "build together" help. */
export function truncateProgram(p: Program, k: number): Program {
  let left = k;
  const cut = (list: Block[]): Block[] => {
    const out: Block[] = [];
    for (const b of list) {
      if (left <= 0) break;
      left--;
      out.push({ ...b, body: b.body ? cut(b.body) : undefined });
    }
    return out;
  };
  const main = cut(p.main);
  const spell = cut(p.spell);
  return { main, spell };
}
