import { signal } from '@preact/signals';
import { registerSW } from 'virtual:pwa-register';
import { route } from './ui/router';

export const needRefresh = signal(false);
let update: ((reload?: boolean) => Promise<void>) | null = null;

export function initPwa() {
  if (!('serviceWorker' in navigator)) return;
  update = registerSW({
    onNeedRefresh() {
      // never interrupt a level: wait until the child is on another screen
      const show = () => {
        if (route.value.name === 'level' || route.value.name === 'custom') setTimeout(show, 5000);
        else needRefresh.value = true;
      };
      show();
    },
    onOfflineReady() {
      console.info('Drake Academy is ready to work offline.');
    },
  });
}

export function applyUpdate() {
  needRefresh.value = false;
  update?.(true);
}
