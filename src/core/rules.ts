import type { Action, Element, EndReason, FailReason, GameEvent, Sensor, StepResult, Tile, WorldState } from './types';
import { DX, DY } from './types';

export function cloneState(s: WorldState): WorldState {
  return {
    ...s,
    tiles: s.tiles.slice(),
    items: s.items.slice(),
    hero: { ...s.hero },
    status: { ...s.status },
  };
}

export const inBounds = (s: WorldState, x: number, y: number) => x >= 0 && y >= 0 && x < s.w && y < s.h;
export const tileAt = (s: WorldState, x: number, y: number): Tile | null =>
  inBounds(s, x, y) ? s.tiles[y * s.w + x] : null;
const setTile = (s: WorldState, x: number, y: number, t: Tile) => {
  s.tiles[y * s.w + x] = t;
};

export function front(s: WorldState, dist = 1): [number, number] {
  return [s.hero.x + DX[s.hero.dir] * dist, s.hero.y + DY[s.hero.dir] * dist];
}

const WALKABLE: Tile[] = ['floor', 'red', 'blue', 'gateOpen', 'vine', 'icepath'];
const SOLID: Tile[] = ['wall', 'ice', 'crate', 'boulder', 'switch', 'gate'];
/** tiles that can be jumped over */
const LOW: Tile[] = [...WALKABLE, 'hole', 'spikes', 'water', 'lava'];

/** What happens if the hero tries to stand on tile t. null = fine. */
function enterResult(s: WorldState, t: Tile | null): EndReason | null {
  if (t === null) return 'bump';
  if (WALKABLE.includes(t)) return null;
  if (SOLID.includes(t)) return 'bump';
  switch (t) {
    case 'trap':
      return 'rescue';
    case 'ghost':
      return s.status.ghost ? null : 'bump';
    case 'dark':
      return 'dark';
    case 'hole':
      return 'fall';
    case 'spikes':
      return s.status.shield ? null : 'hurt';
    case 'water':
      return 'splash';
    case 'lava':
      return s.status.lava ? null : 'burn';
    case 'fire':
      return 'burn';
    default:
      return 'bump';
  }
}

/** Is the tile in front something you'd bump into (for the 'blocked' sensor)? */
export function isBlocked(s: WorldState): boolean {
  const [fx, fy] = front(s);
  const t = tileAt(s, fx, fy);
  const r = enterResult(s, t);
  return r === 'bump' || r === 'dark';
}

export function sense(s: WorldState, sensor: Sensor): boolean {
  const [fx, fy] = front(s);
  const ahead = tileAt(s, fx, fy);
  const here = tileAt(s, s.hero.x, s.hero.y);
  switch (sensor) {
    case 'blocked':
      return isBlocked(s);
    case 'red':
      return here === 'red';
    case 'blue':
      return here === 'blue';
    default:
      return ahead === sensor;
  }
}

function collect(s: WorldState, events: GameEvent[]) {
  const i = s.hero.y * s.w + s.hero.x;
  const item = s.items[i];
  if (!item) return;
  s.items[i] = null;
  if (item === 'crystal') s.crystals++;
  if (item === 'egg') s.egg = true;
  events.push({ type: 'collect', at: [s.hero.x, s.hero.y], item });
}

function rescue(s: WorldState, x: number, y: number, events: GameEvent[]): StepResult {
  s.rescued = true;
  events.push({ type: 'rescue', at: [x, y] });
  return { state: s, events, end: 'rescue' };
}

/** Which dragon element would have helped with this tile? (for hints) */
export function helpfulElement(t: Tile | null): Element | undefined {
  switch (t) {
    case 'ice':
      return 'fire';
    case 'fire':
    case 'lava':
      return 'water';
    case 'hole':
      return 'earth';
    case 'water':
      return 'nature';
    case 'boulder':
      return 'stone';
    case 'spikes':
      return 'steel';
    case 'switch':
      return 'storm';
    case 'dark':
      return 'crystal';
    case 'ghost':
      return 'shadow';
    case 'crate':
      return 'wind';
    default:
      return undefined;
  }
}

function power(s: WorldState, element: Element | null, events: GameEvent[]): StepResult {
  const [fx, fy] = front(s);
  const t = tileAt(s, fx, fy);
  if (t === 'trap') return rescue(s, fx, fy, events);
  const transform = (to: Tile, effect: Element) => {
    setTile(s, fx, fy, to);
    events.push({ type: 'transform', at: [fx, fy], from: t as Tile, to, effect });
    return { state: s, events };
  };
  const status = (key: 'shield' | 'lava' | 'ghost', effect: Element) => {
    s.status[key] = true;
    events.push({ type: 'status', status: key, element: effect });
    return { state: s, events };
  };
  const tryElement = (el: Element): StepResult | null => {
    switch (el) {
      case 'fire':
        return t === 'ice' ? transform('floor', 'fire') : null;
      case 'water':
        return t === 'fire' || t === 'lava' ? transform('floor', 'water') : null;
      case 'earth':
        return t === 'hole' ? transform('floor', 'earth') : null;
      case 'nature':
        return t === 'water' ? transform('vine', 'nature') : null;
      case 'ice':
        return t === 'water' ? transform('icepath', 'ice') : null;
      case 'stone':
        return t === 'boulder' ? transform('floor', 'stone') : null;
      case 'steel':
        return status('shield', 'steel');
      case 'obsidian':
        return status('lava', 'obsidian');
      case 'shadow':
        return status('ghost', 'shadow');
      case 'storm': {
        if (t !== 'switch') return null;
        s.switchOn = true;
        for (let y = 0; y < s.h; y++)
          for (let x = 0; x < s.w; x++)
            if (tileAt(s, x, y) === 'gate') {
              setTile(s, x, y, 'gateOpen');
              events.push({ type: 'transform', at: [x, y], from: 'gate', to: 'gateOpen', effect: 'storm' });
            }
        return { state: s, events };
      }
      case 'wind': {
        if (t !== 'crate') return null;
        const [bx, by] = front(s, 2);
        const beyond = tileAt(s, bx, by);
        if (beyond === 'hole') {
          setTile(s, fx, fy, 'floor');
          setTile(s, bx, by, 'floor');
          events.push({ type: 'push', from: [fx, fy], to: [bx, by], filled: true });
          return { state: s, events };
        }
        if (beyond && WALKABLE.includes(beyond) && !s.items[by * s.w + bx]) {
          setTile(s, fx, fy, 'floor');
          setTile(s, bx, by, 'crate');
          events.push({ type: 'push', from: [fx, fy], to: [bx, by], filled: false });
          return { state: s, events };
        }
        return null;
      }
      case 'crystal': {
        let any = false;
        for (let y = 0; y < s.h; y++)
          for (let x = 0; x < s.w; x++)
            if (tileAt(s, x, y) === 'dark') {
              setTile(s, x, y, 'floor');
              events.push({ type: 'transform', at: [x, y], from: 'dark', to: 'floor', effect: 'crystal' });
              any = true;
            }
        return any ? { state: s, events } : null;
      }
      case 'rainbow': {
        const order: Element[] = ['fire', 'water', 'earth', 'nature', 'stone', 'storm', 'wind', 'crystal'];
        for (const e of order) {
          const r = tryElement(e);
          if (r) return r;
        }
        s.status.shield = s.status.lava = s.status.ghost = true;
        events.push({ type: 'status', status: 'shield', element: 'rainbow' });
        return { state: s, events };
      }
    }
  };
  if (element) {
    const r = tryElement(element);
    if (r) return r;
  }
  events.push({ type: 'fizzle', element, hint: helpfulElement(t) });
  return { state: s, events };
}

/** Apply one hero action. Pure: returns a new state. */
export function step(prev: WorldState, action: Action, companion: Element | null): StepResult {
  const s = cloneState(prev);
  const events: GameEvent[] = [];
  const h = s.hero;
  switch (action) {
    case 'L':
      h.dir = ((h.dir + 3) % 4) as typeof h.dir;
      events.push({ type: 'turn', dir: h.dir });
      return { state: s, events };
    case 'R':
      h.dir = ((h.dir + 1) % 4) as typeof h.dir;
      events.push({ type: 'turn', dir: h.dir });
      return { state: s, events };
    case 'F': {
      const [fx, fy] = front(s);
      const r = enterResult(s, tileAt(s, fx, fy));
      if (r === 'rescue') return rescue(s, fx, fy, events);
      if (r === 'bump' || r === 'dark') {
        events.push({ type: 'bump', at: [fx, fy], reason: r });
        return { state: s, events, end: r };
      }
      const from: [number, number] = [h.x, h.y];
      h.x = fx;
      h.y = fy;
      events.push({ type: 'move', from, to: [fx, fy] });
      if (r) return { state: s, events, end: r as FailReason };
      collect(s, events);
      return { state: s, events };
    }
    case 'J': {
      const [mx, my] = front(s, 1);
      const mid = tileAt(s, mx, my);
      if (mid === 'trap') return rescue(s, mx, my, events);
      if (mid === null || !LOW.includes(mid)) {
        events.push({ type: 'bump', at: [mx, my], reason: 'bump' });
        return { state: s, events, end: 'bump' };
      }
      const [lx, ly] = front(s, 2);
      const r = enterResult(s, tileAt(s, lx, ly));
      if (r === 'rescue') return rescue(s, lx, ly, events);
      if (r === 'bump' || r === 'dark') {
        events.push({ type: 'bump', at: [lx, ly], reason: r });
        return { state: s, events, end: r };
      }
      const from: [number, number] = [h.x, h.y];
      h.x = lx;
      h.y = ly;
      events.push({ type: 'jump', from, to: [lx, ly] });
      if (r) return { state: s, events, end: r as FailReason };
      collect(s, events);
      return { state: s, events };
    }
    case 'H': {
      const [fx, fy] = front(s);
      const t = tileAt(s, fx, fy);
      if (t === 'trap') return rescue(s, fx, fy, events);
      if (t === 'crate') {
        setTile(s, fx, fy, 'floor');
        events.push({ type: 'transform', at: [fx, fy], from: 'crate', to: 'floor', effect: 'hit' });
        return { state: s, events };
      }
      const hint = helpfulElement(t);
      if (hint && t !== 'water' && t !== 'hole' && t !== 'spikes') {
        events.push({ type: 'fizzle', element: null, hint });
      } else {
        events.push({ type: 'swoosh' });
      }
      return { state: s, events };
    }
    case 'P':
      return power(s, companion, events);
  }
}
