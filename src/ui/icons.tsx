import type { BlockType, Sensor } from '../core/types';
import type { Theme } from '../content/worlds';
import { tileUrl } from '../art/canvas';

const RIGHT = 'M5 22V13a7 7 0 0 1 7-7h4V2l7 7-7 7v-4h-4a1 1 0 0 0-1 1v9z';

export function BlockIcon({ type, color }: { type: BlockType; color?: string }) {
  const s = { stroke: '#1a1c2c', 'stroke-width': 1.4, 'stroke-linejoin': 'round' as const };
  switch (type) {
    case 'F':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 2l9 9h-6v11H9V11H3z" fill="#fff" {...s} />
        </svg>
      );
    case 'R':
      return (
        <svg viewBox="0 0 24 24">
          <path d={RIGHT} fill="#fff" {...s} />
        </svg>
      );
    case 'L':
      return (
        <svg viewBox="0 0 24 24">
          <path d={RIGHT} fill="#fff" transform="translate(24 0) scale(-1 1)" {...s} />
        </svg>
      );
    case 'J':
      return (
        <svg viewBox="0 0 24 24">
          <rect x="8" y="19" width="8" height="4" rx="1" fill="#1a1c2c" />
          <path d="M3 21C4 6 16 3 18 14" fill="none" stroke="#1a1c2c" stroke-width="5" stroke-linecap="round" />
          <path d="M3 21C4 6 16 3 18 14" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" />
          <path d="M13.5 12.5l8-1-3.5 8z" fill="#fff" {...s} />
        </svg>
      );
    case 'H':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 1l2.4 6 6-3-2.6 6.2L23 12l-5.2 1.8 2.6 6.2-6-3L12 23l-2.4-6-6 3 2.6-6.2L1 12l5.2-1.8L3.6 4l6 3z" fill="#ffe14d" {...s} />
          <circle cx="12" cy="12" r="3.2" fill="#fff" />
        </svg>
      );
    case 'P':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M11 1l2.6 8.4L22 12l-8.4 2.6L11 23l-2.6-8.4L0 12l8.4-2.6z" fill={color ?? '#fff'} {...s} />
          <path d="M19.5 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff" {...s} stroke-width={0.8} />
        </svg>
      );
    case 'repeat':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 12a8 8 0 0 1 13.7-5.7L20 4v7h-7l2.8-2.8A5 5 0 0 0 7 12z" fill="#fff" {...s} />
          <path d="M4 12a8 8 0 0 1 13.7-5.7L20 4v7h-7l2.8-2.8A5 5 0 0 0 7 12z" fill="#fff" transform="rotate(180 12 12)" {...s} />
        </svg>
      );
    case 'until':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 12a8 8 0 0 1 13.7-5.7L20 4v7h-7l2.8-2.8A5 5 0 0 0 7 12z" fill="#fff" {...s} />
          <path d="M9 13v10M9 13h9l-2 3 2 3H9" fill="#ff5a5a" {...s} />
        </svg>
      );
    case 'spell':
      return (
        <svg viewBox="0 0 24 24">
          <rect x="5" y="4" width="14" height="16" fill="#fff1d6" {...s} />
          <rect x="3" y="2" width="18" height="4" rx="2" fill="#e0b878" {...s} />
          <rect x="3" y="18" width="18" height="4" rx="2" fill="#e0b878" {...s} />
          <path d="M12 8l1.2 2.8 3 .2-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.2z" fill="#b83bd8" />
        </svg>
      );
    case 'if':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" fill="#fff" {...s} />
          <circle cx="12" cy="12" r="4.5" fill="#29a0a0" {...s} />
          <circle cx="12" cy="12" r="2" fill="#1a1c2c" />
          <circle cx="13.5" cy="10.5" r="1" fill="#fff" />
        </svg>
      );
  }
}

const SENSOR_TILE: Record<Sensor, Parameters<typeof tileUrl>[0]> = {
  blocked: 'wall',
  crate: 'crate',
  hole: 'hole',
  spikes: 'spikes',
  water: 'water',
  boulder: 'boulder',
  ice: 'ice',
  red: 'red',
  blue: 'blue',
};

export const SENSOR_LABEL: Record<Sensor, string> = {
  blocked: 'a wall in front',
  crate: 'a crate in front',
  hole: 'a hole in front',
  spikes: 'spikes in front',
  water: 'water in front',
  boulder: 'a boulder in front',
  ice: 'ice in front',
  red: 'standing on red',
  blue: 'standing on blue',
};

export function SensorIcon({ sensor, theme }: { sensor: Sensor; theme: Theme }) {
  return <img class="px sensor-img" src={tileUrl(SENSOR_TILE[sensor], theme, 1)} alt={SENSOR_LABEL[sensor]} draggable={false} />;
}

export const BLOCK_LABEL: Record<BlockType, string> = {
  F: 'Forward',
  L: 'Turn left',
  R: 'Turn right',
  J: 'Jump',
  H: 'Hit',
  P: 'Power',
  repeat: 'Repeat',
  spell: 'Cast spell',
  if: 'If',
  until: 'Repeat until dragon',
};

export const BLOCK_CLASS: Record<BlockType, string> = {
  F: 'move',
  L: 'move',
  R: 'move',
  J: 'move',
  H: 'action',
  P: 'power',
  repeat: 'loop',
  until: 'loop',
  spell: 'spell',
  if: 'cond',
};
