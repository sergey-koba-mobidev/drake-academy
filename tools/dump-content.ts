// Writes every translatable content string (English) to tools/out/content-en.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { ALL_LEVELS, WORLDS } from '../src/content/worlds';
import { DRAGONS, ELEMENT_INFO } from '../src/content/dragons';
import { ACHIEVEMENTS } from '../src/content/achievements';
import { SHOP } from '../src/content/shop';
import { STORIES } from '../src/content/stories';

export function contentStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of ALL_LEVELS) {
    out[`level.${l.id}.name`] = l.name;
    out[`level.${l.id}.say`] = l.say;
  }
  for (const d of DRAGONS) {
    out[`dragon.${d.id}.name`] = d.name;
    out[`dragon.${d.id}.power`] = d.power;
    out[`dragon.${d.id}.snack`] = d.snack;
    out[`dragon.${d.id}.home`] = d.home;
    d.facts.forEach((f, i) => (out[`dragon.${d.id}.fact${i}`] = f));
    d.lines.forEach((f, i) => (out[`dragon.${d.id}.line${i}`] = f));
  }
  for (const [e, info] of Object.entries(ELEMENT_INFO)) out[`element.${e}`] = info.label;
  for (const w of WORLDS) {
    out[`world.${w.id}.name`] = w.name;
    out[`world.${w.id}.subtitle`] = w.subtitle;
  }
  for (const a of ACHIEVEMENTS) {
    out[`ach.${a.id}.name`] = a.name;
    out[`ach.${a.id}.desc`] = a.desc;
  }
  for (const i of SHOP) out[`item.${i.id}`] = i.name;
  for (const st of STORIES) {
    out[`story.${st.id}.title`] = st.title;
    out[`story.${st.id}.text`] = st.text;
  }
  return out;
}

if (process.argv[1]?.endsWith('dump-content.ts')) {
  mkdirSync('tools/out', { recursive: true });
  const s = contentStrings();
  writeFileSync('tools/out/content-en.json', JSON.stringify(s, null, 2));
  console.log(`wrote ${Object.keys(s).length} strings to tools/out/content-en.json`);
}
