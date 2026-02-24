import type { Scene } from "phaser";
import type { UITextStyle } from "./uiTextStyles";

export function createTextContainer(
  scene: Scene,
  text: Phaser.GameObjects.Text,
  style: UITextStyle,
  depthOffset = -1,
): Phaser.GameObjects.Graphics | null {
  if (!style.container.enabled) return null;

  const graphics = scene.add.graphics();
  graphics.setDepth(text.depth + depthOffset);
  updateTextContainer(graphics, text, style);
  return graphics;
}

export function updateTextContainer(
  graphics: Phaser.GameObjects.Graphics | null | undefined,
  text: Phaser.GameObjects.Text | null | undefined,
  style: UITextStyle,
): void {
  if (!graphics || !text) return;

  graphics.clear();

  if (!style.container.enabled) return;

  const bounds = text.getBounds();
  const {
    paddingX,
    paddingY,
    bgColor,
    bgAlpha,
    borderColor,
    borderThickness,
    cornerRadius,
  } = style.container;
  const width = bounds.width + paddingX * 2;
  const height = bounds.height + paddingY * 2;
  const x = bounds.centerX - width / 2;
  const y = bounds.centerY - height / 2;
  const radius = cornerRadius;

  graphics.fillStyle(parseHexColor(bgColor), bgAlpha);
  graphics.fillRoundedRect(x, y, width, height, radius);

  if (borderThickness > 0) {
    graphics.lineStyle(borderThickness, parseHexColor(borderColor), 1);
    graphics.strokeRoundedRect(x, y, width, height, radius);
  }
}

function parseHexColor(color: string): number {
  const hex = color.trim().replace(/^#/, "");
  return Number.parseInt(hex, 16);
}
