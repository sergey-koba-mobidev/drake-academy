import type { DragonId, Tier } from '../core/types';
import type { Equipment } from '../save/schema';
import { DRAGON_BY_ID, type TrapKind } from '../content/dragons';
import { Pix, hueShift, shade } from './pix';

/*
 * Sprite templates. Roles:
 *  k outline  b body  d body shade  l belly  w wing  h horn  a accent  A accent2
 *  e eye white  p pupil  c cheek
 */
const DRAGON: Record<Tier, string[]> = {
  child: [
    '................',
    '.........h..h...',
    '........khkkhk..',
    '.......kbbbbbbk.',
    '.......kbbbbepbk',
    '..kk...kbbbbppbk',
    '.kwwk..kcbbbbbbk',
    '..kwwwkkbbbbbkkk.',
    '..kwwwwkbbbbllk..',
    '...kkddbbbbbllk..',
    '.....kdbbbbbllk..',
    '.Ak..kdbbbbbllk..',
    '.akk.kddbbbblk...',
    '..kaddddbbbbk....',
    '...kkkdkkkdk.....',
    '.....kk...kk.....',
  ],
  teen: [
    '....................',
    '.............h...h..',
    '............khk.khk.',
    '...........kbbbkbbk.',
    '..........kbbbbbbbkk',
    '..........kbbbbepbbk',
    '..kkk.....kbbbbppbbk',
    '.kwwwk....kcbbbbbbbk',
    '.kwwwwk...kkbbbbkkk.',
    '.kwwwwwk.kaabbbk....',
    '..kwwwwwkkabbbbk....',
    '...kwwkddbbbbllk....',
    '....kkddbbbbbllk....',
    '.A...kdbbbbbbllk....',
    'Aak..kddbbbbbllk....',
    '.kak.kddbbbbblk.....',
    '..kakkdddbbbbk......',
    '...kddddddbbk.......',
    '....kkdkkkdk........',
    '.....kk...kk........',
  ],
  adult: [
    '........................',
    '.................h...h..',
    '................khk.khk.',
    '...............kbbbkbbk.',
    '..............kbbbbbbbkk',
    '..kkkk........kbbbbepbbk',
    '.kwwwwk.......kbbbbppbbk',
    'kwwwwwwk.....akbbbbbbbbk',
    'kwwwwwwwk...aakcbbbbkkk.',
    '.kwwwwwwwk.aakbbbbbk....',
    '..kwwwwwwwkakbbbbbk.....',
    '...kwwwwwwkakbbbbk......',
    '....kkwwkddbbbbllk......',
    '......kddbbbbbbllk......',
    '..A..kddbbbbbbbllk......',
    '.AaA.kddbbbbbbbllk......',
    '..akkkddbbbbbbbllk......',
    '...kaddddbbbbbblk.......',
    '....kkdddddbbbbk........',
    '......kddkkkdbk.........',
    '......kdk...kdk.........',
    '......khk...khk.........',
    '.......k.....k..........',
    '........................',
  ],
};

export const DRAGON_SIZE: Record<Tier, number> = { child: 16, teen: 20, adult: 24 };

export function dragonPalette(id: DragonId, shiny = false): Record<string, string | null> {
  const c = DRAGON_BY_ID[id].colors;
  const t = (x: string) => (shiny ? hueShift(x, 150) : x);
  return {
    k: '#1a1c2c',
    b: t(c.body),
    d: t(c.dark),
    l: t(c.belly),
    w: t(c.wing),
    h: c.horn,
    a: t(c.accent),
    A: t(c.accent2),
    e: '#ffffff',
    p: '#1a1c2c',
    c: '#ff8fa8',
  };
}

export function drawDragon(id: DragonId, tier: Tier, opts: { shiny?: boolean; silhouette?: boolean; flip?: boolean } = {}): Pix {
  const size = DRAGON_SIZE[tier];
  const p = new Pix(size, size);
  p.sprite(DRAGON[tier], dragonPalette(id, opts.shiny), 0, 0, !!opts.flip);
  if (id === 'aurora' && !opts.silhouette) {
    // rainbow stripes on the wing
    const rainbow = ['#ff5a5a', '#ffa154', '#ffe14d', '#a7f070', '#73eff7', '#c77dff'];
    const rows = DRAGON[tier];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === 'w') p.set(opts.flip ? size - 1 - x : x, y, rainbow[(x + y) % rainbow.length]);
    });
  }
  if (opts.silhouette) p.silhouette('#2a2440');
  return p;
}

/* ---------- Hero ---------- */

const HERO = {
  S: [
    '................',
    '................',
    '.....kkkkkk.....',
    '....kHHHHHHk....',
    '...kHHHHHHHHk...',
    '...kHssssssHk...',
    '...kspsssspsk...',
    '...ksssccsssk...',
    '....kssssssk....',
    '.....kkkkkk.....',
    '....kttttttk....',
    '...ksttyyttsk...',
    '...kkTttttTkk...',
    '....kTTkkTTk....',
    '....kBBk.kBBk...',
    '.....kk...kk....',
  ],
  N: [
    '................',
    '................',
    '.....kkkkkk.....',
    '....kHHHHHHk....',
    '...kHHHHHHHHk...',
    '...kHHHHHHHHk...',
    '...kHHHHHHHHk...',
    '...ksHHHHHHsk...',
    '....kssssssk....',
    '.....kkkkkk.....',
    '....kttttttk....',
    '...kstttttttsk..',
    '...kkTttttTkk...',
    '....kTTkkTTk....',
    '....kBBk.kBBk...',
    '.....kk...kk....',
  ],
  E: [
    '................',
    '................',
    '.....kkkkkk.....',
    '....kHHHHHHk....',
    '...kHHHHHHHHk...',
    '...kHHHHsssssk..',
    '...kHHHssspsk...',
    '...kHHssssssk...',
    '....kHssscsk....',
    '.....kkkkkk.....',
    '.....kttttk.....',
    '....kttttsk.....',
    '....kTtttsk.....',
    '.....kTTTk......',
    '.....kBkBBk.....',
    '......k.kk......',
  ],
};

type Layer = { rows: string[]; pal: Record<string, string>; x: number; y: number; back?: boolean };
type DirArt = { S: Layer; N: Layer; E: Layer };

const K = '#1a1c2c';
const HEAD: Record<string, { rows: string[]; pal: Record<string, string> }> = {
  flower: { rows: ['..........', '.......pp.', '......pyyp', '.......pp.'], pal: { p: '#ff77a8', y: '#ffe14d' } },
  cap: { rows: ['..........', '...kkkk...', '..kccccck.', '..kcccccckk', '..kkkkkkkkk'], pal: { k: K, c: '#b13e53' } },
  crown: { rows: ['..y.y.y...', '..yyyyy...', '..yryby...', '..yyyyy...'], pal: { y: '#ffcd34', r: '#e83b3b', b: '#41a6f6' } },
  wizard: { rows: ['.....k....', '....kpk...', '...kpppk..', '..kpypppk.', '.kkkkkkkkk'], pal: { k: K, p: '#5d3fa8', y: '#ffe14d' } },
  helmet: { rows: ['..........', '...kkkk...', '..kggggk..', '..kgwggk..', '.kkkkkkkk.'], pal: { k: K, g: '#94b0c2', w: '#ffffff' } },
  knight: {
    rows: ['....rr....', '...krrk...', '..kggggk..', '.kgwgggk..', '.kggggggk.', '.kkkkkkkk.', '.kg.kk.gk.'],
    pal: { k: K, g: '#c2c8d4', w: '#ffffff', r: '#e83b3b' },
  },
  horns: { rows: ['..........', '.kk....kk.', 'khhk..khhk', '.khhk.khhk', '..kk..kk..'], pal: { k: K, h: '#fff1d6' } },
};

const SWORD = (blade: string, shine: string, guard: string, hilt: string) => ({
  rows: ['..k..', '.kwk.', '.kbk.', '.kbk.', '.kbk.', 'kgggk', '.khk.', '..k..'],
  pal: { k: K, w: shine, b: blade, g: guard, h: hilt },
});
const WEAPON: Record<string, { rows: string[]; pal: Record<string, string> }> = {
  stick: { rows: ['..g..', '.gyg.', '..g..', '..b..', '..b..', '..b..', '..b..', '..b..'], pal: { b: '#8a5a2e', g: '#a7f070', y: '#ffe14d' } },
  woodsword: SWORD('#c48b4f', '#e0b878', '#6b4423', '#4a3020'),
  ironsword: SWORD('#c2c8d4', '#ffffff', '#ffcd34', '#6b4423'),
  goldsword: SWORD('#ffcd34', '#fff1a8', '#e83b3b', '#6b4423'),
  wand: { rows: ['.y.y.', '..y..', 'yyyyy', '..y..', '.y.y.', '..p..', '..p..', '..p..'], pal: { y: '#ffe14d', p: '#7b3fb5' } },
};

const SHIELD = (main: string, emblem: string, rim: string) => ({
  rows: ['kkkkk', 'krmrk', 'kmemk', 'kmmmk', '.kmk.', '..k..'],
  pal: { k: K, m: main, e: emblem, r: rim },
});
const SHIELDS: Record<string, { rows: string[]; pal: Record<string, string> }> = {
  woodshield: SHIELD('#c48b4f', '#8a5a2e', '#e0b878'),
  ironshield: SHIELD('#94b0c2', '#ffcd34', '#d8e4ec'),
  dragonshield: SHIELD('#b13e53', '#ffcd34', '#ff8c1a'),
};

const CAPES: Record<string, string> = { redcape: '#e83b3b', bluecape: '#3b6fe8', royalcape: '#7b3fb5' };

function capeArt(c: string): DirArt {
  const pal = { k: K, c, d: shade(c, -0.3), y: '#ffcd34' };
  return {
    S: { rows: ['..kkkkkkkkkk..', '.kcccccccccck.', 'kcccccccccccck', 'kcccccccccccck', 'kdccccccccccdk', 'kdcccccccccccdk', 'kkkkkkkkkkkkkkk'], pal, x: 1, y: 9, back: true },
    N: { rows: ['kkkkkkkk', 'kcccccck', 'kccccyck', 'kcccccck', 'kdccccdk', 'kkkkkkkk'], pal, x: 4, y: 9 },
    E: { rows: ['..kk', '.kck', 'kcck', 'kccck', 'kdccck', 'kkkkkk'], pal, x: 1, y: 9, back: true },
  };
}

export function drawHero(dir: 0 | 1 | 2 | 3, color: string, equip: Equipment = {}): Pix {
  const p = new Pix(16, 16);
  const pal = {
    k: '#1a1c2c',
    H: '#5a3a28',
    s: '#f4c8a0',
    p: '#1a1c2c',
    c: '#e8907a',
    t: color,
    T: shade(color, -0.35),
    y: '#ffcd34',
    B: '#4a3020',
  };
  const flip = dir === 3;
  const face: 'S' | 'N' | 'E' = dir === 0 ? 'N' : dir === 2 ? 'S' : 'E';
  const layers: Layer[] = [];
  if (equip.cape && CAPES[equip.cape]) layers.push(capeArt(CAPES[equip.cape])[face]);
  const weapon = equip.weapon ? WEAPON[equip.weapon] : undefined;
  const shield = equip.shield ? SHIELDS[equip.shield] : undefined;
  if (weapon) {
    const pos = { S: { x: 11, y: 6, back: false }, N: { x: 0, y: 6, back: true }, E: { x: 11, y: 5, back: false } }[face];
    layers.push({ ...weapon, ...pos });
  }
  if (shield) {
    const pos = { S: { x: 0, y: 9, back: false }, N: { x: 11, y: 9, back: true }, E: { x: 5, y: 9, back: false } }[face];
    layers.push({ ...shield, ...pos });
  }
  const draw = (l: Layer) => p.sprite(l.rows, l.pal, flip ? 16 - l.x - Math.max(...l.rows.map((r) => r.length)) : l.x, l.y, flip);
  layers.filter((l) => l.back).forEach(draw);
  p.sprite(face === 'N' ? HERO.N : face === 'S' ? HERO.S : HERO.E, pal, 0, 0, flip);
  layers.filter((l) => !l.back).forEach(draw);
  const head = equip.head ? HEAD[equip.head] : undefined;
  if (head) p.sprite(head.rows, head.pal, 3, -1, flip);
  return p;
}

/** Item picture for the shop. */
export function drawItemIcon(id: string): Pix {
  const p = new Pix(12, 12);
  const head = HEAD[id];
  const art = head ?? WEAPON[id] ?? SHIELDS[id];
  if (art) {
    const w = Math.max(...art.rows.map((r) => r.length));
    p.sprite(art.rows, art.pal, Math.floor((12 - w) / 2), Math.floor((12 - art.rows.length) / 2));
  } else if (CAPES[id]) {
    const c = capeArt(CAPES[id]).N;
    p.sprite(c.rows, c.pal, 2, 3);
  }
  return p;
}

/* ---------- Medals ---------- */

export function drawMedal(colors: [string, string, string], ribbon: string, locked = false): Pix {
  const p = new Pix(16, 16);
  p.sprite(['.kkk..kkk.', '.krrk.krrk', '..krrkrrk.', '...krrrk..', '....krk...'], { k: K, r: ribbon }, 3, 0);
  p.circle(8, 10.5, 5.5, K);
  p.circle(8, 10.5, 4.6, colors[2]);
  p.circle(7.6, 10.1, 3.8, colors[1]);
  p.rect(6, 8, 2, 1, colors[0]);
  p.rect(5, 9, 1, 2, colors[0]);
  p.sprite(['..y..', '.yyy.', 'yyyyy', '.y.y.'], { y: colors[0] }, 6, 9);
  if (locked) p.silhouette('#4a4a5a');
  return p;
}

/* ---------- Owl mentor ---------- */

const OWL = [
  '................',
  '...k........k...',
  '...kk......kk...',
  '...kbkkkkkkbk...',
  '...kbbbbbbbbk...',
  '..kbeeebbeeebk..',
  '..kbepebbepebk..',
  '..kbeeeyyeeebk..',
  '..kbbbbyybbbbk..',
  '..kwbllllllbwk..',
  '..kwbllllllbwk..',
  '..kwwbllllbwwk..',
  '...kwbbbbbbwk...',
  '....kkbbbbkk....',
  '.....yykkyy.....',
  '................',
];

export function drawOwl(blink = false): Pix {
  const p = new Pix(16, 16);
  p.sprite(OWL, {
    k: '#1a1c2c',
    b: '#a0703c',
    w: '#6b4423',
    l: '#f4e4c1',
    e: blink ? '#a0703c' : '#ffffff',
    p: blink ? '#6b4423' : '#1a1c2c',
    y: '#ffcd34',
  });
  return p;
}

/* ---------- Traps (16x16 overlays drawn over the trapped dragon) ---------- */

export function drawTrap(kind: TrapKind): Pix {
  const p = new Pix(16, 16);
  switch (kind) {
    case 'ice':
      p.rect(1, 1, 14, 14, '#9fe8ff', 140);
      p.rect(1, 1, 14, 1, '#ffffff', 220);
      p.rect(1, 1, 1, 14, '#ffffff', 200);
      p.rect(14, 1, 1, 14, '#4fa4d8', 220);
      p.rect(1, 14, 14, 1, '#4fa4d8', 220);
      p.rect(3, 3, 3, 1, '#ffffff', 230);
      p.rect(3, 4, 1, 2, '#ffffff', 230);
      p.rect(10, 11, 2, 1, '#ffffff', 200);
      break;
    case 'cage':
      for (let x = 2; x <= 13; x += 3) p.rect(x, 2, 1, 13, '#566c86');
      p.rect(1, 1, 14, 2, '#333c57');
      p.rect(1, 14, 14, 1, '#333c57');
      p.rect(7, 0, 2, 1, '#94b0c2');
      break;
    case 'thorns':
      for (let i = 0; i < 16; i++) {
        p.set(i, 15 - Math.abs(((i * 3) % 8) - 4), '#257953');
        p.set(i, Math.abs(((i * 5) % 7) - 3) + 1, '#257953');
      }
      for (let i = 1; i < 15; i += 2) {
        p.set(1, i, '#38b764');
        p.set(14, i + 1, '#38b764');
        p.set(i, 13, '#38b764');
        p.set(i + 1, 2, '#38b764');
      }
      p.set(3, 3, '#ff77a8');
      p.set(12, 12, '#ff77a8');
      break;
    case 'rubble':
      p.circle(4, 13, 3, '#8b8f9c');
      p.circle(11, 13, 3.5, '#6f7383');
      p.circle(8, 14, 2.5, '#a9adb8');
      p.circle(2, 9, 2, '#6f7383');
      p.circle(14, 8, 2, '#8b8f9c');
      break;
    case 'bubble':
      p.circle(8, 8, 7.5, '#b8f0ff', 110);
      p.circle(8, 8, 7.5, '#ffffff', 30);
      p.rect(4, 3, 2, 1, '#ffffff', 230);
      p.rect(3, 4, 1, 2, '#ffffff', 230);
      break;
    case 'crystal':
      p.rect(2, 2, 12, 13, '#c77dff', 110);
      for (let i = 0; i < 6; i++) {
        p.set(2 + i, 2 + i * 2, '#ffffff', 200);
        p.set(13 - i, 3 + i * 2, '#73eff7', 220);
      }
      p.rect(2, 1, 12, 1, '#7b3fb5');
      p.rect(2, 15, 12, 1, '#7b3fb5');
      break;
    case 'cloud':
      p.circle(4, 5, 3.5, '#5a6988', 210);
      p.circle(9, 4, 4, '#5a6988', 210);
      p.circle(13, 6, 3, '#5a6988', 210);
      p.rect(6, 10, 1, 3, '#ffe14d');
      p.rect(7, 12, 1, 2, '#ffe14d');
      p.rect(11, 11, 1, 3, '#ffe14d');
      break;
    case 'shell':
      p.rect(1, 2, 14, 13, '#3a2e3e', 150);
      for (let i = 0; i < 14; i += 3) p.rect(1 + i, 2 + ((i * 7) % 11), 2, 1, '#ff5a1f', 200);
      p.rect(1, 2, 14, 1, '#1a1c2c');
      p.rect(1, 14, 14, 1, '#1a1c2c');
      break;
  }
  return p;
}
