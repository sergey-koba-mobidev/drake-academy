import { effect, signal } from '@preact/signals';
import { settings } from '../save/store';
import { lang, voiceLang } from '../i18n';

export const speaking = signal(false);
let voice: SpeechSynthesisVoice | null = null;

const LOCALE: Record<string, string> = { en: 'en-US', uk: 'uk-UA', pl: 'pl-PL', ru: 'ru-RU' };

/**
 * Is there a voice for the current language?
 * 'unknown' while the browser is still loading its voice list.
 * When 'missing', the owl shows text only: a voice from another language would read it with a foreign accent.
 */
export const voiceStatus = signal<'unknown' | 'ok' | 'missing' | 'unsupported'>('unknown');

/** Voices are loaded asynchronously in some browsers; give up waiting after this long. */
const LOAD_WAIT_MS = 2500;
let waited = false;

export function pickVoice() {
  if (typeof speechSynthesis === 'undefined') {
    voiceStatus.value = 'unsupported';
    return;
  }
  const all = speechSynthesis.getVoices();
  const code = voiceLang();
  const voices = all.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(code));
  // Prefer friendly-sounding, local voices.
  const prefs = ['Samantha', 'Karen', 'Google UK English Female', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Daniel', 'Lesya', 'Polina', 'Zosia', 'Paulina', 'Google polski'];
  voice = prefs.map((n) => voices.find((v) => v.name.includes(n))).find(Boolean) ?? voices.find((v) => v.localService) ?? voices[0] ?? null;
  if (voice) voiceStatus.value = 'ok';
  else if (all.length > 0 || waited) voiceStatus.value = 'missing';
  else voiceStatus.value = 'unknown';
}

if (typeof speechSynthesis !== 'undefined') {
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
  setTimeout(() => {
    waited = true;
    pickVoice();
  }, LOAD_WAIT_MS);
  effect(() => {
    void lang.value;
    pickVoice();
  });
} else {
  voiceStatus.value = 'unsupported';
}

export function say(text: string, force = false) {
  if (typeof speechSynthesis === 'undefined') return;
  if (!settings.value.voice && !force) return;
  // no voice for this language: text only, never a foreign accent
  if (!voice && voiceStatus.value === 'missing') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, ''));
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? LOCALE[lang.value];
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
