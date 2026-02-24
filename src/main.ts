import Phaser from "phaser";
import { CMSScene } from "./scenes/cms";
import { GameScene } from "./scenes/game";
import { PreloadScene } from "./scenes/preload";
import "./style.css";
import { GAME_CONFIG } from "./utils/constants";

sessionStorage.removeItem("flappy_horse_highscore");

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "app",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_CONFIG.width,
    height: GAME_CONFIG.height,
  },
  physics: {
    default: "matter",
    matter: {
      gravity: { x: 0, y: 1 },
      debug: false,
    },
  },
  scene: [PreloadScene, GameScene, CMSScene],
});
