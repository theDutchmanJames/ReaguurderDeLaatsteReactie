import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel } from '../text.js';

const CFG = VIJANDEN.wappie;
const ZINNEN = [
  'HET IS DE 5G!', 'DOE JE EIGEN RESEARCH!', 'IK HEB ZELF ONDERZOEK GEDAAN!', 'WAKKER WORDEN, SCHAAP!',
  'ZOEK HET MAAR OP!', 'VOLG HET GELD!', 'DAT HOOR JE NIET IN HET NIEUWS!', 'MIJN NEEF KENT IEMAND DIE...',
  'DE VOGELS ZIJN OOK NEP!', 'HET STAAT OP EEN FILMPJE!',
];
const BIJ_MAST = ['STRALING!! STRALING!!', 'DE MAST PRAAT TEGEN ME!', 'IK VOEL HET IN MIJN VULLING!', 'ZENDMAST!! AAAAH!!'];

// WAPPIE: tin-foil hat, wild eyes, and a theory about everything. Near a 5G mast
// he goes completely wild: faster, and hopping around.
export class Wappie extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'wappie', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(12, 25).setOffset(7, 5);
    this.awake = false;
    this.dead = false;
    this.wappie = true;
    this.damage = CFG.damage;
    this.dir = -1;
    this.nextLine = 0;
    this.label = null;
    this.play('wappie-walk');
    this.anims.pause();
  }

  praat(wild) {
    this.label?.destroy();
    this.label = makeLabel(this.scene, Phaser.Utils.Array.GetRandom(wild ? BIJ_MAST : ZINNEN), {
      bg: wild ? COLORS.pink : COLORS.white, fg: wild ? COLORS.white : COLORS.black, border: COLORS.black, font: 'font', maxChars: 16,
    }).setDepth(7);
    this.labelUntil = this.scene.time.now + 2200;
  }

  update(opa) {
    if (this.dead) return;
    const now = this.scene.time.now;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) { this.awake = true; this.anims.resume(); }
    if (this.awake) {
      const wild = this.scene.bijZendmast?.(this.x) ?? false;
      if (wild && !this.wild) this.nextLine = now;      // just got near a mast: scream about it
      this.wild = wild;
      if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
      this.setVelocityX(this.dir * CFG.speed * (wild ? CFG.wildFactor : 1) * (this.scene.speedScale || 1));
      this.setFlipX(this.dir > 0);
      this.anims.timeScale = wild ? 2 : 1;
      const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
      if (this.body.blocked.down && (blocked || (wild && Math.random() < 0.03))) this.setVelocityY(-CFG.hop);
      if (now > this.nextLine && Math.abs(dx) < 220) {
        this.praat(wild);
        this.nextLine = now + Phaser.Math.Between(3200, 6000);
      }
    }
    if (this.label) {
      if (now > this.labelUntil) { this.label.destroy(); this.label = null; }
      else this.label.setPosition(Math.round(this.x), Math.round(this.y - 42));
    }
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.label?.destroy();
    this.label = null;
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(4);
    // his hat flies off
    const hoed = this.scene.add.image(this.x, this.y - 28, 'aluhoed').setDepth(9);
    this.scene.tweens.add({ targets: hoed, x: hoed.x + this.dir * -30, y: hoed.y - 40, angle: 300, alpha: 0, duration: 800, onComplete: () => hoed.destroy() });
    this.scene.tweens.add({ targets: this, alpha: 0, delay: how === 'plat' ? 500 : 250, duration: 300, onComplete: () => this.destroy() });
  }

  preDestroy() {
    this.label?.destroy();
    super.preDestroy?.();
  }
}
