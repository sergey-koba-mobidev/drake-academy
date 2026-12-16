import { profile } from '../../save/store';
import { heroUrl, itemUrl, dragonUrl } from '../../art/canvas';
import { totalStars } from '../../core/progression';
import { levelsCompleted, nextMedal } from '../../content/medals';
import { DRAGONS } from '../../content/dragons';
import { Btn, Px } from '../components/common';
import { MedalShelf, MEDAL_KEY } from '../components/MedalShelf';
import { go } from '../router';
import { t } from '../../i18n';
import { sfx } from '../../audio/sfx';
import { formsFound } from './BookScreen';
import { unreadStories } from './StoryBookScreen';
import { STORIES, storiesOpen, storyStars } from '../../content/stories';
import { useState } from 'preact/hooks';
import { Coach, tourDue, type CoachStep } from '../components/Coach';

const HOME_TOUR: CoachStep[] = [
  { target: '.stage', text: 'tutHero', until: 'next' },
  { target: '[data-testid=medal-shelf]', text: 'tutMedals', until: 'next' },
  { target: '[data-testid=nav-book]', text: 'tutBook', until: 'next' },
  { target: '[data-testid=nav-stories]', text: 'tutStories', until: 'next' },
  { target: '[data-testid=nav-shop]', text: 'tutShop', until: 'next' },
  { target: '[data-testid=nav-achievements]', text: 'tutAch', until: 'next' },
  // the child taps Play, which leaves the screen
  { target: '[data-testid=play]', text: 'tutPlay', until: () => false },
];

export function HomeScreen() {
  const p = profile.value!;
  // decided once, so marking the tour as seen does not pull the overlay away mid-tour
  const [coach, setCoach] = useState(() => tourDue('home'));
  const done = levelsCompleted(p);
  const nm = nextMedal(p);
  const progress = nm ? t('nextMedal', { n: nm.levels - done, medal: t(MEDAL_KEY[nm.id]) }) : t('allMedals');
  // the latest rescued dragon keeps the hero company
  const buddy = DRAGONS.filter((d) => p.dragons[d.id]).sort((a, b) => (p.dragons[b.id]!.rescuedAt > p.dragons[a.id]!.rescuedAt ? 1 : -1))[0];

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
        <Btn onClick={() => go({ name: 'stories' })} label={t('storyBook')} class="tile-btn" testId="nav-stories">
          <span>📜</span>
          <small>
            {t('storyBook')} · {storiesOpen(storyStars(p)).length}/{STORIES.length}
          </small>
          {unreadStories(p) > 0 && <i class="fresh-dot">{unreadStories(p)}</i>}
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
      {coach && <Coach tour="home" steps={HOME_TOUR} onDone={() => setCoach(false)} />}
    </div>
  );
}
