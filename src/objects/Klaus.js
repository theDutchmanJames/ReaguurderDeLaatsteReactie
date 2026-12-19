import { BOSS } from '../config.js';

export const KLAUS_QUOTES = [
  'JE ZULT NIETS BEZITTEN EN GELUKKIG ZIJN!',
  'EET JE INSECTEN, ZE ZIJN DUURZAAM!',
  'DE GROTE RESET BEGINT NU!',
  'IK VLIEG PRIVE, JIJ FIETST.',
  'DIT IS VOOR UW EIGEN BESTWIL.',
  'WIJ HEBBEN EEN PLAN. U NIET.',
  'QR-CODE, ALSTUBLIEFT!',
];

// Boss of Davos: Klaus van Davos (a parody, not a real person), with his white cat.
// Attacks: cricket burgers, boom barriers left and right of Opa, a private jet dropping
// flyers, and walking at Opa. Emits: 'quote', 'throw', 'slagbomen' (x), 'jet', 'defeated'.
export class Klaus extends Phaser.Physics.Arcade.Sprite {
  static MUZIEK = 'complot';   // his own song (see muziek.js)
  static HP = 13;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'klaus', 0);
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

    this.naam = 'KLAUS VAN DAVOS';
    this.banner = 'KLAUS VAN DAVOS KOMT ERAAN!';
    this.auwTeksten = ['AU!', 'DAT STOND NIET IN HET PLAN!', 'MIJN KAT!', 'IK BEL MIJN PRIVEJET!'];
    this.verslagenTekst = 'DE GROTE RESET GEANNULEERD!';
    this.opaTekst = 'IK HOU MIJN EIGEN HUIS!';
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
          this.emit('quote', 'WELKOM IN DAVOS. HEEFT U EEN UITNODIGING?');
          this.setState('idle', 1700);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('klaus-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'lopen':
        face(toOpa);
        this.play('klaus-walk', true);
        body.setVelocityX(this.dir * 75 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 18) this.setState('idle', 900 / this.anger);
        break;

      case 'gooien': // three cricket burgers
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 16, this.y - 14, 'krekelburger');
          this.thrown++;
          this.timer = 420 / this.anger;
          if (this.thrown >= 3) this.setState('idle', 1200 / this.anger);
        }
        break;

      case 'slagbomen': // raises his hand: barriers come down left and right of Opa
        body.setVelocityX(0);
        this.anims.stop();
        this.setFrame(5);
        if (this.timer <= 0) {
          this.emit('slagbomen', opa.x);
          this.setState('idle', 1800 / this.anger);
        }
        break;

      case 'jet': // calls in his private jet
        body.setVelocityX(0);
        this.anims.stop();
        this.setFrame(5);
        if (this.timer <= 0) {
          this.emit('jet');
          this.setState('idle', 2400 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    const options = ['lopen', 'gooien', 'slagbomen', 'jet'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(KLAUS_QUOTES));
    if (attack === 'lopen') this.setState('lopen', 2000);
    if (attack === 'gooien') { this.thrown = 0; this.setState('gooien', 300); }
    if (attack === 'slagbomen') this.setState('slagbomen', 500);
    if (attack === 'jet') this.setState('jet', 500);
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
