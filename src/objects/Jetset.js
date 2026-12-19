import { BOSS } from '../config.js';

export const JETSET_QUOTES = [
  'AAN DE SLAG!',
  'DAT STAAT IN HET COALITIEAKKOORD!',
  'WE GAAN HET GEWOON DOEN!',
  'IK BEN HEEL OPTIMISTISCH!',
  'DAT IS EEN BEETJE FLAUW.',
  'IEDEREEN DOET MEE!',
  'GEEN ACTIEVE HERINNERING AAN.',
];

// Boss of the Binnenhof: Rob Jet-Set (a parody prime minister, not a real person).
// Attacks: spins across the arena like a top, throws coalition agreements,
// and flies over Opa with his jetpack dropping blue tax envelopes.
// Emits: 'quote', 'throw' (x, y, key), 'drop' (x, y, key), 'defeated'.
export class Jetset extends Phaser.Physics.Arcade.Sprite {
  static MUZIEK = 'funk';   // his own song (see muziek.js)
  static HP = 14;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'jetset', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(24, 50).setOffset(20, 10);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.state = 'intro';
    this.timer = 0;

    this.naam = 'ROB JET-SET';
    this.banner = 'ROB JET-SET KOMT ERAAN!';
    this.auwTeksten = ['AU!', 'DAT ZOEKEN WE UIT!', 'GEEN COMMENTAAR!', 'IK HEB EEN AFSPRAAK!'];
    this.verslagenTekst = 'KABINET GEVALLEN!';
    this.opaTekst = 'NIEUWE VERKIEZINGEN!';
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
          this.scene.cameras.main.shake(200, 0.008);
          this.emit('quote', 'GOEDEMIDDAG! IK HEB MAAR EVEN.');
          this.setState('idle', 1700);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('jet-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'draaien': // spinning top across the arena
        this.play('jet-spin', true);
        body.setVelocityX(this.dir * 175 * this.anger);
        if ((this.dir < 0 && this.x < this.arena.left + 30) || (this.dir > 0 && this.x > this.arena.right - 30)) {
          this.bounces++;
          face(-this.dir);
          this.x += this.dir * 4;
          if (this.bounces >= 2) this.setState('idle', 1100 / this.anger);
        }
        break;

      case 'gooien': // throws 3 coalition agreements
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 14, this.y - 22, 'boek');
          this.thrown++;
          this.timer = 420 / this.anger;
          if (this.thrown >= 3) this.setState('idle', 1200 / this.anger);
        }
        break;

      case 'vliegen': { // jetpack: fly up, follow Opa, drop blue envelopes
        this.anims.stop();
        this.setFrame(5);
        body.setAllowGravity(false);
        const targetY = 96;
        body.setVelocityY((targetY - this.y) * 3);
        body.setVelocityX(Phaser.Math.Clamp((opa.x - this.x) * 2, -120, 120));
        face(toOpa);
        this.dropTimer -= delta;
        if (this.dropTimer <= 0 && Math.abs(this.y - targetY) < 20) {
          this.emit('drop', this.x, this.y + 20, 'envelop');
          this.dropTimer = 450 / this.anger;
          this.drops++;
        }
        if (this.drops >= 5 || this.timer <= 0) { body.setAllowGravity(true); this.setState('landen'); }
        break;
      }

      case 'landen':
        body.setVelocityX(0);
        if (body.blocked.down) { this.scene.cameras.main.shake(120, 0.005); this.setState('idle', 1000 / this.anger); }
        break;
    }
  }

  nextAttack() {
    const options = ['draaien', 'gooien', 'vliegen'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(JETSET_QUOTES));
    if (attack === 'draaien') { this.bounces = 0; this.setState('draaien'); }
    if (attack === 'gooien') { this.thrown = 0; this.setState('gooien', 300); }
    if (attack === 'vliegen') { this.drops = 0; this.dropTimer = 500; this.setState('vliegen', 5000); }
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
    this.body.setAllowGravity(true);
    this.body.setVelocity(-this.dir * 120, -300);
    this.body.checkCollision.none = true;
    this.scene.tweens.add({ targets: this, angle: 720 * -this.dir, alpha: 0, duration: 1400, onComplete: () => this.destroy() });
    this.emit('defeated');
  }
}
