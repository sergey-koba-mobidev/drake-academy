import { useState } from 'preact/hooks';
import { save, addProfile, selectProfile, requestPersistence } from '../../save/store';
import { HERO_COLORS, newProfile } from '../../save/schema';
import { dragonUrl, heroUrl } from '../../art/canvas';
import { totalStars } from '../../core/progression';
import { Btn, HoldButton, Px } from '../components/common';
import { go } from '../router';
import { t, LANGS, lang } from '../../i18n';
import { updateSettings } from '../../save/store';
import { say } from '../../audio/voice';
import type { DragonId } from '../../core/types';

/** Flags on the first screen, so a parent can switch language before anything else. */
function LangPicker() {
  return (
    <div class="lang-picker" role="radiogroup" aria-label={t('language')}>
      {LANGS.filter((l) => !l.hidden).map((l) => (
        <button
          role="radio"
          aria-checked={lang.value === l.id}
          class={`lang ${lang.value === l.id ? 'on' : ''}`}
          onClick={() => updateSettings({ lang: l.id })}
          title={l.label}
          data-testid={`lang-${l.id}`}
        >
          {l.flag}
        </button>
      ))}
    </div>
  );
}

const PARADE: DragonId[] = ['ember', 'fern', 'pebble', 'prism', 'zap', 'splash'];

export function TitleScreen() {
  const [creating, setCreating] = useState(save.value.profiles.length === 0);
  const [name, setName] = useState('');
  const [color, setColor] = useState(HERO_COLORS[0]);
  const profiles = save.value.profiles;

  const pick = (id: string) => {
    requestPersistence();
    selectProfile(id);
    const p = profiles.find((x) => x.id === id);
    if (p) say(t('welcomeBack', { name: p.name }));
    go({ name: 'home' });
  };

  return (
    <div class="title-screen">
      <div class="parade">
        {PARADE.map((d, i) => (
          <Px src={dragonUrl(d, 'child')} size={64} class={`float f${i}`} />
        ))}
      </div>
      <h1 class="logo">{t('appName')}</h1>
      <LangPicker />
      <p class="tagline">{t('tagline')}</p>

      {!creating ? (
        <div class="profiles">
          <h2>{t('whoIsPlaying')}</h2>
          <div class="profile-list">
            {profiles.map((p) => (
              <button class="profile" onClick={() => pick(p.id)} data-testid="profile">
                <Px src={heroUrl(2, p.heroColor, p.equip)} size={80} />
                <b>{p.name}</b>
                <small>★ {totalStars(p)}</small>
              </button>
            ))}
            <button class="profile new" onClick={() => setCreating(true)} data-testid="new-profile">
              <span class="plus">+</span>
              <b>{t('newPlayer')}</b>
            </button>
          </div>
        </div>
      ) : (
        <form
          class="new-player"
          onSubmit={(e) => {
            e.preventDefault();
            const p = newProfile(name.trim() || 'Hero', color);
            addProfile(p);
            requestPersistence();
            say(t('hello', { name: p.name }));
            go({ name: 'home' });
          }}
        >
          <Px src={heroUrl(2, color)} size={112} />
          <label>
            {t('yourName')}
            <input value={name} maxLength={14} onInput={(e) => setName((e.target as HTMLInputElement).value)} data-testid="name" autoFocus />
          </label>
          <div class="swatches" aria-label={t('pickColor')}>
            {HERO_COLORS.map((c) => (
              <button type="button" class={`swatch ${c === color ? 'on' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
            ))}
          </div>
          <div class="row-btns">
            {profiles.length > 0 && (
              <Btn onClick={() => setCreating(false)} label={t('back')}>
                ⬅
              </Btn>
            )}
            <button class="btn big primary" type="submit" data-testid="start">
              {t('start')}
            </button>
          </div>
        </form>
      )}
      <div class="parent-gate">
        <HoldButton onDone={() => go({ name: 'parent' })}>🔒 {t('parents')}</HoldButton>
      </div>
    </div>
  );
}
