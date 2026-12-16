import { useEffect } from 'preact/hooks';
import { profile, setProfile } from '../../save/store';
import { STORIES, STORY_BY_ID, nextStory, storiesOpen, storyStars } from '../../content/stories';
import { storyArtUrl } from '../../art/canvas';
import { Btn, Px } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { storyText, storyTitle } from '../../i18n/content';
import { say, stopVoice } from '../../audio/voice';
import { sfx } from '../../audio/sfx';

/** Opened stories the player has not looked at yet. */
export const unreadStories = (p: NonNullable<typeof profile.value>) =>
  storiesOpen(storyStars(p)).filter((s) => !p.storiesRead.includes(s.id)).length;

export function StoryBookScreen({ story }: { story?: string }) {
  const p = profile.value!;
  const stars = storyStars(p);
  const open = storiesOpen(stars);
  const next = nextStory(stars);
  const cur = story ? STORY_BY_ID[story] : undefined;
  const isOpen = !!cur && cur.stars <= stars;

  // reading a story: speak it and remember it was seen
  useEffect(() => {
    if (!cur || !isOpen) return;
    say(`${storyTitle(cur)}. ${storyText(cur)}`);
    const pp = profile.value!;
    if (!pp.storiesRead.includes(cur.id)) setProfile({ ...pp, storiesRead: [...pp.storiesRead, cur.id] });
    return () => stopVoice();
  }, [cur?.id]);

  if (cur && isOpen) {
    const i = open.indexOf(cur);
    const prev = open[i - 1];
    const after = open[i + 1];
    return (
      <div class="story-screen">
        <header class="topbar">
          <Btn onClick={() => go({ name: 'stories' })} label={t('back')} class="icon" testId="story-back">
            ⬅
          </Btn>
          <div class="title">
            <small>📜 {t('storyBook')}</small>
            <b>{storyTitle(cur)}</b>
          </div>
        </header>
        <div class="story-page" data-testid="story-page">
          <Px src={storyArtUrl(cur.id)} size={256} class="story-art" />
          <div class="story-words">
            <span class="story-year">{cur.year}</span>
            <h2>{storyTitle(cur)}</h2>
            <p>{storyText(cur)}</p>
            <Btn onClick={() => say(`${storyTitle(cur)}. ${storyText(cur)}`, true)} label={t('listen')} class="primary big" testId="listen">
              🔊 {t('listen')}
            </Btn>
          </div>
        </div>
        <div class="world-arrows">
          <Btn onClick={() => prev && go({ name: 'stories', story: prev.id })} disabled={!prev} label={t('back')}>
            ◀
          </Btn>
          <Btn onClick={() => after && go({ name: 'stories', story: after.id })} disabled={!after} label={t('next')}>
            ▶
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div class="story-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>📜 {t('storyBook')}</b>
          <small>{t('storiesCount', { n: open.length, total: STORIES.length })}</small>
        </div>
        <div class="wallet">★ {stars}</div>
      </header>
      <p class="story-next">{next ? t('nextStory', { n: next.stars - stars }) : t('allStories')}</p>
      <div class="story-grid">
        {STORIES.map((s) => {
          const on = s.stars <= stars;
          const fresh = on && !p.storiesRead.includes(s.id);
          return (
            <button
              class={`story-card ${on ? '' : 'locked'} ${fresh ? 'fresh' : ''}`}
              data-testid={`story-${s.id}`}
              aria-label={on ? storyTitle(s) : t('storyLocked', { n: s.stars })}
              onClick={() => {
                sfx('click');
                if (on) go({ name: 'stories', story: s.id });
                else say(t('storyLocked', { n: s.stars }));
              }}
            >
              <Px src={storyArtUrl(s.id, !on)} size={96} />
              {on ? <small>{storyTitle(s)}</small> : <small class="need">🔒 {t('storyNeed', { n: s.stars })}</small>}
              {fresh && <span class="fresh-dot">!</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
