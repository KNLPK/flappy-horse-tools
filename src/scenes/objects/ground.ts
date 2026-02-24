import { GAME_CONFIG, GROUND_HEIGHT } from "../../utils/constants";
import { Depth } from "../../utils/enums";
import type { IExtendedScene } from "../../utils/interfaces";
import { BaseObject } from "./base";

export class Ground extends BaseObject {
  private sprite: Phaser.GameObjects.TileSprite | undefined;

  constructor(scene: IExtendedScene) {
    super(scene);
    this.init();
  }

  init(): void {
    const { width, height } = this.scene.cameras.main;

    this.sprite = this.scene.add
      .tileSprite(
        width / 2,
        height - GROUND_HEIGHT / 2,
        width,
        112,
        "ground"
      )
      .setDepth(Depth.Ground);

    this.scene.matter.add.gameObject(this.sprite, { isStatic: true });
  }

  update(): void {
    if (!this.sprite || this.scene.gameOver) return;
    this.sprite.tilePositionX += GAME_CONFIG.speed;
  }
}