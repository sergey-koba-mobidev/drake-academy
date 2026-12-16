import { signal } from '@preact/signals';
import { en, type StringKey } from './en';
export type { StringKey };
import { uk } from './uk';
import { pl } from './pl';
import { ru } from './ru';
import { ukContent } from './content/uk';
import { plContent } from './content/pl';
import { ruContent } from './content/ru';

export type Lang = 'en' | 'uk' | 'pl' | 'ru';

/** `hidden` languages are not offered on the first screen, only in the Parents area. */
export const LANGS: { id: Lang; label: string; flag: string; voice: string; hidden?: boolean }[] = [
  { id: 'en', label: 'English', flag: '🇬🇧', voice: 'en' },
  { id: 'uk', label: 'Українська', flag: '🇺🇦', voice: 'uk' },
  { id: 'pl', label: 'Polski', flag: '🇵🇱', voice: 'pl' },
  { id: 'ru', label: 'Русский', flag: '', voice: 'ru', hidden: true },
];

/** Current language. Kept in sync with the saved settings by the App. */
export const lang = signal<Lang>('en');

const UI: Record<Lang, Record<StringKey, string>> = { en, uk, pl, ru };
const CONTENT: Record<Lang, Record<string, string>> = { en: {}, uk: ukContent, pl: plContent, ru: ruContent };

const fill = (s: string, params: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));

/** UI string. */
export function t(key: StringKey, params: Record<string, string | number> = {}): string {
  return fill(UI[lang.value][key] ?? en[key], params);
}

/** Game content (level texts, dragon facts...). English lives next to the content; translations are looked up by key. */
export function tx(key: string, english: string, params: Record<string, string | number> = {}): string {
  return fill(CONTENT[lang.value][key] ?? english, params);
}

export const voiceLang = () => LANGS.find((l) => l.id === lang.value)!.voice;
