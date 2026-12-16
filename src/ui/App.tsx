import { useEffect, useState } from 'preact/hooks';
import { route, go } from './router';
import { profile, settings, updateProfile, loaded } from '../save/store';
import { LEVEL_BY_ID } from '../content/worlds';
import { TitleScreen } from './screens/TitleScreen';
import { MapScreen } from './screens/MapScreen';
import { LevelScreen } from './screens/LevelScreen';
import { BookScreen } from './screens/BookScreen';
import { HomeScreen } from './screens/HomeScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { StoryBookScreen } from './screens/StoryBookScreen';
import { ShopScreen } from './screens/ShopScreen';
import { ParentScreen } from './screens/ParentScreen';
import { MakerScreen } from './screens/MakerScreen';
import { customToLevel } from './customLevel';
import { Modal, Owl } from './components/common';
import { VoiceHelp, voiceHelpDue } from './components/VoiceHelp';
import { needRefresh, applyUpdate } from '../pwa';
import { t } from '../i18n';
import { setTrack, startMusic, stopMusic } from '../audio/music';
import { isLevelUnlocked } from '../core/progression';

function Screen() {
  const r = route.value;
  const p = profile.value;
  if (!p && r.name !== 'title' && r.name !== 'parent') return <TitleScreen />;
  switch (r.name) {
    case 'title':
      return <TitleScreen />;
    case 'home':
      return <HomeScreen />;
    case 'map':
      return <MapScreen world={r.world} />;
    case 'level': {
      const level = LEVEL_BY_ID[r.id];
      if (!level || !isLevelUnlocked(p!, level)) return <MapScreen />;
      return <LevelScreen key={level.id} level={level} />;
    }
    case 'custom': {
      const c = p!.customLevels.find((l) => l.id === r.id);
      if (!c) return <MakerScreen />;
      return <LevelScreen key={c.id + Date.now()} level={customToLevel(c, p!)} onExit={() => go({ name: 'maker', id: c.id })} />;
    }
    case 'book':
      return <BookScreen dragon={r.dragon} />;
    case 'achievements':
      return <AchievementsScreen />;
    case 'stories':
      return <StoryBookScreen story={r.story} />;
    case 'shop':
      return <ShopScreen />;
    case 'parent':
      return <ParentScreen />;
    case 'maker':
      return <MakerScreen id={r.id} />;
  }
}

/** Counts play time and nudges for a break. */
function useSessionTimer() {
  const [breakDue, setBreakDue] = useState(false);
  useEffect(() => {
    let sinceBreak = 0;
    const tick = 10_000;
    const i = setInterval(() => {
      if (document.hidden || !profile.value || route.value.name === 'title' || route.value.name === 'parent') return;
      updateProfile((p) => (p.stats.playMs += tick));
      sinceBreak += tick;
      const limit = settings.value.breakMinutes * 60_000;
      if (limit > 0 && sinceBreak >= limit) {
        sinceBreak = 0;
        setBreakDue(true);
      }
    }, tick);
    return () => clearInterval(i);
  }, []);
  return [breakDue, () => setBreakDue(false)] as const;
}

/** Level routes play their own tune; every other screen plays the menu theme. */
function trackFor(r: typeof route.value): [string, string] {
  if (r.name === 'level') {
    const l = LEVEL_BY_ID[r.id];
    if (l) return [l.id, l.world];
  }
  if (r.name === 'custom') return [r.id, 'custom'];
  return ['menu', 'menu'];
}

export function App() {
  const [breakDue, dismissBreak] = useSessionTimer();
  // <html lang> for screen readers and speech
  useEffect(() => {
    document.documentElement.lang = settings.value.lang;
  }, [settings.value.lang]);
  const [key, style] = trackFor(route.value);
  useEffect(() => setTrack(key, style), [key, style]);

  useEffect(() => {
    const onFirst = () => {
      if (settings.value.music) startMusic();
      window.removeEventListener('pointerdown', onFirst);
    };
    window.addEventListener('pointerdown', onFirst);
    const vis = () => (document.hidden ? stopMusic() : settings.value.music && startMusic());
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);

  if (!loaded.value) return <div class="loading">🐉</div>;
  return (
    <>
      <Screen />
      {/* ask a grown-up to add a voice; never pops up in the middle of a level */}
      {voiceHelpDue() && ['title', 'home', 'map'].includes(route.value.name) && <VoiceHelp onClose={() => undefined} />}
      {breakDue && (
        <Modal onClose={dismissBreak} class="break">
          <Owl text={t('breakTime')} />
          <button class="btn big primary" onClick={dismissBreak}>
            {t('ok')}
          </button>
        </Modal>
      )}
      {needRefresh.value && (
        <div class="toast" role="alert">
          <span>🐉 {t('updateReady')}</span>
          <button class="btn primary" onClick={applyUpdate}>
            {t('update')}
          </button>
          <button class="btn" onClick={() => (needRefresh.value = false)}>
            {t('later')}
          </button>
        </div>
      )}
    </>
  );
}
