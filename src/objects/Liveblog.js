import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel, popText } from '../text.js';
import { Updateje } from './Updateje.js';

const CFG = VIJANDEN.liveblog;
const LIVE = ['LIVE: FILE GROEIT', 'LIVE: BENZINE STIJGT', 'LIVE: NOG MEER REGELS', 'LIVE: TREIN STAAT STIL', 'LIVE: KROKET OP'];

// LIVEBLOG: a grumpy laptop that keeps sending out little UPDATE papers.
// Takes two hits.
export class Liveblog extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'liveblog', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(20, 18).setOffset(2, 5);
    this.dead = false;
    this.awake = false;
    this.damage = CFG.damage;
    this.hp = CFG.hp;
    this.nextUpdate = 0;
    this.lastHit = 0;
    this.kids = [];
    this.label = makeLabel(scene, Phaser.Utils.Array.GetRandom(LIVE), {
      bg: COLORS.black, fg: COLORS.pink, border: COLORS.black, font: 'font', maxChars: 14,
    }).setDepth(7).setVisible(false);
    this.play('lb-live');
  }

  update(opa) {
    if (this.dead) return;
    this.setVelocityX(0);
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) {
      this.awake = true;
      this.label.setVisible(true);
      this.nextUpdate = this.scene.time.now + 800;
    }
    this.kids = this.kids.filter((k) => k.active && !k.dead);
    if (this.awake && this.scene.time.now > this.nextUpdate && this.kids.length < CFG.maxUpdates) {
      const dir = Math.sign(dx) || -1;
      const u = new Updateje(this.scene, this.x + dir * 8, this.y - 16, dir);
      this.scene.krantenkoppen.add(u);
      u.launch();
      this.kids.push(u);
      popText(this.scene, this.x, this.y - 44, 'UPDATE!', 'black');
      this.nextUpdate = this.scene.time.now + CFG.everyMs / (this.scene.speedScale || 1);
    }
    this.label.setPosition(Math.round(this.x), Math.round(this.y - 30));
  }

  // A hit landed. Returns true when it should die.
  raak(how, dmg) {
    const now = this.scene.time.now;
    if (now - this.lastHit < 250) return false;
    this.lastHit = now;
    this.hp -= dmg;
    if (this.hp <= 0) return true;
    this.anims.stop();
    this.setFrame(2);
    this.scene.time.delayedCall(300, () => !this.dead && this.play('lb-live'));
    popText(this.scene, this.x, this.y - 44, 'VERBINDING HAPERT...', 'black');
    return false;
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.label.destroy();
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(2);
    this.scene.tweens.add({ targets: this, angle: 90, alpha: 0, y: this.y - 6, duration: 320, onComplete: () => this.destroy() });
  }

  preDestroy() {
    this.label?.destroy();
    super.preDestroy?.();
  }
}
