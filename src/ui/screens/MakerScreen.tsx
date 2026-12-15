import { useMemo, useRef, useState } from 'preact/hooks';
import { profile, updateProfile } from '../../save/store';
import type { CustomLevel } from '../../save/schema';
import { parseMap } from '../../core/level';
import type { DirLetter } from '../../core/types';
import { THEMES } from '../../content/worlds';
import { heroUrl, itemUrl, tileUrl, trappedUrl } from '../../art/canvas';
import { Btn, Px } from '../components/common';
import { go } from '../router';
import { t, type StringKey } from '../../i18n';
import { sfx } from '../../audio/sfx';
import type { Tile } from '../../core/types';

const TOOLS: { ch: string; tile?: Tile; label: string }[] = [
  { ch: '.', tile: 'floor', label: 'tool_floor' },
  { ch: '#', tile: 'wall', label: 'tool_wall' },
  { ch: 'c', label: 'tool_crystal' },
  { ch: 'O', tile: 'hole', label: 'tool_hole' },
  { ch: '^', tile: 'spikes', label: 'tool_spikes' },
  { ch: '~', tile: 'water', label: 'tool_water' },
  { ch: 'X', tile: 'crate', label: 'tool_crate' },
  { ch: 'I', tile: 'ice', label: 'tool_ice' },
  { ch: 'B', tile: 'boulder', label: 'tool_boulder' },
  { ch: 'L', tile: 'lava', label: 'tool_lava' },
  { ch: 'r', tile: 'red', label: 'tool_red' },
  { ch: 'b', tile: 'blue', label: 'tool_blue' },
  { ch: 'H', label: 'tool_hero' },
  { ch: 'D', label: 'tool_dragon' },
];
const CH_TILE: Record<string, Tile> = Object.fromEntries(TOOLS.filter((x) => x.tile).map((x) => [x.ch, x.tile!]));
const DIRS: DirLetter[] = ['N', 'E', 'S', 'W'];

function blank(w: number, h: number): string[] {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : x === 1 && y === 1 ? 'H' : x === w - 2 && y === h - 2 ? 'D' : '.')).join(''),
  );
}

export function MakerScreen({ id }: { id?: string }) {
  const p = profile.value!;
  const existing = p.customLevels.find((l) => l.id === id);
  const [map, setMap] = useState<string[]>(existing?.map ?? blank(7, 5));
  const [facing, setFacing] = useState<DirLetter>(existing?.facing ?? 'E');
  const [tool, setTool] = useState('#');
  const [levelId, setLevelId] = useState(existing?.id ?? null);
  const painting = useRef(false);
  const theme = THEMES.custom;

  const error = useMemo(() => {
    try {
      parseMap(map, facing);
      return null;
    } catch (e) {
      return (e as Error).message.includes('hero') ? t('placeHero') : t('placeDragon');
    }
  }, [map, facing]);

  const paint = (x: number, y: number) => {
    const rows = map.map((r) => r.split(''));
    if (tool === 'H' || tool === 'D') rows.forEach((r, yy) => r.forEach((c, xx) => c === tool && (rows[yy][xx] = '.')));
    if (rows[y][x] === tool) return;
    rows[y][x] = tool;
    sfx('click');
    setMap(rows.map((r) => r.join('')));
  };

  const resize = (dw: number, dh: number) => {
    const w = Math.min(10, Math.max(4, map[0].length + dw));
    const h = Math.min(8, Math.max(3, map.length + dh));
    setMap(Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => map[y]?.[x] ?? '#').join('')));
  };

  const persist = (): string => {
    const lvl: CustomLevel = {
      id: levelId ?? `c${Date.now().toString(36)}`,
      name: existing?.name ?? t('myLevelName', { n: p.customLevels.length + 1 }),
      map,
      facing,
      created: existing?.created ?? new Date().toISOString(),
    };
    updateProfile((pp) => {
      const i = pp.customLevels.findIndex((l) => l.id === lvl.id);
      if (i >= 0) pp.customLevels[i] = lvl;
      else pp.customLevels.push(lvl);
    });
    setLevelId(lvl.id);
    return lvl.id;
  };

  const cellImg = (ch: string) => {
    if (ch === 'c') return itemUrl('crystal');
    if (ch === 'H') return heroUrl(DIRS.indexOf(facing) as 0, p.heroColor, p.equip);
    if (ch === 'D') return trappedUrl('ember');
    return null;
  };

  return (
    <div class="maker-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>🛠️ {t('maker')}</b>
          <small>{t('makerHint')}</small>
        </div>
        <Btn onClick={() => error === null && go({ name: 'custom', id: persist() })} label={t('play')} class="big primary" disabled={error !== null} testId="maker-play">
          ▶
        </Btn>
      </header>
      <div class="maker-body">
        <div class="tools">
          {TOOLS.map((tl) => (
            <button class={`tool ${tool === tl.ch ? 'on' : ''}`} onClick={() => setTool(tl.ch)} aria-label={t(tl.label as StringKey)} title={t(tl.label as StringKey)}>
              <Px src={tl.tile ? tileUrl(tl.tile, theme, 1) : tl.ch === 'c' ? itemUrl('crystal') : tl.ch === 'H' ? heroUrl(2, p.heroColor, p.equip) : trappedUrl('ember')} size={44} />
            </button>
          ))}
        </div>
        <div class="maker-grid-wrap">
          <div
            class="maker-grid"
            style={{ gridTemplateColumns: `repeat(${map[0].length}, 1fr)`, aspectRatio: `${map[0].length} / ${map.length}` }}
            onPointerUp={() => (painting.current = false)}
            onPointerLeave={() => (painting.current = false)}
          >
            {map.flatMap((row, y) =>
              row.split('').map((ch, x) => {
                const over = cellImg(ch);
                return (
                  <div
                    class="cell"
                    style={{ backgroundImage: `url(${tileUrl(CH_TILE[ch] ?? 'floor', theme, (x * 7 + y * 13) % 4)})` }}
                    onPointerDown={(e) => {
                      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                      painting.current = true;
                      paint(x, y);
                    }}
                    onPointerEnter={() => painting.current && paint(x, y)}
                  >
                    {over && <img class="px" src={over} draggable={false} />}
                  </div>
                );
              }),
            )}
          </div>
          {error && <p class="maker-error">{error}</p>}
          <div class="row-btns">
            <Btn onClick={() => resize(-1, 0)} label={t('narrower')}>⬅➡ −</Btn>
            <Btn onClick={() => resize(1, 0)} label={t('wider')}>⬅➡ +</Btn>
            <Btn onClick={() => resize(0, -1)} label={t('shorter')}>⬆⬇ −</Btn>
            <Btn onClick={() => resize(0, 1)} label={t('taller')}>⬆⬇ +</Btn>
            <Btn onClick={() => setFacing(DIRS[(DIRS.indexOf(facing) + 1) % 4])} label={t('turnHero')}>
              <Px src={heroUrl(DIRS.indexOf(facing) as 0, p.heroColor, p.equip)} size={28} /> ↻
            </Btn>
            <Btn onClick={() => setMap(blank(map[0].length, map.length))} label={t('clear')}>🗑️</Btn>
          </div>
        </div>
        <div class="my-levels">
          <h3>{t('myLevels')}</h3>
          {p.customLevels.length === 0 && <p>{t('noLevels')}</p>}
          {p.customLevels.map((l) => (
            <div class="my-level">
              <span>{l.name}</span>
              <Btn onClick={() => go({ name: 'custom', id: l.id })} label={t('play')}>▶</Btn>
              <Btn
                onClick={() => {
                  setMap(l.map);
                  setFacing(l.facing);
                  setLevelId(l.id);
                }}
                label={t('edit')}
              >
                ✏️
              </Btn>
              <Btn onClick={() => updateProfile((pp) => (pp.customLevels = pp.customLevels.filter((x) => x.id !== l.id)))} label={t('delete')}>
                🗑️
              </Btn>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
