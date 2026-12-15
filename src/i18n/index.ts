import { en, type StringKey } from './en';

const strings: Record<StringKey, string> = en;

export function t(key: StringKey, params: Record<string, string | number> = {}): string {
  return strings[key].replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
}
