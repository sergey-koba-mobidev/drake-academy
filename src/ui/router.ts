import { signal } from '@preact/signals';
import type { DragonId } from '../core/types';

export type Route =
  | { name: 'title' }
  | { name: 'map'; world?: number }
  | { name: 'level'; id: string }
  | { name: 'custom'; id: string }
  | { name: 'book'; dragon?: DragonId }
  | { name: 'medals' }
  | { name: 'hero' }
  | { name: 'parent' }
  | { name: 'maker'; id?: string };

export const route = signal<Route>({ name: 'title' });

export function go(r: Route) {
  route.value = r;
}
