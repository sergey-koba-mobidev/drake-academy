import { signal } from '@preact/signals';
import type { Block, BlockType, Sensor } from '../../core/types';
import type { ListRef } from '../../core/program';
import type { LoopInfo } from '../../core/interpreter';
import type { Theme } from '../../content/worlds';
import { makeBlock } from '../../core/program';
import { BLOCK_CLASS, blockLabel, BlockIcon, sensorLabel, SensorIcon } from '../icons';
import { sfx } from '../../audio/sfx';
import type { EditorState } from './editorState';
import { t } from '../../i18n';

/* ---------------- drag and drop ---------------- */

type DropTarget = { ref: ListRef; index: number } | 'trash' | null;
interface DragState {
  type: BlockType;
  id?: string;
  x: number;
  y: number;
  target: DropTarget;
}
export const drag = signal<DragState | null>(null);

const slotTarget = (s: HTMLElement): DropTarget => ({
  ref: { row: s.dataset.row as 'main' | 'spell', path: s.dataset.path ? s.dataset.path.split(',').map(Number) : [] },
  index: Number(s.dataset.index),
});

/**
 * Where a dragged block lands. Made forgiving for small hands:
 *  - anywhere over a code row: the nearest gap in that row, however far
 *  - near a row: the nearest gap within a wide radius
 *  - a new block dropped anywhere else (not back on the palette): added where the cursor is
 */
function findTarget(x: number, y: number, ed: EditorState, isNew: boolean): DropTarget {
  const el = document.elementFromPoint(x, y);
  if (el?.closest('[data-trash]')) return 'trash';
  const row = el?.closest<HTMLElement>('.prow');
  let best: DropTarget = null;
  let bestD = row ? Infinity : 160;
  (row ?? document).querySelectorAll<HTMLElement>('[data-slot]').forEach((s) => {
    const r = s.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    // horizontal distance matters less than vertical (rows wrap)
    const d = Math.hypot((x - cx) * 0.8, (y - cy) * 1.6);
    if (d < bestD) {
      bestD = d;
      best = slotTarget(s);
    }
  });
  if (!best && isNew) {
    const c = ed.cursor.value;
    best = { ref: { row: c.row, path: [...c.path] }, index: c.index };
  }
  return best;
}

function startDrag(
  e: PointerEvent,
  source: { type: BlockType; id?: string },
  onTap: () => void,
  ed: EditorState,
  locked: boolean,
  onRefuse?: () => void,
) {
  if (locked || e.button > 0) return;
  e.stopPropagation();
  const sx = e.clientX;
  const sy = e.clientY;
  let dragging = false;
  const move = (ev: PointerEvent) => {
    if (!dragging && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) dragging = true;
    if (dragging) {
      ev.preventDefault();
      document.body.classList.add('dragging');
      drag.value = { ...source, x: ev.clientX, y: ev.clientY, target: findTarget(ev.clientX, ev.clientY, ed, !source.id) };
    }
  };
  const end = (ev: PointerEvent) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    const d = drag.value;
    drag.value = null;
    document.body.classList.remove('dragging');
    if (!dragging) {
      if (ev.type === 'pointerup') onTap();
      return;
    }
    if (!d || !d.target) return;
    if (d.target === 'trash') {
      if (d.id) {
        ed.removeById(d.id);
        sfx('remove');
      }
      return;
    }
    if (d.id) ed.move(d.id, d.target.ref, d.target.index);
    else if (ed.insertAt(makeBlock(d.type, ed.sensors[0] ?? 'blocked'), d.target.ref, d.target.index)) sfx('place');
    else onRefuse?.();
  };
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}

export function DragGhost({ powerColor }: { powerColor?: string }) {
  const d = drag.value;
  if (!d) return null;
  return (
    <div class={`block ghost ${BLOCK_CLASS[d.type]}`} style={{ left: `${d.x}px`, top: `${d.y}px` }}>
      <BlockIcon type={d.type} color={powerColor} />
    </div>
  );
}

/* ---------------- palette ---------------- */

export function Palette(props: {
  ed: EditorState;
  palette: BlockType[];
  locked: boolean;
  hint: BlockType | null;
  powerColor?: string;
  onRefuse: () => void;
}) {
  const { ed, palette, locked, hint } = props;
  const blocks = palette.filter((b) => b !== 'spell' || ed.hasSpell);
  return (
    <div class={`palette ${drag.value?.id ? 'trash-active' : ''}`} data-trash>
      {drag.value?.id && <div class="trash-label">🗑️</div>}
      {blocks.map((type) => (
        <button
          class={`block pal ${BLOCK_CLASS[type]} ${hint === type ? 'pulse' : ''}`}
          aria-label={blockLabel(type)}
          title={blockLabel(type)}
          data-testid={`pal-${type}`}
          disabled={locked}
          onPointerDown={(e) =>
            startDrag(
              e,
              { type },
              () => {
                if (ed.insert(type)) sfx('place');
                else props.onRefuse();
              },
              ed,
              locked,
              props.onRefuse,
            )
          }
        >
          <BlockIcon type={type} color={props.powerColor} />
        </button>
      ))}
    </div>
  );
}

/* ---------------- program view ---------------- */

export interface RunView {
  active: string | null;
  calls: string[];
  fail: string | null;
  loops: LoopInfo[];
}

interface ListProps {
  ed: EditorState;
  list: Block[];
  refx: ListRef;
  run: RunView;
  locked: boolean;
  theme: Theme;
  powerColor?: string;
}

function Slot({ ed, refx, index, locked }: { ed: EditorState; refx: ListRef; index: number; locked: boolean }) {
  const d = drag.value;
  const isDrop = d && d.target && d.target !== 'trash' && d.target.ref.row === refx.row && d.target.index === index && d.target.ref.path.join() === refx.path.join();
  const isCursor = !d && !locked && ed.isCursor(refx, index);
  return (
    <span
      class={`slot ${isCursor ? 'cursor' : ''} ${isDrop ? 'drop' : ''}`}
      data-slot
      data-row={refx.row}
      data-path={refx.path.join(',')}
      data-index={index}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (!locked) ed.cursor.value = { ...refx, path: [...refx.path], index };
      }}
    />
  );
}

function BlockView({ b, i, ...p }: ListProps & { b: Block; i: number }) {
  const { ed, run, locked, refx } = p;
  const active = run.active === b.id || run.calls.includes(b.id);
  const loop = run.loops.find((l) => l.id === b.id);
  const cls = `block ${BLOCK_CLASS[b.type]} ${active ? 'active' : ''} ${run.fail === b.id ? 'fail' : ''}`;
  const onDown = (e: PointerEvent) =>
    startDrag(e, { type: b.type, id: b.id }, () => (b.body ? ed.cursorInside(b.id) : ed.cursorAfter(b.id)), ed, locked);

  if (!b.body) {
    return (
      <div class={cls} onPointerDown={onDown} aria-label={blockLabel(b.type)} data-testid={`blk-${b.type}`}>
        <BlockIcon type={b.type} color={p.powerColor} />
      </div>
    );
  }
  const childRef: ListRef = { row: refx.row, path: [...refx.path, i] };
  return (
    <div class={`${cls} container`} data-testid={`blk-${b.type}`}>
      <div class="c-head" onPointerDown={onDown}>
        <span class="c-icon">
          <BlockIcon type={b.type} />
        </span>
        {b.type === 'repeat' && (
          <button
            class="badge"
            aria-label={t('repeatTimes', { n: b.n ?? 2 })}
            data-testid="repeat-badge"
            disabled={locked}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              sfx('click');
              ed.cycleN(b.id);
            }}
          >
            {loop ? `${loop.i}/${loop.n}` : `×${b.n}`}
          </button>
        )}
        {b.type === 'if' && (
          <button
            class="sensor"
            aria-label={t('sensorTap', { what: sensorLabel(b.sensor as Sensor) })}
            disabled={locked || ed.sensors.length < 2}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              sfx('click');
              ed.cycleSensor(b.id);
            }}
          >
            <SensorIcon sensor={b.sensor ?? 'blocked'} theme={p.theme} />
          </button>
        )}
        {b.type === 'until' && <span class="badge">🐉{loop ? ` ${loop.i}` : ''}</span>}
      </div>
      <div
        class="c-body"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (!locked) ed.cursorInside(b.id);
        }}
      >
        <ProgramList {...p} list={b.body} refx={childRef} />
      </div>
    </div>
  );
}

export function ProgramList(p: ListProps) {
  return (
    <div class="plist">
      {p.list.map((b, i) => (
        <>
          <Slot ed={p.ed} refx={p.refx} index={i} locked={p.locked} />
          <BlockView {...p} b={b} i={i} />
        </>
      ))}
      <Slot ed={p.ed} refx={p.refx} index={p.list.length} locked={p.locked} />
    </div>
  );
}

export function ProgramRow(props: { ed: EditorState; row: 'main' | 'spell'; run: RunView; locked: boolean; theme: Theme; powerColor?: string }) {
  const { ed, row } = props;
  const list = ed.program.value[row];
  const limit = ed.rowLimit(row);
  const count = ed.rowCount(row);
  return (
    <div
      class={`prow prow-${row} ${ed.full.value === row ? 'shake' : ''}`}
      data-testid={`row-${row}`}
      onPointerDown={() => !props.locked && ed.cursorEnd(row)}
    >
      <div class="prow-label">
        {row === 'spell' ? <BlockIcon type="spell" /> : <span class="hero-mini">▶</span>}
        <span class="sr">{row === 'spell' ? t('spellRow') : t('mainRow')}</span>
        {limit !== undefined && (
          <span class="sockets" aria-label={`${count} of ${limit} blocks`}>
            {Array.from({ length: limit }, (_, i) => (
              <i class={i < count ? 'used' : ''} />
            ))}
          </span>
        )}
      </div>
      <ProgramList ed={ed} list={list} refx={{ row, path: [] }} run={props.run} locked={props.locked} theme={props.theme} powerColor={props.powerColor} />
    </div>
  );
}
