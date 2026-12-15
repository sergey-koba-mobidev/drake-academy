import Phaser from 'phaser';
import type { DragonId, Element, EndReason, GameEvent, Tile, WorldState } from '../core/types';
import type { TraceStep } from '../core/interpreter';
import type { Theme } from '../content/worlds';
import type { Equipment } from '../save/schema';
import { DRAGON_BY_ID, ELEMENT_INFO } from '../content/dragons';
import { drawDragon, drawHero, drawTrap } from '../art/sprites';
import { drawItem, drawTile, TS } from '../art/tiles';
import { pixToCanvas } from '../art/canvas';
import type { Pix } from '../art/pix';
import { sfx } from '../audio/sfx';

export interface BoardConfig {
  state: WorldState;
  theme: Theme;
  heroColor: string;
  equip: Equipment;
  dragon: DragonId;
}

const ANIMATED: Tile[] = ['water', 'lava', 'vine', 'fire', 'switch'];
const px = (v: number) => v * TS + TS / 2;

export class BoardScene extends Phaser.Scene {
  cfg!: BoardConfig;
  private tileImgs: Phaser.GameObjects.Image[] = [];
  private tileTypes: Tile[] = [];
  private itemImgs: (Phaser.GameObjects.Image | null)[] = [];
  private hero!: Phaser.GameObjects.Image;
  private heroDir = 1;
  private aura!: Phaser.GameObjects.Graphics;
  private auraColor: number | null = null;
  private trail!: Phaser.GameObjects.Graphics;
  private dragonImg!: Phaser.GameObjects.Image;
  private trapImg!: Phaser.GameObjects.Image;
  private frame = 0;
  private switchOn = false;
  private w = 0;
  ready!: Promise<void>;
  private resolveReady!: () => void;

  constructor() {
    super('board');
    this.ready = new Promise((r) => (this.resolveReady = r));
  }

  init(cfg: BoardConfig) {
    this.cfg = cfg;
  }

  create() {
    this.build(this.cfg.state);
    this.time.addEvent({
      delay: 450,
      loop: true,
      callback: () => {
        this.frame ^= 1;
        this.tileTypes.forEach((t, i) => {
          if (ANIMATED.includes(t)) this.tileImgs[i]?.setTexture(this.tileKey(t, i));
        });
      },
    });
    this.resolveReady();
  }

  update() {
    if (!this.hero || !this.aura) return;
    this.aura.setPosition(this.hero.x, this.hero.y);
  }

  private tex(key: string, make: () => Pix): string {
    if (!this.textures.exists(key)) this.textures.addCanvas(key, pixToCanvas(make()));
    return key;
  }

  private tileKey(t: Tile, i: number): string {
    const x = i % this.w;
    const y = Math.floor(i / this.w);
    // walls mix several obstacle styles, so use a better-spread hash for them
    const variant = t === 'wall' ? (((x * 73856093) ^ (y * 19349663)) >>> 0) % 60 : (x * 7 + y * 13) % 4;
    const frame = t === 'switch' ? (this.switchOn ? 1 : 0) : ANIMATED.includes(t) ? this.frame : 0;
    return this.tex(`tile-${t}-${variant}-${frame}`, () => drawTile(t, this.cfg.theme, variant, frame));
  }

  private heroKey(dir: number) {
    return this.tex(`hero-${dir}`, () => drawHero(dir as 0, this.cfg.heroColor, this.cfg.equip));
  }

  build(state: WorldState) {
    this.children.removeAll(true);
    this.tweens.killAll();
    this.w = state.w;
    this.switchOn = state.switchOn;
    this.tileTypes = state.tiles.slice();
    this.tileImgs = state.tiles.map((t, i) => this.add.image(px(i % state.w), px(Math.floor(i / state.w)), this.tileKey(t, i)));
    this.trail = this.add.graphics();
    this.itemImgs = state.items.map((it, i) => {
      if (!it) return null;
      const img = this.add.image(px(i % state.w), px(Math.floor(i / state.w)), this.tex(`item-${it}`, () => drawItem(it)));
      this.tweens.add({ targets: img, y: img.y - 1.5, duration: 700 + (i % 3) * 100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return img;
    });
    const trapIndex = state.tiles.indexOf('trap');
    const tx = px(trapIndex % state.w);
    const ty = px(Math.floor(trapIndex / state.w));
    const d = this.cfg.dragon;
    this.dragonImg = this.add.image(tx, ty, this.tex(`dragon-${d}`, () => drawDragon(d, 'child', { flip: true })));
    this.tweens.add({ targets: this.dragonImg, y: ty - 1, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.trapImg = this.add.image(tx, ty, this.tex(`trap-${d}`, () => drawTrap(DRAGON_BY_ID[d].trap)));
    this.aura = this.add.graphics();
    this.auraColor = null;
    this.heroDir = state.hero.dir;
    this.hero = this.add.image(px(state.hero.x), px(state.hero.y), this.heroKey(state.hero.dir));
    if (state.status.shield || state.status.lava || state.status.ghost) this.setAura(0xffffff);
  }

  reset(state: WorldState) {
    this.build(state);
  }

  private tween(cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((res) => this.tweens.add({ ...cfg, onComplete: () => res() }));
  }

  private wait(ms: number): Promise<void> {
    return new Promise((res) => this.time.delayedCall(ms, () => res()));
  }

  private puff(x: number, y: number, color: string, n = 8, spread = 10) {
    const c = Phaser.Display.Color.HexStringToColor(color).color;
    for (let i = 0; i < n; i++) {
      const r = this.add.rectangle(x, y, 2, 2, c);
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      this.tweens.add({
        targets: r,
        x: x + Math.cos(a) * spread * (0.6 + Math.random() * 0.6),
        y: y + Math.sin(a) * spread * (0.6 + Math.random() * 0.6),
        alpha: 0,
        duration: 380 + Math.random() * 200,
        onComplete: () => r.destroy(),
      });
    }
  }

  private setAura(color: number) {
    this.auraColor = color;
    this.aura.clear();
    this.aura.lineStyle(1, color, 0.9);
    this.aura.strokeCircle(0, 0, 8);
    this.aura.fillStyle(color, 0.18);
    this.aura.fillCircle(0, 0, 8);
    this.tweens.add({ targets: this.aura, alpha: 0.5, duration: 500, yoyo: true, repeat: -1 });
  }

  private setTile(x: number, y: number, t: Tile) {
    const i = y * this.w + x;
    this.tileTypes[i] = t;
    this.tileImgs[i].setTexture(this.tileKey(t, i));
  }

  private footprint(x: number, y: number) {
    this.trail.fillStyle(0xffffff, 0.35);
    this.trail.fillRect(px(x) - 3, px(y) + 1, 2, 2);
    this.trail.fillRect(px(x) + 1, px(y) - 2, 2, 2);
  }

  /** Animate one interpreter step. `dur` is the base duration in ms. */
  async play(step: TraceStep, dur: number) {
    if (!step.events.length) {
      await this.wait(dur * 0.4);
      return;
    }
    for (const e of step.events) await this.animate(e, dur);
    if (step.end && step.end !== 'rescue') await this.fail(step.end, dur);
  }

  private async animate(e: GameEvent, dur: number) {
    const h = this.hero;
    switch (e.type) {
      case 'move': {
        sfx('step');
        this.footprint(e.from[0], e.from[1]);
        this.tweens.add({ targets: h, scaleY: 0.88, duration: dur / 4, yoyo: true });
        await this.tween({ targets: h, x: px(e.to[0]), y: px(e.to[1]), duration: dur, ease: 'Quad.inOut' });
        break;
      }
      case 'jump': {
        sfx('jump');
        this.footprint(e.from[0], e.from[1]);
        const sx = h.x;
        const sy = h.y;
        const ex = px(e.to[0]);
        const ey = px(e.to[1]);
        const counter = { t: 0 };
        await this.tween({
          targets: counter,
          t: 1,
          duration: dur * 1.4,
          onUpdate: () => {
            h.setPosition(sx + (ex - sx) * counter.t, sy + (ey - sy) * counter.t - Math.sin(Math.PI * counter.t) * 12);
          },
        });
        this.puff(ex, ey + 6, '#ffffff', 5, 6);
        break;
      }
      case 'turn': {
        sfx('turn');
        this.heroDir = e.dir;
        h.setTexture(this.heroKey(e.dir));
        await this.tween({ targets: h, scaleX: { from: 0.6, to: 1 }, duration: dur * 0.6, ease: 'Back.out' });
        break;
      }
      case 'bump': {
        sfx('bump');
        const dx = (px(e.at[0]) - h.x) / 3;
        const dy = (px(e.at[1]) - h.y) / 3;
        h.setTint(0xff8888);
        this.cameras.main.shake(180, 0.01);
        await this.tween({ targets: h, x: h.x + dx, y: h.y + dy, duration: dur / 3, yoyo: true, ease: 'Quad.out' });
        this.time.delayedCall(400, () => h.clearTint());
        break;
      }
      case 'collect': {
        sfx('collect');
        const i = e.at[1] * this.w + e.at[0];
        const img = this.itemImgs[i];
        this.itemImgs[i] = null;
        if (img) {
          this.tweens.killTweensOf(img);
          this.puff(img.x, img.y, e.item === 'crystal' ? '#c77dff' : '#a7f070', 8, 9);
          this.tweens.add({ targets: img, y: img.y - 14, alpha: 0, scale: 1.6, duration: 400, onComplete: () => img.destroy() });
        }
        break;
      }
      case 'transform': {
        const [x, y] = e.at;
        if (e.effect === 'hit') {
          sfx('hit');
          this.tweens.add({ targets: h, x: h.x + (px(x) - h.x) / 4, y: h.y + (px(y) - h.y) / 4, duration: dur / 4, yoyo: true });
          await this.wait(dur / 4);
          this.puff(px(x), px(y), '#c48b4f', 10, 9);
        } else {
          if (e.effect !== 'storm' || e.from === 'gate') sfx('power');
          this.puff(px(x), px(y), ELEMENT_INFO[e.effect].color, 12, 10);
          if (e.effect === 'storm') {
            this.switchOn = true;
            this.tileTypes.forEach((t, i) => t === 'switch' && this.tileImgs[i].setTexture(this.tileKey(t, i)));
          }
        }
        this.setTile(x, y, e.to);
        await this.wait(dur * 0.5);
        break;
      }
      case 'push': {
        sfx('power');
        const [fx, fy] = e.from;
        const [tx, ty] = e.to;
        this.puff(h.x, h.y, ELEMENT_INFO.wind.color, 8, 10);
        this.setTile(fx, fy, 'floor');
        const crate = this.add.image(px(fx), px(fy), this.tileKey('crate', fy * this.w + fx));
        await this.tween({ targets: crate, x: px(tx), y: px(ty), duration: dur, ease: 'Quad.in' });
        if (e.filled) {
          await this.tween({ targets: crate, scale: 0.6, alpha: 0, duration: dur / 2 });
          this.setTile(tx, ty, 'floor');
          this.puff(px(tx), px(ty), '#c48b4f', 8, 8);
        } else this.setTile(tx, ty, 'crate');
        crate.destroy();
        break;
      }
      case 'status': {
        sfx('power');
        const color = ELEMENT_INFO[e.element as Element].color;
        this.puff(h.x, h.y, color, 14, 12);
        this.setAura(Phaser.Display.Color.HexStringToColor(color).color);
        await this.wait(dur * 0.6);
        break;
      }
      case 'fizzle': {
        sfx('fizzle');
        this.puff(h.x, h.y - 8, '#8b8f9c', 6, 6);
        const q = this.add.text(h.x, h.y - 12, '?', { fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', stroke: '#1a1c2c', strokeThickness: 2 }).setOrigin(0.5);
        this.tweens.add({ targets: q, y: q.y - 6, alpha: 0, duration: 900, onComplete: () => q.destroy() });
        await this.wait(dur * 0.7);
        break;
      }
      case 'swoosh': {
        sfx('hit');
        const [fx, fy] = [h.x + [0, 4, 0, -4][this.heroDir], h.y + [-4, 0, 4, 0][this.heroDir]];
        await this.tween({ targets: h, x: fx, y: fy, duration: dur / 4, yoyo: true });
        break;
      }
      case 'rescue': {
        sfx('crack');
        const [x, y] = e.at;
        this.tweens.add({ targets: h, x: h.x + (px(x) - h.x) / 4, y: h.y + (px(y) - h.y) / 4, duration: dur / 4, yoyo: true });
        await this.tween({ targets: this.trapImg, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 3 });
        this.puff(px(x), px(y), '#ffffff', 16, 14);
        this.puff(px(x), px(y), '#ffe14d', 10, 10);
        await this.tween({ targets: this.trapImg, alpha: 0, scale: 1.5, duration: 300 });
        await this.tween({ targets: this.dragonImg, y: this.dragonImg.y - 6, duration: 180, yoyo: true, repeat: 1 });
        break;
      }
    }
  }

  private async fail(end: EndReason, dur: number) {
    const h = this.hero;
    switch (end) {
      case 'fall':
        sfx('fall');
        await this.tween({ targets: h, scale: 0, angle: 360, duration: dur * 2 });
        break;
      case 'splash':
        sfx('splash');
        this.puff(h.x, h.y, '#73c8ff', 14, 12);
        await this.tween({ targets: h, y: h.y + 4, alpha: 0.25, duration: dur * 1.5 });
        break;
      case 'burn':
        sfx('burn');
        h.setTint(0xff4444);
        this.puff(h.x, h.y - 4, '#5a5a5a', 12, 12);
        await this.tween({ targets: h, y: h.y - 8, duration: dur / 2, yoyo: true, ease: 'Quad.out' });
        break;
      case 'hurt':
        sfx('bump');
        h.setTint(0xff6666);
        await this.tween({ targets: h, y: h.y - 8, duration: dur / 2, yoyo: true, ease: 'Quad.out' });
        break;
      case 'dizzy':
        sfx('oops');
        await this.tween({ targets: h, angle: 720, duration: dur * 2 });
        break;
      default:
        break;
    }
  }

  /** Show the right path with a see-through hero (help system). */
  async ghost(trace: TraceStep[], start: WorldState) {
    const g = this.add.image(px(start.hero.x), px(start.hero.y), this.heroKey(start.hero.dir)).setAlpha(0.55).setTint(0xaaddff);
    const dots = this.add.graphics();
    for (const s of trace) {
      if (!s.action) continue;
      const { x, y, dir } = s.state.hero;
      g.setTexture(this.heroKey(dir));
      if (g.x !== px(x) || g.y !== px(y)) {
        dots.fillStyle(0xffe14d, 0.8);
        dots.fillCircle(g.x, g.y, 1.5);
        await this.tween({ targets: g, x: px(x), y: px(y), duration: 260 });
      } else await this.wait(160);
    }
    await this.wait(500);
    await this.tween({ targets: [g, dots], alpha: 0, duration: 600 });
    g.destroy();
    dots.destroy();
  }

  get auraActive() {
    return this.auraColor !== null;
  }
}
