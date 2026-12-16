import { BOSS } from '../config.js';

export const PAUS_QUOTES = [
  'DE KLIMAATCRISIS WACHT NIET!',
  'U MOET UW GASKACHEL INLEVEREN!',
  'MEER WINDMOLENS!',
  'DAT IS NIET DUURZAAM!',
  'VLIEGSCHAAMTE!',
  'DE ZEESPIEGEL STIJGT!',
  'MINDER VLEES, MEER BONEN!',
];

// Boss of the village square: Frans de Klimaatpaus (a parody, not a real person).
// Attacks: plants wind turbines that blow Opa away, throws climate agreements,
// and comes preaching at Opa. Emits: 'quote', 'windmolen' (x, dir), 'throw' (x, y, key), 'defeated'.
export class Klimaatpaus extends Phaser.Physics.Arcade.Sprite {
  static HP = 12;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'klimaatpaus', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(26, 50).setOffset(19, 12);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.state = 'intro';
    this.timer = 0;

    this.naam = 'FRANS DE KLIMAATPAUS';
    this.banner = 'FRANS DE KLIMAATPAUS KOMT ERAAN!';
    this.auwTeksten = ['AU!', 'DAT IS NIET GROEN!', 'IK STAP NAAR BRUSSEL!', 'KLIMAATONTKENNER!'];
    this.verslagenTekst = 'KLIMAATPAUS AFGEZET!';
    this.opaTekst = 'IK HOU MIJN GASKACHEL!';
  }

  // faster when hurt; slower with the TEMPO setting (used for speeds and waiting times)
  get anger() { return (1 + 0.5 * (1 - this.hp / this.maxHp)) * (this.scene?.tempo ?? 1); }

  setState(state, timer = 0) {
    this.state = state;
    this.timer = timer;
    this.stateStart = this.scene.time.now;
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
          this.emit('quote', 'WAT IS HIER AAN DE HAND? IK RUIK EEN GASKACHEL!');
          this.setState('idle', 1700);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(toOpa);
        this.play('paus-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'preek': // walks at Opa while preaching
        face(toOpa);
        this.play('paus-walk', true);
        body.setVelocityX(this.dir * 70 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 18) this.setState('idle', 900 / this.anger);
        break;

      case 'windmolen': // raise the staff, a wind turbine appears between him and Opa
        body.setVelocityX(0);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          face(toOpa);
          this.emit('windmolen', this.x + this.dir * 50, this.dir);
          this.setState('idle', 1500 / this.anger);
        }
        break;

      case 'gooien': // throw 3 rolled-up climate agreements
        body.setVelocityX(0);
        face(toOpa);
        this.anims.stop();
        this.setFrame(5);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 14, this.y - 18, 'akkoord');
          this.thrown++;
          this.timer = 420 / this.anger;
          if (this.thrown >= 3) this.setState('idle', 1200 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    const options = ['preek', 'windmolen', 'gooien'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(PAUS_QUOTES));
    if (attack === 'preek') this.setState('preek', 2200);
    if (attack === 'windmolen') this.setState('windmolen', 450);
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
