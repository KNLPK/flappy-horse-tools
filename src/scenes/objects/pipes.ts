import { GAME_CONFIG } from "../../utils/constants";
import { Depth } from "../../utils/enums";
import type { IExtendedScene } from "../../utils/interfaces";
import { BaseObject } from "./base";

export class Pipes extends BaseObject {
  private pipes: Phaser.Physics.Matter.Sprite[][] = [];
  private onPointEarn: () => void;
  private spawnTimer: Phaser.Time.TimerEvent | undefined;

  constructor(scene: IExtendedScene, onPointEarn: () => void) {
    super(scene);
    this.onPointEarn = onPointEarn;
    this.init();
  }

  init(): void {
    this.spawnTimer = this.scene.time.addEvent({
      delay: 1800,
      callback: this.addPipes,
      callbackScope: this,
      loop: true
    });
  }

  private addPipes() {
    if (this.scene.gameOver || !this.scene.gameStarted) return;

    const x = 350;
    const pipeY = Phaser.Math.Between(150, 350);
    const gap = 140;

    const bot = this.scene.matter.add.sprite(x, pipeY + 160 + (gap / 2), "pipe")
      .setStatic(true).setDepth(Depth.Pipe);

    const top = this.scene.matter.add.sprite(x, pipeY - 160 - (gap / 2), "pipe")
      .setStatic(true).setDepth(Depth.Pipe).setFlipY(true);

    this.pipes.push([top, bot]);
  }

  update(): void {
    if (this.scene.gameOver && this.spawnTimer) {
      this.spawnTimer.remove();
      this.spawnTimer = undefined;
      return;
    }

    if (!this.scene.gameStarted || this.scene.gameOver) return;

    this.pipes.forEach((pair, index) => {
      pair.forEach(p => p.x -= GAME_CONFIG.speed);

      if (pair[0].x < 70 && !pair[0].getData('passed')) {
        pair[0].setData('passed', true);
        this.onPointEarn();
      }

      if (pair[0].x < -100) {
        pair.forEach(p => p.destroy());
        this.pipes.splice(index, 1);
      }
    });
  }
}