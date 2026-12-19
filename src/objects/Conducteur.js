import { VIJANDEN } from '../config.js';
import { popText } from '../text.js';

const CFG = VIJANDEN.conducteur;
const ROEP = ['KAARTJE!', 'U BENT NIET INGECHECKT!', 'DIT IS DE STILTECOUPE!!', 'VERKEERDE KLAS!', 'DAT WORDT 70 EURO!'];

// CONDUCTEUR: strolls along until he spots you, blows his whistle, and then charges at you.
export class Conducteur extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'conducteur', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(13, 28).setOffset(6, 4);
    this.awake = false;
    this.dead = false;
    this.damage = CFG.damage;
    this.dir = -1;
    this.state = 'lopen';
    this.until = 0;
    this.play('conducteur-walk');
    this.anims.pause();
  }

  update(opa) {
    if (this.dead) return;
    const now = this.scene.time.now, scale = this.scene.speedScale || 1;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) { this.awake = true; this.anims.resume(); this.until = now + 500; }
    if (!this.awake) return;
    if (this.state === 'lopen') {
      if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
      this.setFlipX(this.dir > 0);
      this.setVelocityX(this.dir * CFG.speed * scale);
      if (now > this.until && Math.abs(dx) < CFG.fluitAfstand && this.body.blocked.down) {
        this.state = 'fluiten';
        this.until = now + CFG.fluitMs / scale;
        this.anims.stop();
        this.setFrame(4);
        popText(this.scene, this.x, this.y - 40, Phaser.Utils.Array.GetRandom(ROEP), 'black');
      }
    } else if (this.state === 'fluiten') {
      this.setVelocityX(0);
      if (now > this.until) { this.state = 'rennen'; this.until = now + CFG.renMs; this.play('conducteur-walk'); this.anims.timeScale = 2.2; }
    } else {                                             // charging: doesn't turn around halfway
      this.setVelocityX(this.dir * CFG.renSpeed * scale);
      if (now > this.until) { this.state = 'lopen'; this.until = now + CFG.rustMs; this.anims.timeScale = 1; }
    }
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked && this.body.blocked.down) this.setVelocityY(-CFG.hop);
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(5);
    this.scene.tweens.add({ targets: this, alpha: 0, delay: how === 'plat' ? 500 : 250, duration: 300, onComplete: () => this.destroy() });
  }
}
