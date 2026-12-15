import { computed, effect, signal } from '@preact/signals';
import { get, set } from 'idb-keyval';
import { emptySave, migrate, type Profile, type SaveData, type Settings } from './schema';
import { lang } from '../i18n';

const KEY = 'drake-academy-save';

export const save = signal<SaveData>(emptySave());
export const loaded = signal(false);

export const profile = computed<Profile | null>(() => save.value.profiles.find((p) => p.id === save.value.activeId) ?? null);
export const settings = computed<Settings>(() => save.value.settings);

export async function loadSave() {
  try {
    const raw = await get(KEY);
    if (raw) save.value = migrate(raw);
    else {
      // fallback for browsers without IndexedDB access
      const ls = localStorage.getItem(KEY);
      if (ls) save.value = migrate(JSON.parse(ls));
    }
  } catch (e) {
    console.warn('Could not load save', e);
  }
  loaded.value = true;
}

let timer: ReturnType<typeof setTimeout> | undefined;
// UI language follows the saved setting
effect(() => {
  lang.value = save.value.settings.lang;
});

effect(() => {
  const data = save.value;
  if (!loaded.value) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    set(KEY, data).catch(() => localStorage.setItem(KEY, JSON.stringify(data)));
  }, 300);
});

export function requestPersistence() {
  navigator.storage?.persist?.().catch(() => undefined);
}

export function setProfile(p: Profile) {
  save.value = { ...save.value, profiles: save.value.profiles.map((x) => (x.id === p.id ? p : x)) };
}

export function updateProfile(fn: (p: Profile) => void) {
  const p = profile.value;
  if (!p) return;
  const copy = structuredClone(p);
  fn(copy);
  setProfile(copy);
}

export function addProfile(p: Profile) {
  save.value = { ...save.value, profiles: [...save.value.profiles, p], activeId: p.id };
}

export function removeProfile(id: string) {
  const profiles = save.value.profiles.filter((p) => p.id !== id);
  save.value = { ...save.value, profiles, activeId: save.value.activeId === id ? null : save.value.activeId };
}

export function selectProfile(id: string | null) {
  save.value = { ...save.value, activeId: id };
}

export function updateSettings(patch: Partial<Settings>) {
  save.value = { ...save.value, settings: { ...save.value.settings, ...patch } };
}

export function exportSave(): string {
  return JSON.stringify(save.value, null, 2);
}

export function importSave(json: string) {
  save.value = migrate(JSON.parse(json));
}
