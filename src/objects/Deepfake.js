// KLETS-GPT's deepfake: a glitchy copy of your own character that walks at you.
export class Deepfake extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, speler) {
    super(scene, x, y, speler.sprite, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 0.5).setDepth(8).setTint(0x7fffff);
    this.body.setSize(12, 36).setOffset(18, 12);
    this.dead = false;
    this.damage = 15;
    this.dir = -1;
    this.play(`${speler.key}-walk`);
    this.glitch = scene.time.addEvent({ delay: 90, loop: true, callback: () => {
      if (!this.active) return;
      this.setAlpha(Math.random() < 0.25 ? 0.35 : 0.9);
      this.setTint(Math.random() < 0.2 ? 0xff2ea0 : 0x7fffff);
    } });
  }

  update(opa) {
    if (this.dead) return;
    const dx = opa.x - this.x;
    if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
    this.setVelocityX(this.dir * 55 * (this.scene.speedScale || 1));
    this.setFlipX(this.dir < 0);
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked && this.body.blocked.down) this.setVelocityY(-230);
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.glitch.remove();
    this.anims.stop();
    this.scene.tweens.add({ targets: this, scaleX: 2, scaleY: 0.05, alpha: 0, duration: 300, onComplete: () => this.destroy() });
  }

  preDestroy() {
    this.glitch?.remove();
    super.preDestroy?.();
  }
}
