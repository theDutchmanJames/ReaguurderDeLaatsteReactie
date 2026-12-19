import { BOSS } from '../config.js';

export const BRUSSEL_QUOTES = [
  'UW KOMKOMMER IS TE KROM!',
  'DE DOP MOET AAN DE FLES VAST!',
  'FORMULIER 27B IN DRIEVOUD!',
  'DAT MOET EERST LANGS DE COMMISSIE!',
  'HIER IS EEN RICHTLIJN VOOR!',
  'U HEEFT GEEN VETO MEER!',
  'NIEUWE REGELS! NOG MEER REGELS!',
];

// BOSS OF ROUND 5: Brussel, a gigantic blob of paperwork (a parody of bureaucracy).
// Attacks: rubber stamp slam (shockwaves), splitting off little walking rules,
// paper rain from above, and slowly crawling at Opa.
// Emits: 'quote', 'slam' (x, text), 'split' (x), 'regen', 'defeated'.
export class Brussel extends Phaser.Physics.Arcade.Sprite {
  static MUZIEK = 'orgel';   // his own song (see muziek.js)
  static HP = 14;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'brussel', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(50, 58).setOffset(17, 20);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.state = 'intro';
    this.timer = 0;
    this.extraBonus = 300;   // still a big win, but KLETS-GPT is the finale now

    this.naam = 'BRUSSEL';
    this.banner = 'BRUSSEL KOMT ERAAN!';
    this.auwTeksten = ['AU!', 'DAT IS NIET VOLGENS PROTOCOL!', 'IK BEL STRAATSBURG!', 'BEZWAAR AANGETEKEND!'];
    this.verslagenTekst = 'BRUSSEL OPGEDOEKT!';
    this.opaTekst = 'EINDELIJK! DE DOP KAN ERAF!';
  }

  // faster when hurt; slower with the TEMPO setting (used for speeds and waiting times)
  get anger() { return (1 + 0.5 * (1 - this.hp / this.maxHp)) * (this.scene?.tempo ?? 1); }

  setState(state, timer = 0) {
    this.state = state;
    this.timer = timer;
  }

  update(time, delta, opa) {
    if (this.dead) return;
    const body = this.body;
    this.timer -= delta;
    const face = (d) => { this.dir = d; this.setFlipX(d > 0); };
    const toOpa = Math.sign(opa.x - this.x) || -1;

    switch (this.state) {
      case 'intro':
        if (body.blocked.down) {
          this.scene.cameras.main.shake(400, 0.012);
          this.emit('quote', 'HEEFT U EEN AFSPRAAK? NEE? DAN NIET.');
          this.setState('idle', 1900);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('brussel-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'kruipen': // slowly crawls at Opa
        face(toOpa);
        this.play('brussel-crawl', true);
        body.setVelocityX(this.dir * 50 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 20) this.setState('idle', 800 / this.anger);
        break;

      case 'stempel': // jumps and slams the AFGEKEURD stamp: shockwaves
        if (!this.jumped) {
          this.jumped = true;
          this.anims.stop();
          this.setFrame(4);
          body.setVelocity(0, -300);
          this.jumpStart = this.scene.time.now;
        } else if (body.blocked.down && this.scene.time.now - this.jumpStart > 200) {
          this.setFrame(5);
          this.emit('slam', this.x, 'AFGEKEURD!');
          this.setState('idle', 1400 / this.anger);
        }
        break;

      case 'splitsen': // little rules split off
        body.setVelocityX(0);
        this.anims.stop();
        this.setFrame(1);
        if (this.timer <= 0) {
          this.emit('split', this.x);
          this.setState('idle', 1600 / this.anger);
        }
        break;

      case 'regen': // paper rain
        body.setVelocityX(0);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          this.emit('regen');
          this.setState('idle', 1700 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    const options = ['kruipen', 'stempel', 'splitsen', 'regen'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(BRUSSEL_QUOTES));
    if (attack === 'kruipen') this.setState('kruipen', 2200);
    if (attack === 'stempel') { this.jumped = false; this.setState('stempel'); }
    if (attack === 'splitsen') this.setState('splitsen', 500);
    if (attack === 'regen') this.setState('regen', 500);
  }

  hit(dmg) {
    const now = this.scene.time.now;
    if (this.dead || this.state === 'intro' || now < this.invulnUntil) return false;
    this.invulnUntil = now + BOSS.invulnMs;
    this.hp = Math.max(0, this.hp - dmg);
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    this.anims.stop();
    this.setFrame(6);
    this.body.setVelocity(0, -200);
    this.body.checkCollision.none = true;
    this.scene.tweens.add({ targets: this, scaleX: 1.4, scaleY: 0.1, alpha: 0, duration: 1400, ease: 'Cubic.easeIn', onComplete: () => this.destroy() });
    this.emit('defeated');
  }
}
