import { describe, expect, it } from 'vitest';
import { en } from './en';
import { uk } from './uk';
import { pl } from './pl';
import { ru } from './ru';
import { ukContent } from './content/uk';
import { plContent } from './content/pl';
import { ruContent } from './content/ru';
import { contentStrings } from '../../tools/dump-content';

const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join(",");

describe('translations', () => {
  const content = contentStrings();
  for (const [name, ui, c] of [['uk', uk, ukContent], ['pl', pl, plContent], ['ru', ru, ruContent]] as const) {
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

import { detectPlatform } from '../ui/components/VoiceHelp';

describe('voice help platform', () => {
  it('detects common devices', () => {
    expect(detectPlatform('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 5)).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 5)).toBe('ios'); // iPadOS desktop mode
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome', 0)).toBe('mac');
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 14; SM-X200) Chrome', 5)).toBe('android');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome', 0)).toBe('windows');
    expect(detectPlatform('Mozilla/5.0 (X11; Linux x86_64) Chrome', 0)).toBe('linux');
  });
});
