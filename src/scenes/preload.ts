import { Scene } from "phaser";
import { getAssetsConfig } from "../utils/assetsConfig";
import { createTextContainer } from "../utils/textContainer";
import { getUITextStyles } from "../utils/uiTextStyles";

export class PreloadScene extends Scene {
  private nextScene = "cms";
  private readonly nextSceneStorageKey = "flappy_horse_next_scene";

  constructor() { super("preload"); }

  preload() {
    const { width, height } = this.cameras.main;
    const loadingStyle = getUITextStyles().loading;

    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.55);
    const loadingText = this.add.text(width / 2, height / 2, "Loading...", {
      fontFamily: loadingStyle.fontFamily,
      fontSize: `${loadingStyle.fontSize}px`,
      fontStyle: loadingStyle.fontStyle,
      color: loadingStyle.textColor,
      stroke: loadingStyle.strokeColor,
      strokeThickness: loadingStyle.strokeThickness,
      letterSpacing: loadingStyle.letterSpacing,
    }).setOrigin(0.5);

    createTextContainer(this, loadingText, loadingStyle);

    const assets = getAssetsConfig();

    assets.forEach(asset => {
      if (asset.type === "image") {
        this.load.image(asset.key, asset.path);
      } else if (asset.type === "atlas" && asset.atlasData) {
        this.load.atlas(asset.key, asset.path, asset.atlasData);
      } else if (asset.type === "audio") {
        this.load.audio(asset.key, asset.path);
      }
    });
  }

  init(data?: { nextScene?: string }) {
    this.nextScene = data?.nextScene ?? "cms";
  }

  create() {
    const savedNextScene = sessionStorage.getItem(this.nextSceneStorageKey);
    if (savedNextScene) {
      this.nextScene = savedNextScene;
      sessionStorage.removeItem(this.nextSceneStorageKey);
    }

    this.time.delayedCall(180, () => {
      this.scene.start(this.nextScene);
    });
  }
}
