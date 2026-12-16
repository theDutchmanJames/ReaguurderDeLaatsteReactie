import { COLORS } from './config.js';
import { geluid } from './geluid.js';
import { makeLabel } from './text.js';

// A simple vertical menu: arrow keys (or W/S) to choose, Space/Enter to pick,
// left/right to toggle an item, or just tap/click an item.
//
// items: [{ text: () => 'LABEL', action: () => {}, toggle?: () => {} }]
export class Menu {
  constructor(scene, x, y, items, { spacing = 22, scrollFactor = 0, depth = 100 } = {}) {
    this.scene = scene;
    this.x = x; this.y = y;
    this.items = items;
    this.spacing = spacing;
    this.depth = depth;
    this.scrollFactor = scrollFactor;
    this.index = 0;
    this.active = true;
    this.labels = [];
    this.container = scene.add.container(0, 0).setDepth(depth).setScrollFactor(scrollFactor);

    const kb = scene.input.keyboard;
    this.keyHandler = (e) => {
      if (!this.active || !this.container.visible) return;
      const k = e.code;
      if (k === 'ArrowUp' || k === 'KeyW') this.move(-1);
      else if (k === 'ArrowDown' || k === 'KeyS') this.move(1);
      else if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'KeyA' || k === 'KeyD') this.toggle();
      else if (k === 'Space' || k === 'Enter') this.pick();
    };
    kb.on('keydown', this.keyHandler);
    scene.events.once('shutdown', () => kb.off('keydown', this.keyHandler));
    this.draw();
  }

  move(d) {
    geluid.sfx('blip');
    this.index = (this.index + d + this.items.length) % this.items.length;
    this.draw();
  }

  toggle() {
    geluid.sfx('kies');
    const it = this.items[this.index];
    if (it.toggle) { it.toggle(); this.draw(); }
  }

  pick() {
    geluid.sfx('kies');
    const it = this.items[this.index];
    (it.action ?? it.toggle)?.();
    this.draw();
  }

  draw() {
    for (const l of this.labels) l.destroy();
    this.labels = this.items.map((it, i) => {
      const on = i === this.index;
      const l = makeLabel(this.scene, it.text(), on
        ? { bg: COLORS.pink, fg: COLORS.white, border: COLORS.white, maxChars: 40 }
        : { bg: COLORS.black, fg: COLORS.greyLight, border: COLORS.grey, maxChars: 40 });
      l.setPosition(this.x, this.y + i * this.spacing);
      // whole row is tappable
      const hit = this.scene.add.zone(0, 0, Math.max(l.w, 160), this.spacing - 2).setInteractive();
      hit.on('pointerdown', () => { if (!this.active) return; this.index = i; this.pick(); });
      l.add(hit);
      this.container.add(l);
      return l;
    });
  }

  setVisible(v) { this.container.setVisible(v); return this; }
}
