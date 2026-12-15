import { useEffect } from 'preact/hooks';
import { profile } from '../../save/store';
import { heroUrl, itemUrl, dragonUrl } from '../../art/canvas';
import { totalStars } from '../../core/progression';
import { levelsCompleted, nextMedal } from '../../content/medals';
import { DRAGONS } from '../../content/dragons';
import { Btn, Px } from '../components/common';
import { MedalShelf, MEDAL_KEY } from '../components/MedalShelf';
import { go } from '../router';
import { t } from '../../i18n';
import { say } from '../../audio/voice';
import { sfx } from '../../audio/sfx';
import { formsFound } from './BookScreen';

export function HomeScreen() {
  const p = profile.value!;
  const done = levelsCompleted(p);
  const nm = nextMedal(p);
  const progress = nm ? t('nextMedal', { n: nm.levels - done, medal: t(MEDAL_KEY[nm.id]) }) : t('allMedals');
  // the latest rescued dragon keeps the hero company
  const buddy = DRAGONS.filter((d) => p.dragons[d.id]).sort((a, b) => (p.dragons[b.id]!.rescuedAt > p.dragons[a.id]!.rescuedAt ? 1 : -1))[0];

  useEffect(() => {
    say(progress);
  }, []);

  return (
    <div class="home-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'title' })} label={t('switchPlayer')} class="icon" testId="switch-player">
          👥
        </Btn>
        <div class="title">
          <b>{p.name}</b>
          <small>{t('levelsDone', { n: done })}</small>
        </div>
        <div class="wallet" data-testid="wallet">
          <span>★ {totalStars(p)}</span>
          <span>
            <Px src={itemUrl('crystal')} size={22} /> {p.wallet}
          </span>
        </div>
      </header>

      <div class="home-main">
        <div class="stage">
          <Px src={heroUrl(2, p.heroColor, p.equip)} size={192} class="hero-big" />
          {buddy && <Px src={dragonUrl(buddy.id, p.dragons[buddy.id]!.tier, { shiny: p.dragons[buddy.id]!.showShiny })} size={120} class="buddy hop" />}
        </div>
        <button
          class="btn play-big primary pulse"
          onClick={() => {
            sfx('click');
            go({ name: 'map' });
          }}
          data-testid="play"
        >
          ▶ {t('play')}
        </button>
        <p class="medal-progress">{progress}</p>
        <MedalShelf p={p} />
      </div>

      <nav class="home-nav">
        <Btn onClick={() => go({ name: 'book' })} label={t('dragonBook')} class="tile-btn" testId="nav-book">
          <span>📖</span>
          <small>
            {t('dragonBook')} · {formsFound(p)}/{DRAGONS.length * 3}
          </small>
        </Btn>
        <Btn onClick={() => go({ name: 'shop' })} label={t('shop')} class="tile-btn" testId="nav-shop">
          <span>🛡️</span>
          <small>{t('shop')}</small>
        </Btn>
        <Btn onClick={() => go({ name: 'achievements' })} label={t('achievements')} class="tile-btn" testId="nav-achievements">
          <span>🏆</span>
          <small>{t('achievements')}</small>
        </Btn>
        <Btn onClick={() => go({ name: 'maker' })} label={t('maker')} class="tile-btn" testId="nav-maker">
          <span>🛠️</span>
          <small>{t('maker')}</small>
        </Btn>
      </nav>
    </div>
  );
}
