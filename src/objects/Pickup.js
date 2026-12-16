// A floating power-up that bobs up and down until Opa grabs it.
export const POWER_FRAMES = { banhammer: 0, aluhoedje: 1, koffie: 2, pil: 3, eerste: 4, scoot: 5 };

export class Pickup extends Phaser.GameObjects.Image {
  constructor(scene, x, y, type) {
    // a character can have its own version (OMA: white wine instead of coffee)
    super(scene, x, y, 'powerups', scene.speler?.pickups?.[type]?.frame ?? POWER_FRAMES[type]);
    scene.add.existing(this);
    this.type = type;
    this.setDepth(7);
    this.baseY = y;
    scene.tweens.add({ targets: this, y: y - 4, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    // little white sparkle so it catches the eye
    this.sparkle = scene.add.image(x + 7, y - 7, 'particles', 2).setDepth(7).setScale(0.75);
    scene.tweens.add({ targets: this.sparkle, alpha: 0.1, duration: 400, yoyo: true, repeat: -1 });
  }

  near(opa) {
    return Math.abs(opa.x - this.x) < 14 && Math.abs((opa.body.y + opa.body.height / 2) - this.y) < 26;
  }

  collect() {
    this.sparkle.destroy();
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({ targets: this, y: this.y - 16, alpha: 0, scale: 1.6, duration: 250, onComplete: () => this.destroy() });
  }
}
