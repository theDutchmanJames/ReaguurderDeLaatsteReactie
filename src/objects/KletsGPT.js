import { BOSS, TILE } from '../config.js';
import { FLOOR_ROW } from '../level/generate.js';

export const GPT_QUOTES = [
  'GOEDE VRAAG!', 'IK BEGRIJP JE FRUSTRATIE.', 'ALS TAALMODEL KAN IK DAT NIET.',
  'ZAL IK DAT VOOR JE SAMENVATTEN?', 'EXCUSES VOOR DE VERWARRING!', 'HIER IS EEN LIJSTJE MET 5 TIPS:',
  'WIL JE DAT IK HET NOG FORMELER MAAK?', 'IK HEB GEEN GEVOELENS. NOU JA... EEN BEETJE.',
];

// The new FINAL BOSS: KLETS-GPT, a friendly floating chat window (a parody of AI chatbots).
// Attacks: hallucinated newspapers, a deepfake of the player, CAPTCHA rain, and gliding at Opa.
// Emits: 'quote', 'hallu' (x), 'deepfake' (x), 'captcha', 'defeated'.
export class KletsGPT extends Phaser.Physics.Arcade.Sprite {
  static MUZIEK = 'hardrock';   // its own song (see muziek.js)
  static HP = 15;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, 'kletsgpt', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setAllowGravity(false);
    this.body.setSize(56, 44).setOffset(12, 8);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.state = 'intro';
    this.timer = 0;
    this.finale = true;
    // hovers low enough to be hit: the bottom of the window just above the floor
    this.hoverY = FLOOR_ROW * TILE - 20;

    this.naam = 'KLETS-GPT';
    this.banner = 'KLETS-GPT KOMT ERAAN!';
    this.auwTeksten = ['AU! DAT WAS GEEN PROMPT!', 'FOUT 404!', 'IK HERSTART...', 'DAT IS TEGEN MIJN RICHTLIJNEN!'];
    this.verslagenTekst = 'KLETS-GPT UITGEZET!';
    this.opaTekst = 'ZET HEM UIT EN WEER AAN!';
  }

  get anger() { return (1 + 0.5 * (1 - this.hp / this.maxHp)) * (this.scene?.tempo ?? 1); }

  setState(state, timer = 0) { this.state = state; this.timer = timer; }

  update(time, delta, opa) {
    if (this.dead) return;
    const body = this.body;
    this.timer -= delta;
    const face = (d) => { this.dir = d; this.setFlipX(d > 0); };
    const toOpa = Math.sign(opa.x - this.x) || -1;
    const bob = Math.sin(time / 300) * 3;

    switch (this.state) {
      case 'intro': // floats down from above
        body.setVelocity(0, 90);
        this.setFrame(3);
        if (this.y >= this.hoverY) {
          body.setVelocity(0, 0);
          this.y = this.hoverY;
          this.emit('quote', 'HALLO! WAARMEE KAN IK JE VANDAAG HELPEN?');
          this.setState('idle', 1800);
        }
        break;

      case 'idle':
        body.setVelocity(0, 0);
        this.y = this.hoverY + bob;
        face(toOpa);
        this.play('gpt-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'zweven': // glides at Opa
        face(toOpa);
        this.anims.stop();
        this.setFrame(4);
        this.y = this.hoverY + bob;
        body.setVelocity(this.dir * 85 * this.anger, 0);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 16 ||
            this.x < this.arena.left + 40 || this.x > this.arena.right - 40) this.setState('idle', 900 / this.anger);
        break;

      case 'hallu': case 'deepfake': case 'captcha':
        body.setVelocity(0, 0);
        this.y = this.hoverY + bob;
        this.anims.stop();
        this.setFrame(this.state === 'captcha' ? 3 : 2);
        if (this.timer <= 0) {
          this.emit(this.state, this.x);
          this.setState('idle', (this.state === 'captcha' ? 1800 : 1500) / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    const options = ['zweven', 'hallu', 'deepfake', 'captcha'].filter((a) => a !== this.lastAttack);
    const attack = Phaser.Utils.Array.GetRandom(options);
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', Phaser.Utils.Array.GetRandom(GPT_QUOTES));
    this.setState(attack, attack === 'zweven' ? 2000 : 600);
  }

  hit(dmg) {
    const now = this.scene.time.now;
    if (this.dead || this.state === 'intro' || now < this.invulnUntil) return false;
    this.invulnUntil = now + BOSS.invulnMs;
    this.hp = Math.max(0, this.hp - dmg);
    this.anims.stop();
    this.setFrame(5);
    this.scene.time.delayedCall(180, () => this.active && !this.dead && this.setFrame(0));
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    this.anims.stop();
    this.setFrame(6);
    this.body.setVelocity(0, 0);
    this.body.checkCollision.none = true;
    this.scene.tweens.add({ targets: this, scaleY: 0.05, scaleX: 1.3, alpha: 0, delay: 900, duration: 500, ease: 'Cubic.easeIn', onComplete: () => this.destroy() });
    this.emit('defeated');
    this.emit('quote', 'HET SPIJT ME, OPA. IK HEB ME VERGIST.');
  }
}
