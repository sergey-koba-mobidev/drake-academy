import { useState } from 'preact/hooks';
import { profile } from '../../save/store';
import { WORLDS } from '../../content/worlds';
import { isLevelUnlocked, isWorldUnlocked, totalStars } from '../../core/progression';
import { dragonUrl, heroUrl, itemUrl, tileUrl } from '../../art/canvas';
import { Btn, Px, Stars } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { levelName, worldName, worldSubtitle } from '../../i18n/content';
import { sfx } from '../../audio/sfx';

export function MapScreen({ world: initial = 0 }: { world?: number }) {
  const p = profile.value!;
  // default to the newest unlocked world
  const latest = WORLDS.reduce((acc, _, i) => (isWorldUnlocked(p, i) ? i : acc), 0);
  const [wi, setWi] = useState(initial ?? latest);
  const world = WORLDS[wi];
  const unlocked = isWorldUnlocked(p, wi);
  const done = world.levels.filter((l) => p.levels[l.id]?.rescued).length;

  return (
    <div class="map-screen" style={{ '--bg': world.theme.bg }}>
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('home')} class="icon" testId="nav-home">
          🏠
        </Btn>
        <div class="title">
          <b>{p.name}</b>
          <small>
            ★ {totalStars(p)} · <Px src={itemUrl('crystal')} size={18} /> {p.wallet}
          </small>
        </div>
        <nav class="map-nav">
          <Btn onClick={() => go({ name: 'book' })} label={t('dragonBook')} testId="nav-book">
            📖
          </Btn>
          <Btn onClick={() => go({ name: 'shop' })} label={t('shop')}>
            <Px src={heroUrl(2, p.heroColor, p.equip)} size={32} />
          </Btn>
        </nav>
      </header>

      <div class="world-tabs">
        {WORLDS.map((w, i) => (
          <button
            class={`world-tab ${i === wi ? 'on' : ''} ${isWorldUnlocked(p, i) ? '' : 'locked'}`}
            onClick={() => {
              sfx('click');
              setWi(i);
            }}
            aria-label={worldName(w.id, w.name)}
          >
            {isWorldUnlocked(p, i) ? w.icon : '🔒'}
          </button>
        ))}
      </div>

      <section class="world" style={{ backgroundImage: `url(${tileUrl('floor', world.theme, 0)})` }}>
        <div class="world-head">
          <h2>
            {world.icon} {worldName(world.id, world.name)}
          </h2>
          <span>
            {worldSubtitle(world.id, world.subtitle)} · {done}/{world.levels.length}
          </span>
          <div class="world-dragons">
            {world.dragons.map((d) => (
              <Px src={dragonUrl(d, p.dragons[d]?.tier ?? 'child', { silhouette: !p.dragons[d] })} size={48} />
            ))}
          </div>
        </div>
        {!unlocked && <div class="world-locked">🔒 {t('locked')}</div>}
        <div class="nodes">
          {world.levels.map((l, i) => {
            const open = isLevelUnlocked(p, l);
            const lp = p.levels[l.id];
            const boss = i === world.levels.length - 1;
            const current = open && !lp?.rescued;
            return (
              <button
                class={`node ${open ? '' : 'locked'} ${lp?.rescued ? 'done' : ''} ${current ? 'current' : ''} ${boss ? 'boss' : ''}`}
                disabled={!open}
                data-testid={`node-${l.id}`}
                onClick={() => go({ name: 'level', id: l.id })}
                aria-label={`${levelName(l)}${open ? '' : ` (${t('locked')})`}`}
              >
                <span class="num">{open ? (boss ? '👑' : l.debug ? '🐞' : i + 1) : '🔒'}</span>
                {lp?.rescued && <Stars n={lp.stars} size="s" />}
                {current && <Px src={heroUrl(2, p.heroColor, p.equip)} size={40} class="here" />}
              </button>
            );
          })}
        </div>
      </section>
      <div class="world-arrows">
        <Btn onClick={() => setWi(Math.max(0, wi - 1))} disabled={wi === 0} label={t('back')}>
          ◀
        </Btn>
        <Btn onClick={() => setWi(Math.min(WORLDS.length - 1, wi + 1))} disabled={wi === WORLDS.length - 1} label={t('next')}>
          ▶
        </Btn>
      </div>
    </div>
  );
}
