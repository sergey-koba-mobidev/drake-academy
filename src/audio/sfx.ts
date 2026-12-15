import { settings } from '../save/store';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

export function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => undefined);
  return ctx;
}

export const masterNode = () => master;

/** Unlock audio on the first user gesture (required on iOS). */
export function unlockAudio() {
  const once = () => {
    audio();
    window.removeEventListener('pointerdown', once);
  };
  window.addEventListener('pointerdown', once);
}

type Wave = OscillatorType;
function tone(freq: number, dur: number, type: Wave = 'square', vol = 0.15, delay = 0, slide = 0) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol = 0.2, delay = 0, freq = 1200) {
  const a = audio();
  if (!a || !master) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(a.currentTime + delay);
}

const SOUNDS = {
  click: () => tone(660, 0.05, 'square', 0.08),
  place: () => (tone(520, 0.06, 'square', 0.1), tone(780, 0.06, 'square', 0.08, 0.05)),
  remove: () => tone(300, 0.1, 'square', 0.1, 0, -150),
  step: () => tone(220, 0.05, 'triangle', 0.18),
  turn: () => tone(440, 0.06, 'triangle', 0.12, 0, 120),
  jump: () => tone(300, 0.25, 'square', 0.12, 0, 500),
  hit: () => (noise(0.12, 0.35, 0, 900), tone(120, 0.1, 'square', 0.12)),
  power: () => [0, 1, 2, 3].forEach((i) => tone(600 + i * 200, 0.12, 'triangle', 0.12, i * 0.05)),
  collect: () => (tone(988, 0.08, 'square', 0.1), tone(1319, 0.15, 'square', 0.1, 0.07)),
  bump: () => (tone(150, 0.18, 'sawtooth', 0.15, 0, -60), noise(0.08, 0.2)),
  fall: () => tone(500, 0.6, 'triangle', 0.15, 0, -450),
  splash: () => noise(0.4, 0.3, 0, 2400),
  burn: () => (noise(0.35, 0.25, 0, 700), tone(200, 0.3, 'sawtooth', 0.08, 0, -100)),
  fizzle: () => tone(260, 0.2, 'triangle', 0.1, 0, -120),
  crack: () => (noise(0.1, 0.4, 0, 3000), tone(900, 0.05, 'square', 0.08)),
  rescue: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.12, i * 0.1)),
  star: () => tone(1175, 0.12, 'square', 0.1),
  medal: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0.15, i * 0.12)),
  evolve: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.11)),
  oops: () => (tone(400, 0.12, 'triangle', 0.12), tone(300, 0.2, 'triangle', 0.12, 0.12)),
} as const;

export type Sound = keyof typeof SOUNDS;

export function sfx(name: Sound) {
  if (!settings.value.sfx) return;
  try {
    SOUNDS[name]();
  } catch {
    /* audio is optional */
  }
}
