import { BOSS } from '../config.js';

export const HUGO_QUOTES = [
  'VOLGENDE SLIDE, GRAAG.', 'WE ZIEN LICHT AAN HET EIND VAN DE TUNNEL!', 'HET DASHBOARD STAAT OP ROOD!',
  'NOG EVEN VOLHOUDEN!', 'DIT IS DE LAATSTE KEER. ECHT.', 'ALLEEN SAMEN!', 'MOOIE SCHOENEN, HE?',
  'WE SCHALEN OP! EN AF! EN OP!',
];

// Boss of the lockdown: Hugo de Schoen, a minister with very loud shoes (a parody, not
// a real person). His fight follows "the hammer and the dance": after every hammer blow
// he dances to show off his shoes, and then every hit counts DOUBLE.
// Emits: 'quote', 'slam' (x, text), 'throw' (x, y, key), 'defeated'.
export class Hugo extends Phaser.Physics.Arcade.Sprite {
  static MUZIEK = 'stilte';   // his own song (see muziek.js)
  static HP = 13;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'hugo', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(24, 52).setOffset(20, 12);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.state = 'intro';
    this.timer = 0;
    this.beurt = 0;
    this.verplicht = false;

    this.naam = 'HUGO DE SCHOEN';
    this.banner = 'HUGO DE SCHOEN KOMT ERAAN!';
    this.auwTeksten = ['AU! MIJN SCHOENEN!', 'DAT IS TE DICHTBIJ!', 'DIT STOND NIET IN DE ROUTEKAART!', 'AFSTAND!'];
    this.schotTeksten = { banwave: 'NIEUWE MAATREGELEN?!' };   // when his shockwave hits you
    this.verslagenTekst = 'PERSCONFERENTIE AFGELAST!';
    this.opaTekst = 'EN NU GEEF IK IEDEREEN EEN HAND!';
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
          this.emit('quote', 'GOEDENAVOND. IK HEB GEEN GOED NIEUWS.');
          this.setState('idle', 1700);
        }
        break;

      case 'idle': // behind his lectern
        body.setVelocityX(0);
        face(toOpa);
        this.play('hugo-praat', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'lopen':
        face(toOpa);
        this.play('hugo-dans', true);
        body.setVelocityX(this.dir * 80 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 60) { this.setState('hamer', 650 / this.anger); this.anims.stop(); this.setFrame(2); }
        break;

      case 'hamer': // the hammer goes up... and comes down
        body.setVelocityX(0);
        if (this.timer <= 0) {
          this.setFrame(3);
          this.emit('slam', this.x, Phaser.Utils.Array.GetRandom(['NIEUWE MAATREGELEN!', 'LOCKDOWN!', 'NOG DRIE WEKEN!']));
          this.setState('na', 500);
        }
        break;

      case 'na':
        if (this.timer <= 0) { this.emit('quote', Phaser.Utils.Array.GetRandom(['EN NU DE DANS!', 'KIJK DIE SCHOENEN!', 'VERSOEPELING!'])); this.setState('dansen', 2800); }
        break;

      case 'dansen': // showing off: hits count double
        this.play('hugo-dans', true);
        body.setVelocityX(Math.sin(time / 260) * 45);
        if (this.timer <= 0) this.setState('idle', 700 / this.anger);
        break;

      case 'gooien': // face masks, and a new opinion about them every time
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(7);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 20, this.y - 16, 'mondkapje');
          this.thrown++;
          this.timer = 400 / this.anger;
          if (this.thrown >= 4) this.setState('idle', 900 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    this.beurt++;
    if (this.beurt % 2) {
      if (Math.random() < 0.6) this.emit('quote', Phaser.Utils.Array.GetRandom(HUGO_QUOTES));
      this.setState('lopen', 1800);
    } else {
      this.verplicht = !this.verplicht;
      this.emit('quote', this.verplicht ? 'MONDKAPJES HELPEN NIET!' : 'MONDKAPJES ZIJN VERPLICHT!');
      this.thrown = 0;
      this.setState('gooien', 500);
    }
  }

  hit(dmg) {
    const now = this.scene.time.now;
    if (this.dead || this.state === 'intro' || now < this.invulnUntil) return false;
    this.invulnUntil = now + BOSS.invulnMs;
    this.hp = Math.max(0, this.hp - dmg * (this.state === 'dansen' ? 2 : 1));
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    this.anims.stop();
    this.setFrame(8);
    this.body.setVelocity(-this.dir * 110, -320);
    this.body.checkCollision.none = true;
    this.emit('defeated');
    this.emit('quote', 'MIJN SCHOENEN!!');
    this.scene.tweens.add({ targets: this, angle: 540 * -this.dir, alpha: 0, duration: 1400, onComplete: () => this.destroy() });
  }
}
