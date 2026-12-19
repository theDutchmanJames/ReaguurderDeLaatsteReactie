import { VIJANDEN } from '../config.js';
import { popText } from '../text.js';

const CFG = VIJANDEN.boa;
const BLOK = ['ANDERHALVE METER!', 'AFSTAND HOUDEN!', 'DAT WORDT EEN BOETE!', '95 EURO!', 'NIET SAMENSCHOLEN!'];

// BOA: keeps you at a distance with his 1.5 metre stick. Hits from the front are
// blocked: jump on him, or get behind him. Every now and then he turns around
// slowly, so you can slip past. CAPS LOCK MODE always works.
export class Boa extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'boa', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.72, 1).setDepth(8);
    this.body.setSize(13, 28).setOffset(23, 4);
    this.awake = false;
    this.dead = false;
    this.damage = CFG.damage;
    this.dir = -1;
    this.lastBlock = 0;
    this.turnAt = 0;
    this.play('boa-walk');
    this.anims.pause();
  }

  // the sprite is wide (the stick), so the body has to move along when he turns
  kijk(dir) {
    this.dir = dir;
    this.setFlipX(dir > 0);
    this.setOrigin(dir > 0 ? 0.28 : 0.72, 1);
    this.body.setOffset(dir > 0 ? 4 : 23, 4);
  }

  update(opa) {
    if (this.dead) return;
    const now = this.scene.time.now;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) { this.awake = true; this.anims.resume(); }
    if (!this.awake) return;
    const wil = Math.sign(dx) || this.dir;
    if (wil !== this.dir && Math.abs(dx) > 4) {          // you got behind him: he needs a moment
      if (!this.turnAt) this.turnAt = now + CFG.turnMs;
      else if (now > this.turnAt) { this.kijk(wil); this.turnAt = 0; }
    } else this.turnAt = 0;
    this.setVelocityX(this.turnAt ? 0 : this.dir * CFG.speed * (this.scene.speedScale || 1));
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked && this.body.blocked.down) this.setVelocityY(-CFG.hop);
  }

  raak(how, dmg, opa) {
    if (how !== 'mep' || Math.sign(opa.x - this.x) !== this.dir) return true;
    const now = this.scene.time.now;
    if (now - this.lastBlock > 400) {
      this.lastBlock = now;
      popText(this.scene, this.x, this.y - 40, Phaser.Utils.Array.GetRandom(BLOK), 'black');
    }
    return 'geblokt';
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(4);
    this.scene.tweens.add({ targets: this, alpha: 0, delay: how === 'plat' ? 500 : 250, duration: 300, onComplete: () => this.destroy() });
  }
}
