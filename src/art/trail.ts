// Adventure-map art for the level picker: a winding trail through themed terrain.
// Pure Pix code (no DOM) so it can be tested and rendered in node.
import type { Tile } from '../core/types';
import type { Theme, WorldDef } from '../content/worlds';
import { Pix, hex, rng, shade } from './pix';
import { drawTile, TS } from './tiles';

export const TRAIL_COLS = 8;
const ROW = 2.3; // tiles between two levels
const TOP = 3.2; // room above the boss for the big trapped dragon
const BOTTOM = 1.7;

export interface Pt {
  x: number;
  y: number;
}

export interface TrailLayout {
  /** size in tiles */
  w: number;
  h: number;
  /** level node centres, level 1 first (bottom), boss last (top) */
  nodes: Pt[];
  /** where a dragon can sit next to each node */
  spots: Pt[];
  /** trap in the way between node i and i+1 */
  hazards: { at: Pt; kind: Tile }[];
  /** points along the trail, start → boss */
  samples: Pt[];
}

/** Traps sitting on the trail, one kind list per world. */
const HAZARDS: Record<string, Tile[]> = {
  w1: ['boulder', 'crate', 'water'],
  w2: ['spikes', 'hole', 'boulder', 'crate'],
  w3: ['ice', 'hole', 'spikes'],
  w4: ['fire', 'crate', 'lava', 'spikes'],
  w5: ['hole', 'fire', 'gate'],
  w6: ['vine', 'water', 'hole', 'boulder'],
  finale: ['fire', 'ice', 'spikes', 'lava'],
};

/** Pools of water/lava etc. scattered off the trail. */
const POOLS: Record<string, Tile | undefined> = { w1: 'water', w3: 'water', w4: 'lava', w6: 'water', finale: 'water' };

const PATH: Record<string, [string, string]> = {
  w1: ['#e4c27e', '#a8834a'],
  w2: ['#e8d2a0', '#9a7444'],
  w3: ['#8f7fc0', '#2e2350'],
  w4: ['#8a8f9c', '#33363f'],
  w5: ['#ffffff', '#8aa4c8'],
  w6: ['#9a8a62', '#4a3e2a'],
  finale: ['#fff4b0', '#c77dff'],
};

function seedOf(id: string) {
  let s = 7;
  for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return s;
}

function catmull(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
}

export function trailLayout(world: Pick<WorldDef, 'id' | 'levels'>): TrailLayout {
  const n = world.levels.length;
  const seed = seedOf(world.id);
  const phase = (seed % 628) / 100;
  const h = Math.max(8, Math.ceil(TOP + BOTTOM + Math.max(0, n - 1) * ROW));
  const mid = TRAIL_COLS / 2;
  const nodes: Pt[] = world.levels.map((_, i) => ({
    x: i === n - 1 && n > 1 ? mid : mid + 2.3 * Math.sin(i * 1.15 + phase),
    y: h - BOTTOM - i * ROW,
  }));
  const spots = nodes.map((p, i) =>
    i === n - 1 ? { x: p.x, y: p.y - 1.75 } : { x: p.x + (p.x > mid ? -1.9 : 1.9), y: p.y - 0.25 },
  );
  // trail control points: enter from the bottom edge, end at the boss
  const ctrl: Pt[] = [{ x: nodes[0].x, y: h + 0.5 }, ...nodes];
  const samples: Pt[] = [];
  const at = (i: number) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))];
  const segMid: Pt[] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    for (let k = 0; k < 24; k++) samples.push(catmull(at(i - 1), at(i), at(i + 1), at(i + 2), k / 24));
    segMid.push(catmull(at(i - 1), at(i), at(i + 1), at(i + 2), 0.5));
  }
  samples.push(nodes[n - 1]);
  const kinds = HAZARDS[world.id] ?? HAZARDS.w1;
  // segMid[0] is the entry; segMid[i+1] lies between node i and i+1
  const hazards = nodes.slice(0, -1).map((_, i) => ({ at: segMid[i + 1], kind: kinds[(i * 3 + seed) % kinds.length] }));
  return { w: TRAIL_COLS, h, nodes, spots, hazards, samples };
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** The terrain picture: floor, trail and obstacles. 16 px per tile. */
export function drawTrail(world: Pick<WorldDef, 'id' | 'levels' | 'theme'>, layout = trailLayout(world)): Pix {
  const t: Theme = world.theme;
  const { w, h, nodes, spots, samples } = layout;
  const p = new Pix(w * TS, h * TS);
  const r = rng(seedOf(world.id) * 13 + 5);

  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.blit(drawTile('floor', t, cellHash(x, y) % 60), x * TS, y * TS);

  // trail: dark edge, light dirt, stepping dots
  const [light, dark] = PATH[world.id] ?? PATH.w1;
  for (const s of samples) p.circle(s.x * TS, s.y * TS, 5.5, dark);
  for (const s of samples) p.circle(s.x * TS, s.y * TS, 4.2, light);
  samples.forEach((s, i) => i % 6 === 3 && p.circle(s.x * TS, s.y * TS, 1.2, shade(light, -0.18)));
  // clearings around the level nodes
  for (const n of nodes) {
    p.circle(n.x * TS, n.y * TS, 12, dark);
    p.circle(n.x * TS, n.y * TS, 10.5, light);
  }

  const busy = (c: Pt) =>
    samples.some((s) => dist(s, c) < 1.05) || nodes.some((n) => dist(n, c) < 1.5) || spots.some((s) => dist(s, c) < 0.85);

  // pools: two 2×2 blobs where there is room
  const pool = POOLS[world.id];
  const taken = new Set<string>();
  if (pool) {
    let placed = 0;
    for (let tries = 0; tries < 60 && placed < 2; tries++) {
      const x = Math.floor(r() * (w - 1));
      const y = Math.floor(r() * (h - 1));
      const cells = [
        [x, y],
        [x + 1, y],
        [x, y + 1],
        [x + 1, y + 1],
      ];
      if (cells.some(([cx, cy]) => busy({ x: cx + 0.5, y: cy + 0.5 }) || taken.has(`${cx},${cy}`))) continue;
      const blob = new Pix(TS * 2, TS * 2);
      for (const [cx, cy] of cells) blob.blit(drawTile(pool, t, 0, cx + cy), (cx - x) * TS, (cy - y) * TS);
      // round the corners so it looks like a pond, not a square
      roundMask(blob, 15.5);
      p.blit(blob, x * TS, y * TS);
      cells.forEach(([cx, cy]) => taken.add(`${cx},${cy}`));
      placed++;
    }
  }

  scatter(p, t, r, 0.62, (x, y) => taken.has(`${x},${y}`) || busy({ x: x + 0.5, y: y + 0.5 }));
  return p;
}

const cellHash = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

/** Obstacles on a share of the free cells, drawn top to bottom so lower ones overlap. */
function scatter(p: Pix, t: Theme, r: () => number, density: number, skip: (x: number, y: number) => boolean) {
  for (let y = 0; y < p.h / TS; y++)
    for (let x = 0; x < p.w / TS; x++) {
      if (skip(x, y) || r() > density) continue;
      const wall = drawTile('wall', t, cellHash(x, y) % 60);
      clearFloor(wall, t);
      p.blit(wall, x * TS + Math.round((r() - 0.5) * 4), y * TS + Math.round((r() - 0.5) * 3));
    }
}

/** A tileable patch of scenery for the space around the trail. */
export function drawScenery(world: Pick<WorldDef, 'id' | 'theme'>): Pix {
  const n = 8;
  const p = new Pix(n * TS, n * TS);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) p.blit(drawTile('floor', world.theme, cellHash(x, y) % 60), x * TS, y * TS);
  // keep the edges empty so the pattern tiles without cut-off objects
  scatter(p, world.theme, rng(seedOf(world.id) + 99), 0.3, (x, y) => x === n - 1 || y === n - 1);
  return p;
}

/** Remove floor-coloured pixels so a tile can sit on any ground. */
function clearFloor(p: Pix, t: Theme) {
  const cols = [t.floor, t.floor2, t.speck, shade(t.floor, -0.12)].map((c) => hex(c).slice(0, 3).join());
  for (let i = 0; i < p.data.length; i += 4) {
    const k = `${p.data[i]},${p.data[i + 1]},${p.data[i + 2]}`;
    if (cols.includes(k)) p.data[i + 3] = 0;
  }
}

function roundMask(p: Pix, r: number) {
  const cx = p.w / 2;
  const cy = p.h / 2;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const dx = Math.max(0, Math.abs(x + 0.5 - cx) - (cx - 6));
      const dy = Math.max(0, Math.abs(y + 0.5 - cy) - (cy - 6));
      if (dx * dx + dy * dy > 36 || Math.abs(x + 0.5 - cx) > r || Math.abs(y + 0.5 - cy) > r) p.data[(y * p.w + x) * 4 + 3] = 0;
    }
}

/** A trap that sits on the trail (no ground around it). */
export function drawHazard(kind: Tile, t: Theme): Pix {
  const p = drawTile(kind, t, 0);
  clearFloor(p, t);
  if (kind === 'water' || kind === 'lava' || kind === 'vine') roundMask(p, 7.5);
  return p;
}
