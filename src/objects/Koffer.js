import { VIJANDEN } from '../config.js';

const CFG = VIJANDEN.koffer;

// ROLKOFFER: somebody let go of it. Races along the train and bounces off everything.
export class Koffer extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'koffer', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(14, 18).setOffset(3, 6);
    this.awake = false;
    this.dead = false;
    this.damage = CFG.damage;
    this.dir = -1;
    this.turned = 0;
    this.play('koffer-rol');
    this.anims.pause();
  }

  update(opa) {
    if (this.dead) return;
    const dx = opa.x - this.x, now = this.scene.time.now;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) { this.awake = true; this.anims.resume(); this.dir = Math.sign(dx) || -1; }
    if (!this.awake) return;
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked && now - this.turned > 200) { this.dir *= -1; this.turned = now; }
    this.setVelocityX(this.dir * CFG.speed * (this.scene.speedScale || 1));
    this.setFlipX(this.dir > 0);
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(2);
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 450, duration: 300, onComplete: () => this.destroy() });
  }
}
