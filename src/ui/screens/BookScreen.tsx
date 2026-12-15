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
import { t, type StringKey } from '../../i18n';
import { dragonFact, dragonHome, dragonLine, dragonName, dragonPower, dragonSnack, elementLabel } from '../../i18n/content';
import type { Profile } from '../../save/schema';

const tierIndex = (x: Tier) => TIERS.indexOf(x);
const FORM_KEY: Record<Tier, StringKey> = { child: 'formChild', teen: 'formTeen', adult: 'formAdult' };
const FORM_ICON: Record<Tier, string> = { child: '🐣', teen: '🐲', adult: '🐉' };

/** Has this profile discovered this form of the dragon? */
export const formFound = (p: Profile, id: DragonId, tier: Tier) => {
  const prog = p.dragons[id];
  return !!prog && tierIndex(tier) <= tierIndex(prog.tier);
};

export const formsFound = (p: Profile) =>
  DRAGONS.reduce((a, d) => a + TIERS.filter((x) => formFound(p, d.id, x)).length, 0);

export function BookScreen({ dragon }: { dragon?: DragonId }) {
  const p = profile.value!;
  const [open, setOpen] = useState<{ id: DragonId; tier: Tier } | null>(
    dragon && p.dragons[dragon] ? { id: dragon, tier: p.dragons[dragon]!.tier } : null,
  );
  return (
    <div class="book-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>📖 {t('dragonBook')}</b>
          <small>{t('formsFound', { n: formsFound(p), total: DRAGONS.length * 3 })}</small>
        </div>
      </header>
      <div class="book-grid">
        {DRAGONS.map((d) => {
          const prog = p.dragons[d.id];
          return (
            <section class={`family ${d.legendary ? 'legend' : ''}`} style={{ '--el': ELEMENT_INFO[d.element].color }}>
              <h3>
                <span>{prog ? ELEMENT_INFO[d.element].icon : '❔'}</span> {prog ? dragonName(d) : '???'}
              </h3>
              <div class="forms">
                {TIERS.map((tier) => {
                  const found = formFound(p, d.id, tier);
                  return (
                    <button
                      class={`card ${found ? '' : 'unknown'}`}
                      onClick={() => (found ? setOpen({ id: d.id, tier }) : say(hint(p, d.id, tier), true))}
                      data-testid={`card-${d.id}-${tier}`}
                    >
                      <Px src={dragonUrl(d.id, tier, { silhouette: !found, shiny: found && prog?.showShiny })} size={tier === 'child' ? 72 : tier === 'teen' ? 84 : 96} />
                      <small>
                        {FORM_ICON[tier]} {t(FORM_KEY[tier])}
                      </small>
                      {!found && prog && <HeartsLine p={p} id={d.id} tier={tier} />}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {open && <DragonDetail id={open.id} tier={open.tier} onClose={() => setOpen(null)} onTier={(tier) => setOpen({ id: open.id, tier })} />}
    </div>
  );
}

function hint(p: Profile, id: DragonId, tier: Tier): string {
  const d = DRAGON_BY_ID[id];
  if (!p.dragons[id]) return t('unlockChild');
  if (tier === 'teen') return t('unlockTeen', { name: dragonName(d), n: HEARTS_FOR_TEEN });
  return t('unlockAdult', { name: dragonName(d), n: HEARTS_FOR_ADULT });
}

function HeartsLine({ p, id, tier }: { p: Profile; id: DragonId; tier: Tier }) {
  if (id === 'aurora') return null;
  const hearts = p.dragons[id]!.hearts;
  const target = tier === 'teen' ? HEARTS_FOR_TEEN : HEARTS_FOR_ADULT;
  return (
    <span class="mini-hearts">
      ♥ {Math.min(hearts, target)}/{target}
      {tier === 'adult' && (p.dragons[id]!.mastery ? ' 🏛️✔' : ' 🏛️')}
    </span>
  );
}

function DragonDetail({ id, tier, onClose, onTier }: { id: DragonId; tier: Tier; onClose: () => void; onTier: (t: Tier) => void }) {
  const p = profile.value!;
  const d = DRAGON_BY_ID[id];
  const prog = p.dragons[id]!;
  const el = ELEMENT_INFO[d.element];
  const stats = statsFor(d, tier);
  const trial = MASTERY_BY_DRAGON[id];
  const trialOpen = trial && isLevelUnlocked(p, trial);
  const ti = tierIndex(tier);
  const prev = TIERS[ti - 1];
  const next = TIERS[ti + 1];
  return (
    <Modal onClose={onClose} class="detail">
      <div class="detail-top" style={{ '--el': el.color }}>
        <Px src={dragonUrl(id, tier, { shiny: prog.showShiny })} size={168} class="hop" />
        <div>
          <h2>{dragonName(d)}</h2>
          <p class="el-line">
            {FORM_ICON[tier]} {t(FORM_KEY[tier])} · {el.icon} {elementLabel(d.element)}
            {d.legendary && ` · ★ ${t('legendary')}`}
          </p>
          <div class="tier-tabs">
            <button disabled={!prev} onClick={() => prev && onTier(prev)} aria-label="previous form">
              ◀
            </button>
            <button disabled={!next || !formFound(p, id, next)} onClick={() => next && onTier(next)} aria-label="next form">
              ▶
            </button>
          </div>
        </div>
      </div>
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
        <b>{t('power')}:</b> {dragonPower(d)}
      </p>
      <p>
        <b>{t('snack')}:</b> {dragonSnack(d)}
      </p>
      <p>
        <b>{t('homeLabel')}:</b> {dragonHome(d)}
      </p>
      <p class="fact">💡 {dragonFact(d, ti)}</p>
      <div class="row-btns">
        <Btn onClick={() => say(dragonLine(d, ti), true)} label={t('talk')} class="big">
          💬
        </Btn>
        {trial && id !== 'aurora' && (
          <Btn onClick={() => go({ name: 'level', id: trial.id })} disabled={!trialOpen} label={t('mastery')} class={`big ${trialOpen && !prog.mastery ? 'primary pulse' : ''}`} testId="trial">
            🏛️ {prog.mastery ? '✔' : trialOpen ? t('mastery') : `🔒 ${t('mastery')}`}
          </Btn>
        )}
        {prog.shiny && (
          <Btn onClick={() => updateProfile((pp) => (pp.dragons[id]!.showShiny = !pp.dragons[id]!.showShiny))} label={t('shinyToggle')} class="big">
            ✨
          </Btn>
        )}
      </div>
    </Modal>
  );
}
