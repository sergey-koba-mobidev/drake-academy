import type { Item, Tile } from '../core/types';
import type { Theme } from '../content/worlds';
import { Pix, rng, shade } from './pix';

export const TS = 16;

function floor(p: Pix, t: Theme, variant: number) {
  p.rect(0, 0, TS, TS, variant % 2 ? t.floor2 : t.floor);
  const r = rng(variant * 977 + 13);
  for (let i = 0; i < 5; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), t.speck);
  for (let i = 0; i < 3; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), shade(t.floor, -0.12));
}

const OUT = '#1a1c2c';

/** soft shadow under an obstacle so it sits on the ground */
const shadow = (p: Pix, cx: number, w: number) => p.rect(cx - w / 2, 14, w, 2, '#000000', 60);

function wall(p: Pix, t: Theme, variant: number) {
  const style = t.walls[variant % t.walls.length];
  const r = rng(variant * 31 + 7);
  const ground = () => floor(p, t, variant);
  switch (style) {
    case 'tree':
      ground();
      shadow(p, 8, 10);
      p.rect(7, 11, 2, 4, '#6b4423');
      p.circle(8, 7, 6.5, OUT);
      p.circle(8, 7, 6, t.wallDark);
      p.circle(7.5, 6.5, 5, t.wallMain);
      p.circle(6, 5, 2.2, t.wallLight);
      if (variant % 3 === 0) [[10, 8], [5, 9], [9, 4]].forEach(([x, y]) => p.set(x, y, '#ff5a5a'));
      break;
    case 'pine':
      ground();
      shadow(p, 8, 8);
      p.rect(7, 12, 2, 3, '#6b4423');
      p.sprite(
        ['.......o.......', '......odo......', '.....odmdo.....', '....odmmmdo....', '.....odmdo.....', '....odmmmdo....',
          '...odmmlmmdo...', '....odmmmdo....', '...odmmmmmdo...', '..odmmmlmmmdo..', '.ooooooooooooo.'],
        { o: OUT, d: t.wallDark, m: shade(t.wallMain, -0.12), l: t.wallLight }, 1, 1);
      break;
    case 'bush':
      ground();
      shadow(p, 8, 14);
      p.circle(5, 10, 4.6, OUT);
      p.circle(11, 10, 4.6, OUT);
      p.circle(8, 7.5, 4.8, OUT);
      p.circle(5, 10, 4, t.wallDark);
      p.circle(11, 10, 4, t.wallDark);
      p.circle(8, 7.5, 4.2, t.wallMain);
      p.circle(7, 6.5, 1.8, t.wallLight);
      [[4, 10], [11, 9], [8, 11], [10, 6]].forEach(([x, y]) => {
        p.set(x, y, variant % 2 ? '#ff77a8' : '#41a6f6');
        p.set(x + 1, y, '#ffffff');
      });
      break;
    case 'hill': {
      ground();
      const c = t.floor2;
      p.sprite(
        ['.....oooooo.....', '...oollmmmmoo...', '..olllmmmmmmdo..', '.olllmmmmmmmmdo.', '.ollmmmmmmmmmddo', 'olmmmmmmmmmmmddo',
          'ommmmmmmmmmmdddo', 'oooooooooooooooo'],
        { o: OUT, l: shade(c, 0.25), m: shade(c, 0.05), d: shade(c, -0.2) }, 0, 7);
      p.set(5, 10, t.speck);
      p.set(9, 12, t.speck);
      break;
    }
    case 'stump':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['...oooooooo...', '..obbbbbbbbo..', '..obrrbrrbbo..', '..obbbbbbbbo..', '..owwwwwwwwo..', '..owwdwwwdwo..',
          '.owwwdwwwwdwo.', 'owwwwdwwwwwdwo', 'oooooooooooooo'],
        { o: OUT, b: '#e0b878', r: '#b8875a', w: '#8a5a2e', d: '#6b4423' }, 1, 6);
      if (variant % 2) p.sprite(['.g.', 'ggg'], { g: t.wallLight }, 11, 4);
      break;
    case 'rock':
      ground();
      shadow(p, 8, 14);
      p.circle(8, 9, 7, OUT);
      p.circle(8, 9, 6.4, t.wallDark);
      p.circle(7.5, 8.2, 5.4, t.wallMain);
      p.circle(6, 6.5, 2.2, t.wallLight);
      p.set(10, 11, t.wallDark);
      p.set(11, 10, t.wallDark);
      break;
    case 'cliff':
      ground();
      p.sprite(
        ['....oooo.......', '...ollmmo..ooo.', '..ollmmmdooldo.', '..olmmmmddolmdo', '.olmmmmmmdommdo', '.ommmmdmmmdmmddo',
          'olmmmmdmmmmmdddo', 'ommmmmmdmmmmmddo', 'ommmdmmmmmdmmddo', 'oooooooooooooooo'],
        { o: OUT, l: t.wallLight, m: t.wallMain, d: t.wallDark }, 0, 5);
      break;
    case 'cactus':
      ground();
      shadow(p, 8, 8);
      p.sprite(
        ['.....oo.....', '....ogdo....', '....ogdo.oo.', '.oo.ogdo.ogo', 'ogo.ogdooggo', 'oggoogddggdo', '.oggggddddo.',
          '..oooogdo...', '.....ogdo...', '.....ogdo...', '.....ogdo...', '....oooooo..'],
        { o: OUT, g: '#5fb84a', d: '#3a8a38' }, 2, 3);
      if (variant % 2) p.set(7, 3, '#ff77a8');
      break;
    case 'crystal':
      p.rect(0, 0, 16, 16, t.wallDark);
      p.rect(0, 0, 16, 2, shade(t.wallDark, 0.15));
      for (let i = 0; i < 3; i++) {
        const x = 2 + Math.floor(r() * 10);
        const h = 4 + Math.floor(r() * 7);
        p.rect(x, 15 - h, 3, h, t.wallLight);
        p.rect(x, 15 - h, 1, h, '#ffffff', 160);
        p.rect(x + 1, 14 - h, 1, 1, t.wallLight);
      }
      p.rect(0, 15, 16, 1, OUT);
      break;
    case 'stalagmite':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['......o.......', '.....olo......', '.....olo......', '....olmdo..o..', '....olmdo.olo.', '...olmmdo.olo.',
          '...olmmmdolmdo', '..olmmmmdolmdo', '..olmmmmmdlmdo', '.olmmmmmmdmmdo', 'oooooooooooooo'],
        { o: OUT, l: shade(t.wallMain, 0.35), m: t.wallMain, d: t.wallDark }, 1, 4);
      break;
    case 'mushroom':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['...oooooooo...', '..occwccccco..', '.occccccwccco.', 'occwccccccccco', 'oooooooooooooo', '....owwwwo....',
          '....owwwwo....', '....owwwwo....', '...oooooooo...'],
        { o: OUT, c: '#73eff7', w: '#e8f8ff' }, 1, 5);
      p.circle(4, 6, 1, '#ffffff', 140);
      break;
    case 'metal':
      p.rect(0, 0, 16, 16, OUT);
      p.rect(1, 1, 14, 14, t.wallMain);
      p.rect(1, 1, 14, 1, t.wallLight);
      p.rect(1, 1, 1, 14, t.wallLight);
      p.rect(1, 14, 14, 1, t.wallDark);
      p.rect(14, 1, 1, 14, t.wallDark);
      [3, 12].forEach((x) => [3, 12].forEach((y) => p.set(x, y, t.wallDark)));
      p.rect(4, 7, 8, 2, t.wallDark);
      break;
    case 'barrel':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['...oooooooo...', '..owwwwwwwwo..', '.obbbbbbbbbbo.', '.owwlwwwwwdwo.', 'owwwlwwwwwwdwo', 'obbbbbbbbbbbbo',
          'owwwlwwwwwwdwo', '.owwlwwwwwdwo.', '.obbbbbbbbbbo.', '..oooooooooo..'],
        { o: OUT, w: '#b8703c', l: '#e0a070', d: '#7a4420', b: '#566c86' }, 1, 5);
      break;
    case 'anvil':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['oooooooooooooo.', 'olllllllllllmo.', '.ommmmmmmmmmmdo', '..oommmmmmmdoo.', '....ommmmmdo...', '....ommmmmdo...',
          '..oommmmmmmdoo.', '.ommmmmmmmmmmdo', '.ooooooooooooo.'],
        { o: OUT, l: '#94a0b0', m: '#4a5060', d: '#2e3240' }, 1, 5);
      p.set(3, 4, '#ff8c1a');
      p.set(12, 3, '#ffcd34');
      break;
    case 'pillar':
      ground();
      p.rect(3, 0, 10, 16, OUT);
      p.rect(4, 0, 8, 16, t.wallMain);
      p.rect(5, 0, 2, 16, t.wallLight);
      p.rect(10, 0, 2, 16, t.wallDark);
      p.rect(2, 0, 12, 3, t.wallMain);
      p.rect(2, 13, 12, 3, t.wallMain);
      p.rect(2, 2, 12, 1, t.wallDark);
      p.rect(2, 13, 12, 1, t.wallLight);
      break;
    case 'cloud':
      ground();
      p.circle(5, 10, 4.4, '#7b8fb0');
      p.circle(11, 10, 4.4, '#7b8fb0');
      p.circle(8, 7, 5, '#7b8fb0');
      p.circle(5, 10, 3.6, '#e8eef8');
      p.circle(11, 10, 3.6, '#e8eef8');
      p.circle(8, 7, 4.2, '#ffffff');
      p.rect(3, 12, 10, 2, '#c8d4e8');
      if (variant % 2) p.sprite(['.yy', 'yy.', '.y.', 'y..'], { y: '#ffe14d' }, 7, 12);
      break;
    case 'statue':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['.....oo.oo....', '....ommommo...', '....ommmmmo...', '...ommlmmdo...', '..oommmmmmdoo.', '.ommmmlmmmmmdo',
          '.ommmmmmmmmddo', '..oommmmmmdoo.', '..oooooooooo..', '.oddddddddddo.', '.oooooooooooo.'],
        { o: OUT, l: shade(t.wallMain, 0.2), m: shade(t.wallMain, -0.08), d: t.wallDark }, 1, 4);
      break;
    case 'deadtree':
      ground();
      p.rect(6, 4, 4, 12, OUT);
      p.rect(7, 4, 2, 12, t.wallMain);
      p.rect(3, 4, 4, 2, t.wallMain);
      p.rect(9, 2, 4, 2, t.wallMain);
      p.rect(2, 3, 2, 2, t.wallMain);
      p.rect(12, 1, 2, 2, t.wallMain);
      p.rect(7, 4, 1, 12, t.wallLight);
      p.circle(4, 14, 2, '#3e5c3a');
      p.circle(12, 14, 2, '#3e5c3a');
      break;
    case 'reeds':
      ground();
      p.rect(1, 13, 14, 3, '#2a5a5a');
      for (let i = 0; i < 6; i++) {
        const x = 2 + i * 2 + (i % 2);
        const h = 7 + Math.floor(r() * 5);
        p.rect(x, 15 - h, 1, h, i % 2 ? '#6a9a4a' : '#4a7a3a');
        if (i % 2 === 0) p.rect(x, 14 - h, 1, 3, '#7a4a2a');
      }
      break;
    case 'toadstool':
      ground();
      shadow(p, 8, 12);
      p.sprite(
        ['....oooooo....', '..oorrrrrroo..', '.orrwrrrrwrro.', 'orrrrrrwrrrrro', 'orwrrrrrrrrwro', 'oooooooooooooo',
          '....owwwwo....', '....owwwwo....', '...oooooooo...'],
        { o: OUT, r: '#c03a5a', w: '#fff1d6' }, 1, 5);
      break;
  }
}

function water(p: Pix, frame: number) {
  p.rect(0, 0, TS, TS, '#2a7fd4');
  p.rect(0, 0, TS, 2, '#1f5fa8');
  for (let y = 4; y < 16; y += 5)
    for (let x = 0; x < 16; x += 6) {
      const ox = (x + frame * 2 + y) % 16;
      p.rect(ox, y, 3, 1, '#73c8ff');
    }
}

export function drawTile(tile: Tile, t: Theme, variant: number, frame = 0): Pix {
  const p = new Pix(TS, TS);
  switch (tile) {
    case 'floor':
    case 'trap':
      floor(p, t, variant);
      break;
    case 'wall':
      wall(p, t, variant);
      break;
    case 'hole':
      floor(p, t, variant);
      p.rect(1, 2, 14, 13, '#1a1c2c');
      p.rect(2, 1, 12, 15, '#1a1c2c');
      p.rect(2, 4, 12, 10, '#0b0b14');
      p.rect(1, 2, 14, 2, shade(t.floor, -0.45));
      break;
    case 'spikes':
      floor(p, t, variant);
      for (const [x, y] of [
        [1, 2],
        [9, 2],
        [5, 9],
        [12, 9],
      ]) {
        p.rect(x, y + 5, 5, 1, '#333c57');
        for (let i = 0; i < 3; i++) p.rect(x + i, y + 4 - i * 2, 5 - i * 2, 2, i === 2 ? '#ffffff' : '#94b0c2');
        p.rect(x + 2, y, 1, 1, '#ffffff');
      }
      break;
    case 'water':
      water(p, frame);
      break;
    case 'lava':
      p.rect(0, 0, TS, TS, '#e83b3b');
      p.rect(0, 0, TS, 2, '#a8321e');
      for (let i = 0; i < 4; i++) {
        const x = (i * 5 + frame * 3) % 14;
        const y = (i * 7 + 3) % 13;
        p.rect(x, y, 2, 2, i % 2 ? '#ffcd34' : '#ff8c1a');
      }
      p.rect(3, 12, 4, 1, '#ff8c1a');
      break;
    case 'ice':
      floor(p, t, variant);
      p.rect(1, 1, 14, 14, '#1a1c2c');
      p.rect(2, 2, 12, 12, '#9fe8ff');
      p.rect(2, 2, 12, 2, '#ffffff');
      p.rect(2, 2, 2, 12, '#d8f6ff');
      p.rect(12, 4, 2, 10, '#4fa4d8');
      p.rect(4, 12, 10, 2, '#4fa4d8');
      p.rect(6, 6, 2, 1, '#ffffff');
      break;
    case 'crate':
      floor(p, t, variant);
      p.rect(1, 1, 14, 14, '#1a1c2c');
      p.rect(2, 2, 12, 12, '#c48b4f');
      p.rect(2, 2, 12, 2, '#8a5a2e');
      p.rect(2, 12, 12, 2, '#8a5a2e');
      for (let i = 0; i < 8; i++) {
        p.set(4 + i, 4 + i, '#8a5a2e');
        p.set(11 - i, 4 + i, '#8a5a2e');
      }
      p.rect(2, 2, 12, 1, '#e0b878');
      break;
    case 'boulder':
      floor(p, t, variant);
      p.circle(8, 8.5, 7.5, '#1a1c2c');
      p.circle(8, 8.5, 6.8, '#6f7383');
      p.circle(7.5, 7.5, 5.8, '#a9adb8');
      p.circle(5.5, 5.5, 2, '#d8dade');
      p.rect(9, 9, 3, 1, '#6f7383');
      p.rect(10, 10, 1, 2, '#6f7383');
      break;
    case 'fire':
      floor(p, t, variant);
      p.circle(8, 10, 5.5, '#e83b3b');
      p.rect(6, 2, 4, 6, '#e83b3b');
      p.circle(8, 11, 3.8, '#ff8c1a');
      p.rect(7, 5 + (frame % 2), 2, 5, '#ff8c1a');
      p.circle(8, 12, 2, '#ffe14d');
      break;
    case 'red':
    case 'blue': {
      floor(p, t, variant);
      const c = tile === 'red' ? '#e83b3b' : '#3b6fe8';
      p.rect(1, 1, 14, 14, shade(c, -0.4));
      p.rect(2, 2, 12, 12, c);
      p.rect(2, 2, 12, 1, shade(c, 0.4));
      if (tile === 'red') {
        p.rect(5, 7, 6, 2, '#ffffff', 200);
        p.rect(9, 5, 1, 6, '#ffffff', 200);
        p.rect(10, 6, 1, 4, '#ffffff', 200);
      } else {
        p.rect(5, 7, 6, 2, '#ffffff', 200);
        p.rect(6, 5, 1, 6, '#ffffff', 200);
        p.rect(5, 6, 1, 4, '#ffffff', 200);
      }
      break;
    }
    case 'switch':
      floor(p, t, variant);
      p.rect(3, 10, 10, 5, '#1a1c2c');
      p.rect(4, 11, 8, 3, '#566c86');
      p.rect(7, 3, 2, 8, '#1a1c2c');
      p.circle(8, 3.5, 2.5, frame ? '#ffe14d' : '#e83b3b');
      break;
    case 'gate':
      floor(p, t, variant);
      p.rect(0, 1, 16, 2, '#333c57');
      for (let x = 1; x < 16; x += 3) p.rect(x, 1, 2, 15, '#566c86');
      for (let x = 1; x < 16; x += 3) p.rect(x, 1, 1, 15, '#94b0c2');
      break;
    case 'gateOpen':
      floor(p, t, variant);
      p.rect(0, 1, 2, 15, '#566c86');
      p.rect(14, 1, 2, 15, '#566c86');
      break;
    case 'ghost':
      floor(p, t, variant);
      p.rect(1, 1, 14, 14, '#8a6fc0', 150);
      p.rect(1, 1, 14, 1, '#c7b8ff', 200);
      p.rect(4, 5, 2, 3, '#1a1c2c', 200);
      p.rect(10, 5, 2, 3, '#1a1c2c', 200);
      p.rect(6, 10, 4, 1, '#1a1c2c', 160);
      break;
    case 'dark':
      p.rect(0, 0, TS, TS, '#0b0b14');
      p.set(3 + (variant % 5), 4, '#3a3a5a');
      p.set(11, 10 - (variant % 3), '#3a3a5a');
      break;
    case 'vine':
      water(p, frame);
      p.rect(0, 4, 16, 8, '#257953');
      p.rect(0, 5, 16, 6, '#38b764');
      for (let x = 1; x < 16; x += 4) p.rect(x, 3, 2, 2, '#a7f070');
      for (let x = 3; x < 16; x += 4) p.rect(x, 11, 2, 2, '#a7f070');
      break;
    case 'icepath':
      p.rect(0, 0, TS, TS, '#c8f0ff');
      p.rect(0, 0, TS, 1, '#ffffff');
      p.set(4, 5, '#9fd8f0');
      p.set(5, 6, '#9fd8f0');
      p.set(6, 6, '#9fd8f0');
      p.set(11, 11, '#9fd8f0');
      p.set(12, 10, '#9fd8f0');
      break;
  }
  return p;
}

export function drawItem(item: Item): Pix {
  const p = new Pix(TS, TS);
  if (item === 'crystal') {
    p.sprite(
      [
        '................',
        '................',
        '.....kkkkkk.....',
        '....kwlllmmk....',
        '...kwllllmmmk...',
        '...kkkkkkkkkk...',
        '....klllllmk....',
        '.....kllllk.....',
        '......kllk......',
        '.......kk.......',
      ],
      { k: '#1a1c2c', w: '#ffffff', l: '#c77dff', m: '#7b3fb5' },
      0,
      3,
    );
  } else {
    p.sprite(
      [
        '......kkkk......',
        '.....kwwwwk.....',
        '....kwwgwwwk....',
        '....kwwwwgwk....',
        '...kwgwwwwwwk...',
        '...kwwwwgwwwk...',
        '...kwwgwwwwgk...',
        '....kwwwwwwk....',
        '.....kkkkkk.....',
      ],
      { k: '#1a1c2c', w: '#fff1d6', g: '#38b764' },
      0,
      4,
    );
  }
  return p;
}
