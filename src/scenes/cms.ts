import { Scene } from "phaser";
import "../styles/cms.css";
import { getAssetsConfig, setAssetsConfig, type AssetConfig } from "../utils/assetsConfig";
import {
  getUITextStyles,
  resetUITextStyles,
  setUITextStyles,
  type UITextStylesConfig,
  type UITextTarget,
} from "../utils/uiTextStyles";

type CMSSection = "assets" | "textfield" | "text";

// ============================================================
// DESIGN CONFIGURATION
// ============================================================
const DESIGN = {
  colors: {
    background: 0x5DADE2,
    primary: 0x66BB6A,
    secondary: 0xFF9800,
    white: 0xFFFFFF,
    black: 0x000000,
    lightGray: 0xF1F1F1,
    panelBg: 0xFFFFFF,
    stroke: 0x000000,
    textWhite: "#ffffff",
    textBlack: "#000000",
  },

  fonts: {
    primary: "Arial Black, sans-serif",
  },

  title: {
    fontSize: { compact: "36px", desktop: "44px" },
    yTop: { compact: 34, desktop: 40 },
    yBottom: { compact: 72, desktop: 85 },
    strokeThickness: 8,
  },

  bottomButtons: {
    start: {
      width: { compact: 170, desktop: 200 },
      height: { compact: 48, desktop: 60 },
      yOffset: { compact: 88, desktop: 140 },
      fontSize: { compact: "18px", desktop: "22px" },
      text: "Mulai Game",
    },
    reset: {
      width: { compact: 130, desktop: 150 },
      height: { compact: 34, desktop: 40 },
      yOffset: { compact: 42, desktop: 80 },
      fontSize: { compact: "16px", desktop: "18px" },
      text: "Reset",
    },
  },

  tabs: {
    y: { compact: 114, desktop: 130 },
    width: { compact: 94, desktop: 94 },
    height: { compact: 26, desktop: 28 },
    gap: { compact: 4, desktop: 6 },
    cornerRadius: { compact: 8, desktop: 6 },
    fontSize: { compact: "10px", desktop: "12px" },
    secondRowOffset: 6,
  },

  assets: {
    chooseFilesButton: {
      y: 244,
      width: 140,
      height: 35,
      fontSize: "11.5px",
      text: "Choose Files",
    },
    assetSelectButton: {
      y: 290,
      width: 140,
      height: 35,
      fontSize: "11.5px",
      defaultText: "Choose Asset",
    },
    statusText: {
      y: 316,
      fontSize: "9px",
      strokeThickness: 2,
    },
    uploadButton: {
      y: 348,
      width: 150,
      height: 40,
      fontSize: "16px",
      text: "Upload",
    },
    previewY: 190,
  },

  textField: {
    chooseFileButton: {
      y: 244,
      width: 140,
      height: 35,
      fontSize: "11.5px",
      text: "Choose File",
    },
    selectButton: {
      y: 290,
      width: 140,
      height: 35,
      fontSize: "11.5px",
      defaultText: "Choose TextField",
    },
    statusText: {
      y: 316,
      fontSize: "9px",
      strokeThickness: 2,
    },
    uploadButton: {
      y: 348,
      width: 150,
      height: 40,
      fontSize: "16px",
      text: "Upload",
    },
  },

  typography: {
    panel: {
      xOffset: 85,
      yBase: { compact: 160, desktop: 190 },
      yAdjust: 20,
      width: 160,
      height: 185,
      bgOpacity: 0.95,
      yCenter: 78,
    },
    targetButton: {
      yOffset: 10,
      width: 140,
      height: 28,
      fontSize: "11px",
    },
    fontButton: {
      yOffset: 44,
      width: 140,
      height: 28,
      fontSize: "10px",
    },
    sizeControls: {
      yOffset: 78,
      buttonWidth: 26,
      buttonHeight: 24,
      buttonSpacing: 38,
      fontSize: "10px",
      labelFontSize: "16px",
      min: 10,
      max: 64,
    },
    strokeControls: {
      yOffset: 108,
      buttonWidth: 26,
      buttonHeight: 24,
      buttonSpacing: 38,
      fontSize: "10px",
      labelFontSize: "16px",
      min: 0,
      max: 12,
    },
    colorButton: {
      yOffset: 140,
      width: 140,
      height: 26,
      fontSize: "10px",
    },
    actionButtons: {
      yOffset: 170,
      saveWidth: 68,
      resetWidth: 70,
      height: 24,
      spacing: 38,
      fontSize: "11px",
    },
    preview: {
      yOffset: 200,
      fontSize: "16px",
      strokeThickness: 3,
    },
  },

  loading: {
    bgOpacity: 0.55,
    fontSize: "20px",
    strokeThickness: 4,
  },

  toast: {
    y: 180,
    width: 280,
    height: 34,
    bgOpacity: 0.9,
    fontSize: "12px",
    durationMs: 1800,
  },

  common: {
    borderWidth: 2,
    transitionDelayMs: 220,
    depth: {
      base: 910,
      graphics: 911,
      text: 912,
      tabs: 920,
      tabText: 921,
      tabZone: 922,
      preview: 901,
      loading: 2000,
      loadingText: 2001,
      toast: 2100,
      toastText: 2101,
    },
  },
} as const;


export class CMSScene extends Scene {
  // ============================================================
  // CONSTANTS & CONFIGURATION
  // ============================================================
  private readonly nextSceneStorageKey = "flappy_horse_next_scene";

  private readonly previewMaxWidth = 100;
  private readonly previewMaxHeight = 55;
  private readonly previewMinWidth = 30;
  private readonly previewMinHeight = 18;

  private assetOptions = [
    { key: "background", label: "Background" },
    { key: "ground", label: "Ground" },
    { key: "pipe", label: "Pipe" },
    { key: "h1", label: "Object Frame 1" },
    { key: "h2", label: "Object Frame 2" },
    { key: "h3", label: "Object Frame 3" },
    { key: "d1", label: "Object Hit 1" },
    { key: "d2", label: "Object Hit 2" },
  ];

  private readonly textTargets: Array<{ key: UITextTarget; label: string }> = [
    { key: "loading", label: "Loading..." },
    { key: "tapToFlap", label: "Tap To Flap" },
    { key: "timer", label: "Timer" },
    { key: "gameOverStats", label: "GameOver Stats" },
  ];

  private readonly fontPresets = [
    "Arial Black, sans-serif",
    "Verdana, sans-serif",
    "Tahoma, sans-serif",
    "Trebuchet MS, sans-serif",
    "Impact, sans-serif",
    "Georgia, serif",
    "Times New Roman, serif",
    "Courier New, monospace",
    "Comic Sans MS, cursive",
    "Lucida Console, monospace",
  ];

  private readonly colorPresets = [
    "#FFFFFF", // White
    "#000000", // Black
    "#FF6B6B", // Coral Red
    "#4ECDC4", // Turquoise
    "#FFE66D", // Golden Yellow
    "#95E1D3", // Mint
    "#F38181", // Salmon
    "#AA96DA", // Lavender
    "#FCBAD3", // Light Pink
    "#A8E6CF", // Light Green
  ];

  // ============================================================
  // STATE PROPERTIES
  // ============================================================
  private currentSection: CMSSection = "assets";
  private isUploading = false;
  private isTransitioning = false;
  private isCompactLayout = false;
  private selectedAssetIndex = 0;
  private selectedTextTargetIndex = 0;
  private uiTextStyles: UITextStylesConfig = getUITextStyles();

  // ============================================================
  // UI ELEMENTS REFERENCES
  // ============================================================
  private fileInput: HTMLInputElement | null = null;
  private dropdownText: Phaser.GameObjects.Text | null = null;
  private fileStatusText: Phaser.GameObjects.Text | null = null;
  private previewImage: Phaser.GameObjects.Image | null = null;

  private gameOverInput: HTMLInputElement | null = null;
  private scoreImageInput: HTMLInputElement | null = null;

  private typographyTargetText: Phaser.GameObjects.Text | null = null;
  private typographyFontText: Phaser.GameObjects.Text | null = null;
  private typographySizeText: Phaser.GameObjects.Text | null = null;
  private typographyStrokeText: Phaser.GameObjects.Text | null = null;
  private typographyColorText: Phaser.GameObjects.Text | null = null;
  private typographyPreviewText: Phaser.GameObjects.Text | null = null;

  private loadingOverlay: Phaser.GameObjects.Rectangle | null = null;
  private loadingText: Phaser.GameObjects.Text | null = null;
  private toastOverlay: Phaser.GameObjects.Rectangle | null = null;
  private toastText: Phaser.GameObjects.Text | null = null;
  private toastTimer: Phaser.Time.TimerEvent | null = null;

  private domElements: HTMLElement[] = [];

  // ============================================================
  // HELPER METHODS - UI CREATION
  // ============================================================
  /**
   * @param x
   * @param y
   * @param width
   * @param height
   * @param text
   * @param bgColor
   * @param textColor
   * @param fontSize
   * @param onClick
   * @returns
   */
  private createButton(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    bgColor: number,
    textColor: string,
    fontSize: string = "18px",
    onClick: () => void
  ): Phaser.GameObjects.Rectangle {
    const button = this.add.rectangle(x, y, width, height, bgColor)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);

    this.add.text(x, y, text, {
      fontSize,
      color: textColor,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);

    button.on("pointerdown", onClick);

    return button;
  }

  // ============================================================
  // LIFECYCLE METHODS
  // ============================================================
  constructor() {
    super("cms");
  }

  create(data?: { section?: CMSSection }) {
    this.isTransitioning = false;
    this.uiTextStyles = getUITextStyles();
    this.isCompactLayout = this.cameras.main.width <= 480;
    this.events.once("shutdown", () => this.cleanupDomElements());

    this.currentSection = data?.section ?? "assets";

    this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, DESIGN.colors.background).setOrigin(0);

    const titleTop = this.add.text(
      this.cameras.main.width / 2,
      this.isCompactLayout ? DESIGN.title.yTop.compact : DESIGN.title.yTop.desktop,
      "Asset",
      {
        fontSize: this.isCompactLayout ? DESIGN.title.fontSize.compact : DESIGN.title.fontSize.desktop,
        fontFamily: DESIGN.fonts.primary,
        fontStyle: "bold",
        stroke: DESIGN.colors.textBlack,
        strokeThickness: DESIGN.title.strokeThickness
      }
    ).setOrigin(0.5);
    titleTop.setFill(DESIGN.colors.textWhite);

    const titleBottom = this.add.text(
      this.cameras.main.width / 2,
      this.isCompactLayout ? DESIGN.title.yBottom.compact : DESIGN.title.yBottom.desktop,
      "Manager",
      {
        fontSize: this.isCompactLayout ? DESIGN.title.fontSize.compact : DESIGN.title.fontSize.desktop,
        fontFamily: DESIGN.fonts.primary,
        fontStyle: "bold",
        stroke: DESIGN.colors.textBlack,
        strokeThickness: DESIGN.title.strokeThickness
      }
    ).setOrigin(0.5);
    titleBottom.setFill(DESIGN.colors.textWhite);

    const startButtonWidth = this.isCompactLayout ? DESIGN.bottomButtons.start.width.compact : DESIGN.bottomButtons.start.width.desktop;
    const startButtonHeight = this.isCompactLayout ? DESIGN.bottomButtons.start.height.compact : DESIGN.bottomButtons.start.height.desktop;
    const startButtonY = this.cameras.main.height - (this.isCompactLayout ? DESIGN.bottomButtons.start.yOffset.compact : DESIGN.bottomButtons.start.yOffset.desktop);
    const resetButtonWidth = this.isCompactLayout ? DESIGN.bottomButtons.reset.width.compact : DESIGN.bottomButtons.reset.width.desktop;
    const resetButtonHeight = this.isCompactLayout ? DESIGN.bottomButtons.reset.height.compact : DESIGN.bottomButtons.reset.height.desktop;
    const resetButtonY = this.cameras.main.height - (this.isCompactLayout ? DESIGN.bottomButtons.reset.yOffset.compact : DESIGN.bottomButtons.reset.yOffset.desktop);

    const startButton = this.add.rectangle(this.cameras.main.width / 2, startButtonY, startButtonWidth, startButtonHeight, DESIGN.colors.primary)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);
    this.add.text(this.cameras.main.width / 2, startButtonY, DESIGN.bottomButtons.start.text, {
      fontSize: this.isCompactLayout ? DESIGN.bottomButtons.start.fontSize.compact : DESIGN.bottomButtons.start.fontSize.desktop,
      color: DESIGN.colors.textWhite
    }).setOrigin(0.5);

    startButton.on("pointerdown", () => {
      if (this.isTransitioning) return;

      if (this.isUploading) {
        this.showToast("Upload masih berjalan. Tunggu sampai selesai.");
        return;
      }

      this.isTransitioning = true;
      this.showLoading("Memulai game...");
      this.saveConfig();
      this.isUploading = false;
      this.time.delayedCall(DESIGN.common.transitionDelayMs, () => {
        sessionStorage.setItem(this.nextSceneStorageKey, "game");
        window.location.reload();
      });
    });

    this.createButton(
      this.cameras.main.width / 2,
      resetButtonY,
      resetButtonWidth,
      resetButtonHeight,
      DESIGN.bottomButtons.reset.text,
      DESIGN.colors.secondary,
      DESIGN.colors.textWhite,
      this.isCompactLayout ? DESIGN.bottomButtons.reset.fontSize.compact : DESIGN.bottomButtons.reset.fontSize.desktop,
      () => {
        if (this.isTransitioning) return;

        this.isTransitioning = true;
        this.showLoading("Mereset aset...");
        localStorage.removeItem("flappy_horse_assets");
        this.time.delayedCall(DESIGN.common.transitionDelayMs, () => {
          sessionStorage.setItem(this.nextSceneStorageKey, "cms");
          window.location.reload();
        });
      }
    );

    this.createSectionSwitcher();

    if (this.currentSection === "assets") {
      this.createFileInput();
    } else if (this.currentSection === "textfield") {
      this.createSeparatedAssetUpload();
    } else {
      this.createTypographyControls();
    }

    this.previewImage = this.add.image(this.cameras.main.width / 2, DESIGN.assets.previewY, "").setVisible(false).setDepth(DESIGN.common.depth.preview);
  }

  // ============================================================
  // UI CREATION METHODS - TAB SWITCHER
  // ============================================================
  private createSectionSwitcher() {
    const y = this.isCompactLayout ? DESIGN.tabs.y.compact : DESIGN.tabs.y.desktop;
    const buttonWidth = this.isCompactLayout ? DESIGN.tabs.width.compact : DESIGN.tabs.width.desktop;
    const buttonHeight = this.isCompactLayout ? DESIGN.tabs.height.compact : DESIGN.tabs.height.desktop;
    const gap = this.isCompactLayout ? DESIGN.tabs.gap.compact : DESIGN.tabs.gap.desktop;
    const cornerRadius = this.isCompactLayout ? DESIGN.tabs.cornerRadius.compact : DESIGN.tabs.cornerRadius.desktop;

    const sections: Array<{ key: CMSSection; label: string }> = [
      { key: "assets", label: "Assets" },
      { key: "textfield", label: "TextField" },
      { key: "text", label: "Text" },
    ];

    sections.forEach((section, index) => {
      let x: number;
      let buttonY: number;

      if (this.isCompactLayout) {
        if (section.key === "text") {
          x = this.cameras.main.width / 2;
          buttonY = y + buttonHeight + DESIGN.tabs.secondRowOffset;
        } else {
          const firstRowTotalWidth = buttonWidth * 2 + gap;
          const firstRowLeft = this.cameras.main.width / 2 - firstRowTotalWidth / 2 + buttonWidth / 2;
          x = firstRowLeft + (section.key === "assets" ? 0 : (buttonWidth + gap));
          buttonY = y;
        }
      } else {
        const totalWidth = sections.length * buttonWidth + (sections.length - 1) * gap;
        const leftX = this.cameras.main.width / 2 - totalWidth / 2 + buttonWidth / 2;
        x = leftX + index * (buttonWidth + gap);
        buttonY = y;
      }

      const isActive = this.currentSection === section.key;

      const displayLabel = this.isCompactLayout
        ? (section.key === "assets" ? "Asset" : section.key === "textfield" ? "TextField" : "Text")
        : section.label;

      const buttonGraphics = this.add.graphics().setDepth(DESIGN.common.depth.tabs);
      buttonGraphics.fillStyle(isActive ? DESIGN.colors.primary : DESIGN.colors.white, 1);
      buttonGraphics.lineStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke, 1);
      buttonGraphics.fillRoundedRect(
        x - buttonWidth / 2,
        buttonY - buttonHeight / 2,
        buttonWidth,
        buttonHeight,
        cornerRadius,
      );
      buttonGraphics.strokeRoundedRect(
        x - buttonWidth / 2,
        buttonY - buttonHeight / 2,
        buttonWidth,
        buttonHeight,
        cornerRadius,
      );

      this.add.text(x, buttonY, displayLabel, {
        fontSize: this.isCompactLayout ? DESIGN.tabs.fontSize.compact : DESIGN.tabs.fontSize.desktop,
        color: isActive ? DESIGN.colors.textWhite : DESIGN.colors.textBlack,
        fontFamily: DESIGN.fonts.primary,
      }).setOrigin(0.5).setDepth(DESIGN.common.depth.tabText);

      const buttonHitArea = this.add.zone(x, buttonY, buttonWidth, buttonHeight)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .setDepth(DESIGN.common.depth.tabZone);

      buttonHitArea.on("pointerdown", () => {
        if (this.currentSection === section.key || this.isTransitioning) return;

        this.scene.restart({ section: section.key });
      });
    });
  }

  // ============================================================
  // UI CREATION METHODS - TEXT (TYPOGRAPHY) SECTION
  // ============================================================
  private createTypographyControls() {
    const panelX = this.isCompactLayout
      ? this.cameras.main.width / 2
      : this.cameras.main.width - DESIGN.typography.panel.xOffset;
    const panelY = (this.isCompactLayout ? DESIGN.typography.panel.yBase.compact : DESIGN.typography.panel.yBase.desktop) + DESIGN.typography.panel.yAdjust;

    this.add.rectangle(panelX, panelY + DESIGN.typography.panel.yCenter, DESIGN.typography.panel.width, DESIGN.typography.panel.height, DESIGN.colors.panelBg, DESIGN.typography.panel.bgOpacity)
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.base);

    const targetButton = this.add.rectangle(panelX, panelY + DESIGN.typography.targetButton.yOffset, DESIGN.typography.targetButton.width, DESIGN.typography.targetButton.height, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    this.typographyTargetText = this.add.text(panelX, panelY + DESIGN.typography.targetButton.yOffset, "", {
      fontSize: DESIGN.typography.targetButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);
    targetButton.on("pointerdown", () => {
      this.selectedTextTargetIndex = (this.selectedTextTargetIndex + 1) % this.textTargets.length;
      this.refreshTypographyLabels();
    });

    const fontButton = this.add.rectangle(panelX, panelY + DESIGN.typography.fontButton.yOffset, DESIGN.typography.fontButton.width, DESIGN.typography.fontButton.height, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    this.typographyFontText = this.add.text(panelX, panelY + DESIGN.typography.fontButton.yOffset, "", {
      fontSize: DESIGN.typography.fontButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);
    fontButton.on("pointerdown", () => {
      const target = this.getCurrentTextTarget();
      const current = this.uiTextStyles[target];
      const currentIndex = this.fontPresets.indexOf(current.fontFamily);
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % this.fontPresets.length;
      this.uiTextStyles[target].fontFamily = this.fontPresets[nextIndex];
      this.refreshTypographyLabels();
    });

    const sizeMinusButton = this.add.rectangle(panelX - DESIGN.typography.sizeControls.buttonSpacing, panelY + DESIGN.typography.sizeControls.yOffset, DESIGN.typography.sizeControls.buttonWidth, DESIGN.typography.sizeControls.buttonHeight, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    this.add.text(panelX - DESIGN.typography.sizeControls.buttonSpacing, panelY + DESIGN.typography.sizeControls.yOffset, "-", {
      fontSize: DESIGN.typography.sizeControls.labelFontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);
    sizeMinusButton.on("pointerdown", () => {
      const target = this.getCurrentTextTarget();
      this.uiTextStyles[target].fontSize = Math.max(DESIGN.typography.sizeControls.min, this.uiTextStyles[target].fontSize - 1);
      this.refreshTypographyLabels();
    });

    this.typographySizeText = this.add.text(panelX, panelY + DESIGN.typography.sizeControls.yOffset, "", {
      fontSize: DESIGN.typography.sizeControls.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);

    const sizePlusButton = this.add.rectangle(panelX + DESIGN.typography.sizeControls.buttonSpacing, panelY + DESIGN.typography.sizeControls.yOffset, DESIGN.typography.sizeControls.buttonWidth, DESIGN.typography.sizeControls.buttonHeight, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    this.add.text(panelX + DESIGN.typography.sizeControls.buttonSpacing, panelY + DESIGN.typography.sizeControls.yOffset, "+", {
      fontSize: DESIGN.typography.sizeControls.labelFontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);
    sizePlusButton.on("pointerdown", () => {
      const target = this.getCurrentTextTarget();
      this.uiTextStyles[target].fontSize = Math.min(DESIGN.typography.sizeControls.max, this.uiTextStyles[target].fontSize + 1);
      this.refreshTypographyLabels();
    });

    const strokeMinusButton = this.add.rectangle(panelX - DESIGN.typography.strokeControls.buttonSpacing, panelY + DESIGN.typography.strokeControls.yOffset, DESIGN.typography.strokeControls.buttonWidth, DESIGN.typography.strokeControls.buttonHeight, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    this.add.text(panelX - DESIGN.typography.strokeControls.buttonSpacing, panelY + DESIGN.typography.strokeControls.yOffset, "-", {
      fontSize: DESIGN.typography.strokeControls.labelFontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);
    strokeMinusButton.on("pointerdown", () => {
      const target = this.getCurrentTextTarget();
      this.uiTextStyles[target].strokeThickness = Math.max(DESIGN.typography.strokeControls.min, this.uiTextStyles[target].strokeThickness - 1);
      this.refreshTypographyLabels();
    });

    this.typographyStrokeText = this.add.text(panelX, panelY + DESIGN.typography.strokeControls.yOffset, "", {
      fontSize: DESIGN.typography.strokeControls.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);

    const strokePlusButton = this.add.rectangle(panelX + DESIGN.typography.strokeControls.buttonSpacing, panelY + DESIGN.typography.strokeControls.yOffset, DESIGN.typography.strokeControls.buttonWidth, DESIGN.typography.strokeControls.buttonHeight, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    this.add.text(panelX + DESIGN.typography.strokeControls.buttonSpacing, panelY + DESIGN.typography.strokeControls.yOffset, "+", {
      fontSize: DESIGN.typography.strokeControls.labelFontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);
    strokePlusButton.on("pointerdown", () => {
      const target = this.getCurrentTextTarget();
      this.uiTextStyles[target].strokeThickness = Math.min(DESIGN.typography.strokeControls.max, this.uiTextStyles[target].strokeThickness + 1);
      this.refreshTypographyLabels();
    });

    this.typographyColorText = this.add.text(panelX, panelY + DESIGN.typography.colorButton.yOffset, "", {
      fontSize: DESIGN.typography.colorButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);

    const colorButton = this.add.rectangle(panelX, panelY + DESIGN.typography.colorButton.yOffset, DESIGN.typography.colorButton.width, DESIGN.typography.colorButton.height, DESIGN.colors.lightGray)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke)
      .setDepth(DESIGN.common.depth.graphics);
    colorButton.on("pointerdown", () => {
      const target = this.getCurrentTextTarget();
      const current = this.uiTextStyles[target].textColor;
      const currentIndex = this.colorPresets.indexOf(current);
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % this.colorPresets.length;
      this.uiTextStyles[target].textColor = this.colorPresets[nextIndex];
      this.refreshTypographyLabels();
    });

    this.createButton(
      panelX - DESIGN.typography.actionButtons.spacing,
      panelY + DESIGN.typography.actionButtons.yOffset,
      DESIGN.typography.actionButtons.saveWidth,
      DESIGN.typography.actionButtons.height,
      "Save",
      DESIGN.colors.primary,
      DESIGN.colors.textWhite,
      DESIGN.typography.actionButtons.fontSize,
      () => {
        setUITextStyles(this.uiTextStyles);
        this.showToast("Typography tersimpan.");
      }
    );

    this.createButton(
      panelX + DESIGN.typography.actionButtons.spacing,
      panelY + DESIGN.typography.actionButtons.yOffset,
      DESIGN.typography.actionButtons.resetWidth,
      DESIGN.typography.actionButtons.height,
      "Reset",
      DESIGN.colors.secondary,
      DESIGN.colors.textWhite,
      DESIGN.typography.actionButtons.fontSize,
      () => {
        resetUITextStyles();
        this.uiTextStyles = getUITextStyles();
        this.refreshTypographyLabels();
        this.showToast("Typography direset ke default.");
      }
    );


    this.typographyPreviewText = this.add.text(panelX, panelY + DESIGN.typography.preview.yOffset, "Preview", {
      fontSize: DESIGN.typography.preview.fontSize,
      color: DESIGN.colors.textWhite,
      stroke: DESIGN.colors.textBlack,
      strokeThickness: DESIGN.typography.preview.strokeThickness,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5).setDepth(DESIGN.common.depth.text);

    this.refreshTypographyLabels();
  }

  private getCurrentTextTarget(): UITextTarget {
    return this.textTargets[this.selectedTextTargetIndex].key;
  }

  private refreshTypographyLabels() {
    const targetInfo = this.textTargets[this.selectedTextTargetIndex];
    const style = this.uiTextStyles[targetInfo.key];

    this.typographyTargetText?.setText(`${targetInfo.label}`);

    const activeFont = this.fontPresets.includes(style.fontFamily)
      ? style.fontFamily.split(",")[0]
      : "Custom";
    this.typographyFontText?.setText(`Font: ${activeFont}`);

    this.typographySizeText?.setText(`Size ${style.fontSize}`);
    this.typographyStrokeText?.setText(`Stroke ${style.strokeThickness}`);
    this.typographyColorText?.setText(`Color ${style.textColor}`);

    this.typographyPreviewText?.setStyle({
      fontFamily: style.fontFamily,
      fontSize: `${style.fontSize}px`,
      fontStyle: style.fontStyle,
      color: style.textColor,
      stroke: style.strokeColor,
      strokeThickness: style.strokeThickness,
      letterSpacing: style.letterSpacing,
    });
    this.typographyPreviewText?.setText(targetInfo.label === "Tap To Flap" ? "TAP TO FLAP" : targetInfo.label);
  }

  // ============================================================
  // UI CREATION METHODS - ASSETS SECTION
  // ============================================================
  private createFileInput() {
    this.fileInput = document.createElement("input");
    this.fileInput.type = "file";
    this.fileInput.accept = "image/*";
    this.fileInput.multiple = true;
    this.fileInput.style.position = "absolute";
    this.fileInput.style.left = "-9999px";
    this.fileInput.style.opacity = "0";
    document.body.appendChild(this.fileInput);
    this.domElements.push(this.fileInput);

    const chooseFilesButton = this.add.rectangle(this.cameras.main.width / 2, DESIGN.assets.chooseFilesButton.y, DESIGN.assets.chooseFilesButton.width, DESIGN.assets.chooseFilesButton.height, DESIGN.colors.white)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);

    this.add.text(this.cameras.main.width / 2, DESIGN.assets.chooseFilesButton.y, DESIGN.assets.chooseFilesButton.text, {
      fontSize: DESIGN.assets.chooseFilesButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary
    }).setOrigin(0.5);

    this.fileStatusText = this.add.text(this.cameras.main.width / 2, DESIGN.assets.statusText.y, "Background: no file", {
      fontSize: DESIGN.assets.statusText.fontSize,
      color: DESIGN.colors.textWhite,
      fontFamily: DESIGN.fonts.primary,
      stroke: DESIGN.colors.textBlack,
      strokeThickness: DESIGN.assets.statusText.strokeThickness,
    }).setOrigin(0.5);

    const updateAssetStatus = () => {
      const selectedAsset = this.assetOptions[this.selectedAssetIndex];
      const selectedFile = this.fileInput?.files?.[0];
      const selectedName = selectedFile ? selectedFile.name : "no file";
      this.fileStatusText?.setText(`${selectedAsset.label}: ${selectedName}`);
    };

    chooseFilesButton.on("pointerdown", () => {
      this.fileInput?.click();
    });

    this.fileInput.addEventListener("change", () => {
      updateAssetStatus();
    });

    const assetSelectButton = this.add.rectangle(this.cameras.main.width / 2, DESIGN.assets.assetSelectButton.y, DESIGN.assets.assetSelectButton.width, DESIGN.assets.assetSelectButton.height, DESIGN.colors.white)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);

    this.dropdownText = this.add.text(this.cameras.main.width / 2, DESIGN.assets.assetSelectButton.y, DESIGN.assets.assetSelectButton.defaultText, {
      fontSize: DESIGN.assets.assetSelectButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary
    }).setOrigin(0.5);

    assetSelectButton.on("pointerdown", () => {
      this.selectedAssetIndex = (this.selectedAssetIndex + 1) % this.assetOptions.length;
      const selected = this.assetOptions[this.selectedAssetIndex];
      this.dropdownText?.setText(selected.label);
      updateAssetStatus();
    });

    const uploadButton = this.add.rectangle(this.cameras.main.width / 2, DESIGN.assets.uploadButton.y, DESIGN.assets.uploadButton.width, DESIGN.assets.uploadButton.height, DESIGN.colors.primary)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);

    this.add.text(this.cameras.main.width / 2, DESIGN.assets.uploadButton.y, DESIGN.assets.uploadButton.text, {
      fontSize: DESIGN.assets.uploadButton.fontSize,
      color: DESIGN.colors.textWhite,
      fontFamily: DESIGN.fonts.primary
    }).setOrigin(0.5);

    uploadButton.on("pointerdown", async () => {
      if (this.isTransitioning) return;

      const files = this.fileInput?.files;
      const selectedAsset = this.assetOptions[this.selectedAssetIndex];

      if (files && files.length > 0 && selectedAsset) {
        this.isUploading = true;
        this.showLoading("Mengunggah aset...");
        try {
          for (const file of Array.from(files)) {
            await this.uploadAsset(file, selectedAsset.key);
          }
          this.showLoading("Menyimpan aset...");
          await this.wait(DESIGN.common.transitionDelayMs);
          sessionStorage.setItem(this.nextSceneStorageKey, "cms");
          window.location.reload();
        } catch (error) {
          this.showToast(error instanceof Error ? error.message : "Upload gagal.");
        } finally {
          this.isUploading = false;
          this.hideLoading();
        }
      } else {
        this.showToast("Pilih file dan pilih key!");
      }
    });

  }

  // ============================================================
  // UI CREATION METHODS - TEXTFIELD SECTION
  // ============================================================
  private createSeparatedAssetUpload() {
    const x = this.cameras.main.width / 2;
    let selectedTarget: "gameover" | "point" | null = null;
    let gameOverSelectedName = "no file";
    let pointSelectedName = "no file";

    this.gameOverInput = this.createHiddenInput("image/*", false);
    this.scoreImageInput = this.createHiddenInput("image/*", false);

    const chooseBtn = this.add.rectangle(x, DESIGN.textField.chooseFileButton.y, DESIGN.textField.chooseFileButton.width, DESIGN.textField.chooseFileButton.height, DESIGN.colors.white)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);
    this.add.text(x, DESIGN.textField.chooseFileButton.y, DESIGN.textField.chooseFileButton.text, {
      fontSize: DESIGN.textField.chooseFileButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5);

    const textFieldSelectButton = this.add.rectangle(x, DESIGN.textField.selectButton.y, DESIGN.textField.selectButton.width, DESIGN.textField.selectButton.height, DESIGN.colors.white)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);
    const textFieldSelectText = this.add.text(x, DESIGN.textField.selectButton.y, DESIGN.textField.selectButton.defaultText, {
      fontSize: DESIGN.textField.selectButton.fontSize,
      color: DESIGN.colors.textBlack,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5);

    const statusText = this.add.text(x, DESIGN.textField.statusText.y, "GameOver: no file", {
      fontSize: DESIGN.textField.statusText.fontSize,
      color: DESIGN.colors.textWhite,
      fontFamily: DESIGN.fonts.primary,
      stroke: DESIGN.colors.textBlack,
      strokeThickness: DESIGN.textField.statusText.strokeThickness,
    }).setOrigin(0.5);

    const uploadBtn = this.add.rectangle(x, DESIGN.textField.uploadButton.y, DESIGN.textField.uploadButton.width, DESIGN.textField.uploadButton.height, DESIGN.colors.primary)
      .setInteractive()
      .setStrokeStyle(DESIGN.common.borderWidth, DESIGN.colors.stroke);
    this.add.text(x, DESIGN.textField.uploadButton.y, DESIGN.textField.uploadButton.text, {
      fontSize: DESIGN.textField.uploadButton.fontSize,
      color: DESIGN.colors.textWhite,
      fontFamily: DESIGN.fonts.primary,
    }).setOrigin(0.5);

    const updateTargetUI = () => {
      if (selectedTarget === null) {
        textFieldSelectText.setText("Choose TextField");
        statusText.setText("TextField: no file");
        return;
      }

      if (selectedTarget === "gameover") {
        textFieldSelectText.setText("GameOver");
        statusText.setText(`GameOver: ${gameOverSelectedName}`);
      } else {
        textFieldSelectText.setText("Point");
        statusText.setText(`Point: ${pointSelectedName}`);
      }
    };

    textFieldSelectButton.on("pointerdown", () => {
      if (selectedTarget === null) {
        selectedTarget = "gameover";
      } else if (selectedTarget === "gameover") {
        selectedTarget = "point";
      } else {
        selectedTarget = "gameover";
      }
      updateTargetUI();
    });

    chooseBtn.on("pointerdown", () => {
      if (selectedTarget === null) {
        this.showToast("Pilih TextField dulu (GameOver/Point).");
        return;
      }

      if (selectedTarget === "gameover") {
        this.gameOverInput?.click();
      } else {
        this.scoreImageInput?.click();
      }
    });

    this.gameOverInput.addEventListener("change", () => {
      const file = this.gameOverInput?.files?.[0];
      gameOverSelectedName = file ? file.name : "no file";
      if (selectedTarget === "gameover") {
        updateTargetUI();
      }
    });

    this.scoreImageInput.addEventListener("change", () => {
      const file = this.scoreImageInput?.files?.[0];
      pointSelectedName = file ? file.name : "no file";
      if (selectedTarget === "point") {
        updateTargetUI();
      }
    });

    uploadBtn.on("pointerdown", async () => {
      if (this.isTransitioning) return;

      if (selectedTarget === null) {
        this.showToast("Pilih TextField dulu (GameOver/Point).");
        return;
      }

      const file = selectedTarget === "gameover"
        ? this.gameOverInput?.files?.[0]
        : this.scoreImageInput?.files?.[0];

      if (!file) {
        this.showToast(selectedTarget === "gameover" ? "Pilih file Game Over dulu." : "Pilih file Point dulu.");
        return;
      }

      this.isUploading = true;
      this.showLoading(selectedTarget === "gameover" ? "Upload Game Over..." : "Upload Point...");
      try {
        await this.uploadAsset(file, selectedTarget === "gameover" ? "gameover" : "numbers");
        this.showLoading("Menyimpan aset...");
        await this.wait(DESIGN.common.transitionDelayMs);
        sessionStorage.setItem(this.nextSceneStorageKey, "cms");
        window.location.reload();
      } catch (error) {
        this.showToast(error instanceof Error ? error.message : (selectedTarget === "gameover" ? "Upload Game Over gagal." : "Upload Point gagal."));
      } finally {
        this.isUploading = false;
        this.hideLoading();
      }
    });

    updateTargetUI();
  }

  // ============================================================
  // HELPER METHODS
  // ============================================================
  private createHiddenInput(accept: string, multiple: boolean): HTMLInputElement {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = multiple;
    input.style.position = "absolute";
    input.style.left = "-9999px";
    input.style.opacity = "0";
    document.body.appendChild(input);
    this.domElements.push(input);
    return input;
  }

  private uploadAsset(file: File, key: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onerror = () => {
        reject(new Error("Gagal membaca file upload."));
      };

      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;

        const assets = getAssetsConfig();
        const existing = assets.find((a: AssetConfig) => a.key === key);

        if (existing) {
          existing.path = dataUrl;
        } else {
          assets.push({ key, path: dataUrl, type: "image" });
        }

        setAssetsConfig(assets);

        if (this.previewImage) {
          if (this.textures.exists(key)) {
            this.textures.remove(key);
          }

          this.load.off("complete");
          this.load.off("loaderror");
          this.load.image(key, dataUrl);
          this.load.once("complete", () => {
            if (this.previewImage) {
              this.previewImage.setTexture(key).setVisible(true);
              this.fitPreviewToBounds(key);
            }
            resolve();
          });
          this.load.once("loaderror", () => {
            reject(new Error("Gagal memuat asset ke preview."));
          });
          this.load.start();
          return;
        }
        resolve();
      };
      reader.readAsDataURL(file);
    });
  }

  private fitPreviewToBounds(textureKey: string) {
    if (!this.previewImage) return;

    const texture = this.textures.get(textureKey);
    const source = texture?.getSourceImage() as { width?: number; height?: number } | undefined;
    const sourceWidth = source?.width ?? this.previewImage.width;
    const sourceHeight = source?.height ?? this.previewImage.height;

    if (!sourceWidth || !sourceHeight) return;

    const maxScale = Math.min(this.previewMaxWidth / sourceWidth, this.previewMaxHeight / sourceHeight);
    const minScale = Math.max(this.previewMinWidth / sourceWidth, this.previewMinHeight / sourceHeight);
    const scale = Math.max(Math.min(maxScale, 1), Math.min(minScale, maxScale));

    this.previewImage.setDisplaySize(sourceWidth * scale, sourceHeight * scale);
  }

  // ============================================================
  // LOADING & STATE MANAGEMENT
  // ============================================================
  private showToast(message: string, durationMs = DESIGN.toast.durationMs) {
    this.toastOverlay?.destroy();
    this.toastText?.destroy();
    this.toastTimer?.destroy();

    const toastY = this.isCompactLayout ? DESIGN.toast.y + 10 : DESIGN.toast.y;

    this.toastOverlay = this.add.rectangle(
      this.cameras.main.width / 2,
      toastY,
      DESIGN.toast.width,
      DESIGN.toast.height,
      DESIGN.colors.black,
      DESIGN.toast.bgOpacity,
    ).setDepth(DESIGN.common.depth.toast);

    this.toastText = this.add.text(
      this.cameras.main.width / 2,
      toastY,
      message,
      {
        fontSize: DESIGN.toast.fontSize,
        color: DESIGN.colors.textWhite,
        fontFamily: DESIGN.fonts.primary,
      },
    ).setOrigin(0.5).setDepth(DESIGN.common.depth.toastText);

    this.toastTimer = this.time.delayedCall(durationMs, () => {
      this.toastOverlay?.destroy();
      this.toastText?.destroy();
      this.toastOverlay = null;
      this.toastText = null;
      this.toastTimer = null;
    });
  }

  private showLoading(message: string) {
    this.hideLoading();

    this.loadingOverlay = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width,
      this.cameras.main.height,
      DESIGN.colors.black,
      DESIGN.loading.bgOpacity
    ).setDepth(DESIGN.common.depth.loading);

    this.loadingText = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      message,
      {
        fontSize: DESIGN.loading.fontSize,
        color: DESIGN.colors.textWhite,
        stroke: DESIGN.colors.textBlack,
        strokeThickness: DESIGN.loading.strokeThickness
      }
    ).setOrigin(0.5).setDepth(DESIGN.common.depth.loadingText);
  }

  private hideLoading() {
    this.loadingOverlay?.destroy();
    this.loadingText?.destroy();
    this.loadingOverlay = null;
    this.loadingText = null;
  }

  private wait(ms: number) {
    return new Promise<void>((resolve) => {
      this.time.delayedCall(ms, () => resolve());
    });
  }

  // ============================================================
  // CLEANUP METHODS
  // ============================================================
  private saveConfig() {
    this.cleanupDomElements();
  }

  private cleanupDomElements() {
    this.hideLoading();
    this.toastOverlay?.destroy();
    this.toastText?.destroy();
    this.toastTimer?.destroy();
    this.toastOverlay = null;
    this.toastText = null;
    this.toastTimer = null;

    this.domElements.forEach(el => {
      if (document.body.contains(el)) {
        document.body.removeChild(el);
      }
    });
    this.domElements = [];
    this.fileInput = null;
    this.previewImage = null;
    this.isTransitioning = false;
  }
}
