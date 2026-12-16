import { BOSS } from '../config.js';

export const STIKSTOF_QUOTES = [
  'UW KOE STOOT TE VEEL UIT!',
  'GEEN VERGUNNING, GEEN WEILAND!',
  'DIT IS EEN NATURA 2000-GEBIED!',
  'DE STIKSTOF MOET OMLAAG!',
  'WE KOPEN UW BOERDERIJ OP!',
  'HALVEER DE VEESTAPEL!',
  'HEEFT U DAAR EEN FORMULIER VOOR?',
];

// Boss of the meadow: Stikstof-Stientje (a parody of nitrogen policy, not a real person).
// Attacks: red nitrogen zones on the ground, "permit refused" forms, and marching at Opa.
// Emits: 'quote', 'zones' (x), 'throw' (x, y, key), 'defeated'.
export class Stientje extends Phaser.Physics.Arcade.Sprite {
  static HP = 12;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'stientje', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(22, 52).setOffset(21, 10);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.state = 'intro';
    this.timer = 0;

    this.naam = 'STIKSTOF-STIENTJE';
    this.banner = 'STIKSTOF-STIENTJE KOMT ERAAN!';
    this.auwTeksten = ['AU!', 'DAT WORDT EEN BOETE!', 'IK STUUR EEN AMBTENAAR!', 'NIET OP HET GRAS!'];
    this.verslagenTekst = 'STIKSTOFREGELS GESCHRAPT!';
    this.opaTekst = 'DE KOEIEN BLIJVEN!';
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
          this.emit('quote', 'GOEDEMIDDAG. IK KOM UW STIKSTOF METEN.');
          this.setState('idle', 1700);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('stien-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'handhaven': // marches at Opa
        face(toOpa);
        this.play('stien-walk', true);
        body.setVelocityX(this.dir * 85 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 16) this.setState('idle', 900 / this.anger);
        break;

      case 'meten': // measures, then red nitrogen zones appear
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          this.emit('zones', opa.x);
          this.setState('idle', 1800 / this.anger);
        }
        break;

      case 'gooien': // throws 3 "permit refused" forms
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(5);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 14, this.y - 18, 'formulier');
          this.thrown++;
          this.timer = 420 / this.anger;
          if (this.thrown >= 3) this.setState('idle', 1200 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    const options = ['handhaven', 'meten', 'gooien'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(STIKSTOF_QUOTES));
    if (attack === 'handhaven') this.setState('handhaven', 2000);
    if (attack === 'meten') this.setState('meten', 600);
    if (attack === 'gooien') { this.thrown = 0; this.setState('gooien', 300); }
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
    this.body.setVelocity(-this.dir * 120, -300);
    this.body.checkCollision.none = true;
    this.scene.tweens.add({ targets: this, angle: 720 * -this.dir, alpha: 0, duration: 1400, onComplete: () => this.destroy() });
    this.emit('defeated');
  }
}
