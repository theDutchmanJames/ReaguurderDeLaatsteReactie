import { VIJANDEN, COLORS } from '../config.js';
import { makeLabel, popText } from '../text.js';

// Simple walking people. They come at you, say things, and may block your hits from
// one side: blok 'voor' = from the front, 'achter' = from behind. Jumping on them and
// CAPS LOCK MODE always work.
//   maat/offset  hitbox [w, h] and its position in the (left-facing) frame of 'breed' pixels
const SOORTEN = {
  toerist: {
    breed: 32, maat: [12, 27], offset: [5, 5], blok: 'achter',
    zinnen: ['WAAR IS GATE D?', 'SELFIE!', 'IS DIT AMSTERDAM?', 'WIJ STAAN HIER AL VIER UUR!', 'WHERE IS THE CHEESE?', 'IK BEN MIJN GROEP KWIJT!'],
    geblokt: ['DAT IS MIJN RUGZAK!', 'POF!', '23 KILO HANDBAGAGE!'],
  },
  gast: {
    breed: 24, maat: [12, 27], offset: [6, 5], blok: null, dubbelganger: 0.3,
    zinnen: ['ALS IK EVEN MAG UITPRATEN!', 'DAT IS TE KORT DOOR DE BOCHT!', 'IK HEB ER EEN BOEK OVER GESCHREVEN!', 'IK ZAT HIER GISTEREN OOK!', 'WE MOETEN HET GESPREK AANGAAN!', 'DAT RAAKT MIJ HEEL ERG!'],
  },
  cameraman: {
    breed: 40, maat: [13, 27], offset: [23, 5], blok: 'voor',
    zinnen: ['NOG EEN KEER, MAAR DAN BOZER!', 'EN... ACTIE!', 'KUNT U DAT HERHALEN?', 'KIJK IN DE LENS!'],
    geblokt: ['PAS OP, DIE IS VAN DE BELASTINGBETALER!', 'MIJN LENS!', 'DAT KNIPPEN WE ERUIT!'],
  },
};

export class Loper extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, soort) {
    super(scene, x, y, soort, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.soort = soort;
    this.def = SOORTEN[soort];
    this.cfg = VIJANDEN[soort];
    this.body.setSize(...this.def.maat);
    this.setDepth(8);
    this.awake = false;
    this.dead = false;
    this.damage = this.cfg.damage;
    this.turnAt = 0;
    this.lastBlock = 0;
    this.nextLine = 0;
    this.label = null;
    this.kijk(-1);
    this.play(`${soort}-walk`);
    this.anims.pause();
  }

  // the frames are not symmetrical (backpack, camera): keep the body under the sprite's x
  kijk(dir) {
    const { breed, maat: [w], offset: [ox, oy] } = this.def;
    this.dir = dir;
    this.setFlipX(dir > 0);
    const links = dir > 0 ? breed - ox - w : ox;
    this.setOrigin((links + w / 2) / breed, 1);
    this.body.setOffset(links, oy);
  }

  wake() { this.awake = true; this.anims.resume(); }

  update(opa) {
    if (this.dead) return;
    const now = this.scene.time.now;
    const dx = opa.x - this.x;
    if (!this.awake && Math.abs(dx) < this.cfg.wakeDistance) this.wake();
    if (this.awake) {
      const wil = Math.sign(dx) || this.dir;
      if (wil !== this.dir && Math.abs(dx) > 4) {        // needs a moment to turn around
        if (!this.turnAt) this.turnAt = now + (this.cfg.turnMs ?? 0);
        if (now >= this.turnAt) { this.kijk(wil); this.turnAt = 0; }
      } else this.turnAt = 0;
      this.setVelocityX(this.turnAt ? 0 : this.dir * this.cfg.speed * (this.scene.speedScale || 1));
      const blocked = (this.dir < 0 && this.body.blocked.left) || (this.dir > 0 && this.body.blocked.right);
      if (blocked && this.body.blocked.down) this.setVelocityY(-230);
      if (now > this.nextLine && Math.abs(dx) < 220) {
        this.label?.destroy();
        this.label = makeLabel(this.scene, Phaser.Utils.Array.GetRandom(this.def.zinnen), { bg: COLORS.white, fg: COLORS.black, border: COLORS.black, font: 'font', maxChars: 16 }).setDepth(7);
        this.labelUntil = now + 2200;
        this.nextLine = now + Phaser.Math.Between(3800, 7000);
      }
    }
    if (this.label) {
      if (now > this.labelUntil) { this.label.destroy(); this.label = null; }
      else this.label.setPosition(Math.round(this.x), Math.round(this.y - 44));
    }
  }

  raak(how, dmg, opa) {
    if (how !== 'mep' || !this.def.blok) return true;
    const vanVoren = Math.sign(opa.x - this.x) === this.dir;
    if (vanVoren !== (this.def.blok === 'voor')) return true;
    const now = this.scene.time.now;
    if (now - this.lastBlock > 400) {
      this.lastBlock = now;
      popText(this.scene, this.x, this.y - 40, Phaser.Utils.Array.GetRandom(this.def.geblokt), 'black');
    }
    return 'geblokt';
  }

  kill(how = 'mep') {
    if (this.dead) return;
    this.dead = true;
    this.label?.destroy();
    this.label = null;
    this.body.enable = false;
    this.anims.stop();
    this.setFrame(4);
    this.scene.tweens.add({ targets: this, alpha: 0, delay: how === 'plat' ? 500 : 250, duration: 300, onComplete: () => this.destroy() });
    // always the same guests: now and then an identical one takes the empty seat
    if (this.def.dubbelganger && !this.isDubbel && Math.random() < this.def.dubbelganger) this.scene.volgendeGast?.(this.x, this.y, this.soort);
  }

  preDestroy() {
    this.label?.destroy();
    super.preDestroy?.();
  }
}
