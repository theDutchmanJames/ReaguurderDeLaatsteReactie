// Combines keyboard and on-screen touch buttons into one simple state.

// Written by the touch buttons in UIScene, read by Controls.
export const touchState = { left: false, right: false, jump: false, attack: false, rage: false };

export class Controls {
  constructor(scene) {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = scene.input.keyboard.addKeys({
      left: K.LEFT, right: K.RIGHT, up: K.UP, down: K.DOWN,
      a: K.A, d: K.D, w: K.W, s: K.S,
      space: K.SPACE,
      x: K.X, k: K.K, j: K.J, z: K.Z, caps: K.CAPS_LOCK,
    });
    this.prevJump = false;
    this.prevAttack = false;
    this.left = this.right = this.jumpHeld = false;
    this.jumpPressed = this.attackPressed = false;
  }

  update() {
    const k = this.keys;
    this.left = k.left.isDown || k.a.isDown || touchState.left;
    this.right = k.right.isDown || k.d.isDown || touchState.right;
    const jump = k.space.isDown || k.up.isDown || k.w.isDown || touchState.jump;
    const attack = k.x.isDown || k.k.isDown || k.j.isDown || touchState.attack;
    const down = k.down.isDown || k.s.isDown;
    const rage = k.z.isDown || k.caps.isDown || touchState.rage;
    this.jumpHeld = jump;
    this.jumpPressed = jump && !this.prevJump;
    this.attackPressed = attack && !this.prevAttack;
    this.downHeld = down;
    this.downPressed = down && !this.prevDown;
    this.ragePressed = rage && !this.prevRage;
    this.prevRage = rage;
    this.prevJump = jump;
    this.prevAttack = attack;
    this.prevDown = down;
  }

  get dir() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }
}
