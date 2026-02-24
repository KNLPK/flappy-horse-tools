import { Scene } from "phaser";
import { GROUND_HEIGHT } from "../utils/constants";
import { Depth } from "../utils/enums";
import type { IExtendedScene } from "../utils/interfaces";
import { createTextContainer } from "../utils/textContainer";
import { getUITextStyles } from "../utils/uiTextStyles";
import { Background } from "./objects/background";
import type { BaseObject } from "./objects/base";
import { Ground } from "./objects/ground";
import { ObjectEntity } from "./objects/object";
import { Pipes } from "./objects/pipes";
import { Points } from "./objects/points";
import { Timer } from "./objects/timer";

export class GameScene extends Scene implements IExtendedScene {
  gameStarted = false;
  gameOver = false;
  isFlickering = false;
  private isTransitioning = false;

  private gameObjects: BaseObject[] = [];
  private objectEntity: ObjectEntity | undefined;
  private timerObject: Timer | undefined;
  private pointsObject: Points | undefined;
  private getReadyImage: Phaser.GameObjects.Image | undefined;
  private instructionsText: Phaser.GameObjects.Text | undefined;
  private cmsButton: Phaser.GameObjects.Zone | undefined;
  private spaceKey: Phaser.Input.Keyboard.Key | undefined;
  private cmsKey: Phaser.Input.Keyboard.Key | undefined;
  private gameOverScoreText: Phaser.GameObjects.Text | undefined;
  private gameOverHighscoreText: Phaser.GameObjects.Text | undefined;
  private instructionsContainer: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super("game");
  }

  create() {
    const uiTextStyles = getUITextStyles();
    const tapToFlapStyle = uiTextStyles.tapToFlap;

    this.gameOver = false;
    this.gameStarted = false;
    this.isFlickering = false;
    this.isTransitioning = false;
    this.gameObjects = [];
    this.spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.cmsKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.C);

    this.matter.world.setBounds(
      0, -50,
      this.cameras.main.width,
      this.cameras.main.height + 50 - GROUND_HEIGHT
    );

    if (!this.game.registry.has('highscore')) {
      this.game.registry.set('highscore', 0);
    }

    this.pointsObject = new Points(this);
    this.objectEntity = new ObjectEntity(this);
    this.timerObject = new Timer(this);

    this.gameObjects.push(
      new Background(this),
      new Ground(this),
      this.objectEntity,
      new Pipes(this, () => this.pointsObject?.addPoint()),
      this.pointsObject,
      this.timerObject
    );

    this.getReadyImage = this.add.image(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2 - 50,
      "h1"
    ).setScale(2).setDepth(Depth.GameOver).setAlpha(0.8);

    this.instructionsText = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2 + 50,
      "TAP TO FLAP",
      {
        fontFamily: tapToFlapStyle.fontFamily,
        fontSize: `${tapToFlapStyle.fontSize}px`,
        fontStyle: tapToFlapStyle.fontStyle,
        color: tapToFlapStyle.textColor,
        stroke: tapToFlapStyle.strokeColor,
        strokeThickness: tapToFlapStyle.strokeThickness,
        letterSpacing: tapToFlapStyle.letterSpacing,
      }
    ).setOrigin(0.5).setDepth(Depth.GameOver);

    this.instructionsContainer = createTextContainer(this, this.instructionsText, tapToFlapStyle);



    // Rounded CMS menu button
    const menuX = 30;
    const menuY = 30;
    const menuWidth = 42;
    const menuHeight = 30;
    const menuRadius = 6;

    const menuBg = this.add.graphics().setDepth(1000);
    menuBg.fillStyle(0x1F7BD8, 1);
    menuBg.lineStyle(2, 0x000000, 1);
    menuBg.fillRoundedRect(
      menuX - menuWidth / 2,
      menuY - menuHeight / 2,
      menuWidth,
      menuHeight,
      menuRadius,
    );
    menuBg.strokeRoundedRect(
      menuX - menuWidth / 2,
      menuY - menuHeight / 2,
      menuWidth,
      menuHeight,
      menuRadius,
    );

    const menuIcon = this.add.graphics().setDepth(1001);
    menuIcon.fillStyle(0xffffff, 1);
    menuIcon.fillRect(menuX - 10, menuY - 7, 20, 3);
    menuIcon.fillRect(menuX - 10, menuY - 1.5, 20, 3);
    menuIcon.fillRect(menuX - 10, menuY + 4, 20, 3);

    this.cmsButton = this.add.zone(menuX, menuY, menuWidth, menuHeight)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .setDepth(1002);

    this.cmsButton.on("pointerdown", () => {
      this.goToCMS();
    });

    this.matter.world.on("collisionstart", () => {
      if (this.gameOver) return;

      this.gameOver = true;
      this.sound.play("hit");
      this.sound.play("die");

      if (this.objectEntity) {
        this.isFlickering = true;
        this.objectEntity.onHit();

        this.time.addEvent({
          delay: 500,
          callback: () => { this.isFlickering = false; }
        });
      }

    // Dark semi-transparent overlay for blur effect
    this.add.rectangle(
      0,
      0,
      this.cameras.main.width,
      this.cameras.main.height,
      0x000000,
      0.5
    ).setOrigin(0).setDepth(Depth.GameOver - 1);

    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    this.add.image(
      centerX,
      centerY - 30,
      "gameover"
    ).setDepth(Depth.GameOver).setScale(1);

    const scoreValue = this.pointsObject?.getScore() ?? 0;
    const highscoreValue = this.pointsObject?.getHighscore() ?? 0;

    const gameOverStatsStyle = uiTextStyles.gameOverStats;

    this.gameOverHighscoreText = this.add.text(
      centerX,
      centerY + 40,
      `Highscore: ${highscoreValue}`,
      {
        fontFamily: gameOverStatsStyle.fontFamily,
        fontSize: `${gameOverStatsStyle.fontSize}px`,
        fontStyle: gameOverStatsStyle.fontStyle,
        color: gameOverStatsStyle.textColor,
        stroke: gameOverStatsStyle.strokeColor,
        strokeThickness: gameOverStatsStyle.strokeThickness,
        letterSpacing: gameOverStatsStyle.letterSpacing,
      }
    ).setOrigin(0.5).setDepth(Depth.GameOver);

    createTextContainer(
      this,
      this.gameOverHighscoreText,
      gameOverStatsStyle,
    );

    this.gameOverScoreText = this.add.text(
      centerX,
      centerY + 65,
      `Score: ${scoreValue}`,
      {
        fontFamily: gameOverStatsStyle.fontFamily,
        fontSize: `${gameOverStatsStyle.fontSize}px`,
        fontStyle: gameOverStatsStyle.fontStyle,
        color: gameOverStatsStyle.textColor,
        stroke: gameOverStatsStyle.strokeColor,
        strokeThickness: gameOverStatsStyle.strokeThickness,
        letterSpacing: gameOverStatsStyle.letterSpacing,
      }
    ).setOrigin(0.5).setDepth(Depth.GameOver);

    createTextContainer(
      this,
      this.gameOverScoreText,
      gameOverStatsStyle,
    );
    });
  }

  update() {
    if (this.isTransitioning) return;

    const isPointerDown = this.input.activePointer.isDown || !!this.spaceKey?.isDown;
    const isCDown = !!this.cmsKey?.isDown;

    if (isCDown && !this.gameStarted) {
      this.goToCMS();
      return;
    }

    if (isPointerDown && !this.gameStarted && !this.gameOver) {
      this.gameStarted = true;

      if (this.getReadyImage) this.getReadyImage.destroy();
      if (this.instructionsText) this.instructionsText.destroy();
      if (this.instructionsContainer) this.instructionsContainer.destroy();
    }

    if (isPointerDown && this.gameOver && !this.isFlickering) {
      this.scene.restart();
      if (this.timerObject) {
        this.timerObject.reset();
      }
    }

    this.gameObjects.forEach((go) => go.update());
  }

  private goToCMS() {
    if (this.isTransitioning) return;

    this.isTransitioning = true;
    this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width,
      this.cameras.main.height,
      0x000000,
      0.55
    ).setDepth(2000);

    this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      "Membuka CMS...",
      { fontSize: "20px", color: "#ffffff", stroke: "#000", strokeThickness: 4 }
    ).setOrigin(0.5).setDepth(2001);

    this.time.delayedCall(220, () => {
      this.scene.start("cms");
    });
  }
}