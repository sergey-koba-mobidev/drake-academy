import { useState } from 'preact/hooks';
import { profile, updateProfile } from '../../save/store';
import { HERO_COLORS, type Slot } from '../../save/schema';
import { SHOP, SLOTS, type ShopItem } from '../../content/shop';
import { heroUrl, itemIconUrl, itemUrl } from '../../art/canvas';
import { Btn, Px } from '../components/common';
import { go } from '../router';
import { t } from '../../i18n';
import { itemName } from '../../i18n/content';
import { say } from '../../audio/voice';
import { sfx } from '../../audio/sfx';

export function ShopScreen() {
  const p = profile.value!;
  const [slot, setSlot] = useState<Slot>('head');
  const [dir, setDir] = useState<0 | 1 | 2 | 3>(2);
  const [trying, setTrying] = useState<ShopItem | null>(null);
  const preview = trying ? { ...p.equip, [trying.slot]: trying.id } : p.equip;

  const tap = (it: ShopItem) => {
    sfx('click');
    const name = itemName(it.id, it.name);
    if (p.owned.includes(it.id)) {
      setTrying(null);
      updateProfile((x) => {
        if (x.equip[it.slot] === it.id) delete x.equip[it.slot];
        else x.equip[it.slot] = it.id;
      });
      return;
    }
    setTrying(it);
    say(p.wallet >= it.price ? `${name}. ${t('buyFor', { n: it.price })}` : t('needMore', { n: it.price - p.wallet }), true);
  };

  const buy = (it: ShopItem) => {
    if (p.wallet < it.price) return;
    updateProfile((x) => {
      x.wallet -= it.price;
      x.owned.push(it.id);
      x.equip[it.slot] = it.id;
    });
    setTrying(null);
    sfx('medal');
    say(t('bought', { item: itemName(it.id, it.name) }), true);
  };

  return (
    <div class="shop-screen">
      <header class="topbar">
        <Btn onClick={() => go({ name: 'home' })} label={t('back')} class="icon">
          ⬅
        </Btn>
        <div class="title">
          <b>🛡️ {t('shop')}</b>
        </div>
        <div class="wallet big" data-testid="shop-wallet" aria-label={t('wallet')}>
          <Px src={itemUrl('crystal')} size={28} /> {p.wallet}
        </div>
      </header>
      <div class="shop-main">
        <div class="mirror">
          <button class="turn" onClick={() => setDir(((dir + 1) % 4) as 0)} aria-label="turn">
            <Px src={heroUrl(dir, p.heroColor, preview)} size={200} />
          </button>
          {trying && (
            <div class="try-bar">
              <Btn onClick={() => buy(trying)} disabled={p.wallet < trying.price} class={`big ${p.wallet >= trying.price ? 'primary pulse' : ''}`} testId="buy">
                <Px src={itemUrl('crystal')} size={22} /> {t('buyFor', { n: trying.price })}
              </Btn>
              <Btn onClick={() => setTrying(null)} label={t('back')} class="big">
                ✖
              </Btn>
            </div>
          )}
          <div class="swatches" aria-label={t('heroColor')}>
            {HERO_COLORS.map((c) => (
              <button class={`swatch ${c === p.heroColor ? 'on' : ''}`} style={{ background: c }} onClick={() => updateProfile((x) => (x.heroColor = c))} aria-label={c} />
            ))}
          </div>
        </div>
        <div class="shop-side">
          <div class="slot-tabs">
            {SLOTS.map((s) => (
              <button class={`slot-tab ${s.id === slot ? 'on' : ''}`} onClick={() => setSlot(s.id)} aria-label={t(`slot_${s.id}`)}>
                {s.icon}
              </button>
            ))}
          </div>
          <h3>{t(`slot_${slot}`)}</h3>
          <div class="shop-grid">
            {SHOP.filter((it) => it.slot === slot).map((it) => {
              const owned = p.owned.includes(it.id);
              const worn = p.equip[it.slot] === it.id;
              const afford = p.wallet >= it.price;
              return (
                <button
                  class={`shop-item ${owned ? 'owned' : ''} ${worn ? 'worn' : ''} ${!owned && !afford ? 'pricey' : ''} ${trying?.id === it.id ? 'trying' : ''}`}
                  onClick={() => tap(it)}
                  data-testid={`item-${it.id}`}
                >
                  <Px src={itemIconUrl(it.id)} size={64} />
                  <b>{itemName(it.id, it.name)}</b>
                  <small>
                    {worn ? `✔ ${t('takeOff')}` : owned ? t('wear') : (
                      <>
                        <Px src={itemUrl('crystal')} size={16} /> {it.price}
                      </>
                    )}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
