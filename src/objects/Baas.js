import { BOSS } from '../config.js';

// What most bosses have in common: dropping in, taking hits, getting faster, falling over.
// A boss sets 'zwak' = the states in which hits count double, and 'frameAu' = the hurt frame.
export class Baas extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, arena, hp, key, [w, h], [ox, oy]) {
    super(scene, x, y, key, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.body.setSize(w, h).setOffset(ox, oy);
    this.arena = arena;
    this.hp = this.maxHp = hp;
    this.dir = -1;
    this.invulnUntil = 0;
    this.dead = false;
    this.lastAttack = null;
    this.beurt = 0;
    this.count = 0;
    this.state = 'intro';
    this.timer = 0;
    this.zwak = [];
  }

  // faster when hurt; slower with the TEMPO setting
  get anger() { return (1 + 0.5 * (1 - this.hp / this.maxHp)) * (this.scene?.tempo ?? 1); }

  setState(state, timer = 0) { this.state = state; this.timer = timer; }
  face(d) { this.dir = d; this.setFlipX(d > 0); }
  kies(lijst) { return Phaser.Utils.Array.GetRandom(lijst); }

  pose(frame) {
    this.body.setVelocityX(0);
    this.anims.stop();
    this.setFrame(frame);
  }

  // dropping in from above, and the first words
  intro(tekst) {
    if (!this.body.blocked.down) return;
    this.scene.cameras.main.shake(200, 0.008);
    this.emit('quote', tekst);
    this.setState('idle', 1700);
  }

  hit(dmg) {
    const now = this.scene.time.now;
    if (this.dead || this.state === 'intro' || now < this.invulnUntil) return false;
    this.invulnUntil = now + BOSS.invulnMs;
    this.hp = Math.max(0, this.hp - dmg * (this.zwak.includes(this.state) ? 2 : 1));
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    if (this.hp <= 0) this.die();
    else this.geraakt?.();
    return true;
  }

  die() {
    this.dead = true;
    this.setAlpha(1);
    this.anims.stop();
    this.setFrame(this.frameAu);
    this.body.setVelocity(-this.dir * 120, -300);
    this.body.checkCollision.none = true;
    this.emit('defeated');
    this.emit('quote', this.laatsteWoorden);
    this.scene.tweens.add({ targets: this, angle: 540 * -this.dir, alpha: 0, duration: 1400, onComplete: () => this.destroy() });
  }
}
