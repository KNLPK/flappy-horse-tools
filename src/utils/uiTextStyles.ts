export type UITextTarget = "loading" | "tapToFlap" | "timer" | "gameOverStats";

export interface UITextContainerStyle {
  enabled: boolean;
  bgColor: string;
  bgAlpha: number;
  paddingX: number;
  paddingY: number;
  borderColor: string;
  borderThickness: number;
  cornerRadius: number;
}

export interface UITextStyle {
  fontFamily: string;
  fontSize: number;
  textColor: string;
  strokeColor: string;
  strokeThickness: number;
  letterSpacing: number;
  fontStyle: "normal" | "bold";
  container: UITextContainerStyle;
}

export type UITextStylesConfig = Record<UITextTarget, UITextStyle>;

const STORAGE_KEY = "ui_text_styles";

export const defaultUITextStyles: UITextStylesConfig = {
  loading: {
    fontFamily: "Arial Black, sans-serif",
    fontSize: 22,
    textColor: "#FFFFFF",
    strokeColor: "#000000",
    strokeThickness: 4,
    letterSpacing: 0,
    fontStyle: "bold",
    container: {
      enabled: false,
      bgColor: "#000000",
      bgAlpha: 0.35,
      paddingX: 10,
      paddingY: 6,
      borderColor: "#000000",
      borderThickness: 2,
      cornerRadius: 0,
    },
  },
  tapToFlap: {
    fontFamily: "Arial Black, sans-serif",
    fontSize: 24,
    textColor: "#FFFFFF",
    strokeColor: "#000000",
    strokeThickness: 6,
    letterSpacing: 0,
    fontStyle: "bold",
    container: {
      enabled: false,
      bgColor: "#000000",
      bgAlpha: 0.35,
      paddingX: 10,
      paddingY: 6,
      borderColor: "#000000",
      borderThickness: 2,
      cornerRadius: 0,
    },
  },
  timer: {
    fontFamily: "Arial Black, sans-serif",
    fontSize: 20,
    textColor: "#FFFFFF",
    strokeColor: "#000000",
    strokeThickness: 3,
    letterSpacing: 0,
    fontStyle: "bold",
    container: {
      enabled: false,
      bgColor: "#000000",
      bgAlpha: 0.35,
      paddingX: 10,
      paddingY: 6,
      borderColor: "#000000",
      borderThickness: 2,
      cornerRadius: 0,
    },
  },
  gameOverStats: {
    fontFamily: "Arial Black, sans-serif",
    fontSize: 18,
    textColor: "#FFFFFF",
    strokeColor: "#000000",
    strokeThickness: 4,
    letterSpacing: 0,
    fontStyle: "bold",
    container: {
      enabled: false,
      bgColor: "#000000",
      bgAlpha: 0.35,
      paddingX: 10,
      paddingY: 6,
      borderColor: "#000000",
      borderThickness: 2,
      cornerRadius: 0,
    },
  },
};

export function getUITextStyles(): UITextStylesConfig {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return { ...defaultUITextStyles };
  }

  try {
    const parsed = JSON.parse(stored) as Partial<Record<UITextTarget, Partial<UITextStyle>>>;

    return {
      loading: sanitizeStyle(parsed.loading, defaultUITextStyles.loading),
      tapToFlap: sanitizeStyle(parsed.tapToFlap, defaultUITextStyles.tapToFlap),
      timer: sanitizeStyle(parsed.timer, defaultUITextStyles.timer),
      gameOverStats: sanitizeStyle(parsed.gameOverStats, defaultUITextStyles.gameOverStats),
    };
  } catch {
    return { ...defaultUITextStyles };
  }
}

export function setUITextStyles(styles: Partial<Record<UITextTarget, Partial<UITextStyle>>>): void {
  const merged = mergeWithDefaults(styles);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
}

export function resetUITextStyles(): void {
  localStorage.removeItem(STORAGE_KEY);
}

function mergeWithDefaults(styles: Partial<Record<UITextTarget, Partial<UITextStyle>>>): UITextStylesConfig {
  return {
    loading: sanitizeStyle(styles.loading, defaultUITextStyles.loading),
    tapToFlap: sanitizeStyle(styles.tapToFlap, defaultUITextStyles.tapToFlap),
    timer: sanitizeStyle(styles.timer, defaultUITextStyles.timer),
    gameOverStats: sanitizeStyle(styles.gameOverStats, defaultUITextStyles.gameOverStats),
  };
}

function sanitizeStyle(style: Partial<UITextStyle> | undefined, fallback: UITextStyle): UITextStyle {
  const container = sanitizeContainer(style?.container, fallback.container);

  return {
    fontFamily: typeof style?.fontFamily === "string" && style.fontFamily.trim().length > 0
      ? style.fontFamily
      : fallback.fontFamily,
    fontSize: clampNumber(style?.fontSize, 10, 64, fallback.fontSize),
    textColor: sanitizeHex(style?.textColor, fallback.textColor),
    strokeColor: sanitizeHex(style?.strokeColor, fallback.strokeColor),
    strokeThickness: clampNumber(style?.strokeThickness, 0, 12, fallback.strokeThickness),
    letterSpacing: clampNumber(style?.letterSpacing, -2, 10, fallback.letterSpacing),
    fontStyle: style?.fontStyle === "normal" || style?.fontStyle === "bold"
      ? style.fontStyle
      : fallback.fontStyle,
    container,
  };
}

function sanitizeContainer(
  container: Partial<UITextContainerStyle> | undefined,
  fallback: UITextContainerStyle,
): UITextContainerStyle {
  return {
    enabled: typeof container?.enabled === "boolean" ? container.enabled : fallback.enabled,
    bgColor: sanitizeHex(container?.bgColor, fallback.bgColor),
    bgAlpha: clampNumber(container?.bgAlpha, 0, 1, fallback.bgAlpha),
    paddingX: clampNumber(container?.paddingX, 0, 40, fallback.paddingX),
    paddingY: clampNumber(container?.paddingY, 0, 30, fallback.paddingY),
    borderColor: sanitizeHex(container?.borderColor, fallback.borderColor),
    borderThickness: clampNumber(container?.borderThickness, 0, 8, fallback.borderThickness),
    cornerRadius: clampNumber(container?.cornerRadius, 0, 12, fallback.cornerRadius),
  };
}

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;

  const hex = value.trim();
  const isHex = /^#([A-Fa-f0-9]{6})$/.test(hex);
  return isHex ? hex.toUpperCase() : fallback;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}
