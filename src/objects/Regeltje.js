// A little walking rule (§) that splits off the Brussel boss. Works like a
// walking newspaper (same group, same swat/stomp rules) but smaller and faster.
export class Regeltje extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir) {
    super(scene, x, y, 'regeltje', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(12, 17).setOffset(2, 1);
    this.dead = false;
    this.damage = 10;
    this.dir = dir;
    this.startVX = dir * 90;
    this.play('regeltje');
  }

  // call after adding to the physics group (groups reset velocity)
  launch() {
    this.setVelocity(this.startVX, -200);
    return this;
  }

  update(opa) {
    if (this.dead || !this.body.blocked.down) return;
    const dx = opa.x - this.x;
    if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
    this.setVelocityX(this.dir * 60 * (this.scene.speedScale || 1));
    this.setFlipX(this.dir > 0);
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked) this.setVelocityY(-220);
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.scene.tweens.add({
      targets: this, scaleY: how === 'plat' ? 0.2 : 1, angle: how === 'plat' ? 0 : 180, y: this.y - (how === 'plat' ? 0 : 12),
      alpha: 0, duration: 300, onComplete: () => this.destroy(),
    });
  }
}
