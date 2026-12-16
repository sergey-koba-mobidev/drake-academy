import { useState } from 'preact/hooks';
import { settings, updateSettings } from '../../save/store';
import { pickVoice, say, voiceStatus } from '../../audio/voice';
import { LANGS, lang, t, type StringKey } from '../../i18n';
import { Modal } from './common';

type Platform = 'ios' | 'android' | 'mac' | 'windows' | 'linux' | 'other';

export function detectPlatform(ua = navigator.userAgent, touch = navigator.maxTouchPoints ?? 0): Platform {
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Macintosh|Mac OS X/.test(ua)) return 'mac';
  if (/Windows/.test(ua)) return 'windows';
  if (/CrOS/.test(ua)) return 'other';
  if (/Linux/.test(ua)) return 'linux';
  return 'other';
}

/** Example voice names on Apple devices, used in the iPad/iPhone steps. */
const APPLE_VOICE: Record<string, string> = { en: 'Samantha', uk: 'Lesya', pl: 'Zosia', ru: 'Milena' };

/** Should the help pop up by itself? Only once per language, and only outside levels. */
export const voiceHelpDue = () =>
  settings.value.voice && voiceStatus.value === 'missing' && !settings.value.voiceHelpSeen.includes(lang.value);

export function VoiceHelp({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState('');
  const l = LANGS.find((x) => x.id === lang.value)!;
  const platform = detectPlatform();
  const params = { lang: l.label, voice: APPLE_VOICE[l.id] };

  const close = () => {
    if (!settings.value.voiceHelpSeen.includes(l.id)) updateSettings({ voiceHelpSeen: [...settings.value.voiceHelpSeen, l.id] });
    onClose();
  };

  const check = () => {
    pickVoice();
    if (voiceStatus.value === 'ok') {
      setNote(t('voiceFound'));
      say(t('voiceTest'), true);
      setTimeout(close, 1800);
    } else setNote(t('voiceStillMissing'));
  };

  return (
    <Modal onClose={close} class="voice-help">
      <h2>👪 {t('voiceHelpTitle', params)}</h2>
      <p>{t('voiceHelpBody', params)}</p>
      <p>
        <b>{t('voiceHelpHow')}</b>
      </p>
      <p class="steps" data-testid="voice-steps">
        {t(`voiceSteps_${platform}` as StringKey, params)}
      </p>
      {note && (
        <p class="note" role="status">
          {note}
        </p>
      )}
      <div class="row-btns">
        <button class="btn big" onClick={check} data-testid="voice-check">
          🔄 {t('checkAgain')}
        </button>
        <button class="btn big primary" onClick={close} data-testid="voice-text-only">
          {t('textOnly')}
        </button>
      </div>
    </Modal>
  );
}
