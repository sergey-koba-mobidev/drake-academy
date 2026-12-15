import { signal } from '@preact/signals';
import { settings } from '../save/store';

export const speaking = signal(false);
let voice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return;
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  // Prefer friendly-sounding, local voices.
  const prefs = ['Samantha', 'Karen', 'Google UK English Female', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Daniel'];
  voice = prefs.map((n) => voices.find((v) => v.name.includes(n))).find(Boolean) ?? voices.find((v) => v.localService) ?? voices[0] ?? null;
}

if (typeof speechSynthesis !== 'undefined') {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

export function say(text: string, force = false) {
  if (typeof speechSynthesis === 'undefined') return;
  if (!settings.value.voice && !force) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?'-]/gu, ''));
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-US';
  u.rate = settings.value.voiceRate;
  u.pitch = 1.15;
  u.onstart = () => (speaking.value = true);
  u.onend = u.onerror = () => (speaking.value = false);
  speechSynthesis.speak(u);
}

export function stopVoice() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  speaking.value = false;
}
