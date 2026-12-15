import Phaser from 'phaser';
import { BoardScene, type BoardConfig } from './BoardScene';
import { TS } from '../art/tiles';
import type { TraceStep } from '../core/interpreter';
import type { WorldState } from '../core/types';

/** Thin wrapper that owns a Phaser game rendering one level board. */
export class Board {
  private game: Phaser.Game;
  private scene: BoardScene;

  private constructor(game: Phaser.Game, scene: BoardScene) {
    this.game = game;
    this.scene = scene;
  }

  static async create(parent: HTMLElement, cfg: BoardConfig): Promise<Board> {
    const scene = new BoardScene();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: cfg.state.w * TS,
      height: cfg.state.h * TS,
      pixelArt: true,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      input: { mouse: { preventDefaultWheel: false }, touch: { capture: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [],
    });
    game.scene.add('board', scene, true, cfg);
    await scene.ready;
    return new Board(game, scene);
  }

  reset(state: WorldState) {
    this.scene.reset(state);
  }

  play(step: TraceStep, dur: number) {
    return this.scene.play(step, dur);
  }

  ghost(trace: TraceStep[], start: WorldState) {
    return this.scene.ghost(trace, start);
  }

  destroy() {
    this.game.destroy(true);
  }
}
