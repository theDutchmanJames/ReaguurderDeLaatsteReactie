// A tiny "UPDATE" paper sent out by a liveblog. Works like a walking
// newspaper (same group, same swat/stomp rules) but small and quick.
export class Updateje extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir) {
    super(scene, x, y, 'updateje', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(9, 11).setOffset(2, 1);
    this.dead = false;
    this.damage = 8;
    this.dir = dir;
    this.startVX = dir * 70;
    this.play('upd-walk');
  }

  // call after adding to the physics group (groups reset velocity)
  launch() {
    this.setVelocity(this.startVX, -160);
    return this;
  }

  update(opa) {
    if (this.dead || !this.body.blocked.down) return;
    const dx = opa.x - this.x;
    if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
    this.setVelocityX(this.dir * 55 * (this.scene.speedScale || 1));
    this.setFlipX(this.dir > 0);
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked) this.setVelocityY(-200);
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.scene.tweens.add({
      targets: this, scaleY: how === 'plat' ? 0.2 : 1, angle: how === 'plat' ? 0 : 180, y: this.y - (how === 'plat' ? 0 : 10),
      alpha: 0, duration: 250, onComplete: () => this.destroy(),
    });
  }
}
