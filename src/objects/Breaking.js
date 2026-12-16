import { VIJANDEN } from '../config.js';

const CFG = VIJANDEN.breaking;

// BREAKING news: a banner that races in low and fast. Jump over it (or swat it).
export class Breaking extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir) {
    super(scene, x, y, 'breaking', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(50, 10).setOffset(4, 3);
    this.dir = dir;
    this.dead = false;
    this.damage = CFG.damage;
    this.setFlipX(dir > 0);
    this.play('breaking-fly');
  }

  // Call after adding to a physics group (groups reset velocity and gravity).
  launch() {
    this.body.setAllowGravity(false);
    this.setVelocityX(this.dir * CFG.speed * (this.scene.tempo ?? 1));
    return this;
  }

  update() {
    if (this.dead) return;
    // gone far past the camera? clean up
    const cam = this.scene.cameras.main;
    if (this.x < cam.scrollX - 200 || this.x > cam.scrollX + cam.width + 200) this.destroy();
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.scene.tweens.add({
      targets: this, y: this.y - 30, angle: this.dir * -25, alpha: 0, duration: 350,
      onComplete: () => this.destroy(),
    });
  }
}
