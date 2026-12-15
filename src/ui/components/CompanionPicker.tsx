import { dragonName, dragonPower } from '../../i18n/content';
import type { DragonId } from '../../core/types';
import { DRAGON_BY_ID, ELEMENT_INFO } from '../../content/dragons';
import { dragonUrl } from '../../art/canvas';
import { profile } from '../../save/store';
import { Modal, Px } from './common';
import { t } from '../../i18n';
import { sfx } from '../../audio/sfx';
import { say } from '../../audio/voice';

export function CompanionPicker({ current, onPick, onClose }: { current: DragonId | null; onPick: (d: DragonId) => void; onClose: () => void }) {
  const p = profile.value;
  const owned = (Object.keys(p?.dragons ?? {}) as DragonId[]).filter((d) => d !== 'aurora' || p?.dragons.aurora);
  return (
    <Modal onClose={onClose} class="picker">
      <h2>{t('chooseHelper')}</h2>
      {owned.length === 0 && <p>{t('noHelpers')}</p>}
      <div class="picker-grid">
        {owned.map((id) => {
          const d = DRAGON_BY_ID[id];
          const prog = p!.dragons[id]!;
          const el = ELEMENT_INFO[d.element];
          return (
            <button
              class={`pick ${current === id ? 'chosen' : ''}`}
              style={{ '--el': el.color }}
              data-testid={`pick-${id}`}
              onClick={() => {
                sfx('power');
                say(`${dragonName(d)}. ${dragonPower(d)}`);
                onPick(id);
              }}
            >
              <Px src={dragonUrl(id, prog.tier, { shiny: prog.showShiny })} size={72} />
              <b>{dragonName(d)}</b>
              <span class="el-badge">{el.icon}</span>
              <small>{d.power}</small>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
