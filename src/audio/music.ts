import { audio, masterNode } from './sfx';

/** Gentle procedural chiptune loop. */
const MELODY = [
  [72, 0], [76, 1], [79, 2], [76, 3], [74, 4], [77, 5], [81, 6], [77, 7],
  [72, 8], [76, 9], [79, 10], [84, 11], [83, 12], [79, 13], [74, 14], [71, 15],
];
const BASS = [48, 48, 53, 53, 48, 48, 55, 55];
const STEP = 0.32;

let timer: ReturnType<typeof setInterval> | null = null;
let gain: GainNode | null = null;
let nextTime = 0;
let index = 0;

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

function note(a: AudioContext, freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(gain!);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function startMusic() {
  const a = audio();
  const m = masterNode();
  if (!a || !m || timer) return;
  gain = a.createGain();
  gain.gain.value = 0.12;
  gain.connect(m);
  nextTime = a.currentTime + 0.1;
  timer = setInterval(() => {
    while (nextTime < a.currentTime + 0.6) {
      const [n] = MELODY[index % MELODY.length];
      if (index % 4 !== 3) note(a, midi(n), nextTime, STEP * 0.9, 'triangle', 0.5);
      if (index % 2 === 0) note(a, midi(BASS[(index / 2) % BASS.length]), nextTime, STEP * 1.8, 'square', 0.18);
      nextTime += STEP;
      index++;
    }
  }, 150);
}

export function stopMusic() {
  if (timer) clearInterval(timer);
  timer = null;
  if (gain) {
    const g = gain;
    const a = audio();
    if (a) g.gain.linearRampToValueAtTime(0, a.currentTime + 0.3);
    setTimeout(() => g.disconnect(), 400);
  }
  gain = null;
}
