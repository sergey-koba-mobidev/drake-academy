import { signal } from '@preact/signals';
import { effect } from '@preact/signals';
import { settings } from '../save/store';
import { lang, voiceLang } from '../i18n';

export const speaking = signal(false);
let voice: SpeechSynthesisVoice | null = null;

const LOCALE: Record<string, string> = { en: 'en-US', uk: 'uk-UA', pl: 'pl-PL' };

/** Is there a voice installed for the current language? (Parents screen warns if not.) */
export const hasVoice = signal(true);

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return;
  const code = voiceLang();
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(code));
  // Prefer friendly-sounding, local voices.
  const prefs = ['Samantha', 'Karen', 'Google UK English Female', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Daniel', 'Lesya', 'Polina', 'Zosia', 'Paulina', 'Google polski', 'Google українська'];
  voice = prefs.map((n) => voices.find((v) => v.name.includes(n))).find(Boolean) ?? voices.find((v) => v.localService) ?? voices[0] ?? null;
  hasVoice.value = !!voice || speechSynthesis.getVoices().length === 0;
}

if (typeof speechSynthesis !== 'undefined') {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
  effect(() => {
    void lang.value;
    pickVoice();
  });
}

export function say(text: string, force = false) {
  if (typeof speechSynthesis === 'undefined') return;
  if (!settings.value.voice && !force) return;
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
