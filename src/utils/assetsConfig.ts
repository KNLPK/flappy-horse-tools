export interface AssetConfig {
    key: string;
    path: string;
    type: "image" | "atlas" | "audio";
    atlasData?: string;
}

const STORAGE_KEY = "flappy_horse_assets";

export const defaultAssets: AssetConfig[] = [
    { key: "background", path: "images/background-day.png", type: "image" },
    { key: "ground", path: "images/base.png", type: "image" },
    { key: "pipe", path: "images/pipe-green.png", type: "image" },
    { key: "gameover", path: "images/gameover.png", type: "image" },
    { key: "h1", path: "images/horse 3.png", type: "image" },
    { key: "h2", path: "images/horse 2.png", type: "image" },
    { key: "h3", path: "images/horse 1.png", type: "image" },
    { key: "d1", path: "images/horse_dead 1.png", type: "image" },
    { key: "d2", path: "images/horse_dead 12.png", type: "image" },
    { key: "numbers", path: "images/numbers.png", type: "atlas", atlasData: "images/numbers.json" },
    { key: "wing", path: "audio/wing.wav", type: "audio" },
    { key: "hit", path: "audio/hit.wav", type: "audio" },
    { key: "die", path: "audio/die.wav", type: "audio" },
    { key: "point", path: "audio/point.wav", type: "audio" },
];

export function getAssetsConfig(): AssetConfig[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultAssets;
}

export function setAssetsConfig(assets: AssetConfig[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
}