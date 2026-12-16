import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel } from '../text.js';

// What the naturists call out (they don't attack, they just want to chat... very closely).
export const NATURIST_ZINNEN = [
  'HE BUURMAN!', 'KOM ER GEZELLIG BIJ!', 'KLEDING IS EEN CONSTRUCT!', 'KIJK NIET ZO, HET IS NATUURLIJK!',
  'WIL JE EEN STUKJE KOMKOMMER?', 'HET IS LEKKER LUCHTIG!', 'WAT EEN LEUKE HOND!', 'ZONNEBRAND OP MIJN RUG?',
  'NIET WEGLOPEN, WE BIJTEN NIET!', 'GA JE MEE NAAR DE SAUNA?', 'IK BEN OOK BIJ DE VVE!',
];

// A cheerful naked man (censored by a fig leaf) who wants to have a chat with Opa.
// He can't be beaten: a hit, a stomp or a CAPS LOCK comment makes him blush and run off.
// chaser = he comes running from behind (faster), otherwise he waits and wanders towards Opa.
export class Naturist extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, chaser = false) {
    const v = Math.random() < 0.5 ? 0 : 1;
    super(scene, x, y, 'naturist', v * 4);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.naturist = true;
    this.v = v;
    this.chaser = chaser;
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(12, 28).setOffset(6, 3);
    this.awake = chaser;
    this.dead = false;
    this.damage = VIJANDEN.naturist.damage;
    this.dir = 1;
    this.nextLine = 0;
    this.label = null;
    this.play(v ? 'nat-walk-b' : 'nat-walk-a');
    if (!chaser) this.anims.pause();
  }

  praat() {
    this.label?.destroy();
    this.label = makeLabel(this.scene, Phaser.Utils.Array.GetRandom(NATURIST_ZINNEN), {
      bg: COLORS.white, fg: COLORS.black, border: COLORS.black, font: 'font', maxChars: 14,
    }).setDepth(7);
    this.labelUntil = this.scene.time.now + 2200;
  }

  update(opa) {
    if (this.dead) return;
    const cfg = VIJANDEN.naturist;
    const now = this.scene.time.now;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < cfg.wakeDistance) { this.awake = true; this.anims.resume(); }
    if (this.awake) {
      if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
      this.setVelocityX(this.dir * (this.chaser ? cfg.chaseSpeed : cfg.speed) * (this.scene.speedScale || 1));
      this.setFlipX(this.dir > 0);
      const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
      if (blocked && this.body.blocked.down) this.setVelocityY(-cfg.hop);
      // something friendly to say every now and then
      if (now > this.nextLine && Math.abs(dx) < 200) {
        this.praat();
        this.nextLine = now + Phaser.Math.Between(3500, 6500);
      }
    }
    if (this.label) {
      if (now > this.labelUntil) { this.label.destroy(); this.label = null; }
      else this.label.setPosition(Math.round(this.x), Math.round(this.y - 40));
    }
  }

  // hit, stomped or a CAPS LOCK comment: he blushes and runs off into the trees
  kill() {
    if (this.dead) return;
    this.dead = true;
    this.label?.destroy();
    this.label = null;
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(8 + this.v);
    const away = this.x < this.scene.opa.x ? -1 : 1;
    this.setFlipX(away > 0);
    this.scene.tweens.add({ targets: this, x: this.x + away * 120, alpha: 0, duration: 900, onComplete: () => this.destroy() });
  }

  preDestroy() {
    this.label?.destroy();
    super.preDestroy?.();
  }
}
