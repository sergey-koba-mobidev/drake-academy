// 32×32 pixel pictures for the Story Book, drawn in code.
import { Pix, shade } from './pix';

const K = '#1a1c2c';
const SKIN = '#f4c7a1';
const SKIN_D = '#d99a73';

const outlineRect = (p: Pix, x: number, y: number, w: number, h: number, fill: string) => {
  p.rect(x, y, w, h, K);
  p.rect(x + 1, y + 1, w - 2, h - 2, fill);
};
const sky = (p: Pix, top: string, bottom: string) => {
  for (let y = 0; y < 32; y++) p.rect(0, y, 32, 1, y < 20 ? top : bottom);
};
const stars = (p: Pix, pts: [number, number][], c = '#ffffff') => pts.forEach(([x, y]) => p.set(x, y, c));
const gear = (p: Pix, cx: number, cy: number, r: number, c: string) => {
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    p.circle(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 1.6, c);
  }
  p.circle(cx, cy, r, c);
  p.circle(cx, cy, r * 0.35, shade(c, -0.45));
};
/** a simple person: head, hair and body */
const person = (p: Pix, x: number, y: number, hair: string, shirt: string, opts: { long?: boolean; bun?: boolean; glasses?: boolean } = {}) => {
  // body
  p.rect(x - 1, y + 9, 12, 10, K);
  p.rect(x, y + 10, 10, 9, shirt);
  // head
  p.rect(x + 1, y + 1, 8, 9, K);
  p.rect(x + 2, y + 2, 6, 7, SKIN);
  p.rect(x + 2, y + 8, 6, 1, SKIN_D);
  // hair
  p.rect(x + 1, y, 8, 3, hair);
  p.rect(x + 1, y, 1, 6, hair);
  p.rect(x + 8, y, 1, 6, hair);
  if (opts.long) {
    p.rect(x, y + 2, 2, 10, hair);
    p.rect(x + 8, y + 2, 2, 10, hair);
  }
  if (opts.bun) p.circle(x + 5, y - 1, 2.2, hair);
  // eyes and smile
  p.set(x + 3, y + 5, K);
  p.set(x + 6, y + 5, K);
  p.rect(x + 4, y + 7, 2, 1, '#b13e53');
  if (opts.glasses) {
    p.rect(x + 2, y + 4, 3, 3, K);
    p.rect(x + 5, y + 4, 3, 3, K);
    p.set(x + 3, y + 5, '#9fe8ff');
    p.set(x + 6, y + 5, '#9fe8ff');
  }
};

const ART: Record<string, (p: Pix) => void> = {
  ada(p) {
    sky(p, '#5a3a8a', '#3e2a63');
    gear(p, 25, 8, 4, '#ffcd34');
    gear(p, 28, 17, 2.5, '#ef7d57');
    person(p, 5, 7, '#5a3420', '#7b3fb5', { long: true, bun: true });
    // notebook with steps
    outlineRect(p, 13, 18, 12, 10, '#fff8e7');
    for (let i = 0; i < 4; i++) p.rect(15, 20 + i * 2, 4 + ((i * 3) % 5), 1, '#3b5dc9');
  },
  loom(p) {
    sky(p, '#8f6b44', '#6b4a2a');
    // loom frame
    p.rect(3, 6, 2, 22, K);
    p.rect(27, 6, 2, 22, K);
    p.rect(3, 6, 26, 2, K);
    for (let x = 6; x < 26; x += 2) p.rect(x, 8, 1, 10, '#e8d2a0');
    // woven flower cloth
    outlineRect(p, 5, 18, 22, 10, '#e83b3b');
    p.circle(16, 23, 2.5, '#ffcd34');
    p.circle(16, 23, 1, '#ffffff');
    p.rect(10, 22, 2, 2, '#38b764');
    p.rect(21, 22, 2, 2, '#38b764');
    // punched card
    outlineRect(p, 9, 1, 14, 6, '#f4e4bc');
    [[11, 3], [14, 4], [17, 3], [20, 4], [12, 5]].forEach(([x, y]) => p.set(x, y, K));
  },
  bits(p) {
    sky(p, '#1a1c2c', '#1a1c2c');
    // two light bulbs: on and off
    p.circle(9, 11, 6, K);
    p.circle(9, 11, 5, '#ffe14d');
    p.circle(7, 9, 1.5, '#ffffff');
    p.rect(7, 17, 5, 3, '#94b0c2');
    p.circle(23, 11, 6, K);
    p.circle(23, 11, 5, '#566c86');
    p.rect(21, 17, 5, 3, '#94b0c2');
    // 1 and 0
    p.rect(8, 23, 2, 7, '#a7f070');
    p.rect(7, 24, 1, 1, '#a7f070');
    p.rect(7, 29, 4, 1, '#a7f070');
    p.rect(21, 23, 4, 1, '#73eff7');
    p.rect(21, 29, 4, 1, '#73eff7');
    p.rect(20, 24, 1, 5, '#73eff7');
    p.rect(25, 24, 1, 5, '#73eff7');
  },
  census(p) {
    sky(p, '#94b0c2', '#566c86');
    // machine
    outlineRect(p, 3, 14, 26, 15, '#8a5a2e');
    for (let i = 0; i < 4; i++) {
      p.circle(8 + i * 5, 19, 2, K);
      p.circle(8 + i * 5, 19, 1.4, '#ffffff');
      p.set(8 + i * 5, 18, K);
    }
    p.rect(6, 24, 20, 2, '#5a3420');
    // card going in
    outlineRect(p, 8, 4, 16, 9, '#f4e4bc');
    for (let i = 0; i < 6; i++) p.set(10 + i * 2, 6 + (i % 3), K);
    for (let i = 0; i < 5; i++) p.set(11 + i * 2, 10 - (i % 2), K);
  },
  turing(p) {
    sky(p, '#29366f', '#1d2550');
    // tape
    p.rect(0, 18, 32, 9, K);
    for (let i = 0; i < 6; i++) {
      p.rect(1 + i * 5, 19, 4, 7, '#fff8e7');
      p.rect(2 + i * 5, 21, 2, 3, i % 2 ? '#3b5dc9' : '#e83b3b');
    }
    // read head with arrow
    outlineRect(p, 11, 5, 10, 9, '#94b0c2');
    p.rect(13, 7, 2, 2, '#73eff7');
    p.rect(17, 7, 2, 2, '#73eff7');
    p.rect(15, 14, 2, 3, '#ffcd34');
    p.rect(14, 16, 4, 1, '#ffcd34');
    stars(p, [[3, 3], [27, 5], [6, 11], [29, 12]]);
  },
  eniac(p) {
    sky(p, '#41372a', '#2b241b');
    // cabinets with lights
    for (let c = 0; c < 3; c++) {
      outlineRect(p, 1 + c * 10, 4, 10, 24, '#333c57');
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 3; x++) p.set(3 + c * 10 + x * 2, 7 + y * 3, (x + y + c) % 3 ? '#ffcd34' : '#e83b3b');
    }
    // cables
    p.rect(6, 22, 12, 1, '#38b764');
    p.rect(14, 24, 12, 1, '#3b5dc9');
    p.rect(17, 22, 1, 3, '#38b764');
  },
  moth(p) {
    sky(p, '#fff8e7', '#f4e4bc');
    // notebook lines
    for (let y = 4; y < 30; y += 4) p.rect(2, y, 28, 1, '#c2c3c7');
    // tape
    p.rect(8, 8, 16, 14, '#e8e4dc', 180);
    // moth
    p.rect(15, 10, 2, 10, K);
    for (const s of [-1, 1]) {
      const cx = 16 + s * 5;
      p.circle(cx, 13, 4, K);
      p.circle(cx, 13, 3, '#a8834a');
      p.circle(cx, 18, 2.8, K);
      p.circle(cx, 18, 2, '#c8a868');
      p.set(cx, 13, '#5a3420');
    }
    p.set(14, 8, K);
    p.set(17, 8, K);
    p.set(13, 7, K);
    p.set(18, 7, K);
  },
  hopper(p) {
    sky(p, '#3b5dc9', '#29366f');
    person(p, 3, 9, '#c2c3c7', '#1d2550', { glasses: true });
    // speech bubble with words
    outlineRect(p, 14, 3, 16, 12, '#ffffff');
    p.rect(14, 14, 3, 3, K);
    p.rect(17, 6, 6, 1, '#3b5dc9');
    p.rect(17, 9, 10, 1, '#38b764');
    p.rect(17, 12, 7, 1, '#e83b3b');
    // arrow to code
    p.rect(19, 20, 1, 6, '#ffcd34');
    p.rect(18, 24, 3, 1, '#ffcd34');
    p.rect(22, 21, 8, 1, '#a7f070');
    p.rect(22, 24, 6, 1, '#a7f070');
    p.rect(22, 27, 8, 1, '#a7f070');
  },
  tennis(p) {
    sky(p, '#333c57', '#333c57');
    // round screen
    p.circle(16, 15, 13, K);
    p.circle(16, 15, 12, '#0f3b2e');
    p.rect(4, 22, 24, 1, '#38b764');
    p.rect(16, 17, 1, 5, '#38b764');
    // ball path dots
    [[7, 18], [9, 14], [11, 11], [13, 10], [15, 11]].forEach(([x, y]) => p.set(x, y, '#257953'));
    p.circle(18, 13, 1.4, '#a7f070');
    // knobs
    p.rect(4, 29, 24, 3, '#94b0c2');
    p.circle(10, 30, 1.5, K);
    p.circle(22, 30, 1.5, K);
  },
  turtle(p) {
    sky(p, '#c8dcf0', '#e8e4dc');
    // drawn square path
    p.rect(3, 4, 18, 1, '#3b5dc9');
    p.rect(3, 4, 1, 14, '#3b5dc9');
    p.rect(3, 17, 10, 1, '#3b5dc9');
    // turtle robot
    p.circle(20, 21, 7, K);
    p.circle(20, 21, 6, '#38b764');
    p.rect(17, 18, 2, 2, '#257953');
    p.rect(21, 22, 2, 2, '#257953');
    p.rect(19, 20, 2, 2, '#a7f070');
    p.circle(13, 21, 2.5, K);
    p.circle(13, 21, 1.6, '#a7f070');
    p.set(12, 20, K);
    for (const [x, y] of [[16, 27], [24, 27], [16, 15], [24, 15]]) p.rect(x, y, 2, 2, '#257953');
  },
  mouse(p) {
    sky(p, '#e8d2a0', '#c9a46a');
    // cord
    for (let x = 0; x < 14; x++) p.set(x, 8 + Math.round(Math.sin(x / 2) * 2), K);
    // wooden box
    outlineRect(p, 12, 8, 14, 18, '#c48b4f');
    p.rect(13, 9, 12, 2, '#e0b878');
    p.rect(13, 14, 12, 1, '#8a5a2e');
    // red button
    outlineRect(p, 20, 10, 5, 4, '#e83b3b');
    // wheels
    p.rect(14, 26, 4, 2, K);
    p.rect(21, 26, 4, 2, K);
  },
  moon(p) {
    sky(p, '#0b0b14', '#0b0b14');
    stars(p, [[3, 4], [10, 2], [27, 3], [6, 14], [29, 11]]);
    p.circle(25, 25, 10, '#c2c3c7');
    p.circle(22, 23, 2, '#94b0c2');
    p.circle(27, 28, 1.5, '#94b0c2');
    // rocket
    p.rect(11, 6, 6, 14, K);
    p.rect(12, 7, 4, 12, '#ffffff');
    p.rect(13, 4, 2, 2, K);
    p.rect(12, 5, 4, 2, '#e83b3b');
    p.circle(14, 11, 1.3, '#3b5dc9');
    p.rect(10, 16, 2, 5, '#e83b3b');
    p.rect(16, 16, 2, 5, '#e83b3b');
    p.rect(13, 20, 2, 3, '#ffcd34');
    p.set(14, 23, '#ff8c1a');
    // stack of code paper
    for (let i = 0; i < 4; i++) p.rect(1, 22 + i * 2, 8, 2, i % 2 ? '#f4e4bc' : '#fff8e7');
  },
  email(p) {
    sky(p, '#73eff7', '#41a6f6');
    outlineRect(p, 3, 8, 26, 18, '#fff8e7');
    for (let i = 0; i < 12; i++) {
      p.set(4 + i, 9 + i / 1.5, K);
      p.set(27 - i, 9 + i / 1.5, K);
    }
    // @ sign
    p.circle(16, 19, 4.5, '#3b5dc9');
    p.circle(16, 19, 3.2, '#fff8e7');
    p.circle(16, 19, 1.6, '#3b5dc9');
    p.rect(19, 19, 2, 3, '#3b5dc9');
  },
  pixel(p) {
    sky(p, '#fff8e7', '#fff8e7');
    // a big pixel heart on a grid
    const heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    heart.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        p.rect(3 + x * 4, 5 + y * 4, 4, 4, ch === 'X' ? '#e83b3b' : '#f4e4bc');
        if (ch === 'X' && y < 2 && x < 3) p.rect(3 + x * 4, 5 + y * 4, 2, 2, '#ff77a8');
      }),
    );
    for (let i = 0; i <= 7; i++) p.rect(3 + i * 4, 5, 1, 24, '#c2c3c7', 120);
    for (let i = 0; i <= 6; i++) p.rect(3, 5 + i * 4, 28, 1, '#c2c3c7', 120);
  },
  smiley(p) {
    sky(p, '#ffcd75', '#ffcd75');
    p.circle(16, 16, 13, K);
    p.circle(16, 16, 12, '#ffe14d');
    p.rect(11, 10, 3, 4, K);
    p.rect(18, 10, 3, 4, K);
    p.rect(9, 19, 2, 2, K);
    p.rect(21, 19, 2, 2, K);
    p.rect(11, 21, 10, 2, K);
    p.rect(10, 20, 2, 2, K);
    p.rect(20, 20, 2, 2, K);
    // :-)
    p.rect(2, 2, 1, 1, K);
    p.rect(2, 4, 1, 1, K);
    p.rect(4, 3, 2, 1, K);
    p.rect(7, 2, 1, 1, K);
    p.rect(8, 3, 1, 1, K);
    p.rect(7, 4, 1, 1, K);
  },
  music(p) {
    sky(p, '#566c86', '#333c57');
    outlineRect(p, 3, 12, 16, 17, '#94b0c2');
    for (let i = 0; i < 4; i++) p.set(6 + i * 3, 15, i % 2 ? '#e83b3b' : '#ffcd34');
    p.circle(11, 23, 4, K);
    p.circle(11, 23, 3, '#333c57');
    p.circle(11, 23, 1, '#94b0c2');
    // notes
    const note = (x: number, y: number, c: string) => {
      p.circle(x, y + 6, 2, c);
      p.rect(x + 1, y, 1, 6, c);
      p.rect(x + 1, y, 3, 1, c);
    };
    note(21, 4, '#ffcd34');
    note(26, 9, '#a7f070');
    note(19, 13, '#ff77a8');
  },
  web(p) {
    sky(p, '#1d2550', '#1d2550');
    p.circle(16, 16, 12, K);
    p.circle(16, 16, 11, '#3b5dc9');
    // land
    p.circle(12, 12, 4, '#38b764');
    p.circle(20, 20, 4, '#38b764');
    p.circle(21, 10, 2, '#38b764');
    // links between pages
    const nodes: [number, number][] = [[5, 5], [27, 6], [26, 26], [5, 26], [16, 16]];
    nodes.forEach(([x, y]) => {
      for (let t = 0; t <= 1; t += 0.05) p.set(x + (16 - x) * t, y + (16 - y) * t, '#ffcd34');
    });
    nodes.forEach(([x, y]) => outlineRect(p, x - 2, y - 2, 5, 5, '#ffffff'));
  },
  mars(p) {
    sky(p, '#e8a070', '#b14b2a');
    p.circle(26, 6, 3, '#fff4b0');
    p.circle(6, 26, 3, '#8a3a20');
    p.circle(27, 25, 2, '#8a3a20');
    // rover
    outlineRect(p, 9, 14, 15, 7, '#c2c3c7');
    outlineRect(p, 12, 10, 8, 4, '#3b5dc9');
    p.rect(15, 6, 1, 4, K);
    p.circle(15, 6, 1.4, '#ffcd34');
    for (const x of [11, 16, 21]) {
      p.circle(x, 23, 2.3, K);
      p.circle(x, 23, 1.2, '#566c86');
    }
    // tracks
    for (let x = 0; x < 8; x += 2) p.set(x, 25, '#8a3a20');
  },
  blocks(p) {
    sky(p, '#f6e0ff', '#f6e0ff');
    const block = (x: number, y: number, c: string) => {
      outlineRect(p, x, y, 18, 7, c);
      p.rect(x + 4, y - 1, 4, 2, K);
      p.rect(x + 5, y, 2, 1, c);
      p.rect(x + 1, y + 1, 16, 1, shade(c, 0.3));
    };
    block(3, 5, '#ffcd34');
    block(3, 12, '#3b5dc9');
    block(3, 19, '#38b764');
    block(11, 26, '#e83b3b');
    p.rect(23, 7, 6, 1, K);
    p.rect(26, 4, 1, 7, K);
    p.circle(26, 16, 3, '#ff8c1a');
  },
  you(p) {
    sky(p, '#3e8948', '#2f6b38');
    stars(p, [[3, 3], [28, 4], [5, 12], [26, 14]], '#ffe14d');
    // big star
    p.rect(14, 1, 4, 3, '#ffcd34');
    p.rect(9, 4, 14, 3, '#ffcd34');
    p.rect(12, 7, 8, 2, '#ffcd34');
    p.rect(11, 9, 3, 2, '#ffcd34');
    p.rect(18, 9, 3, 2, '#ffcd34');
    person(p, 11, 12, '#5a3420', '#3b5dc9');
    p.rect(16, 23, 2, 1, '#ffcd34');
  },
};

export function drawStoryArt(id: string): Pix {
  const p = new Pix(32, 32);
  (ART[id] ?? ART.you)(p);
  return p;
}

export const STORY_ART_IDS = Object.keys(ART);

/** Picture for a story that is still locked: a closed book with a question mark. */
export function drawLockedStory(): Pix {
  const p = new Pix(32, 32);
  p.rect(0, 0, 32, 32, '#3a3c55');
  outlineRect(p, 6, 4, 20, 24, '#7b3fb5');
  p.rect(7, 5, 3, 22, '#5a2d8a');
  const q = ['.XXX.', 'X...X', '....X', '...X.', '..X..', '..X..', '.....', '..X..'];
  q.forEach((row, y) => [...row].forEach((ch, x) => ch === 'X' && p.rect(12 + x * 2, 7 + y * 2, 2, 2, '#ffcd34')));
  stars(p, [[3, 3], [28, 6], [2, 26], [29, 28]], '#c2c3c7');
  return p;
}
