// Tutorial overlay: dims the screen, lights up one thing, and a hand shows what to tap or drag.
import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { profile, setProfile } from '../../save/store';
import { TOURS } from '../../save/schema';
import { owlUrl } from '../../art/canvas';
import { say, stopVoice } from '../../audio/voice';
import { sfx } from '../../audio/sfx';
import { t, type StringKey } from '../../i18n';
import { Px } from './common';

export type Tour = (typeof TOURS)[number];

export interface CoachStep {
  /** CSS selector of the thing to point at */
  target: string;
  text: StringKey;
  /** 'next': tap anywhere / OK to go on. A function: wait until it returns true (the child does the action). */
  until?: 'next' | (() => boolean);
  /** show a drag from this selector to the target instead of a tap */
  dragFrom?: string;
}

export const tourDue = (tour: Tour) => {
  const p = profile.value;
  return !!p && !p.tours.includes(tour);
};

export function markTour(...tours: readonly Tour[]) {
  const p = profile.value;
  if (!p) return;
  const next = [...new Set([...p.tours, ...tours])];
  if (next.length !== p.tours.length) setProfile({ ...p, tours: next });
}

type Box = { x: number; y: number; w: number; h: number };
const boxOf = (sel: string): Box | null => {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return null;
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};
const same = (a: Box | null, b: Box | null) =>
  a === b || (!!a && !!b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 1);

export function Coach({ tour, steps, onDone }: { tour: Tour; steps: CoachStep[]; onDone?: () => void }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [from, setFrom] = useState<Box | null>(null);
  const step = steps[i];
  const last = i === steps.length - 1;

  const finish = () => {
    markTour(tour);
    onDone?.();
  };
  const advance = () => {
    sfx('click');
    if (last) finish();
    else setI(i + 1);
  };

  // reaching the last step counts as seen: the child is about to leave the screen with its action
  useEffect(() => {
    if (step) say(t(step.text));
    if (last && typeof step?.until === 'function') markTour(tour);
  }, [i]);
  useEffect(() => () => stopVoice(), []);

  // follow the target as the layout changes; advance when the child did the action
  useLayoutEffect(() => {
    if (!step) return;
    let alive = true;
    let prev: Box | null = null;
    let prevFrom: Box | null = null;
    const tick = () => {
      if (!alive) return;
      const b = boxOf(step.target);
      const f = step.dragFrom ? boxOf(step.dragFrom) : null;
      if (!same(b, prev)) setBox((prev = b));
      if (!same(f, prevFrom)) setFrom((prevFrom = f));
      if (typeof step.until === 'function' && step.until()) {
        alive = false;
        if (last) finish();
        else setI((n) => n + 1);
        return;
      }
      setTimeout(tick, 120);
    };
    tick();
    return () => {
      alive = false;
    };
  }, [i]);

  if (!step) return null;
  const waiting = typeof step.until === 'function';
  const pad = 8;
  const place = bubblePlace([box, from]);
  // fingertip sits at the centre of the target (lower part of a tall target)
  const tip = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + Math.min(b.h / 2, 60) });
  const end = box && tip(box);
  const start = from && tip(from);

  return (
    <div class="coach" data-testid="coach" data-step={i}>
      {!waiting && <div class="coach-catch" onClick={advance} />}
      {box && (
        <div
          class={`coach-spot ${waiting ? 'open' : ''}`}
          style={{ left: `${box.x - pad}px`, top: `${box.y - pad}px`, width: `${box.w + pad * 2}px`, height: `${box.h + pad * 2}px` }}
        />
      )}
      {end && (
        <div
          key={`${i}-${start ? 'd' : 't'}`}
          class={`coach-hand ${start ? 'drag' : 'tap'}`}
          style={{
            left: `${end.x}px`,
            top: `${end.y}px`,
            ...(start ? { '--dx': `${start.x - end.x}px`, '--dy': `${start.y - end.y}px` } : {}),
          }}
        >
          👆
        </div>
      )}
      <div class={`coach-bubble ${waiting ? 'passthrough' : ''}`} style={place}>
        <Px src={owlUrl()} size={64} alt="" />
        <div class="bubble">
          <p>{t(step.text)}</p>
          <div class="coach-btns">
            <button
              class="btn mini"
              aria-label={t('sayAgain')}
              onClick={() => say(t(step.text), true)}
            >
              🔊
            </button>
            {!waiting && (
              <button class="btn primary" onClick={advance} data-testid="coach-ok">
                👍 {t('tutOk')}
              </button>
            )}
          </div>
        </div>
        <button
          class="coach-skip"
          data-testid="coach-skip"
          onClick={() => {
            markTour(...TOURS);
            onDone?.();
          }}
        >
          {t('tutSkip')} ✕
        </button>
      </div>
    </div>
  );
}

/** Pick the screen corner/edge for the bubble that covers the least of what the hand points at. */
function bubblePlace(boxes: (Box | null)[]) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const bh = 170;
  const wide = W >= 900;
  const bw = Math.min(560, wide ? W * 0.48 : W - 24);
  const xs = wide ? [12, W - bw - 12] : [(W - bw) / 2];
  const cands: Box[] = [];
  for (const y of [12, H - bh - 12]) for (const x of xs) cands.push({ x, y, w: bw, h: bh });
  const area = (c: Box) =>
    boxes.reduce((a, b) => {
      if (!b) return a;
      const ox = Math.max(0, Math.min(b.x + b.w, c.x + c.w) - Math.max(b.x, c.x));
      const oy = Math.max(0, Math.min(b.y + b.h, c.y + c.h) - Math.max(b.y, c.y));
      return a + ox * oy;
    }, 0);
  const best = cands.reduce((m, c) => (area(c) < area(m) ? c : m));
  return best.y < H / 2
    ? { left: `${best.x}px`, top: `max(12px, env(safe-area-inset-top))`, width: `${bw}px` }
    : { left: `${best.x}px`, bottom: `max(12px, env(safe-area-inset-bottom))`, width: `${bw}px` };
}
