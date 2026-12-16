import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel, popText } from '../text.js';

const CFG = VIJANDEN.clickbait;
const LOKKERTJES = ['GRATIS KROKETTEN!', 'U HEEFT GEWONNEN!', 'GRATIS BIER!', 'KLIK HIER, OPA!', 'GRATIS KOFFIE!', 'BENZINE HALVE PRIJS!'];
const GENAAID = ['HAHA, GENAAID!', 'TRAPTE ERIN!', 'NEP!'];

// CLICKBAIT: sits still and looks like a nice prize. Get close and it shows
// its teeth and hops at you.
export class Clickbait extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'clickbait', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(18, 16).setOffset(3, 8);
    this.dead = false;
    this.revealed = false;
    this.damage = CFG.damage;
    this.nextHop = 0;
    this.label = makeLabel(scene, Phaser.Utils.Array.GetRandom(LOKKERTJES), {
      bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, font: 'font', maxChars: 14,
    }).setDepth(7);
  }

  update(opa) {
    if (this.dead) return;
    const dx = opa.x - this.x;
    const scale = this.scene.speedScale || 1;
    if (!this.revealed) {
      if (Math.abs(dx) < CFG.revealDistance && Math.abs(opa.y - this.y) < 60) this.reveal();
    } else if (this.body.blocked.down) {
      this.setVelocityX(0);
      if (this.scene.time.now > this.nextHop) {
        const dir = Math.sign(dx) || -1;
        this.setVelocity(dir * CFG.hopSpeed * scale, -CFG.hop);
        this.setFlipX(dir > 0);
        this.nextHop = this.scene.time.now + CFG.hopEveryMs / scale;
      }
    }
    if (this.revealed) this.setFrame(this.body.blocked.down ? 1 : (this.scene.time.now % 200 < 100 ? 2 : 3));
    this.label?.setPosition(Math.round(this.x), Math.round(this.y - 30));
  }

  reveal() {
    this.revealed = true;
    this.nextHop = this.scene.time.now + 350;
    this.label.destroy();
    this.label = null;
    popText(this.scene, this.x, this.y - 30, Phaser.Utils.Array.GetRandom(GENAAID), 'black');
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.label?.destroy();
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this, scaleY: how === 'plat' ? 0.2 : 1, angle: how === 'plat' ? 0 : (this.flipX ? -90 : 90),
      y: this.y - (how === 'plat' ? 0 : 10), alpha: 0, duration: 280, onComplete: () => this.destroy(),
    });
  }

  preDestroy() {
    this.label?.destroy();
    super.preDestroy?.();
  }
}
