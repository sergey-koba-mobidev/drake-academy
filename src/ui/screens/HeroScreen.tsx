import { profile, updateProfile } from '../../save/store';
import { HERO_COLORS } from '../../save/schema';
import { HAT_INFO } from '../../art/sprites';
import { heroUrl } from '../../art/canvas';
import { totalStars } from '../../core/progression';
import { Btn, Px } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { sfx } from '../../audio/sfx';

export function HeroScreen() {
  const p = profile.value!;
  const stars = totalStars(p);
  return (
    <div class="hero-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'map' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>{t('hero')}</b>
          <small>★ {stars}</small>
        </div>
      </header>
      <div class="hero-preview">
        {[2, 1, 0, 3].map((d) => (
          <Px src={heroUrl(d as 0, p.heroColor, p.hat)} size={112} />
        ))}
      </div>
      <h3>{t('pickColor')}</h3>
      <div class="swatches">
        {HERO_COLORS.map((c) => (
          <button class={`swatch ${c === p.heroColor ? 'on' : ''}`} style={{ background: c }} onClick={() => updateProfile((x) => (x.heroColor = c))} aria-label={c} />
        ))}
      </div>
      <h3>🎩 Hats</h3>
      <div class="hats">
        {HAT_INFO.map((h) => {
          const open = stars >= h.stars;
          return (
            <button
              class={`hat ${p.hat === h.id ? 'on' : ''} ${open ? '' : 'locked'}`}
              disabled={!open}
              onClick={() => {
                sfx('place');
                updateProfile((x) => (x.hat = h.id));
              }}
            >
              <Px src={heroUrl(2, p.heroColor, h.id)} size={64} />
              <small>{open ? h.name : `🔒 ★${h.stars}`}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
