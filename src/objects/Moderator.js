import { BOSS } from '../config.js';

// Things he says between attacks.
export const MOD_QUOTES = [
  'DIT IS UW LAATSTE WAARSCHUWING!',
  'REACTIE VERWIJDERD.',
  'OFF-TOPIC!',
  'LEES DE HUISREGELS!',
  'NIET OP DE MAN SPELEN!',
  'U BENT GEBAND!',
  'GRAAG BIJ HET ONDERWERP BLIJVEN.',
];

// Boss: De Moderator. Rolls around on his office chair, slams his banhammer
// (shockwaves along the floor) and throws yellow warning cards.
// Emits: 'quote' (text), 'slam' (x), 'throw' (x, y), 'defeated'.
export class Moderator extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'moderator', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(30, 46).setOffset(17, 15);
    this.arena = arena;           // { left, right } in world pixels
    this.hp = this.maxHp = hp;
    this.state = 'intro';
    this.timer = 0;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;

    this.naam = 'DE MODERATOR';
    this.banner = 'DE MODERATOR KOMT ERAAN!';
    this.auwTeksten = ['AU!', 'MELDING GEMAAKT!', 'DAT IS TEGEN DE REGELS!', 'IK BEL DE BEHEERDER!'];
    this.verslagenTekst = 'MODERATOR WEGGEJORIST!';
    this.opaTekst = 'VRIJHEID VAN MENINGSUITING!';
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
    const onGround = body.blocked.down;
    this.timer -= delta;
    const face = (d) => { this.dir = d; this.setFlipX(d > 0); };

    switch (this.state) {
      case 'intro':
        if (onGround) {
          this.scene.cameras.main.shake(250, 0.01);
          this.emit('quote', 'WAT IS HIER AAN DE HAND?');
          this.setState('idle', 1600);
        }
        break;

      case 'idle':
        body.setVelocityX(0);
        face(Math.sign(opa.x - this.x) || -1);
        this.play('mod-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'roll':
        this.play('mod-roll', true);
        body.setVelocityX(this.dir * BOSS.rollSpeed * this.anger);
        if ((this.dir < 0 && this.x < this.arena.left + 30) || (this.dir > 0 && this.x > this.arena.right - 30)) {
          this.bounces++;
          face(-this.dir);
          this.x += this.dir * 4;
          if (this.bounces >= 2) this.setState('idle', 1100 / this.anger);
        }
        break;

      case 'slam':
        if (!this.jumped) {
          this.jumped = true;
          this.setFrame(4);
          this.anims.stop();
          body.setVelocity(0, -360);
        } else if (onGround && this.scene.time.now - this.stateStart > 200) {
          this.setFrame(5);
          this.emit('slam', this.x);
          this.setState('idle', 1300 / this.anger);
        }
        break;

      case 'throw':
        body.setVelocityX(0);
        face(Math.sign(opa.x - this.x) || -1);
        this.anims.stop();
        this.setFrame(4);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 12, this.y - 20);
          this.thrown++;
          this.timer = 380 / this.anger;
          if (this.thrown >= 3) this.setState('idle', 1200 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    const options = ['roll', 'slam', 'throw'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.6) this.emit('quote', Phaser.Utils.Array.GetRandom(MOD_QUOTES));
    if (attack === 'roll') { this.bounces = 0; this.setState('roll'); }
    if (attack === 'slam') { this.jumped = false; this.setState('slam'); }
    if (attack === 'throw') { this.thrown = 0; this.setState('throw', 300); }
  }

  // Returns true if the hit counted.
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
