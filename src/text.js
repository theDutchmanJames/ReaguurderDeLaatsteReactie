import { COLORS } from './config.js';

// Pixel text with a 1px black drop shadow, so it reads on any background.
// Returns a container; use .setText() on it to change the text.
export function pixelText(scene, x, y, str, { color = COLORS.white, scale = 1, origin = 0, shadow = true } = {}) {
  const c = scene.add.container(x, y);
  const parts = [];
  if (shadow) {
    const s = scene.add.bitmapText(scale, scale, 'font', str).setTint(COLORS.black).setScale(scale);
    parts.push(s);
  }
  const t = scene.add.bitmapText(0, 0, 'font', str).setTint(color).setScale(scale);
  parts.push(t);
  c.add(parts);
  for (const p of parts) p.setOrigin(origin, 0);
  c.setText = (s) => { for (const p of parts) p.setText(s); return c; };
  c.setColor = (col) => { t.setTint(col); return c; };
  c.textWidth = () => t.width;
  return c;
}

// Split text into lines of at most maxChars characters (on spaces).
export function wrapText(str, maxChars) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    if (line && (line + ' ' + word).length > maxChars) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

const even = (n) => Math.ceil(n / 2) * 2;

// A label: big pixel text on a coloured block with a 1px border.
// Container origin is the centre of the block.
export function makeLabel(scene, str, { bg, fg, border, scale = 1, maxChars = 22, font = 'font_bold' }) {
  const c = scene.add.container(0, 0);
  const t = scene.add.bitmapText(0, 0, font, wrapText(str, maxChars).join('\n'))
    .setScale(scale).setTint(fg).setCenterAlign();
  const w = even(t.width + 8), h = even(t.height + 6);
  const box = scene.add.rectangle(0, 0, w, h, bg).setStrokeStyle(1, border);
  t.setPosition(-Math.round(t.width / 2), -Math.round(t.height / 2) + 1);
  c.add([box, t]);
  c.w = w; c.h = h;
  return c;
}

// Keep something of size w x h fully inside the camera view (below the HUD).
function clampToView(scene, x, y, w, h) {
  const cam = scene.cameras.main;
  return [
    Math.round(Phaser.Math.Clamp(x, cam.scrollX + w / 2 + 4, cam.scrollX + cam.width - w / 2 - 4)),
    Math.round(Math.max(y, cam.scrollY + 22 + h / 2 + 4)),
  ];
}

// Pop-up word ("OPHEF!", "AUW!"): pops in, hangs a moment, floats up and fades.
// style 'pink' = pink label with white text, 'black' = black label with pink text.
export function popText(scene, x, y, str, style = 'pink') {
  const colors = style === 'black'
    ? { bg: COLORS.black, fg: COLORS.pink, border: COLORS.white }
    : { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black };
  const label = makeLabel(scene, str, colors).setDepth(50);
  const [lx, ly] = clampToView(scene, x, y - label.h / 2, label.w, label.h);
  label.setPosition(lx, ly).setScale(0.2);
  scene.tweens.add({ targets: label, scale: 1, duration: 160, ease: 'Back.easeOut' });
  scene.tweens.add({
    targets: label, y: ly - 18, alpha: 0, delay: 1000, duration: 450, ease: 'Cubic.easeIn',
    onComplete: () => label.destroy(),
  });
  return label;
}

// Comic speech bubble that hangs above a target and follows it.
export class SpeechBubble {
  constructor(scene, target, str, durationMs = 3000, tipOffset = 26) {
    this.tipOffset = tipOffset;
    this.scene = scene;
    this.target = target;
    this.c = scene.add.container(0, 0).setDepth(60);
    const t = scene.add.bitmapText(0, 0, 'font_bold', wrapText(str, 24).join('\n'))
      .setTint(COLORS.black).setCenterAlign();
    this.w = even(t.width + 12);
    this.h = even(t.height + 8);
    this.g = scene.add.graphics();
    t.setPosition(-Math.round(t.width / 2), -this.h - 3);
    this.c.add([this.g, t]);
    this.c.setScale(0.2);
    scene.tweens.add({ targets: this.c, scale: 1, duration: 180, ease: 'Back.easeOut' });
    this.timer = scene.time.delayedCall(durationMs, () => this.destroy());
    this.update();
  }

  // Keep the tail tip just above the target's head; the box stays on screen.
  update() {
    if (!this.c.active) return;
    if (!this.target.active) { this.destroy(); return; }
    const tipX = this.target.x, tipY = this.target.y - this.tipOffset;
    const cam = this.scene.cameras.main;
    const bx = Math.round(Phaser.Math.Clamp(tipX, cam.scrollX + this.w / 2 + 4, cam.scrollX + cam.width - this.w / 2 - 4));
    const by = Math.round(Math.max(tipY, cam.scrollY + 22 + this.h + 8));
    this.c.setPosition(bx, by);

    const { w, h } = this;
    const top = -h - 7, left = -w / 2;
    const tail = Phaser.Math.Clamp(Math.round(tipX - bx), left + 8, -left - 8);
    const g = this.g.clear();
    // box with a black border and a pink stripe, GeenStijl-comment style
    g.fillStyle(COLORS.black).fillRect(left - 1, top - 1, w + 2, h + 2);
    g.fillStyle(COLORS.white).fillRect(left, top, w, h);
    g.fillStyle(COLORS.pink).fillRect(left, top, 3, h);
    // tail: stepped pixel triangle
    for (let i = 0; i < 7; i++) {
      const half = 6 - i;
      g.fillStyle(COLORS.black).fillRect(tail - half - 1, top + h + i, half * 2 + 3, 1);
      if (half > 0) g.fillStyle(COLORS.white).fillRect(tail - half, top + h + i - (i === 0 ? 1 : 0), half * 2 + 1, i === 0 ? 2 : 1);
    }
  }

  destroy() {
    this.timer?.remove();
    this.c.destroy();
  }

  get active() { return this.c.active; }
}
