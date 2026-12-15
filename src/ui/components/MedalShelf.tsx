import type { Profile } from '../../save/schema';
import { MEDALS, levelsCompleted, type MedalTier } from '../../content/medals';
import { medalUrl } from '../../art/canvas';
import { Px } from './common';
import { t, type StringKey } from '../../i18n';
import { say } from '../../audio/voice';

export const MEDAL_KEY: Record<MedalTier, StringKey> = {
  bronze: 'medalBronze',
  silver: 'medalSilver',
  gold: 'medalGold',
  platinum: 'medalPlatinum',
  crystal: 'medalCrystal',
};

export const RIBBON: Record<MedalTier, string> = {
  bronze: '#b13e53',
  silver: '#3b5dc9',
  gold: '#38b764',
  platinum: '#7b3fb5',
  crystal: '#ff77a8',
};

export function MedalPic({ tier, size, locked = false }: { tier: MedalTier; size: number; locked?: boolean }) {
  const m = MEDALS.find((x) => x.id === tier)!;
  return <Px src={medalUrl(m.colors, RIBBON[tier], locked)} size={size} />;
}

/** Bronze → crystal medals for levels completed. */
export function MedalShelf({ p }: { p: Profile }) {
  const done = levelsCompleted(p);
  return (
    <div class="medal-shelf" data-testid="medal-shelf">
      {MEDALS.map((m) => {
        const on = done >= m.levels;
        const name = t(MEDAL_KEY[m.id]);
        return (
          <button
            class={`medal-slot ${m.id} ${on ? 'on' : 'off'}`}
            onClick={() => say(on ? name : `${name}: ${t('medalNeed', { n: m.levels })}`, true)}
            aria-label={name}
            data-testid={`medal-${m.id}`}
          >
            <MedalPic tier={m.id} size={72} />
            <small>{on ? name : `${Math.min(done, m.levels)}/${m.levels}`}</small>
          </button>
        );
      })}
    </div>
  );
}
