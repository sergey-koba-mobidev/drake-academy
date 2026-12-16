/** Helpers that translate game content by id. */
import type { LevelDef } from '../core/level';
import type { DragonDef } from '../content/dragons';
import type { Element } from '../core/types';
import { ELEMENT_INFO } from '../content/dragons';
import { tx } from './index';

export const levelName = (l: LevelDef) => (l.world === 'custom' ? l.name : tx(`level.${l.id}.name`, l.name));
export const levelSay = (l: LevelDef) => tx(`level.${l.id}.say`, l.say);
export const dragonName = (d: DragonDef) => tx(`dragon.${d.id}.name`, d.name);
export const dragonPower = (d: DragonDef) => tx(`dragon.${d.id}.power`, d.power);
export const dragonSnack = (d: DragonDef) => tx(`dragon.${d.id}.snack`, d.snack);
export const dragonHome = (d: DragonDef) => tx(`dragon.${d.id}.home`, d.home);
export const dragonFact = (d: DragonDef, i: number) => tx(`dragon.${d.id}.fact${i}`, d.facts[i]);
export const dragonLine = (d: DragonDef, i: number) => tx(`dragon.${d.id}.line${i}`, d.lines[i]);
export const elementLabel = (e: Element) => tx(`element.${e}`, ELEMENT_INFO[e].label);
export const worldName = (id: string, en: string) => tx(`world.${id}.name`, en);
export const worldSubtitle = (id: string, en: string) => tx(`world.${id}.subtitle`, en);
export const achName = (id: string, en: string) => tx(`ach.${id}.name`, en);
export const achDesc = (id: string, en: string) => tx(`ach.${id}.desc`, en);
export const itemName = (id: string, en: string) => tx(`item.${id}`, en);
export const storyTitle = (s: { id: string; title: string }) => tx(`story.${s.id}.title`, s.title);
export const storyText = (s: { id: string; text: string }) => tx(`story.${s.id}.text`, s.text);
