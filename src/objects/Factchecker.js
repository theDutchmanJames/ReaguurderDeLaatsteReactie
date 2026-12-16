import { VIJANDEN } from '../config.js';
import { popText } from '../text.js';

const CFG = VIJANDEN.factchecker;
const ONWAAR = ['ONWAAR!', 'BRON?', 'FACTCHECK: FOUT!', 'MISLEIDEND!', 'NIET WAAR, OPA!'];

// FACTCHECKER: walks with a big magnifying glass held up in front. Hits from
// the front are blocked. Stomp it, hit it from behind, or hit it while it
// stops to check something ("HMMM...").
export class Factchecker extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'factchecker', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.body.setSize(13, 21).setOffset(6, 3);
    this.awake = false;
    this.dead = false;
    this.damage = CFG.damage;
    this.dir = -1;
    this.checking = false;
    this.nextSwitch = 0;
    this.lastBlock = 0;
    this.play('fc-walk');
    this.anims.pause();
  }

  update(opa) {
    if (this.dead) return;
    const now = this.scene.time.now;
    const scale = this.scene.speedScale || 1;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < CFG.wakeDistance) {
      this.awake = true;
      this.anims.resume();
      this.nextSwitch = now + CFG.walkMs;
    }
    if (!this.awake) return;
    if (now > this.nextSwitch) {
      this.checking = !this.checking;
      this.nextSwitch = now + (this.checking ? CFG.checkMs / scale : CFG.walkMs);
      if (this.checking) {
        this.anims.stop();
        this.setFrame(4);
        popText(this.scene, this.x, this.y - 32, 'HMMM...', 'black');
      } else this.play('fc-walk');
    }
    if (this.checking) { this.setVelocityX(0); return; }
    if (Math.abs(dx) > 4) this.dir = Math.sign(dx);
    this.setVelocityX(this.dir * CFG.speed * scale);
    this.setFlipX(this.dir > 0);
    const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
    if (blocked && this.body.blocked.down) this.setVelocityY(-CFG.hop);
  }

  // Blocks a swing from the front while walking. Stomps and CAPS LOCK always work.
  raak(how, dmg, opa) {
    if (how !== 'mep' || this.checking) return true;
    const fromFront = Math.sign(opa.x - this.x) === this.dir;
    if (!fromFront) return true;
    const now = this.scene.time.now;
    if (now - this.lastBlock > 400) {
      this.lastBlock = now;
      popText(this.scene, this.x, this.y - 32, Phaser.Utils.Array.GetRandom(ONWAAR), 'black');
      this.scene.tweens.add({ targets: this, x: this.x - this.dir * 4, duration: 60, yoyo: true });
    }
    return 'geblokt';
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.scene.tweens.add({
      targets: this, angle: how === 'plat' ? 0 : (this.flipX ? -90 : 90), scaleY: how === 'plat' ? 0.2 : 1,
      y: this.y - (how === 'plat' ? 0 : 10), alpha: 0, duration: 280, onComplete: () => this.destroy(),
    });
  }
}
