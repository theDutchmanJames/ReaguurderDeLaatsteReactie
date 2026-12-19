import { BOSS } from '../config.js';

export const WOUTER_QUOTES = [
  'WEGENS BLAADJES OP HET SPOOR...', 'DE TREIN IS KORTER DAN GEPLAND.', 'WIJ VRAGEN UW BEGRIP.',
  'SPOOR 5 IS NU SPOOR 14B!', 'HET KAARTJE WORDT WEL DUURDER.', 'U KUNT OOK STAAN!', 'OP TIJD IS MAAR EEN GEVOEL.',
];
const WACHT = ['WAAR BLIJFT MIJN TREIN?!', 'HOE KAN DIT NOU?!', 'PLUS VIJFTIG MINUTEN?!', 'DIT IS TOCH GEEN DIENSTVERLENING!'];

// Boss of the railways: Wouter Wisselstoring (a parody, not a real person).
// Attacks: whistling for a luggage cart, throwing fines, scattering wet leaves.
// After every other attack he waits for his own train, which is late: hits count double.
// Emits: 'quote', 'kar' (dir), 'throw' (x, y, key), 'drop' (x, y, key), 'defeated'.
export class Wouter extends Phaser.Physics.Arcade.Sprite {
  static MUZIEK = 'spoor';   // his own song (see muziek.js)
  static HP = 12;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'wouter', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(24, 52).setOffset(20, 9);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.beurt = 0;
    this.state = 'intro';
    this.timer = 0;

    this.naam = 'WOUTER WISSELSTORING';
    this.banner = 'WOUTER WISSELSTORING KOMT ERAAN!';
    this.auwTeksten = ['AU! MIJN PET!', 'DAT STAAT NIET IN DE DIENSTREGELING!', 'DAAR KRIJGT U EEN BOETE VOOR!', 'STORING! STORING!'];
    this.verslagenTekst = 'EINDPUNT!';
    this.opaTekst = 'IK GA WEL MET DE AUTO.';
  }

  get anger() { return (1 + 0.5 * (1 - this.hp / this.maxHp)) * (this.scene?.tempo ?? 1); }

  setState(state, timer = 0) { this.state = state; this.timer = timer; }

  update(time, delta, opa) {
    if (this.dead) return;
    const body = this.body;
    this.timer -= delta;
    const face = (d) => { this.dir = d; this.setFlipX(d > 0); };
    const toOpa = Math.sign(opa.x - this.x) || -1;

    switch (this.state) {
      case 'intro':
        if (body.blocked.down) {
          this.scene.cameras.main.shake(200, 0.008);
          this.emit('quote', 'DAMES EN HEREN, WIJ HEBBEN EEN KLEINE VERTRAGING.');
          this.setState('idle', 1700);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('wouter-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'lopen':
        face(toOpa);
        this.play('wouter-walk', true);
        body.setVelocityX(this.dir * 75 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 30) this.setState('idle', 700 / this.anger);
        break;

      case 'fluiten': // a whistle, and here comes the luggage
        body.setVelocityX(0);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          this.emit('kar', this.count % 2 ? -toOpa : toOpa);
          this.count++;
          this.timer = 1300 / this.anger;
          if (this.count >= 2) this.setState('idle', 1500 / this.anger);
        }
        break;

      case 'boetes': // three fines
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(5);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 20, this.y - 16, 'boete');
          this.count++;
          this.timer = 430 / this.anger;
          if (this.count >= 3) this.setState('idle', 1000 / this.anger);
        }
        break;

      case 'blaadjes': // leaves on the line
        body.setVelocityX(0);
        this.play('wouter-idle', true);
        if (this.timer <= 0) {
          this.emit('drop', Phaser.Math.Between(this.arena.left + 20, this.arena.right - 20), 30, 'blad');
          this.count++;
          this.timer = 200;
          if (this.count >= 8) this.setState('idle', 900 / this.anger);
        }
        break;

      case 'wachten': // his own train is late too: hits count double
        body.setVelocityX(0);
        this.play('wouter-wacht', true);
        if (this.timer <= 0) this.setState('idle', 500 / this.anger);
        break;
    }
  }

  nextAttack() {
    this.beurt++;
    this.count = 0;
    if (this.beurt % 3 === 0) {
      this.emit('quote', Phaser.Utils.Array.GetRandom(WACHT));
      this.setState('wachten', 2800);
      return;
    }
    const attack = Phaser.Utils.Array.GetRandom(['lopen', 'fluiten', 'boetes', 'blaadjes'].filter((a) => a !== this.lastAttack));
    this.lastAttack = attack;
    if (attack === 'blaadjes') this.emit('quote', WOUTER_QUOTES[0]);
    else if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(WOUTER_QUOTES));
    this.setState(attack, attack === 'lopen' ? 1800 : 500);
  }

  hit(dmg) {
    const now = this.scene.time.now;
    if (this.dead || this.state === 'intro' || now < this.invulnUntil) return false;
    this.invulnUntil = now + BOSS.invulnMs;
    this.hp = Math.max(0, this.hp - dmg * (this.state === 'wachten' ? 2 : 1));
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    this.anims.stop();
    this.setFrame(8);
    this.body.setVelocity(-this.dir * 140, -320);     // falls off the train
    this.body.checkCollision.none = true;
    this.emit('defeated');
    this.emit('quote', 'WE ZETTEN BUSSEN IN!');
    this.scene.tweens.add({ targets: this, angle: 600 * -this.dir, alpha: 0, duration: 1400, onComplete: () => this.destroy() });
  }
}
