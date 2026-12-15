import { profile } from '../../save/store';
import { ACHIEVEMENTS } from '../../content/achievements';
import { itemUrl } from '../../art/canvas';
import { Btn, Px } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { achDesc, achName } from '../../i18n/content';
import { say } from '../../audio/voice';

export function AchievementsScreen() {
  const p = profile.value!;
  const got = ACHIEVEMENTS.filter((m) => p.achievements[m.id]).length;
  return (
    <div class="achievements-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>🏆 {t('achievements')}</b>
          <small>{t('achievementsCount', { n: got, total: ACHIEVEMENTS.length })}</small>
        </div>
        <div class="egg-count" aria-label={t('eggs')}>
          <Px src={itemUrl('egg')} size={32} /> {p.eggs.length}
        </div>
      </header>
      <div class="shelf">
        {ACHIEVEMENTS.map((m) => {
          const on = !!p.achievements[m.id];
          const name = achName(m.id, m.name);
          const desc = achDesc(m.id, m.desc);
          return (
            <button class={`ach ${m.metal} ${on ? '' : 'off'}`} onClick={() => say(`${name}. ${desc}.`, true)}>
              <span class="ach-icon">{on ? m.icon : '?'}</span>
              <b>{name}</b>
              <small>{desc}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
