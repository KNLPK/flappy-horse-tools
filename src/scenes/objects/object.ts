import { Depth } from "../../utils/enums";
import type { IExtendedScene } from "../../utils/interfaces";
import { BaseObject } from "./base";

export class ObjectEntity extends BaseObject {
    private idleTimer = 0;
    public sprite: Phaser.Physics.Matter.Sprite | undefined;
    private isPrevPointerDown = false;
    private flapKey: Phaser.Input.Keyboard.Key | undefined;
    private deadTextureKey = "d1";

    constructor(scene: IExtendedScene) {
        super(scene);
        this.init();
    }

    init(): void {
        this.flapKey = this.scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        if (this.scene.textures.exists("d3")) {
            this.deadTextureKey = "d3";
        } else if (this.scene.textures.exists("d2")) {
            this.deadTextureKey = "d2";
        } else if (this.scene.textures.exists("d1")) {
            this.deadTextureKey = "d1";
        } else {
            this.deadTextureKey = "h1";
        }

        this.scene.anims.create({
            key: "fly",
            frames: [{ key: "h1" }, { key: "h2" }, { key: "h3" }],
            frameRate: 10,
            repeat: 0,
        });

        this.scene.anims.create({
            key: "flicker",
            frames: [{ key: "d1" }, { key: "d2" }],
            frameRate: 15,
            repeat: -1,
        });

        this.sprite = this.scene.matter.add
            .sprite(70, 250, "h1")
            .setDepth(Depth.Object)
            .setFixedRotation()
            .setIgnoreGravity(true);
    }

    update(): void {
        if (!this.sprite) return;

        if (this.scene.gameOver) {
            if (this.sprite.y >= 430) {
                this.sprite.setTexture(this.deadTextureKey);
                this.sprite.setAngle(0);
                this.sprite.setVelocity(0, 0);
            }
            return;
        }
        if (!this.scene.gameStarted) {
            this.idleTimer += 0.05;
            this.sprite.y += Math.sin(this.idleTimer) * 0.5;
            return;
        }

        this.sprite.setIgnoreGravity(false);

        const body = this.sprite.body as MatterJS.BodyType;
        const angle = body.velocity.y * 2.5;
        this.sprite.setAngle(Phaser.Math.Clamp(angle, -20, 90));

        const isPointerDown = this.scene.input.activePointer.isDown ||
            !!this.flapKey?.isDown;

        if (isPointerDown && !this.isPrevPointerDown) {
            this.sprite.setVelocityY(-5);
            this.scene.sound.play("wing");
            this.sprite.play("fly");
        }

        this.isPrevPointerDown = isPointerDown;
    }

    public onHit() {
        if (!this.sprite) return;
        this.sprite.play("flicker");
        this.sprite.setVelocity(0, 0);
        this.sprite.setIgnoreGravity(true);

        this.scene.time.addEvent({
            delay: 500,
            callback: () => {
                if (!this.sprite) return;
                this.sprite.anims.stop();
                this.sprite.setIgnoreGravity(false);
            }
        });
    }
}
