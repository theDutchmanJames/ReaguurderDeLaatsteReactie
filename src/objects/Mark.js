import { BOSS } from '../config.js';

export const MARK_QUOTES = [
  'HARTSTIKKE LEUK!', 'DAT SMSJE HEB IK HELAAS GEWIST.', '5 PROCENT! KOOPJE!',
  'DOE EENS NORMAAL, MAN!', 'VISIE? DAN MOET JE NAAR DE OOGARTS!', 'IK BEN GEWOON OP DE FIETS, HOOR!',
  'DAAR WEET IK NIKS MEER VAN! HAHA!', 'WAT EEN GAAF LAND IS DIT TOCH!',
];

// Boss of the NAVO summit: Teflon Mark, always cheerful (a parody, not a real person).
// Everything slides off him, EXCEPT while he eats his apple (and CAPS LOCK MODE burns
// right through the Teflon). Attacks: riding his bicycle at you, throwing old phones,
// and bills of 5% raining down.
// Emits: 'quote', 'throw' (x, y, key), 'drop' (x, y, key), 'glijd', 'bel', 'defeated'.
export class Mark extends Phaser.Physics.Arcade.Sprite {
  static HP = 2;   // low, because you can only hurt him now and then

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'mark', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(24, 50).setOffset(20, 10);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.slipUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.state = 'intro';
    this.timer = 0;

    this.naam = 'TEFLON MARK';
    this.banner = 'TEFLON MARK KOMT ERAAN!';
    this.auwTeksten = ['AU! MIJN APPEL!', 'HAHA! NOU ZEG!', 'DAT IS NIET NORMAAL!', 'EVEN SLIKKEN!'];
    this.verslagenTekst = 'DE TEFLON IS ERAF!';
    this.opaTekst = 'EN IK WEET ALLES NOG, MARK!';
  }

  get anger() { return (1 + 0.5 * (1 - this.hp / this.maxHp)) * (this.scene?.tempo ?? 1); }

  // the Teflon only fails while he's eating, or against CAPS LOCK MODE
  get kwetsbaar() { return this.state === 'eten' || !!this.scene?.registry.get('caps'); }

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
          this.emit('quote', 'HOI! WAT GEWELDIG DAT JE ER BENT!');
          this.setState('idle', 1700);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('mark-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'fietsen': // rides all the way across the arena, ringing his bell
        this.play('mark-fiets', true);
        body.setVelocityX(this.dir * 150 * this.anger);
        if (this.timer <= 0 || (this.dir < 0 ? this.x < this.arena.left + 40 : this.x > this.arena.right - 40))
          this.setState('idle', 600 / this.anger);
        break;

      case 'bellen': // throws three old phones
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(6);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 24, this.y - 18, 'nokia');
          this.count++;
          this.timer = 450 / this.anger;
          if (this.count >= 3) this.setState('idle', 700 / this.anger);
        }
        break;

      case 'rekening': // the bill: 5% comes down everywhere
        body.setVelocityX(0);
        this.play('mark-idle', true);
        if (this.timer <= 0) {
          this.emit('drop', Phaser.Math.Between(this.arena.left + 20, this.arena.right - 20), 30, 'rekening');
          this.count++;
          this.timer = 230;
          if (this.count >= 6) this.setState('idle', 900 / this.anger);
        }
        break;

      case 'eten': // a bite of his apple: hit him NOW
        body.setVelocityX(0);
        this.play('mark-eten', true);
        if (this.timer <= 0) this.setState('idle', 500 / this.anger);
        break;
    }
  }

  nextAttack() {
    // after every attack he's hungry: there is always a chance to hit him
    if (this.lastAttack && this.lastAttack !== 'eten') {
      this.vorige = this.lastAttack;
      this.lastAttack = 'eten';
      this.emit('quote', Phaser.Utils.Array.GetRandom(['EVEN EEN APPELTJE!', 'MMM, EERST EEN APPEL!', 'HAPJE?']));
      this.setState('eten', 2600);
      return;
    }
    const attack = Phaser.Utils.Array.GetRandom(['fietsen', 'bellen', 'rekening'].filter((a) => a !== this.vorige));
    this.lastAttack = attack;
    if (Math.random() < 0.8) this.emit('quote', Phaser.Utils.Array.GetRandom(MARK_QUOTES));
    this.count = 0;
    if (attack === 'fietsen') this.emit('bel');
    this.setState(attack, attack === 'fietsen' ? 4000 : 450);
  }

  hit(dmg) {
    const now = this.scene.time.now;
    if (this.dead || this.state === 'intro' || now < this.invulnUntil) return false;
    if (!this.kwetsbaar) {
      if (now > this.slipUntil) { this.slipUntil = now + 450; this.emit('glijd'); }
      return false;
    }
    this.invulnUntil = now + BOSS.invulnMs;
    this.hp = Math.max(0, this.hp - dmg);
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    if (this.hp <= 0) this.die();
    return true;
  }

  // he doesn't fall over: he slides away, still laughing
  die() {
    this.dead = true;
    this.anims.stop();
    this.setFrame(7);
    this.body.checkCollision.none = true;
    this.body.setAllowGravity(false);
    this.body.setVelocity(-this.dir * 60, 0);
    this.body.setAccelerationX(-this.dir * 160);
    this.emit('defeated');
    this.emit('quote', 'IK GA GEWOON WEER DOOR! HAHA!');
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 1600, duration: 700, onComplete: () => this.destroy() });
  }
}
