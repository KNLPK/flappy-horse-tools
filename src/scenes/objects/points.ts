import { Depth } from "../../utils/enums";
import type { IExtendedScene } from "../../utils/interfaces";
import { BaseObject } from "./base";

export class Points extends BaseObject {
    private points = 0;
    private highscore = 0;
    private sprites: Phaser.GameObjects.Image[] = [];
    private highscoreSprites: Phaser.GameObjects.Image[] = [];

    constructor(scene: IExtendedScene) {
        super(scene);
        this.init();
    }

    init(): void {
        this.highscore = this.scene.game.registry.get('highscore') || 0;
        this.updateDisplay();
    }

    update(): void { }

    getScore(): number {
        return this.points;
    }

    getHighscore(): number {
        return this.highscore;
    }

    addPoint() {
        this.points += 1;
        this.scene.sound.play("point");

        if (this.points > this.highscore) {
            this.highscore = this.points;
            this.scene.game.registry.set('highscore', this.highscore);
        }

        this.updateDisplay();
    }

    private updateDisplay() {
        this.sprites.forEach(s => s.destroy());
        this.highscoreSprites.forEach(s => s.destroy());
        this.sprites = [];
        this.highscoreSprites = [];

        const xCenter = this.scene.cameras.main.width / 2;

        const scoreStr = this.points.toString();
        for (let i = 0; i < scoreStr.length; i++) {
            const img = this.scene.add.image(xCenter + (i * 25) - ((scoreStr.length - 1) * 12), 80, "numbers", scoreStr[i])
                .setDepth(Depth.Points);
            this.sprites.push(img);
        }

        const hsStr = this.highscore.toString();
        const xRight = this.scene.cameras.main.width - 20;
        for (let i = 0; i < hsStr.length; i++) {
            const img = this.scene.add.image(xRight - ((hsStr.length - 1 - i) * 15), 35, "numbers", hsStr[i])
                .setDepth(Depth.Points).setScale(0.6).setAlpha(0.8);
            this.highscoreSprites.push(img);
        }
    }
}