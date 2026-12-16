import { useEffect, useRef, useState } from 'preact/hooks';
import { profile } from '../../save/store';
import { WORLDS } from '../../content/worlds';
import { isLevelUnlocked, isWorldUnlocked, totalStars } from '../../core/progression';
import { dragonUrl, hazardUrl, heroUrl, itemUrl, sceneryUrl, trailUrl, trappedUrl } from '../../art/canvas';
import { trailLayout, type Pt } from '../../art/trail';
import type { WorldDef } from '../../content/worlds';
import type { DragonId } from '../../core/types';
import { Btn, Px, Stars } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { levelName, worldName, worldSubtitle } from '../../i18n/content';
import { sfx } from '../../audio/sfx';
import { Coach, tourDue } from '../components/Coach';

export function MapScreen({ world: initial }: { world?: number }) {
  const p = profile.value!;
  // default to the newest unlocked world
  const latest = WORLDS.reduce((acc, _, i) => (isWorldUnlocked(p, i) ? i : acc), 0);
  const [wi, setWi] = useState(initial ?? latest);
  const world = WORLDS[wi];
  const unlocked = isWorldUnlocked(p, wi);
  const done = world.levels.filter((l) => p.levels[l.id]?.rescued).length;
  const [coach, setCoach] = useState(() => tourDue('map') && !p.levels['w1-01']?.rescued);

  return (
    <div class="map-screen" style={{ '--bg': world.theme.bg }}>
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('home')} class="icon" testId="nav-home">
          🏠
        </Btn>
        <div class="title">
          <b>{p.name}</b>
          <small>
            ★ {totalStars(p)} · <Px src={itemUrl('crystal')} size={18} /> {p.wallet}
          </small>
        </div>
        <nav class="map-nav">
          <Btn onClick={() => go({ name: 'book' })} label={t('dragonBook')} testId="nav-book">
            📖
          </Btn>
          <Btn onClick={() => go({ name: 'shop' })} label={t('shop')}>
            <Px src={heroUrl(2, p.heroColor, p.equip)} size={32} />
          </Btn>
        </nav>
      </header>

      <div class="world-tabs">
        {WORLDS.map((w, i) => (
          <button
            class={`world-tab ${i === wi ? 'on' : ''} ${isWorldUnlocked(p, i) ? '' : 'locked'}`}
            onClick={() => {
              sfx('click');
              setWi(i);
            }}
            aria-label={worldName(w.id, w.name)}
          >
            {isWorldUnlocked(p, i) ? w.icon : '🔒'}
          </button>
        ))}
      </div>

      <section class={`world ${unlocked ? '' : 'is-locked'}`} style={{ backgroundImage: `url(${sceneryUrl(world)})` }}>
        <div class="world-head">
          <h2>
            {world.icon} {worldName(world.id, world.name)}
          </h2>
          <span>
            {worldSubtitle(world.id, world.subtitle)} · {done}/{world.levels.length}
          </span>
          <div class="world-dragons">
            {world.dragons.map((d) => (
              <Px src={dragonUrl(d, p.dragons[d]?.tier ?? 'child', { silhouette: !p.dragons[d] })} size={48} />
            ))}
          </div>
        </div>
        {!unlocked && <div class="world-locked">🔒 {t('locked')}</div>}
        <Trail key={world.id} world={world} />
      </section>
      {coach && wi === 0 && (
        <Coach
          tour="map"
          steps={[{ target: '[data-testid=node-w1-01]', text: 'tutMap', until: () => false }]}
          onDone={() => setCoach(false)}
        />
      )}
      <div class="world-arrows">
        <Btn onClick={() => setWi(Math.max(0, wi - 1))} disabled={wi === 0} label={t('back')}>
          ◀
        </Btn>
        <Btn onClick={() => setWi(Math.min(WORLDS.length - 1, wi + 1))} disabled={wi === WORLDS.length - 1} label={t('next')}>
          ▶
        </Btn>
      </div>
    </div>
  );
}

const pos = (p: Pt, w: number, h: number) => ({ left: `${(p.x / w) * 100}%`, top: `${(p.y / h) * 100}%` });

/** The winding trail: terrain picture, traps, dragons and level nodes. */
function Trail({ world }: { world: WorldDef }) {
  const p = profile.value!;
  const ref = useRef<HTMLDivElement>(null);
  const L = trailLayout(world);
  const n = world.levels.length;
  const rescued = (i: number) => !!p.levels[world.levels[i].id]?.rescued;
  const currentIdx = world.levels.findIndex((l, i) => isLevelUnlocked(p, l) && !rescued(i));
  const bossIdx = n - 1;

  // scroll so the level to play next (or the boss) is in view
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('.node.current') ?? ref.current?.querySelector<HTMLElement>('.node.boss');
    el?.scrollIntoView?.({ block: 'center' });
  }, [world.id]);

  // rescued dragons hang out next to the last level where they were saved
  const friends = new Map<number, DragonId>();
  for (const d of world.dragons) {
    if (!p.dragons[d]) continue;
    let at = -1;
    world.levels.forEach((l, i) => l.dragon === d && rescued(i) && i !== bossIdx && (at = i));
    if (at >= 0 && at !== currentIdx) friends.set(at, d);
  }

  return (
    <div ref={ref} class="trail" style={{ aspectRatio: `${L.w} / ${L.h}` }}>
      <img class="trail-bg px" src={trailUrl(world)} alt="" draggable={false} />
      {L.hazards.map((hz, i) =>
        rescued(i) ? null : (
          <img key={`hz${i}`} class="trail-hazard px" style={pos(hz.at, L.w, L.h)} src={hazardUrl(hz.kind, world.theme)} alt="" />
        ),
      )}
      {[...friends].map(([i, d]) => (
        <img
          key={`f${d}`}
          class="trail-dragon friend px"
          style={pos(L.spots[i], L.w, L.h)}
          src={dragonUrl(d, p.dragons[d]!.tier)}
          alt=""
        />
      ))}
      {currentIdx >= 0 && currentIdx !== bossIdx && (
        <div class="trail-dragon trapped" style={pos(L.spots[currentIdx], L.w, L.h)}>
          <span class="help-bubble">!</span>
          <img class="px" src={trappedUrl(world.levels[currentIdx].dragon)} alt="" />
        </div>
      )}
      {!rescued(bossIdx) && (
        <div class="trail-dragon boss-dragon" style={pos(L.spots[bossIdx], L.w, L.h)}>
          {currentIdx === bossIdx && <span class="help-bubble">!</span>}
          <img class="px" src={trappedUrl(world.levels[bossIdx].dragon)} alt="" />
        </div>
      )}
      {world.levels.map((l, i) => {
        const open = isLevelUnlocked(p, l);
        const lp = p.levels[l.id];
        const boss = i === bossIdx;
        const current = i === currentIdx;
        return (
          <button
            key={l.id}
            class={`node ${open ? '' : 'locked'} ${lp?.rescued ? 'done' : ''} ${current ? 'current' : ''} ${boss ? 'boss' : ''}`}
            style={pos(L.nodes[i], L.w, L.h)}
            disabled={!open}
            data-testid={`node-${l.id}`}
            onClick={() => go({ name: 'level', id: l.id })}
            aria-label={`${levelName(l)}${open ? '' : ` (${t('locked')})`}`}
          >
            <span class="num">{open ? (boss ? '👑' : l.debug ? '🐞' : i + 1) : '🔒'}</span>
            {lp?.rescued && <Stars n={lp.stars} size="s" />}
            {current && <Px src={heroUrl(2, p.heroColor, p.equip)} size={40} class="here" />}
          </button>
        );
      })}
    </div>
  );
}
