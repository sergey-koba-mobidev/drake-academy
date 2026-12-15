import { profile } from '../../save/store';
import { MEDALS } from '../../content/medals';
import { itemUrl } from '../../art/canvas';
import { Btn, Px } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { say } from '../../audio/voice';

export function MedalsScreen() {
  const p = profile.value!;
  const got = MEDALS.filter((m) => p.medals[m.id]).length;
  return (
    <div class="medals-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'map' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>🏅 {t('medals')}</b>
          <small>
            {got}/{MEDALS.length}
          </small>
        </div>
        <div class="egg-count">
          <Px src={itemUrl('egg')} size={32} /> {p.eggs.length}
        </div>
      </header>
      <div class="shelf">
        {MEDALS.map((m) => {
          const on = !!p.medals[m.id];
          return (
            <button class={`medal ${m.metal} ${on ? '' : 'off'}`} onClick={() => say(`${m.name}. ${m.desc}.`, true)}>
              <span class="medal-icon">{on ? m.icon : '?'}</span>
              <b>{m.name}</b>
              <small>{m.desc}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
