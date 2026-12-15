import { describe, expect, it } from 'vitest';
import { en } from './en';
import { uk } from './uk';
import { pl } from './pl';
import { ukContent } from './content/uk';
import { plContent } from './content/pl';
import { contentStrings } from '../../tools/dump-content';

const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe('translations', () => {
  const content = contentStrings();
  for (const [name, ui, c] of [['uk', uk, ukContent], ['pl', pl, plContent]] as const) {
    it(`${name}: every UI string is translated with the same placeholders`, () => {
      for (const k of Object.keys(en) as (keyof typeof en)[]) {
        expect(ui[k], k).toBeTruthy();
        expect(holes(ui[k]), k).toBe(holes(en[k]));
      }
    });
    it(`${name}: every content string is translated`, () => {
      const missing = Object.keys(content).filter((k) => !c[k]);
      expect(missing).toEqual([]);
    });
  }
});
