import type { IExtendedScene } from "../../utils/interfaces";
import { createTextContainer, updateTextContainer } from "../../utils/textContainer";
import { getUITextStyles } from "../../utils/uiTextStyles";
import { BaseObject } from "./base";

export class Timer extends BaseObject {
  private timer = 0;
  private timerText: Phaser.GameObjects.Text | undefined;
  private timerContainer: Phaser.GameObjects.Graphics | null = null;
  private timerStyle = getUITextStyles().timer;

  constructor(scene: IExtendedScene) {
    super(scene);
    this.init();
  }

  init(): void {
    this.timerStyle = getUITextStyles().timer;

    this.timerText = this.scene.add.text(this.scene.cameras.main.width / 2, 30, "Time: 0.0", {
      fontFamily: this.timerStyle.fontFamily,
      fontSize: `${this.timerStyle.fontSize}px`,
      fontStyle: this.timerStyle.fontStyle,
      color: this.timerStyle.textColor,
      stroke: this.timerStyle.strokeColor,
      strokeThickness: this.timerStyle.strokeThickness,
      letterSpacing: this.timerStyle.letterSpacing,
    }).setOrigin(0.5).setDepth(1000);

    this.timerContainer = createTextContainer(this.scene, this.timerText, this.timerStyle);
  }

  update(): void {
    if (!this.scene.gameStarted || this.scene.gameOver) return;

    this.timer += this.scene.game.loop.delta / 1000; // Increment timer
    if (this.timerText) {
      this.timerText.setText(`Time: ${this.timer.toFixed(1)}`);
      updateTextContainer(this.timerContainer, this.timerText, this.timerStyle);
    }
  }

  reset(): void {
    this.timer = 0;
    if (this.timerText) {
      this.timerText.setText("Time: 0.0");
      updateTextContainer(this.timerContainer, this.timerText, this.timerStyle);
    }
  }

  destroy(): void {
    if (this.timerText) {
      this.timerText.destroy();
    }
    if (this.timerContainer) {
      this.timerContainer.destroy();
    }
  }
}
