import { OPA, BLOEDDRUK, KALMEREN, POWERUPS, moeilijkheid } from '../config.js';
import { geluid } from '../geluid.js';

// The player: a grumpy reaguurder with a keyboard.
export class Opa extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, speler) {
    super(scene, x, y, speler.sprite, 0);
    this.speler = speler;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Hitbox: narrower than the 48x48 frame, feet at the bottom of the frame.
    this.body.setSize(12, 36).setOffset(18, 12);
    this.setCollideWorldBounds(true);
    this.setDepth(10);

    this.facing = 1;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.jumpCut = false;
    this.attacking = false;
    this.attackCooldown = 0;
    this.hurtTimer = 0;
    this.invulnUntil = 0;
    this.dead = false;
    this.raging = false;
    this.baseWeapon = speler.wapen; // 'keyboard' (Opa), 'klus' (SNOR), 'bord' (VEGAMUTS) or 'pollepel' (OMA)
    this.weapon = this.baseWeapon;  // becomes 'hammer' with the banhammer power-up
    this.speedMul = 1;          // coffee makes this > 1
    this.jumpMul = 1;
    this.hats = 0;              // tin-foil hat: hits it can still absorb
    this.scoot = false;         // riding the scootmobiel: fast and untouchable
    this.windX = 0;             // wind pushing Opa around (wind turbines)
    this.bloeddruk = BLOEDDRUK.start;
    this.lastHurt = 0;

    this.on('animationupdate', (anim, frame) => {
      // frame index 2 of the attack = the actual swing
      if (anim.key.includes('-attack') && frame.index === 2) this.emit('swing', this);
    });
    this.on('animationcomplete', (anim) => { if (anim.key.includes('-attack')) this.attacking = false; });

    this.play(this.anim('opa-idle'));
  }

  // ('opa-walk' -> 'snor-walk' for SNOR, and '-h' with the banhammer). Rage has no hammer version.
  anim(name) {
    const n = name.replace(/^opa-/, `${this.speler.key}-`);
    return this.weapon === 'hammer' && !name.endsWith('-rage') && !name.endsWith('-lie') ? `${n}-h` : n;
  }

  get onGround() {
    return this.body.blocked.down || this.body.touching.down;
  }

  update(controls, delta) {
    if (this.dead) return;
    if (this.levelDone) { this.body.setVelocityX(0); return; }
    const body = this.body;
    const onGround = this.onGround;

    this.coyote = onGround ? OPA.coyoteMs : this.coyote - delta;
    this.jumpBuffer = controls.jumpPressed ? OPA.jumpBufferMs : this.jumpBuffer - delta;
    this.attackCooldown -= delta;
    this.hurtTimer -= delta;

    const stunned = this.hurtTimer > 0;

    // CAPS LOCK MODE: Opa stands still and types; arrows only turn him around.
    if (this.raging) {
      if (controls.dir !== 0) this.facing = controls.dir;
      this.setFlipX(this.facing < 0);
      body.setVelocityX(0);
      this.play(this.anim('opa-rage'), true);
      return;
    }

    // VEGAMUTS: hold down to lie down on the road in protest. She stays put
    // until you let go (no walking, jumping or swinging while lying there).
    this.lying = !!this.speler.liggen && controls.downHeld && onGround && !stunned && !this.attacking && !this.scoot;
    if (this.lying) {
      body.setVelocityX(this.windX);
      this.setFlipX(this.facing < 0);
      this.play(this.anim('opa-lie'), true);
      return;
    }

    // calm down slowly when nothing has annoyed Opa for a while
    const calm = moeilijkheid(this.scene.registry).calm;
    if (this.scene.time.now - this.lastHurt > KALMEREN.afterMs / calm && this.bloeddruk > BLOEDDRUK.start) {
      this.setBloeddruk(Math.max(BLOEDDRUK.start, this.bloeddruk - KALMEREN.perSecond * calm * delta / 1000));
    }

    // --- walking ---
    if (!stunned) {
      let target = controls.dir * OPA.speed * (this.scoot ? POWERUPS.scoot.speed : this.speedMul) + this.windX;
      if (this.attacking && onGround) target *= 0.35;
      const k = onGround ? OPA.accelGround : OPA.accelAir;
      const t = 1 - Math.pow(1 - k, delta / 16.67);
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, target, t));
      if (Math.abs(body.velocity.x) < 2 && controls.dir === 0 && !this.windX) body.setVelocityX(0);
      if (controls.dir !== 0 && !this.attacking) this.facing = controls.dir;
    }
    this.setFlipX(this.facing < 0);

    // --- jumping (with coyote time, jump buffer and variable height) ---
    if (!stunned && this.jumpBuffer > 0 && this.coyote > 0) {
      body.setVelocityY(-OPA.jump * this.jumpMul);
      geluid.sfx('spring');
      this.jumpBuffer = 0;
      this.coyote = 0;
      this.jumpCut = false;
    }
    if (!controls.jumpHeld && body.velocity.y < -60 && !this.jumpCut) {
      body.setVelocityY(body.velocity.y * 0.5);
      this.jumpCut = true;
    }

    // --- attacking ---
    if (!stunned && controls.attackPressed && this.attackCooldown <= 0) {
      this.attacking = true;
      this.attackCooldown = OPA.attackCooldownMs;
      this.play(this.anim('opa-attack'), true);
      geluid.sfx('zwiep');
    }

    // --- animation ---
    if (stunned) this.play(this.anim('opa-hurt'), true);
    else if (!this.attacking) {
      if (!onGround) this.play(this.anim(body.velocity.y < 0 ? 'opa-jump' : 'opa-fall'), true);
      else if (Math.abs(body.velocity.x) > 12 && (!this.scoot || this.scootLopen)) this.play(this.anim('opa-walk'), true);
      else this.play(this.anim('opa-idle'), true);
    }
  }

  startRage() {
    this.raging = true;
    this.attacking = false;
    this.hurtTimer = 0;
    this.setAlpha(1);
  }

  stopRage() {
    this.raging = false;
    this.play(this.anim('opa-idle'), true);
  }

  // Area in front of Opa that the keyboard hits.
  swingArea() {
    const [w, h] = this.weapon === 'hammer' ? [42, 44] : this.weapon === 'klus' ? [38, 40] : this.weapon === 'bord' ? [36, 40] : this.weapon === 'pollepel' ? [32, 36] : [30, 34];
    const cx = this.x + this.facing * (this.weapon === 'hammer' ? 22 : this.weapon === 'klus' ? 20 : this.weapon === 'bord' ? 19 : this.weapon === 'pollepel' ? 17 : 16);
    return new Phaser.Geom.Rectangle(cx - w / 2, this.body.y - (this.weapon === 'keyboard' ? 6 : 10), w, h);
  }

  // Something made Opa angrier. Returns true if it landed.
  hurt(amount, fromX) {
    if (this.dead || this.raging || this.scoot || this.levelDone || this.scene.time.now < this.invulnUntil) return false;
    // the tin-foil hat takes the hit
    if (this.hats > 0) {
      this.hats--;
      this.invulnUntil = this.scene.time.now + 900;
      this.scene.tweens.add({ targets: this, alpha: 0.5, duration: 80, yoyo: true, repeat: 4, onComplete: () => this.setAlpha(1) });
      this.emit('hatHit', this.hats);
      geluid.sfx('tink');
      return false;
    }
    this.setBloeddruk(this.bloeddruk + amount * moeilijkheid(this.scene.registry).damage);
    geluid.sfx('au');
    this.lastHurt = this.scene.time.now;
    this.attacking = false;
    this.hurtTimer = 350;
    this.invulnUntil = this.scene.time.now + 1200;
    const dir = Math.sign(this.x - fromX) || -this.facing;
    this.body.setVelocity(dir * 140, -170);
    this.scene.tweens.add({
      targets: this, alpha: 0.35, duration: 90, yoyo: true, repeat: 6,
      onComplete: () => this.setAlpha(1),
    });
    if (this.bloeddruk >= BLOEDDRUK.max) this.die();
    return true;
  }

  setBloeddruk(v) {
    this.bloeddruk = Phaser.Math.Clamp(v, BLOEDDRUK.min, BLOEDDRUK.max);
    this.scene.registry.set('bloeddruk', this.bloeddruk);
  }

  die() {
    this.dead = true;
    geluid.stopMuziek();
    this.scene.time.delayedCall(300, () => geluid.sfx('gameover'));
    this.play(this.anim('opa-hurt'), true);
    this.body.setVelocity(0, -200);
    this.body.setDragX(400);
    this.scene.tweens.add({ targets: this, angle: -90 * this.facing, duration: 500, ease: 'Bounce.easeOut' });
    this.scene.time.delayedCall(700, () => this.scene.registry.set('gameOver', true));
  }
}
