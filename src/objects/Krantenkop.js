import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel } from '../text.js';
import { randomHeadline } from '../headlines.js';

const CFG = VIJANDEN.krantenkop;

// A walking, angry newspaper with a headline above it.
export class Krantenkop extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kop = null) {
    super(scene, x, y, 'krantenkop', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(14, 21).setOffset(5, 3);
    this.awake = false;
    this.dead = false;
    this.damage = CFG.damage;
    this.dir = -1;

    this.headline = makeLabel(scene, kop ?? randomHeadline(), {
      bg: COLORS.black, fg: COLORS.pink, border: COLORS.black, font: 'font', maxChars: 16,
    }).setDepth(7).setVisible(false);

    this.play('kk-walk');
    this.anims.pause();
  }

  // start walking straight away (KLETS-GPT's hallucinations)
  wake() {
    this.awake = true;
    this.anims.resume();
    this.headline.setVisible(true);
  }

  update(opa) {
    if (this.dead) return;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) {
      this.awake = true;
      this.anims.resume();
      this.headline.setVisible(true);
    }
    if (this.awake) {
      // walk towards Opa (but not if he's right on top of us)
      if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
      this.setVelocityX(this.dir * CFG.speed * (this.scene.speedScale || 1));
      this.setFlipX(this.dir > 0);
      // hop over boxes
      const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
      if (blocked && this.body.blocked.down) this.setVelocityY(-CFG.hop);
    }
    this.headline.setPosition(Math.round(this.x), Math.round(this.y - 38));
  }

  // Killed by the keyboard ('mep') or by being stomped on ('plat').
  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.headline.destroy();
    this.body.enable = false;
    if (how === 'plat') {
      this.anims.stop();
      this.setFrame(4);
      this.scene.tweens.add({ targets: this, alpha: 0, delay: 500, duration: 300, onComplete: () => this.destroy() });
    } else {
      this.anims.stop();
      this.scene.tweens.add({
        targets: this, angle: this.flipX ? -90 : 90, y: this.y - 10, alpha: 0, scaleY: 0.4, duration: 260,
        onComplete: () => this.destroy(),
      });
    }
  }

  preDestroy() {
    this.headline?.destroy();
    super.preDestroy?.();
  }
}
