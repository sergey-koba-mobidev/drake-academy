import { audio, masterNode } from './sfx';

/**
 * Procedural chiptune soundtrack. Every level gets its own tune: the world picks the style
 * (scale, tempo, instruments, groove) and the level id seeds the melody, chords and rhythm.
 */

interface Style {
  root: number; // MIDI note of the key
  scale: number[];
  bpm: number;
  lead: OscillatorType;
  bass: OscillatorType;
  /** chord progressions as scale degrees (0 = I) */
  progs: number[][];
  /** 8 steps per bar: k = kick, s = snare, h = hat, . = rest */
  drums: string[];
  bassMode: 'root' | 'pulse' | 'walk';
  arp?: boolean;
  vol?: number;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MIXO = [0, 2, 4, 5, 7, 9, 10];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];

const POP = [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4], [3, 4, 0, 0], [0, 3, 0, 4]];
const SAD = [[0, 5, 2, 6], [0, 3, 6, 4], [0, 6, 5, 6], [0, 3, 4, 0]];

export const STYLES: Record<string, Style> = {
  menu: { root: 60, scale: MAJOR, bpm: 104, lead: 'triangle', bass: 'square', progs: [[0, 4, 5, 3]], drums: ['k...h...', 'k.k.h...'], bassMode: 'root' },
  w1: { root: 62, scale: MAJOR, bpm: 112, lead: 'triangle', bass: 'square', progs: POP, drums: ['k.h.s.h.', 'k.h.s.hh'], bassMode: 'root' },
  w2: { root: 57, scale: MIXO, bpm: 120, lead: 'square', bass: 'triangle', progs: [[0, 6, 3, 0], [0, 3, 6, 4], ...POP], drums: ['k.hks.h.', 'k.h.s.hk'], bassMode: 'pulse', vol: 0.75 },
  w3: { root: 64, scale: DORIAN, bpm: 92, lead: 'sine', bass: 'triangle', progs: SAD, drums: ['k.......', '....h...'], bassMode: 'root', arp: true },
  w4: { root: 52, scale: MINOR, bpm: 128, lead: 'square', bass: 'sawtooth', progs: [[0, 0, 5, 6], [0, 6, 5, 4], ...SAD], drums: ['k.hks.hk', 'k.hks.h.'], bassMode: 'pulse', vol: 0.7 },
  w5: { root: 65, scale: LYDIAN, bpm: 116, lead: 'triangle', bass: 'square', progs: [[0, 1, 0, 4], [0, 1, 5, 4], ...POP], drums: ['k...s...', 'k.h.s.h.'], bassMode: 'walk', arp: true },
  w6: { root: 55, scale: MINOR, bpm: 84, lead: 'sine', bass: 'triangle', progs: SAD, drums: ['k..h..h.', 'k..h.sh.'], bassMode: 'root' },
  finale: { root: 67, scale: MAJOR, bpm: 132, lead: 'square', bass: 'triangle', progs: [[0, 4, 5, 3], [3, 4, 2, 5]], drums: ['k.hks.hh', 'k.hks.hk'], bassMode: 'pulse', arp: true, vol: 0.7 },
  mastery: { root: 59, scale: DORIAN, bpm: 100, lead: 'triangle', bass: 'square', progs: [[0, 3, 0, 4], [0, 6, 5, 4]], drums: ['k...s..h', 'k.k.s...'], bassMode: 'walk' },
  custom: { root: 60, scale: MAJOR, bpm: 108, lead: 'triangle', bass: 'square', progs: POP, drums: ['k.h.s.h.'], bassMode: 'root' },
};

const RHYTHMS = ['x.x.x.x.', 'x.xxx.x.', 'x..xx.x.', 'xxx.x...', 'x.x.xx.x', 'x...x.x.', 'x.xx.xx.'];

export interface Song {
  style: Style;
  /** per 8th step: lead MIDI note, null = rest */
  lead: (number | null)[];
  bass: (number | null)[];
  chords: number[][];
  drums: string;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function seeded(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];

/** Builds a 4-phrase (A A' B A) song of 16 bars. Pure, so it is unit-tested. */
export function compose(key: string, styleId: string): Song {
  const style = STYLES[styleId] ?? STYLES.menu;
  const r = seeded(hash(key));
  const sc = style.scale;
  const note = (deg: number, oct: number) => style.root + 12 * (oct + Math.floor(deg / 7)) + sc[((deg % 7) + 7) % 7];
  const progA = pick(r, style.progs);
  const progB = pick(r, style.progs);
  const rhythmA = pick(r, RHYTHMS);
  const rhythmB = pick(r, RHYTHMS);

  const phrase = (prog: number[], rhythm: string, vary: number) => {
    const out: (number | null)[] = [];
    let deg = prog[0] + 2 + 7 * Math.floor(r() * 0); // start near the 3rd
    prog.forEach((chord, bar) => {
      for (let s = 0; s < 8; s++) {
        const on = rhythm[(s + (bar === 3 ? vary : 0)) % 8] === 'x';
        if (!on) {
          out.push(null);
          continue;
        }
        if (s % 4 === 0) {
          // strong beat: nearest chord tone
          const tones = [chord, chord + 2, chord + 4, chord + 7].map((t) => t + 7 * Math.round((deg - t) / 7));
          deg = tones.reduce((a, b) => (Math.abs(b - deg) < Math.abs(a - deg) ? b : a));
        } else {
          deg += pick(r, [-1, 1, 1, -2, 2, 0]);
        }
        deg = Math.max(-2, Math.min(9, deg));
        out.push(note(deg, 0));
      }
      // land on the chord root at the end of a phrase
      if (bar === 3) out[out.length - 2] = note(prog[3] + (vary ? 0 : 7), vary ? 0 : -1 + 1);
    });
    return out;
  };

  const a1 = phrase(progA, rhythmA, 0);
  const a2 = phrase(progA, rhythmA, 1);
  const b = phrase(progB, rhythmB, 0);
  const lead = [...a1, ...a2, ...b, ...a1];
  const chords = [...progA, ...progA, ...progB, ...progA].map((c) => [c, c + 2, c + 4].map((d) => note(d, -1)));

  const bass: (number | null)[] = [];
  chords.forEach((ch, bar) => {
    const root = ch[0] - 12;
    for (let s = 0; s < 8; s++) {
      if (style.bassMode === 'pulse') bass.push(s % 2 === 0 ? root + (s === 4 ? 7 : 0) : null);
      else if (style.bassMode === 'walk') bass.push(s % 2 === 0 ? root + [0, 4, 7, 9][s / 2] : null);
      else bass.push(s === 0 || s === 4 ? root : s === 6 && bar % 2 ? root + 7 : null);
    }
  });
  return { style, lead, bass, chords, drums: pick(r, style.drums) };
}

/* ---------- playback ---------- */

let timer: ReturnType<typeof setInterval> | null = null;
let gain: GainNode | null = null;
let noise: AudioBuffer | null = null;
let nextTime = 0;
let index = 0;
let song: Song | null = null;
let current = { key: 'menu', style: 'menu' };
let wanted = false;

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

function tone(a: AudioContext, freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(gain!);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function drum(a: AudioContext, kind: string, t: number) {
  if (kind === 'k') {
    const o = a.createOscillator();
    const g = a.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(gain!);
    o.start(t);
    o.stop(t + 0.2);
    return;
  }
  if (!noise) {
    noise = a.createBuffer(1, a.sampleRate * 0.2, a.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = a.createBufferSource();
  src.buffer = noise;
  const f = a.createBiquadFilter();
  f.type = kind === 'h' ? 'highpass' : 'bandpass';
  f.frequency.value = kind === 'h' ? 7000 : 1800;
  const g = a.createGain();
  const len = kind === 'h' ? 0.04 : 0.12;
  g.gain.setValueAtTime(kind === 'h' ? 0.12 : 0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  src.connect(f).connect(g).connect(gain!);
  src.start(t);
  src.stop(t + len + 0.02);
}

function schedule(a: AudioContext) {
  if (!song) return;
  const st = song.style;
  const step = 60 / st.bpm / 2;
  const vol = st.vol ?? 1;
  while (nextTime < a.currentTime + 0.5) {
    const i = index % song.lead.length;
    const bar = Math.floor(i / 8);
    const s = i % 8;
    const n = song.lead[i];
    if (n !== null) {
      let len = 1;
      while (len < 3 && song.lead[(i + len) % song.lead.length] === null) len++;
      tone(a, midi(n), nextTime, step * len * 0.9, st.lead, 0.4 * vol);
    }
    const b = song.bass[i];
    if (b !== null) tone(a, midi(b), nextTime, step * 1.7, st.bass, 0.2 * vol);
    if (st.arp) {
      const ch = song.chords[bar];
      tone(a, midi(ch[s % 3] + 12), nextTime, step * 0.45, 'sine', 0.1);
      tone(a, midi(ch[(s + 1) % 3] + 12), nextTime + step / 2, step * 0.45, 'sine', 0.08);
    }
    const d = song.drums[s];
    if (d === 'k' || d === 's' || d === 'h') drum(a, d, nextTime);
    if (d === 'k' && song.drums === 'k.hks.hk' && s === 0) drum(a, 'h', nextTime);
    nextTime += step;
    index++;
  }
}

function begin() {
  const a = audio();
  const m = masterNode();
  if (!a || !m || timer) return;
  song = compose(current.key, current.style);
  gain = a.createGain();
  gain.gain.setValueAtTime(0, a.currentTime);
  gain.gain.linearRampToValueAtTime(0.11, a.currentTime + 0.6);
  gain.connect(m);
  nextTime = a.currentTime + 0.1;
  index = 0;
  timer = setInterval(() => schedule(a), 120);
}

function end() {
  if (timer) clearInterval(timer);
  timer = null;
  if (gain) {
    const g = gain;
    const a = audio();
    if (a) {
      g.gain.cancelScheduledValues(a.currentTime);
      g.gain.setValueAtTime(g.gain.value, a.currentTime);
      g.gain.linearRampToValueAtTime(0, a.currentTime + 0.4);
    }
    setTimeout(() => g.disconnect(), 500);
  }
  gain = null;
}

/** Choose the tune: 'menu' for menus, or a level id with its world style. */
export function setTrack(key: string, style: string) {
  if (current.key === key) return;
  current = { key, style };
  if (timer) {
    end();
    begin();
  }
}

export function startMusic() {
  wanted = true;
  begin();
}

export function stopMusic() {
  wanted = false;
  end();
}

export const musicWanted = () => wanted;
