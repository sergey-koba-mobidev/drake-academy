import { useEffect, useState } from 'preact/hooks';
import type { Rewards } from '../../core/progression';
import type { LevelDef } from '../../core/level';
import { DRAGON_BY_ID, ELEMENT_INFO, HEARTS_FOR_ADULT, HEARTS_FOR_TEEN } from '../../content/dragons';
import { MEDAL_BY_ID } from '../../content/medals';
import { dragonUrl, itemUrl, trappedUrl } from '../../art/canvas';
import { profile } from '../../save/store';
import { Btn, Px, Stars } from './common';
import { sfx } from '../../audio/sfx';
import { say } from '../../audio/voice';
import { t } from '../../i18n';
import type { Tier } from '../../core/types';

const tierName = (tier: Tier) => t(tier === 'child' ? 'tierChild' : tier === 'teen' ? 'tierTeen' : 'tierAdult');

export function RescueFlow(props: {
  level: LevelDef;
  rewards: Rewards;
  onNext?: () => void;
  onReplay: () => void;
  onMap: () => void;
}) {
  const { rewards, level } = props;
  const d = DRAGON_BY_ID[rewards.dragon];
  const custom = level.world === 'custom';
  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState<'trap' | 'reveal' | 'rewards'>(custom ? 'rewards' : 'trap');
  const [starsShown, setStarsShown] = useState(0);
  const prog = profile.value?.dragons[rewards.dragon];
  const tier = prog?.tier ?? 'child';
  const beforeTier: Tier = rewards.evolvedTo ? (rewards.evolvedTo === 'adult' ? 'teen' : 'child') : tier;

  useEffect(() => {
    if (phase === 'trap') say(`Tap the trap three times to free ${d.name}!`);
    if (phase === 'reveal') {
      sfx('rescue');
      say(rewards.newDragon ? `${t('newDragon')} ${d.name}! ${d.lines[0]}` : d.lines[0]);
      const tm = setTimeout(() => setPhase('rewards'), 2600);
      return () => clearTimeout(tm);
    }
    if (phase === 'rewards') {
      const order = [rewards.stars.rescued, rewards.stars.allCrystals, rewards.stars.tiny];
      order.forEach((on, i) =>
        setTimeout(() => {
          setStarsShown(i + 1);
          if (on) sfx('star');
        }, 300 + i * 350),
      );
      const lines: string[] = [];
      if (rewards.evolvedTo) lines.push(t('evolved', { name: d.name, tier: tierName(rewards.evolvedTo) }));
      if (rewards.shiny) lines.push(t('shiny', { name: d.name }));
      if (rewards.egg) lines.push(t('eggFound'));
      rewards.newMedals.forEach((m) => lines.push(`${t('newMedal')} ${MEDAL_BY_ID[m].name}!`));
      if (rewards.evolvedTo) setTimeout(() => sfx('evolve'), 1400);
      else if (rewards.newMedals.length) setTimeout(() => sfx('medal'), 1400);
      if (lines.length) setTimeout(() => say(lines.join(' ')), 1500);
    }
    return undefined;
  }, [phase]);

  if (phase === 'trap') {
    return (
      <div class="rescue">
        <button
          class={`trap-big crack-${taps}`}
          data-testid="trap"
          onClick={() => {
            sfx('crack');
            if (taps >= 2) setPhase('reveal');
            setTaps(taps + 1);
          }}
        >
          <Px src={trappedUrl(rewards.dragon)} size={192} alt={`${d.name} trapped`} />
          <span class="tap-hint">👆 {3 - taps}</span>
        </button>
      </div>
    );
  }

  if (phase === 'reveal') {
    return (
      <div class="rescue" onClick={() => setPhase('rewards')}>
        <div class="reveal">
          <div class="rays" />
          <Px src={dragonUrl(rewards.dragon, beforeTier, { shiny: prog?.showShiny })} size={192} class="hop" />
          <h2>{rewards.newDragon ? t('newDragon') : d.name}</h2>
          {rewards.newDragon && (
            <p class="dname">
              {d.name} <span style={{ color: ELEMENT_INFO[d.element].color }}>{ELEMENT_INFO[d.element].icon} {ELEMENT_INFO[d.element].label}</span>
            </p>
          )}
        </div>
      </div>
    );
  }

  const hearts = rewards.hearts;
  const target = tier === 'child' ? HEARTS_FOR_TEEN : HEARTS_FOR_ADULT;
  return (
    <div class="rescue">
      <div class="rewards" data-testid="rewards">
        <Stars n={Math.min(starsShown, rewards.stars.count)} size="l" />
        <div class="star-labels">
          <span class={rewards.stars.rescued ? 'ok' : ''}>🐉</span>
          <span class={rewards.stars.allCrystals ? 'ok' : ''}>
            <Px src={itemUrl('crystal')} size={24} />
          </span>
          <span class={rewards.stars.tiny ? 'ok' : ''}>🤏 ≤{level.par}</span>
        </div>
        {!custom && (
          <div class="reward-dragon">
            {rewards.evolvedTo ? (
              <div class="evolve">
                <Px src={dragonUrl(rewards.dragon, beforeTier)} size={96} />
                <span class="arrow">➜</span>
                <Px src={dragonUrl(rewards.dragon, rewards.evolvedTo, { shiny: prog?.showShiny })} size={128} class="glow" />
              </div>
            ) : (
              <Px src={dragonUrl(rewards.dragon, tier, { shiny: prog?.showShiny })} size={112} />
            )}
            <div>
              <b>{d.name}</b>
              {tier !== 'adult' && (
                <div class="hearts" aria-label={`${hearts} hearts`}>
                  {Array.from({ length: target }, (_, i) => (
                    <span class={i < hearts ? 'on' : ''}>♥</span>
                  ))}
                </div>
              )}
              {rewards.heart && !rewards.newDragon && <small>{t('heartGained', { name: d.name })}</small>}
              {rewards.evolvedTo && <small class="big">{t('evolved', { name: d.name, tier: tierName(rewards.evolvedTo) })}</small>}
              {tier === 'teen' && hearts >= HEARTS_FOR_ADULT && !prog?.mastery && <small>🏛️ Try {d.name}'s trial in the Dragon Book!</small>}
            </div>
          </div>
        )}
        {rewards.shiny && <p class="shiny-msg">✨ {t('shiny', { name: d.name })} ✨</p>}
        {rewards.egg && (
          <p>
            <Px src={itemUrl('egg')} size={32} /> {t('eggFound')}
          </p>
        )}
        {rewards.newMedals.length > 0 && (
          <div class="new-medals">
            {rewards.newMedals.map((m) => (
              <div class={`medal ${MEDAL_BY_ID[m].metal}`}>
                <span class="medal-icon">{MEDAL_BY_ID[m].icon}</span>
                <small>{MEDAL_BY_ID[m].name}</small>
              </div>
            ))}
          </div>
        )}
        {rewards.auroraEvolved && <p>🌈 Aurora grew too!</p>}
        <div class="row-btns">
          <Btn onClick={props.onMap} label={t('map')} class="big">
            🗺️
          </Btn>
          <Btn onClick={props.onReplay} label={t('replay')} class="big">
            🔄
          </Btn>
          {props.onNext && (
            <Btn onClick={props.onNext} label={t('next')} class="big primary" testId="next">
              ▶
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}
