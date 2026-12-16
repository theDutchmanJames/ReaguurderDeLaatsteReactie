import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel, popText } from '../text.js';

const CFG = VIJANDEN.opiniestuk;
const KOPPEN = [
  'OPINIE: OPA MOET STOPPEN MET MOPPEREN',
  'COLUMN: VLEES IS ZO 2010',
  'OPINIE: DE AUTO IS EIGENLIJK SLECHT',
  'COLUMN: WAAROM IK GEEN KROKET MEER EET',
  'OPINIE: VROEGER WAS NIKS BETER',
  'COLUMN: MOPPEREN IS ONGEZOND',
  'OPINIE: JONGEREN WERKEN HEEL HARD',
];
const BLA = ['BLA BLA BLA', 'NOU EH...', 'VOLGENS MIJ...', 'INTERESSANT!', 'IK VIND...'];

// OPINIESTUK: a fat, slow, smug column. Hits hard and takes four hits
// (a stomp counts as one).
export class Opiniestuk extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'opiniestuk', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(22, 28).setOffset(5, 3);
    this.awake = false;
    this.dead = false;
    this.damage = CFG.damage;
    this.hp = CFG.hp;
    this.dir = -1;
    this.lastHit = 0;
    this.stunUntil = 0;
    this.headline = makeLabel(scene, Phaser.Utils.Array.GetRandom(KOPPEN), {
      bg: COLORS.black, fg: COLORS.white, border: COLORS.black, font: 'font', maxChars: 16,
    }).setDepth(7).setVisible(false);
    this.play('op-walk');
    this.anims.pause();
  }

  update(opa) {
    if (this.dead) return;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) {
      this.awake = true;
      this.anims.resume();
      this.headline.setVisible(true);
    }
    if (this.awake && this.scene.time.now > this.stunUntil) {
      if (Math.abs(dx) > 6) this.dir = Math.sign(dx);
      this.setVelocityX(this.dir * CFG.speed * (this.scene.speedScale || 1));
      this.setFlipX(this.dir > 0);
      if (!this.anims.isPlaying) this.play('op-walk');
      const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
      if (blocked && this.body.blocked.down) this.setVelocityY(-CFG.hop);
    }
    this.headline.setPosition(Math.round(this.x), Math.round(this.y - 46));
  }

  raak(how, dmg) {
    const now = this.scene.time.now;
    if (now - this.lastHit < 250) return false;
    this.lastHit = now;
    this.hp -= dmg;
    if (this.hp <= 0) return true;
    this.anims.stop();
    this.setFrame(4);
    this.stunUntil = now + 350;
    this.setVelocityX(-this.dir * 60);
    popText(this.scene, this.x, this.y - 40, Phaser.Utils.Array.GetRandom(BLA), 'black');
    return false;
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.headline.destroy();
    this.body.enable = false;
    this.anims.stop();
    this.scene.tweens.add({
      targets: this, angle: how === 'plat' ? 0 : (this.flipX ? -90 : 90), scaleY: how === 'plat' ? 0.2 : 1,
      y: this.y - (how === 'plat' ? 0 : 10), alpha: 0, duration: 380, onComplete: () => this.destroy(),
    });
  }

  preDestroy() {
    this.headline?.destroy();
    super.preDestroy?.();
  }
}
