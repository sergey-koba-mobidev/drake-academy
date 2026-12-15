import { useState } from 'preact/hooks';
import type { DragonId, Tier } from '../../core/types';
import { TIERS } from '../../core/types';
import { profile, updateProfile } from '../../save/store';
import { DRAGONS, DRAGON_BY_ID, ELEMENT_INFO, HEARTS_FOR_ADULT, HEARTS_FOR_TEEN, statsFor } from '../../content/dragons';
import { MASTERY_BY_DRAGON } from '../../content/worlds';
import { isLevelUnlocked } from '../../core/progression';
import { dragonUrl } from '../../art/canvas';
import { Btn, Modal, Px } from '../components/common';
import { go } from '../router';
import { say } from '../../audio/voice';
import { t } from '../../i18n';

const tierIndex = (t: Tier) => TIERS.indexOf(t);

export function BookScreen({ dragon }: { dragon?: DragonId }) {
  const p = profile.value!;
  const [open, setOpen] = useState<DragonId | null>(dragon ?? null);
  const found = DRAGONS.filter((d) => p.dragons[d.id]).length;
  return (
    <div class="book-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'map' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>📖 {t('dragonBook')}</b>
          <small>
            {found}/{DRAGONS.length}
          </small>
        </div>
      </header>
      <div class="book-grid">
        {DRAGONS.map((d) => {
          const prog = p.dragons[d.id];
          return (
            <button class={`card ${prog ? '' : 'unknown'} ${d.legendary ? 'legend' : ''}`} style={{ '--el': ELEMENT_INFO[d.element].color }} onClick={() => prog && setOpen(d.id)} data-testid={`card-${d.id}`}>
              <Px src={dragonUrl(d.id, prog?.tier ?? 'child', { silhouette: !prog, shiny: prog?.showShiny })} size={96} />
              <b>{prog ? d.name : '???'}</b>
              <span class="el-badge">{prog ? ELEMENT_INFO[d.element].icon : '?'}</span>
              {prog && (
                <span class="tier-dots">
                  {TIERS.map((tier) => (
                    <i class={tierIndex(tier) <= tierIndex(prog.tier) ? 'on' : ''} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {open && <DragonDetail id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function DragonDetail({ id, onClose }: { id: DragonId; onClose: () => void }) {
  const p = profile.value!;
  const d = DRAGON_BY_ID[id];
  const prog = p.dragons[id]!;
  const [tier, setTier] = useState<Tier>(prog.tier);
  const known = tierIndex(tier) <= tierIndex(prog.tier);
  const el = ELEMENT_INFO[d.element];
  const stats = statsFor(d, tier);
  const trial = MASTERY_BY_DRAGON[id];
  const trialOpen = trial && isLevelUnlocked(p, trial);
  const hearts = prog.hearts;
  const target = prog.tier === 'child' ? HEARTS_FOR_TEEN : HEARTS_FOR_ADULT;
  return (
    <Modal onClose={onClose} class="detail">
      <div class="detail-top" style={{ '--el': el.color }}>
        <Px src={dragonUrl(id, tier, { silhouette: !known, shiny: prog.showShiny })} size={168} class={known ? 'hop' : ''} />
        <div>
          <h2>{d.name}</h2>
          <p class="el-line">
            {el.icon} {el.label}
            {d.legendary && ' · ★ Legendary'}
          </p>
          <div class="tier-tabs">
            {TIERS.map((x) => (
              <button class={`${x === tier ? 'on' : ''} ${tierIndex(x) <= tierIndex(prog.tier) ? '' : 'locked'}`} onClick={() => setTier(x)}>
                {x === 'child' ? '🥚' : x === 'teen' ? '🐣' : '🐉'}
              </button>
            ))}
          </div>
          {prog.tier !== 'adult' && id !== 'aurora' && (
            <div class="hearts">
              {Array.from({ length: target }, (_, i) => (
                <span class={i < hearts ? 'on' : ''}>♥</span>
              ))}
            </div>
          )}
        </div>
      </div>
      {known ? (
        <>
          <div class="stats">
            {(['strength', 'speed', 'magic', 'size'] as const).map((k) => (
              <div class="stat">
                <span>{k === 'strength' ? '💪' : k === 'speed' ? '💨' : k === 'magic' ? '✨' : '📏'}</span>
                <span class="bar">
                  {Array.from({ length: 5 }, (_, i) => (
                    <i class={i < stats[k] ? 'on' : ''} />
                  ))}
                </span>
              </div>
            ))}
          </div>
          <p>
            <b>Power:</b> {d.power}
          </p>
          <p>
            <b>Favorite snack:</b> {d.snack}
          </p>
          <p>
            <b>Home:</b> {d.home}
          </p>
          <p class="fact">💡 {d.facts[tierIndex(tier)]}</p>
        </>
      ) : (
        <p class="fact">
          ❓ {tier === 'teen' ? `Rescue ${d.name} ${HEARTS_FOR_TEEN} times to see the teen!` : `Collect ${HEARTS_FOR_ADULT} hearts and pass ${d.name}'s trial!`}
        </p>
      )}
      <div class="row-btns">
        <Btn onClick={() => say(d.lines[tierIndex(prog.tier)], true)} label="Talk" class="big">
          💬
        </Btn>
        {trial && id !== 'aurora' && (
          <Btn onClick={() => go({ name: 'level', id: trial.id })} disabled={!trialOpen} label={t('mastery')} class={`big ${trialOpen && !prog.mastery ? 'primary pulse' : ''}`} testId="trial">
            🏛️ {prog.mastery ? '✔' : trialOpen ? t('mastery') : `🔒 ${t('mastery')}`}
          </Btn>
        )}
        {prog.shiny && (
          <Btn onClick={() => updateProfile((pp) => (pp.dragons[id]!.showShiny = !pp.dragons[id]!.showShiny))} label="Shiny" class="big">
            ✨
          </Btn>
        )}
      </div>
    </Modal>
  );
}
