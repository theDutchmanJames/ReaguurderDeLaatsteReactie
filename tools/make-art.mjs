// Generates all pixel art for Reaguurder as plain PNG files in assets/.
// Run:  npm run art
//
// The PNGs are the "real" art: you can open and repaint them in Piskel or
// Aseprite. Note: running this script again OVERWRITES the PNGs, so once you
// start hand-editing a file, stop regenerating it (or remove it from the
// list at the bottom of this file).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePNG } from './png.mjs';
import { CHARS, GLYPHS } from './font.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------
// Palette: 49 colours. Greys, black, white and that unmistakable pink, plus outdoor colours.
// ---------------------------------------------------------------------------
export const PALETTE = [
  ['K', '#000000', 'zwart'],
  ['k', '#141414', 'bijna zwart'],
  ['D', '#242424', 'donkergrijs'],
  ['G', '#333333', 'zijbalk-grijs'],
  ['g', '#4d4d4d', 'grijs'],
  ['m', '#7a7a7a', 'middengrijs'],
  ['l', '#bdbdbd', 'lichtgrijs'],
  ['L', '#e6e6e6', 'bijna wit'],
  ['W', '#ffffff', 'wit'],
  ['P', '#ff2ea0', 'roze'],
  ['p', '#c4137a', 'donkerroze'],
  ['q', '#ff8ccc', 'lichtroze'],
  ['v', '#6b0a42', 'diep roze'],
  ['S', '#f0ad86', 'huid (blozend)'],
  ['s', '#d9785a', 'huid schaduw'],
  ['z', '#9c5a3a', 'huid donker'],
  ['F', '#e5533d', 'boos rood'],
  ['C', '#8c5b3c', 'vest'],
  ['c', '#5f3b26', 'vest donker'],
  ['B', '#c9965f', 'karton / knopen'],
  ['T', '#4b5066', 'broek'],
  ['t', '#30344a', 'broek donker'],
  ['r', '#b3263f', 'pantoffel'],
  ['R', '#6e1428', 'pantoffel donker'],
  ['w', '#6e4a30', 'hout'],
  ['x', '#4a301f', 'hout donker'],
  ['y', '#93653f', 'hout licht'],
  ['E', '#f2f2f2', 'toetsenbord (wit)'],
  ['e', '#a8a8a8', 'toetsen'],
  ['N', '#1d2245', 'nachtlucht'],
  ['n', '#34407a', 'nachtlucht licht'],
  ['Y', '#ffd65c', 'lamp / maan'],
  ['O', '#3f6b3a', 'trui groen'],
  ['o', '#284526', 'trui donkergroen'],
  ['j', '#6f9450', 'trui mosgroen'],
  ['A', '#9fd0ee', 'lucht licht'],
  ['a', '#6aa8d8', 'lucht'],
  ['Q', '#b0503f', 'baksteen'],
  ['u', '#73302a', 'baksteen donker'],
  ['U', '#a39b8e', 'klinkers'],
  ['Z', '#6e675d', 'klinkers donker'],
  ['V', '#6cb33f', 'gras'],
  ['I', '#43812a', 'gras donker'],
  ['J', '#a3d65f', 'gras licht'],
  ['M', '#e8423a', 'tulp rood'],
  ['H', '#2a1810', 'haar donkerbruin'],
  ['X', '#b9a3dc', 'lila'],
  ['f', '#7d63a8', 'lila donker'],
  ['b', '#f2e6a0', 'droge witte wijn'],
  ['i', '#4ee6ee', 'gloed cyaan'],
  ['d', '#173a52', 'datacentrum donker'],
];
const HEX = Object.fromEntries(PALETTE.map(([k, h]) => [k, h]));
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// ---------------------------------------------------------------------------
// Tiny raster image helper
// ---------------------------------------------------------------------------
class Img {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Uint8Array(w * h * 4);
  }
  px(x, y, c) {
    if (!c || c === '.' || c === ' ') return;
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const h = HEX[c];
    if (!h) throw new Error(`Unknown palette colour "${c}"`);
    this.d.set([...rgb(h), 255], (y * this.w + x) * 4);
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
  }
  box(x, y, w, h, fill, line = 'K') {
    this.rect(x, y, w, h, line);
    this.rect(x + 1, y + 1, w - 2, h - 2, fill);
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const o = Math.floor((t - 1) / 2);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n);
      const y = Math.round(y0 + ((y1 - y0) * k) / n);
      this.rect(x - o, y - o, t, t, c);
    }
  }
  disc(cx, cy, r, c) {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.px(cx + x, cy + y, c);
  }
  stamp(rows, x, y, { flip = false, map = {} } = {}) {
    const w = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const m = map[ch];
        ch = typeof m === 'function' ? m(i, j) : m ?? ch;
        this.px(x + (flip ? w - 1 - i : i), y + j, ch);
      }
    });
  }
  text(str, x, y, c) {
    for (const ch of str.toUpperCase()) {
      const g = GLYPHS[ch] ?? GLYPHS['?'];
      g.forEach((row, j) => [...row].forEach((p, i) => p === '#' && this.px(x + i, y + j, c)));
      x += 6;
    }
  }
  textCentered(str, cx, y, c) {
    this.text(str, cx - Math.floor((str.length * 6 - 1) / 2), y, c);
  }
  blit(src, dx, dy) {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const i = (y * src.w + x) * 4;
        if (src.d[i + 3] === 0) continue;
        const tx = dx + x, ty = dy + y;
        if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) continue;
        this.d.set(src.d.subarray(i, i + 4), (ty * this.w + tx) * 4);
      }
  }
  save(rel) {
    const file = path.join(ROOT, 'assets', rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, encodePNG(this.w, this.h, this.d));
    console.log('  wrote assets/' + rel.replace(/\\/g, '/'), `(${this.w}x${this.h})`);
  }
}

// Simple deterministic random, so the art is the same every run.
let seed = 1234;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------------------
// OPA  (frames are 48x48, Opa's body is centred at x = 24, faces right)
// ---------------------------------------------------------------------------
// Modelled on the real Opa: long messy grey-brown hair, grey stubble goatee,
// ruddy face, angry snarl with teeth, AirPod in his ear. 'h' = streaky hair.
const HEAD = [
  '....KKKKKKKK......',
  '..KKhhhhhhhhKK....',
  '.KhhhhhhhhhhhhKK..',
  'KhhhhhhhhhhhhhhhK.',
  'KhhhhhhhhhhhSSSK..',
  'KhhhhhhhhSSSSSSK..',
  '.KhhhhhhSSKKKSSSK.',
  'KhhhhhhsSSSSSKKSK.',
  'KhhhhhsWsSWWKSSSK.',
  '.KhhhhsWsSSSSSSSSK',
  'KhhhhhhssSSSSsSSSK',
  'KhhhhhhhsSSSsssssK',
  '.KhhhhhhKSSSSSSSK.',
  '.KhhhhhKKsSmKKKKK.',
  '..KhhhhKKmlKmlmlK.',
  '...KKKK.KlmlmlmK..',
  '........KKmlmlK...',
  '..........KKKK....',
];
// Wavy, swept-back hair: soft horizontal waves, mostly grey with a hint of brown.
const HAIR = ['m', 'l', 'm', 'g', 'l', 'y', 'm', 'L'];
const hair = (i, j) => HAIR[(Math.floor((j + Math.round(1.4 * Math.sin(i * 0.8))) / 2) + 8) % HAIR.length];

// Forest-green country sweater: ribbed collar, a Nordic band of little pine
// trees across the chest, cable knit below.
const TORSO = [
  '...KKKKKKKK...',
  '..KjjjjjjjjK..',
  '.KOjOOOOOjOOK.',
  '.KooooooooooK.',
  '.KoLooLooLoooK',
  '.KLLLLLLLLLooK',
  '.KoyooyooyoooK',
  '.KOjOOOOOOjOOK',
  '.KOoOOOOOOoOOK',
  '.KOjOOOOOOjOOK',
  '.KOoOOOOOOoOOK',
  '.KOjOOOOOOjOOK',
  '.KjjjjjjjjjjK.',
  '..KKKKKKKKKK..',
];

const SLIPPER = ['.KKKKK..', 'KrrrrrK.', 'KrRrRrrK', '.KKKKKKK'];

const O = 8; // x offset of the 32px-wide body inside a 48px frame

function drawLeg(img, x, lift, back, ch = OPA) {
  const top = 33, bottom = 43 - lift;
  img.rect(x, top, 5, bottom - top + 1, 'K');
  const [legF, legB] = ch.leg ?? ['T', 't'];
  img.rect(x + 1, top, 3, bottom - top + 1, back ? legB : legF);
  img.stamp(ch.foot, x - 1, bottom + 1, { map: back ? ch.footBack : {} });
}

// White keyboard seen from above: a 5px-wide body with two rows of keys and a
// space bar, drawn along the line from (x0,y0) to (x1,y1) at any angle.
function drawKeyboard(img, [x0, y0], [x1, y1]) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len; // along the keyboard
  const px = -uy, py = ux;                           // across the keyboard
  const at = (k, o, c) => img.px(x0 + ux * k + px * o, y0 + uy * k + py * o, c);
  img.line(x0, y0, x1, y1, 'K', 7);
  // body: grey gaps between the keys, light frame edge
  for (let k = -1; k <= len + 1; k += 0.5) {
    for (let o = -2; o <= 2; o += 0.5) at(k, o, 'e');
    at(k, 2.5, 'l');
  }
  // keys: two staggered rows, plus a long space bar near the far end
  const spaceFrom = len * 0.45, spaceTo = len * 0.8;
  for (let k = 0; k <= len; k += 0.5) {
    const ki = Math.round(k);
    if (ki % 2 === 0) at(k, -1.5, 'E');
    if (ki % 2 === 1) at(k, 0, 'E');
    if (k >= spaceFrom && k <= spaceTo) at(k, 1.5, 'E');
    else if (ki % 2 === 0) at(k, 1.5, 'E');
  }
}

function drawArm(img, [sx, sy], [hx, hy], sleeve = 'O', hand = 'S') {
  img.line(sx, sy, hx, hy, 'K', 4);
  img.line(sx, sy, hx, hy, sleeve, 2);
  img.rect(hx - 2, hy - 2, 5, 5, 'K');
  img.rect(hx - 1, hy - 1, 3, 3, hand);
}

// One entry per animation frame. Coordinates are in 32px body space (+O).
const OPA_FRAMES = [
  // 0-1 idle (breathing)
  { legs: [[11, 0], [16, 0]], dy: 0, hand: [21, 29], kb: [[25, 23], [25, 39]] },
  { legs: [[11, 0], [16, 0]], dy: 1, hand: [21, 30], kb: [[25, 24], [25, 40]] },
  // 2-5 walk
  { legs: [[10, 0], [18, 0]], dy: 0, hand: [22, 29], kb: [[26, 23], [26, 39]] },
  { legs: [[13, 2], [15, 0]], dy: -1, hand: [21, 28], kb: [[25, 22], [25, 38]] },
  { legs: [[18, 0], [10, 0]], dy: 0, hand: [20, 29], kb: [[24, 23], [24, 39]] },
  { legs: [[15, 0], [13, 2]], dy: -1, hand: [21, 28], kb: [[25, 22], [25, 38]] },
  // 6 jump, 7 fall
  { legs: [[10, 4], [17, 2]], dy: -1, hand: [27, 19], kb: [[29, 4], [29, 20]] },
  { legs: [[11, 0], [17, 1]], dy: 0, hand: [26, 22], kb: [[27, 7], [31, 23]] },
  // 8-10 attack: wind-up, swing, follow-through
  { legs: [[10, 0], [18, 0]], dy: 0, hand: [14, 9], kb: [[16, 9], [3, 1]], kbBehind: true },
  {
    legs: [[10, 0], [18, 0]], dy: 0, hand: [25, 18], kb: [[25, 19], [36, 5]],
    extra: (img) => {
      // motion swoosh
      for (const [x, y] of [[38, 4], [40, 7], [41, 11], [41, 15], [40, 19], [38, 22]]) img.px(O + x, y, 'W');
      for (const [x, y] of [[36, 3], [39, 9], [40, 13], [39, 17]]) img.px(O + x, y, 'L');
    },
  },
  {
    legs: [[10, 0], [18, 0]], dy: 0, hand: [25, 25], kb: [[25, 25], [38, 25]],
    extra: (img) => {
      // keys flying off
      img.rect(O + 38, 18, 2, 2, 'E'); img.px(O + 38, 18, 'e');
      img.rect(O + 35, 15, 2, 2, 'E');
      img.px(O + 39, 22, 'L');
    },
  },
  // 11 hurt (red face, flailing)
  {
    legs: [[11, 1], [17, 0]], dy: 0, hand: [29, 13], kb: [[31, 2], [31, 17]], face: 'angry',
    extra: (img) => {
      for (const [x, y] of [[6, 4], [5, 2], [7, 1], [27, 3], [28, 1], [26, 0]]) img.px(O + x, y, 'L');
    },
  },
  // 12-15 CAPS LOCK MODE: red face, steam from the ears, typing like mad
  ...[0, 1, 2, 3].map((i) => ({
    legs: [[11, 0], [16, 0]], dy: i % 2, face: 'angry',
    kb: [[20, 28], [37, 28]],
    hand: i % 2 ? [27, 29] : [27, 25],
    hand2: i % 2 ? [33, 25] : [33, 29],
    extra: (img) => {
      const puffs = [
        [[5, 6], [3, 3], [1, 1]], [[6, 5], [4, 2], [2, 0]],
        [[5, 7], [2, 4], [3, 1]], [[6, 6], [5, 3], [2, 2]],
      ][i];
      for (const [x, y] of puffs) { img.rect(O + x, y, 2, 2, 'L'); img.px(O + x, y, 'W'); }
      // letters flying off the keys
      const bits = [[[36, 20], [40, 16]], [[38, 18], [42, 21]], [[37, 15], [41, 19]], [[39, 21], [43, 15]]][i];
      for (const [x, y] of bits) img.rect(O + x, y, 2, 2, 'W');
    },
  })),
];

// End-of-level poses (frames 18-19), drawn without a weapon. The prop (workbench,
// picnic table, tree) stands in front of the character in the game and hides the legs.
const pint = (img, x, y, tilt) => {   // a pint of beer with a foam head; tilt = raised to the mouth
  if (tilt) {
    img.box(x, y, 8, 6, 'Y', 'K'); img.rect(x + 1, y + 1, 2, 4, 'W'); img.rect(x + 6, y + 2, 1, 2, 'B');
    img.rect(x - 2, y + 2, 2, 3, 'K'); img.px(x - 1, y + 3, 'W');
  } else {
    img.box(x, y, 6, 8, 'Y', 'K'); img.rect(x + 1, y + 1, 4, 2, 'W'); img.rect(x + 2, y + 4, 1, 3, 'B');
    img.rect(x + 6, y + 3, 2, 3, 'K'); img.px(x + 6, y + 4, 'Y');
  }
};
const KLAAR_FRAMES = {
  // SNOR drinks a beer behind his workbench
  snor: [
    { legs: [[11, 0], [16, 0]], dy: 0, hand: [19, 16], extra: (img) => pint(img, O + 21, 11, true) },
    { legs: [[11, 0], [16, 0]], dy: 1, hand: [24, 27], extra: (img) => pint(img, O + 22, 20, false) },
  ],
  // OMA at the picnic table: a meatball on her fork to her mouth, then resting
  oma: [
    { legs: [[11, 0], [16, 0]], dy: 0, hand: [20, 15], extra: (img) => { img.line(O + 21, 14, O + 24, 11, 'l', 1); img.disc(O + 25, 10, 2, 'c'); img.px(O + 24, 9, 'w'); } },
    { legs: [[11, 0], [16, 0]], dy: 1, hand: [25, 27], extra: (img) => img.line(O + 26, 27, O + 29, 24, 'l', 1) },
  ],
  // VEGAMUTS hugs a tree: both arms reaching around the trunk, a heart or two
  amazone: [
    { legs: [[12, 0], [17, 0]], dy: 0, hand: [31, 26], hand2: [30, 22], extra: (img) => { img.rect(O + 24, 2, 2, 2, 'P'); img.rect(O + 27, 2, 2, 2, 'P'); img.rect(O + 24, 4, 5, 2, 'P'); img.rect(O + 25, 6, 3, 1, 'P'); img.px(O + 26, 7, 'P'); } },
    { legs: [[12, 0], [17, 0]], dy: 1, hand: [31, 27], hand2: [30, 23], extra: (img) => { img.rect(O + 27, 0, 2, 2, 'q'); img.rect(O + 30, 0, 2, 2, 'q'); img.rect(O + 27, 2, 5, 2, 'q'); img.rect(O + 28, 4, 3, 1, 'q'); } },
  ],
};

// Each character's own CAPS LOCK MODE (frames 12-15) instead of a keyboard:
// SNOR an angle grinder spraying sparks, VEGAMUTS a megaphone, OMA a pollepel on a frying pan.
const stoom = (img, i) => {   // steam from the ears, like Opa
  const puffs = [[[5, 6], [3, 3], [1, 1]], [[6, 5], [4, 2], [2, 0]], [[5, 7], [2, 4], [3, 1]], [[6, 6], [5, 3], [2, 2]]][i];
  for (const [x, y] of puffs) { img.rect(O + x, y, 2, 2, 'L'); img.px(O + x, y, 'W'); }
};
const RAGE_FRAMES = {
  snor: [0, 1, 2, 3].map((i) => ({
    legs: [[11, 0], [16, 0]], dy: i % 2, face: 'angry',
    hand: [24, 25 + (i % 2)], hand2: [30, 24 + (i % 2)],
    extra: (img) => {
      stoom(img, i);
      const y = 22 + (i % 2);
      img.box(O + 22, y, 12, 5, 'Y', 'K'); img.rect(O + 23, y + 1, 3, 3, 'g');    // yellow grinder body
      img.box(O + 33, y - 1, 3, 7, 'm', 'K');                                    // gear head
      img.disc(O + 36, y + 2, 4, 'K'); img.disc(O + 36, y + 2, 3, 'l'); img.px(O + 36, y + 2, 'K');   // the disc
      img.rect(O + 33, y - 4, 7, 2, 'g');                                        // guard
      // sparks spraying forward and down
      // sparks spraying down from the disc (frame is 48 wide: O + 38 is the edge)
      const sp = [[[34, 28], [36, 31], [38, 29], [35, 35], [37, 38]], [[35, 30], [37, 27], [38, 33], [34, 37], [36, 40]],
                  [[36, 29], [34, 33], [38, 31], [37, 36], [35, 39]], [[37, 28], [35, 31], [38, 35], [36, 38], [34, 34]]][i];
      for (const [x, yy] of sp) { img.px(O + x, yy + (i % 2), 'Y'); img.px(O + x - 1, yy - 1 + (i % 2), 'F'); }
    },
  })),
  // VEGAMUTS flings tomato soup out of a can, like activists in a museum
  amazone: [0, 1, 2, 3].map((i) => ({
    legs: [[10, 0], [17, 0]], dy: i % 2, face: 'angry',
    hand: i % 2 ? [29, 19] : [6, 17],
    extra: (img) => {
      stoom(img, i);
      const can = (x, y) => { img.box(x, y, 6, 7, 'M', 'K'); img.rect(x + 1, y + 2, 4, 3, 'W'); img.px(x + 2, y + 3, 'M'); img.rect(x, y, 6, 1, 'l'); };
      if (i % 2) {
        can(O + 29, 14);
        // the soup flies out in an arc
        const drops = i === 1 ? [[36, 12], [38, 10], [40, 12], [37, 15], [39, 16], [36, 18], [38, 20]] : [[37, 10], [39, 13], [40, 17], [38, 19], [36, 15], [39, 8], [37, 22]];
        for (const [x, y] of drops) { img.rect(O + x, y, 2, 2, 'M'); img.px(O + x, y, 'F'); }
        img.rect(O + 35, 13, 2, 2, 'F');
      } else {
        can(O + 1, 10);   // winding up, arm back
        for (const [x, y] of i === 0 ? [[2, 8], [5, 7]] : [[3, 7], [1, 9]]) img.px(O + x, y, 'M');   // a drip
      }
    },
  })),
  oma: [0, 1, 2, 3].map((i) => ({
    legs: [[11, 0], [16, 0]], dy: i % 2, face: 'angry',
    hand2: [27, 25], hand: i % 2 ? [26, 19] : [22, 10],
    extra: (img) => {
      stoom(img, i);
      // frying pan held out in front
      img.rect(O + 27, 25, 4, 2, 'K'); img.rect(O + 28, 25, 3, 1, 'x');
      img.box(O + 31, 22, 12, 6, 'g', 'K'); img.rect(O + 32, 23, 10, 1, 'm');
      // the pollepel coming down on it
      if (i % 2) { img.line(O + 26, 19, O + 34, 22, 'w', 2); img.disc(O + 35, 21, 2, 'y');
        for (const [x, y] of [[37, 17], [40, 16], [43, 18], [36, 15]]) img.px(O + x, y, 'Y'); }   // KLANG!
      else { img.line(O + 22, 10, O + 28, 4, 'w', 2); img.disc(O + 29, 3, 2, 'y'); }
    },
  })),
};

// Pink banhammer: handle from the hand, big head at the far end of the weapon line.
function drawHammer(img, hand, [ax, ay], [bx, by]) {
  const [hx, hy] = hand;
  const da = Math.hypot(ax - hx, ay - hy), db = Math.hypot(bx - hx, by - hy);
  let [ex, ey] = da > db ? [ax, ay] : [bx, by];
  let len = Math.hypot(ex - hx, ey - hy) || 1;
  const ux = (ex - hx) / len, uy = (ey - hy) / len;
  len = Math.min(Math.max(len, 9), 13);
  ex = hx + ux * len; ey = hy + uy * len;
  img.line(hx, hy, ex, ey, 'K', 4);
  img.line(hx, hy, ex, ey, 'y', 2);
  const px = -uy, py = ux;
  const at = (a, b, c) => img.px(ex + ux * a + px * b, ey + uy * a + py * b, c);
  for (let a = -4; a <= 4; a += 0.5) for (let b = -6.5; b <= 6.5; b += 0.5) at(a, b, 'K');
  for (let a = -3; a <= 3; a += 0.5) for (let b = -5.5; b <= 5.5; b += 0.5) at(a, b, a < -1.5 ? 'q' : a > 1.5 ? 'p' : 'P');
  for (let b = -4; b <= 4; b += 0.5) at(0, b, 'W');   // white stripe
}

// ---------------------------------------------------------------------------
// Playable characters. Each one: how to draw the head, the torso, sleeve
// colour and footwear. All share the same poses (OPA_FRAMES).
// ---------------------------------------------------------------------------
const OPA = {
  head: (img, dy, angry) => img.stamp(HEAD, O + 7, 3 + dy, { map: angry ? { S: 'F', s: 'z', h: hair } : { h: hair } }),
  torso: () => TORSO,
  sleeve: 'O',
  foot: SLIPPER,
  footBack: { r: 'R', R: 'v' },
};

// SNOR: a rugged cowboy. Hat pulled down over his eyes, a huge drooping
// moustache, red bandana, leather waistcoat over a denim shirt, boots with spurs.
const COWBOY_TORSO = [
  '...KKKKKKKK...',
  '..KMMMMMMMMK..',
  '.KcCMMMMMMCcK.',
  '.KcCaMMMMaCcK.',
  '.KcCaaMMaaCccK',
  '.KcCaaaaaaCccK',
  '.KcCaaaaaaaCcK',
  '.KcCaaaaaaaCcK',
  '.KcCaaaaaaaCcK',
  '.KcCaaaaaaaCcK',
  '.KKKKKKKKKKKKK',
  '.KkkkkYYkkkkkK',
  '.KTTTTTTTTTTK.',
  '..KKKKKKKKKK..',
];
const BOOT = ['.KKKKK..', 'KyyyyyK.', 'KyyyyyKK', 'KxxxxxxK'];

// SNOR's head, pixel by pixel (23 wide). Faces right; the hat hides his eyes.
//   B/y/C = hat, k/G = black hair and moustache, c = shadow under the brim, S/s = skin, g = stubble
const COWBOY_HEAD = [
  '.......KKKKKKKK........',
  '......KyyBBCCBBBK......',
  '......KyBBBBBBBBK......',
  '......KxxxxxxxYxK......',
  '.KK...KxxxxxxxxxK...KK.',
  'KBBKKKKBBBBBBBBBKKKKBBK',
  'KyyyyyyyyyyyyyyyyyyyyyK',
  '.KKKKKKKKKKKKKKKKKKKKK.',
  '....KkkkcccccccccccK...',
  '....KkkksSSSSSSSSSSK...',
  '....KkkksSSSSSSSSSSSK..',
  '....KkkksSSSSSSSSSSSSK.',
  '....KkksSSSSSSKKKKKKK..',
  '....KkksSSSSKKkkkkkkkK.',
  '....KkksSKKkkkGGGkkkkkK',
  '....KkkKkkkkkkkkkkkkkkK',
  '...KkkkkkkKsSSSSKkkkkK.',
  '...KkkkkkKsSgSgSSKkkkK.',
  '...KkkkkK.KsSgSSSKkkkK.',
  '....KkkK..KKsSSKKKkkK..',
  '....KkkK....KKKK.KkkK..',
  '.....KK...........KK...',
];

function drawCowboyHead(img, x, y, angry = false) {
  img.stamp(COWBOY_HEAD, x, y, { map: angry ? { S: 'F', s: 'z' } : {} });
}

const SNOR = {
  head: (img, dy, angry) => drawCowboyHead(img, O + 3, 1 + dy, angry),
  torso: () => COWBOY_TORSO,
  sleeve: 'a',
  foot: BOOT,
  footBack: { y: 'w', x: 'K' },
};

// SNOR's "klustoetsenbord": a big grey sledgehammer with a keyboard duct-taped
// onto the head. Handle from the hand, head at the far end of the weapon line.
function drawKlushamer(img, hand, [ax, ay], [bx, by]) {
  const [hx, hy] = hand;
  const da = Math.hypot(ax - hx, ay - hy), db = Math.hypot(bx - hx, by - hy);
  let [ex, ey] = da > db ? [ax, ay] : [bx, by];
  let len = Math.hypot(ex - hx, ey - hy) || 1;
  const ux = (ex - hx) / len, uy = (ey - hy) / len;
  len = Math.min(Math.max(len, 10), 14);
  ex = hx + ux * len; ey = hy + uy * len;
  img.line(hx, hy, ex, ey, 'K', 4);
  img.line(hx, hy, ex, ey, 'w', 2);                       // wooden handle
  const px = -uy, py = ux;
  const at = (a, b, c) => img.px(ex + ux * a + px * b, ey + uy * a + py * b, c);
  for (let a = -5; a <= 5; a += 0.5) for (let b = -7.5; b <= 7.5; b += 0.5) at(a, b, 'K');
  for (let a = -4; a <= 4; a += 0.5) for (let b = -6.5; b <= 6.5; b += 0.5) at(a, b, a < -2.5 ? 'm' : a > 2.5 ? 'G' : 'g');   // steel head
  // a small keyboard taped onto the middle of the head
  for (let a = -1.5; a <= 1.5; a += 0.5) for (let b = -3; b <= 3; b += 0.5) at(a, b, 'e');
  for (let b = -2.5; b <= 2.5; b += 1) { at(-0.5, b, 'E'); at(1, b + 0.5, 'E'); }
  // silver duct tape over both ends of the keyboard
  for (const tb of [-4, 3.5]) for (let a = -4.5; a <= 4.5; a += 0.5) at(a, tb, 'L');
}

// VEGAMUTS (sprite key 'amazone'): a vegan hippie who hugs trees. Long
// dark-brown hair with a flower crown, a baggy tie-dye tunic with a peace
// necklace, cream peasant sleeves, wide moss-green flares and sandals.
// H/x/c = dark brown hair; V/q/Y/W = flowers in the crown.
const AMAZONE_HEAD = [
  '.....KKKKKKK.......',
  '...KKHxxxxxcKK.....',
  '..KHxxxccxxxxxK....',
  '.KHqxccxYxxxWxxK...',
  '.KVqVYVWVqVYVqVYK..',
  'KHxxxxcxxxxxSSSK...',
  'KHxxxcxxxxxSSSSSK..',
  'KHxxcxxxxxxScccSK..',
  'KHxxxxxxxsSSSSSSSK.',
  'KHHxxxxxxsSSSKWKSSK',
  'KHxxcxxxxxsSzSzSSsK',
  'KHxcxxxxxxsSSSSSSSK',
  'KHxxxxcxxxsSSSSSSK.',
  'KHxxxcxxxxsSSSrrSK.',
  '.KHxcxxxxxKsSSSSK..',
  '.KHxxxxxxxKKsSSK...',
  '.KHHxcxxxK..KsSK...',
  '..KHxxxxK...KsSK...',
  '..KHHxxK...........',
  '...KHHK............',
  '....KK.............',
];
// A baggy tie-dye tunic, generated: a colourful spiral, a V-neck, a cord
// necklace with a peace pendant, and a fringe at the hem.
const AMAZONE_TORSO = (() => {
  const inside = [null, [3, 10], [2, 11], [2, 11], [2, 11], [2, 11], [2, 11], [2, 11], [2, 11], [2, 11], [1, 12], [1, 12], [1, 12]];
  const DYE = ['P', 'Y', 'V', 'a', 'F', 'q'];
  const rows = [];
  for (let r = 0; r < 14; r++) {
    let row = '';
    for (let c = 0; c < 14; c++) {
      const span = inside[r];
      if (r === 0) { row += c >= 3 && c <= 10 ? 'K' : '.'; continue; }
      if (r === 13) { row += c >= 1 && c <= 12 && c % 2 ? 'K' : '.'; continue; }
      if (c === span[0] - 1 || c === span[1] + 1) { row += 'K'; continue; }
      if (c < span[0] || c > span[1]) { row += '.'; continue; }
      const dx = c - 6.5, dy = r - 6.5;
      const d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
      let ch = DYE[((Math.floor(d * 0.9 + ang * 0.95) % DYE.length) + DYE.length) % DYE.length];
      if (r === 1 && c >= 5 && c <= 8) ch = 'S';                     // V-neck
      if (r === 2 && (c === 6 || c === 7)) ch = 'S';
      if ((r === 2 && (c === 5 || c === 8)) || (r === 3 && (c === 6 || c === 7))) ch = 'L';   // cord
      if (r === 4 && (c === 6 || c === 7)) ch = 'W';                 // peace pendant
      if (r === 5 && (c === 6 || c === 7)) ch = c === 6 ? 'W' : 'K';
      if (r === 12 && c % 2 === 0) ch = 'K';                        // fringe
      row += ch;
    }
    rows.push(row);
  }
  return rows;
})();
const SANDAL = ['.KSSSK..', 'KyySyyK.', 'KSSSSSKK', 'KxxxxxxK'];

const AMAZONE = {
  head: (img, dy, angry) => img.stamp(AMAZONE_HEAD, O + 6, 2 + dy, { map: angry ? { S: 'F', s: 'z' } : {} }),
  torso: () => AMAZONE_TORSO,
  sleeve: 'L',
  foot: SANDAL,
  footBack: { S: 's', y: 'x' },
  leg: ['j', 'I'],
  hips: 'j',
};

// AMAZONE's weapon: an acoustic guitar, held by the neck and swung like an
// axe. Neck from the hand, the body at the far end of the weapon line.
function drawGitaar(img, hand, [ax, ay], [bx, by]) {
  const [hx, hy] = hand;
  const da = Math.hypot(ax - hx, ay - hy), db = Math.hypot(bx - hx, by - hy);
  let [ex, ey] = da > db ? [ax, ay] : [bx, by];
  let len = Math.hypot(ex - hx, ey - hy) || 1;
  const ux = (ex - hx) / len, uy = (ey - hy) / len;
  len = 5;
  ex = hx + ux * len; ey = hy + uy * len;
  const px = -uy, py = ux;
  // headstock just behind the hand
  const sx = hx - ux * 4, sy = hy - uy * 4;
  img.line(sx, sy, hx, hy, 'K', 4);
  img.line(sx, sy, hx, hy, 'D', 2);
  // neck with frets
  img.line(hx, hy, ex, ey, 'K', 4);
  img.line(hx, hy, ex, ey, 'x', 2);
  for (let k = 2; k < len - 1; k += 2) img.px(hx + ux * k, hy + uy * k, 'l');
  // body: an acoustic guitar. Two rounded bouts in light wood, dark edge,
  // a round black sound hole and a dark bridge. Drawn per pixel (inverse
  // mapping) so the outline has no gaps at any angle.
  const ell = (a, b, ca, r) => ((a - ca) / (r * 0.8)) ** 2 + (b / r) ** 2 <= 1;
  const body = (a, b, g) => ell(a, b, 1.5, 3.2 + g) || ell(a, b, 7, 4.5 + g);
  for (let y = Math.floor(ey - 14); y <= ey + 14; y++) {
    for (let x = Math.floor(ex - 14); x <= ex + 14; x++) {
      const dx = x - ex, dy = y - ey;
      const a = dx * ux + dy * uy, b = dx * px + dy * py;
      if (!body(a, b, 0.9)) continue;
      let c = 'K';
      if (body(a, b, 0)) {
        c = b < -2 ? 'B' : b > 2.2 ? 'y' : 'Y';
        if (Math.hypot(a - 3, b) <= 1.3) c = 'K';                      // sound hole
        else if (Math.abs(a - 8) < 0.6 && Math.abs(b) <= 2) c = 'x';   // bridge
        else if (Math.abs(b) < 0.5 && a < 8) c = 'l';                  // strings
      }
      img.px(x, y, c);
    }
  }
}

// OMA: a posh lady. Sleek, shoulder-length chic silver-grey hair, pearls, a navy blazer with gold
// buttons and brooch, cream trousers, black pumps, white
// gloves, a glass of dry white wine in her other hand and a wooden cooking spoon.
const OMA_HEAD = [
  '....KKKKKKK.......',
  '..KKlLWWLLlKK.....',
  '.KlLWWLLLLLLlK....',
  'KlLLlllLLLLWLlK...',
  'KlLlllllLLLLLllK..',
  'KlLlllllllllSSlK..',
  'KllLlllllSSSSSSK..',
  'KmlLlllmSSSmmmSK..',
  'KmlLllmlSSSSSSSK..',
  'KgmlLlmsSSKWKSSSK.',
  'KmllLlmsSSSSSSSSSK',
  'KgmlLlmssSSSSSsSSK',
  'KmllLlmKsSqSSSSSK.',
  'KgmlLlmKsSSSrrrSK.',
  'KmllLlmKKsSSSSSK..',
  '.KgmLlmK.KsSSSK...',
  '.KmlLlK...KKKK....',
  '..KmlK............',
  '...KK.............',
];
const OMA_TORSO = [
  '...KKKKKKKK...',
  '..KTWLWLWLTK..',
  '.KTTtWLWLtTTK.',
  '.KTTTtTTtTTTTK',
  '.KTTTTtTtTTTTK',
  '.KTYTTTtTTTTTK',
  '.KTTTTTtTTTTTK',
  '.KTTTTTYTTTTTK',
  '.KTTTTTtTTTTTK',
  '.KTTTTTYTTTTTK',
  '.KTTTTTtTTTTTK',
  '.KTTTTTtTTTTTK',
  '.KttttttttttK.',
  '..KKKKKKKKKK..',
];
const PUMP = ['.KKKKK..', 'KkkkkkK.', 'KkgkkkKK', '.KKKKKKK'];
// a glass of dry white wine (only dry white!) held up in a white glove, in front of her coat
const WIJNGLAS = [
  'l...l',
  'lbbbl',
  'lbbbl',
  '.lbl.',
  '..l..',
  '..l..',
  '.KWK.',
  '.lll.',
];
const OMA = {
  head: (img, dy, angry) => img.stamp(OMA_HEAD, O + 7, 3 + dy, { map: angry ? { S: 'F', s: 'z', q: 'F' } : {} }),
  torso: () => OMA_TORSO,
  sleeve: 'T',
  hand: 'W',
  foot: PUMP,
  footBack: { k: 'D', g: 'G' },
  leg: ['L', 'l'],
  hips: 'L',
  extra: (img, dy) => img.stamp(WIJNGLAS, O + 11, 20 + dy),
};

// OMA's weapon: a wooden cooking spoon (pollepel). Handle from the hand, the
// bowl at the far end. Drawn per pixel so it stays clean at any angle.
function drawPollepel(img, hand, [ax, ay], [bx, by]) {
  const [hx, hy] = hand;
  const da = Math.hypot(ax - hx, ay - hy), db = Math.hypot(bx - hx, by - hy);
  let [ex, ey] = da > db ? [ax, ay] : [bx, by];
  let len = Math.hypot(ex - hx, ey - hy) || 1;
  const ux = (ex - hx) / len, uy = (ey - hy) / len;
  len = 9;
  ex = hx + ux * len; ey = hy + uy * len;
  const px = -uy, py = ux;
  img.line(hx - ux * 2, hy - uy * 2, ex, ey, 'K', 4);
  img.line(hx - ux * 2, hy - uy * 2, ex, ey, 'y', 2);
  const bowl = (a, b, g) => ((a - 2.5) / (3.2 + g)) ** 2 + (b / (2.4 + g)) ** 2 <= 1;
  for (let y = Math.floor(ey - 9); y <= ey + 9; y++) {
    for (let x = Math.floor(ex - 9); x <= ex + 9; x++) {
      const dx = x - ex, dy = y - ey;
      const a = dx * ux + dy * uy, b = dx * px + dy * py;
      if (!bowl(a, b, 0.9)) continue;
      img.px(x, y, bowl(a, b, 0) ? (b < -0.8 ? 'B' : b > 1 ? 'w' : 'y') : 'K');
    }
  }
}

// VEGAMUTS's weapon: a cardboard protest sign on a wooden stick, with red
// protest scribbles ("VLEES IS MOORD!" does not fit at this size, she shouts it).
function drawBord(img, hand, [ax, ay], [bx, by]) {
  const [hx, hy] = hand;
  const da = Math.hypot(ax - hx, ay - hy), db = Math.hypot(bx - hx, by - hy);
  let [ex, ey] = da > db ? [ax, ay] : [bx, by];
  let len = Math.hypot(ex - hx, ey - hy) || 1;
  const ux = (ex - hx) / len, uy = (ey - hy) / len;
  len = 6;
  ex = hx + ux * len; ey = hy + uy * len;
  const px = -uy, py = ux;
  img.line(hx - ux * 2, hy - uy * 2, ex, ey, 'K', 4);
  img.line(hx - ux * 2, hy - uy * 2, ex, ey, 'y', 2);
  // the sign: 9 deep along the stick, 13 wide across it, drawn per pixel
  for (let y = Math.floor(ey - 12); y <= ey + 12; y++) {
    for (let x = Math.floor(ex - 12); x <= ex + 12; x++) {
      const dx = x - ex, dy = y - ey;
      const a = dx * ux + dy * uy, b = dx * px + dy * py;
      if (a < -0.5 || a > 9.5 || Math.abs(b) > 6.8) continue;
      let c = 'K';
      if (a > 0.5 && a < 8.5 && Math.abs(b) < 5.8) {
        c = 'W';
        if (b > 4.5 || a < 1.5) c = 'L';                              // cardboard edge shading
        const row = Math.round(a), col = Math.round(b);
        if ((row === 3 || row === 6) && Math.abs(col) <= 4 && (col + row) % 3 !== 0) c = 'M';   // red letters
        if (row === 6 && col === 5) c = 'M';                           // "!"
      }
      img.px(x, y, c);
    }
  }
}

function drawOpaFrame(f, weapon = 'keyboard', ch = OPA) {
  const img = new Img(48, 48);
  const dy = f.dy;
  const P = ([x, y]) => [O + x, y];
  // legs: back leg first (darker), then hips, then front leg
  drawLeg(img, O + f.legs[0][0], f.legs[0][1], true, ch);
  img.rect(O + 11, 31, 12, 3, 'K');
  img.rect(O + 12, 31, 10, 2, ch.hips ?? 'T');
  drawLeg(img, O + f.legs[1][0], f.legs[1][1], false, ch);
  if (ch === SNOR) { // spurs on the boots
    for (const [lx, lift] of f.legs) img.px(O + lx - 2, 45 - lift, 'l');
  }
  const drawWeapon = () => weapon === 'hammer'
    ? drawHammer(img, P(f.hand), P(f.kb[0]), P(f.kb[1]))
    : weapon === 'klus' ? drawKlushamer(img, P(f.hand), P(f.kb[0]), P(f.kb[1]))
    : weapon === 'gitaar' ? drawGitaar(img, P(f.hand), P(f.kb[0]), P(f.kb[1]))
    : weapon === 'pollepel' ? drawPollepel(img, P(f.hand), P(f.kb[0]), P(f.kb[1]))
    : weapon === 'bord' ? drawBord(img, P(f.hand), P(f.kb[0]), P(f.kb[1]))
    : weapon === 'geen' ? null
    : drawKeyboard(img, P(f.kb[0]), P(f.kb[1]));
  if (f.kbBehind) drawWeapon();
  img.stamp(ch.torso(), O + 9 + (ch.torsoDx ?? 0), 17 + dy);
  ch.head(img, dy, f.face === 'angry');
  if (!f.kbBehind) drawWeapon();
  if (!f.hand2) ch.extra?.(img, dy);   // e.g. OMA's wine glass in her other hand
  if (f.hand2) drawArm(img, [O + 15, 20 + dy], P(f.hand2), ch.sleeve, ch.hand);
  drawArm(img, [O + 18, 20 + dy], P(f.hand), ch.sleeve, ch.hand);
  f.extra?.(img);
  return img;
}

function makeOpa() {
  const sheet = new Img(48 * OPA_FRAMES.length, 48);
  OPA_FRAMES.forEach((f, i) => sheet.blit(drawOpaFrame(f), i * 48, 0));
  sheet.save('sprites/opa.png');
  // Same poses 0-11 with the banhammer instead of the keyboard
  const hammer = new Img(48 * 12, 48);
  OPA_FRAMES.slice(0, 12).forEach((f, i) => hammer.blit(drawOpaFrame(f, 'hammer'), i * 48, 0));
  hammer.save('sprites/opa_banhammer.png');
}

// Rotate a 48x48 frame 90 degrees counter-clockwise (lossless for pixel art):
// a standing figure facing right ends up lying on its back, head on the left.
function rotateCCW(src) {
  const out = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const i = (y * src.w + x) * 4;
    if (!src.d[i + 3]) continue;
    out.d.set(src.d.subarray(i, i + 4), ((src.w - 1 - x) * out.w + y) * 4);
  }
  return out;
}

// VEGAMUTS lying down on the road in protest, holding her sign up.
// Frame 1 has the sign raised a bit higher (chanting).
function drawProtestLiggen(raise) {
  const stand = drawOpaFrame(OPA_FRAMES[0], 'geen', AMAZONE);
  const lying = rotateCCW(stand);
  // find her lowest pixel and move her down onto the floor
  let bottom = 0;
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (lying.d[(y * 48 + x) * 4 + 3]) bottom = y;
  const img = new Img(48, 48);
  img.blit(lying, 0, 47 - bottom);
  // the protest sign held up from her chest: an upright stick with the board on top
  const hx = 22;
  const top = 18 - raise;
  img.line(hx, 44, hx, top + 10, 'K', 4);
  img.line(hx, 44, hx, top + 10, 'y', 2);
  img.rect(hx - 2, 41, 5, 4, 'K'); img.rect(hx - 1, 42, 3, 2, 'L');          // her hand on the stick
  img.box(hx - 9, top, 19, 11, 'W');
  img.rect(hx - 8, top + 9, 17, 1, 'L');
  for (const [y, from, to] of [[top + 3, -6, 6], [top + 6, -5, 4]]) {
    for (let x = from; x <= to; x++) if ((x + y) % 3) img.px(hx + x, y, 'M');
  }
  img.px(hx + 6, top + 6, 'M');
  return img;
}

function makeAmazone() {
  const sheet = new Img(48 * (OPA_FRAMES.length + 4), 48);
  KLAAR_FRAMES.amazone.forEach((f, i) => sheet.blit(drawOpaFrame(f, 'geen', AMAZONE), 48 * (18 + i), 0));
  sheet.blit(drawProtestLiggen(0), 48 * 16, 0);
  sheet.blit(drawProtestLiggen(2), 48 * 17, 0);
  // the protest sign in all poses; CAPS LOCK frames (12-15): her megaphone
  OPA_FRAMES.forEach((f, i) => sheet.blit(i >= 12 ? drawOpaFrame(RAGE_FRAMES.amazone[i - 12], 'geen', AMAZONE) : drawOpaFrame(f, 'bord', AMAZONE), i * 48, 0));
  sheet.save('sprites/amazone.png');
  const hammer = new Img(48 * 12, 48);
  OPA_FRAMES.slice(0, 12).forEach((f, i) => hammer.blit(drawOpaFrame(f, 'hammer', AMAZONE), i * 48, 0));
  hammer.save('sprites/amazone_banhammer.png');
}

function makeOma() {
  const sheet = new Img(48 * (OPA_FRAMES.length + 4), 48);
  KLAAR_FRAMES.oma.forEach((f, i) => sheet.blit(drawOpaFrame(f, 'geen', OMA), 48 * (18 + i), 0));
  // the spoon in all poses; CAPS LOCK frames (12-15): pollepel on a frying pan
  OPA_FRAMES.forEach((f, i) => sheet.blit(i >= 12 ? drawOpaFrame(RAGE_FRAMES.oma[i - 12], 'geen', OMA) : drawOpaFrame(f, 'pollepel', OMA), i * 48, 0));
  sheet.save('sprites/oma.png');
  const hammer = new Img(48 * 12, 48);
  OPA_FRAMES.slice(0, 12).forEach((f, i) => hammer.blit(drawOpaFrame(f, 'hammer', OMA), i * 48, 0));
  hammer.save('sprites/oma_banhammer.png');
}

function makeSnor() {
  const sheet = new Img(48 * (OPA_FRAMES.length + 4), 48);
  KLAAR_FRAMES.snor.forEach((f, i) => sheet.blit(drawOpaFrame(f, 'geen', SNOR), 48 * (18 + i), 0));
  // the klustoetsenbord in all poses; CAPS LOCK frames (12-15): angle grinder
  OPA_FRAMES.forEach((f, i) => sheet.blit(i >= 12 ? drawOpaFrame(RAGE_FRAMES.snor[i - 12], 'geen', SNOR) : drawOpaFrame(f, 'klus', SNOR), i * 48, 0));
  sheet.save('sprites/snor.png');
  const hammer = new Img(48 * 12, 48);
  OPA_FRAMES.slice(0, 12).forEach((f, i) => hammer.blit(drawOpaFrame(f, 'hammer', SNOR), i * 48, 0));
  hammer.save('sprites/snor_banhammer.png');
}

// ---------------------------------------------------------------------------
// TILES (16x16): 0 floor top, 1 floor fill, 2 moving box, 3 old suitcase
// ---------------------------------------------------------------------------
function makeTiles() {
  const t = new Img(80, 16);
  // 0 floor top: floorboards
  t.rect(0, 0, 16, 16, 'w');
  t.rect(0, 0, 16, 1, 'y');
  t.rect(0, 7, 16, 1, 'x');
  t.rect(0, 15, 16, 1, 'x');
  t.rect(5, 1, 1, 6, 'x');
  t.rect(12, 8, 1, 7, 'x');
  t.px(2, 3, 'K'); t.px(9, 3, 'K'); t.px(3, 11, 'K'); t.px(14, 11, 'K');
  t.px(8, 10, 'y'); t.px(9, 10, 'y'); t.px(1, 5, 'y');
  // 1 floor fill: darker joists
  t.rect(16, 0, 16, 16, 'x');
  t.rect(16, 7, 16, 1, 'K');
  t.rect(16 + 9, 0, 1, 7, 'K');
  t.rect(16 + 3, 8, 1, 8, 'K');
  t.px(16 + 12, 11, 'w'); t.px(16 + 6, 3, 'w');
  // 2 cardboard moving box
  t.box(32, 0, 16, 16, 'B');
  t.rect(33, 1, 14, 3, 'C');
  t.rect(39, 1, 2, 6, 'L');
  t.rect(46, 4, 1, 11, 'C');
  t.rect(33, 14, 13, 1, 'C');
  t.rect(35, 8, 5, 4, 'P'); t.rect(36, 9, 3, 1, 'W'); t.px(36, 10, 'W');
  // 3 old suitcase
  t.box(48, 0, 16, 16, 'c');
  t.rect(49, 1, 14, 1, 'C');
  t.rect(52, 1, 2, 14, 'x');
  t.rect(58, 1, 2, 14, 'x');
  t.rect(54, 1, 4, 1, 'l'); t.rect(54, 2, 1, 1, 'l'); t.rect(57, 2, 1, 1, 'l');
  t.px(50, 12, 'P'); t.px(61, 4, 'q');
  // 4 shelf plank (one-way platform): plank on top, brackets underneath
  t.box(64, 0, 16, 5, 'y');
  t.rect(65, 1, 14, 1, 'B');
  t.rect(65, 3, 14, 1, 'w');
  t.line(66, 5, 69, 9, 'K', 2);
  t.line(77, 5, 74, 9, 'K', 2);
  t.px(64, 4, 'x'); t.px(79, 4, 'x');
  t.save('tiles/zolder.png');
}

// ---------------------------------------------------------------------------
// PROPS (16x20): 0 newspaper stack, 1 stack being hit, 2 LEGO brick
// ---------------------------------------------------------------------------
function drawPaper(img, x, y, w, masthead) {
  img.box(x, y, w, 4, 'W');
  if (masthead) {
    img.rect(x + 1, y + 1, w - 2, 1, 'P');
    img.rect(x + 2, y + 2, w - 5, 1, 'm');
  } else img.rect(x + 2, y + 2, w - 4, 1, 'l');
}
function makeProps() {
  const p = new Img(240, 20);
  // 0 stack
  drawPaper(p, 1, 16, 14, false);
  drawPaper(p, 2, 13, 13, false);
  drawPaper(p, 1, 10, 14, false);
  drawPaper(p, 2, 7, 13, false);
  p.box(1, 1, 14, 7, 'W');
  p.rect(2, 2, 12, 2, 'P');
  p.rect(3, 2, 2, 1, 'W'); p.rect(6, 2, 1, 1, 'W'); p.rect(8, 2, 3, 1, 'W');
  p.rect(3, 5, 6, 1, 'm'); p.rect(10, 5, 3, 1, 'g');
  // 1 hit: squashed & skewed
  drawPaper(p, 16 + 0, 16, 16, false);
  drawPaper(p, 16 + 2, 13, 14, false);
  drawPaper(p, 16 + 0, 10, 15, false);
  p.box(16 + 2, 4, 14, 7, 'W');
  p.rect(16 + 3, 5, 12, 2, 'P');
  p.rect(16 + 4, 8, 7, 1, 'm');
  p.px(16 + 1, 1, 'W'); p.px(16 + 14, 0, 'W'); p.px(16 + 15, 2, 'L');
  // 2 lego brick (bottom of the cell)
  p.box(32 + 3, 14, 10, 6, 'P', 'v');
  p.rect(32 + 4, 15, 8, 1, 'q');
  p.box(32 + 4, 12, 3, 3, 'P', 'v');
  p.box(32 + 9, 12, 3, 3, 'P', 'v');
  p.px(32 + 5, 13, 'q'); p.px(32 + 10, 13, 'q');
  // 6 red tape (Brussels' LEGO): a tangled roll of red tape
  p.disc(96 + 8, 15, 4, 'M'); p.disc(96 + 8, 15, 2, 'u'); p.px(96 + 8, 15, 'K');
  p.line(96 + 11, 17, 96 + 15, 19, 'M', 2); p.line(96 + 4, 18, 96 + 1, 19, 'M', 1);
  p.line(96 + 12, 13, 96 + 14, 10, 'M', 1); p.px(96 + 6, 12, 'F');
  // 5 banana peel (the Binnenhof's LEGO)
  p.rect(80 + 5, 16, 6, 3, 'Y'); p.rect(80 + 6, 15, 4, 1, 'Y');
  p.line(80 + 5, 17, 80 + 1, 19, 'Y', 2); p.line(80 + 10, 17, 80 + 14, 19, 'Y', 2); p.line(80 + 8, 15, 80 + 9, 11, 'Y', 2);
  p.px(80 + 1, 19, 'c'); p.px(80 + 14, 19, 'c'); p.px(80 + 9, 11, 'c'); p.rect(80 + 6, 17, 4, 1, 'B');
  // 4 cow pat (the meadow's LEGO)
  p.rect(64 + 1, 17, 14, 3, 'x');
  p.rect(64 + 3, 15, 10, 2, 'c');
  p.rect(64 + 5, 14, 6, 1, 'w');
  p.px(64 + 6, 15, 'y'); p.px(64 + 10, 16, 'y'); p.px(64 + 3, 18, 'c'); p.px(64 + 12, 18, 'c');
  p.px(64 + 4, 10, 'K'); p.px(64 + 11, 8, 'K'); p.px(64 + 5, 9, 'l'); p.px(64 + 12, 7, 'l');
  // 3 dog poo (the village's LEGO), with two flies
  p.rect(48 + 4, 17, 9, 3, 'x');
  p.rect(48 + 5, 14, 7, 3, 'c');
  p.rect(48 + 6, 11, 5, 3, 'w');
  p.rect(48 + 7, 9, 3, 2, 'c');
  p.px(48 + 8, 8, 'w');
  p.px(48 + 6, 12, 'y'); p.px(48 + 9, 15, 'y'); p.px(48 + 6, 18, 'c');
  p.px(48 + 2, 6, 'K'); p.px(48 + 13, 4, 'K'); p.px(48 + 1, 5, 'l'); p.px(48 + 14, 3, 'l');
  // 7 stinging nettles (the forest's LEGO)
  for (const [x, h] of [[3, 9], [6, 13], [9, 10], [12, 12]]) {
    p.rect(112 + x, 20 - h, 1, h, 'I');
    for (let y = 20 - h + 1; y < 19; y += 3) { p.px(112 + x - 1, y, 'V'); p.px(112 + x + 1, y + 1, 'V'); p.px(112 + x - 2, y - 1, 'J'); }
  }
  // 8 ice patch (Davos' LEGO)
  p.rect(128 + 1, 17, 14, 3, 'A'); p.rect(128 + 3, 16, 10, 1, 'A'); p.rect(128 + 4, 17, 5, 1, 'W'); p.px(128 + 11, 18, 'W'); p.rect(128 + 1, 19, 14, 1, 'a');
  // 9 tangle of cables with a plug (the data centre's LEGO)
  p.line(144 + 1, 19, 144 + 8, 13, 'K', 1); p.line(144 + 8, 13, 144 + 14, 19, 'K', 1); p.line(144 + 3, 15, 144 + 13, 17, 'i', 1);
  p.line(144 + 2, 18, 144 + 10, 15, 'P', 1); p.line(144 + 5, 19, 144 + 12, 14, 'g', 1);
  p.box(144 + 11, 11, 4, 4, 'l'); p.px(144 + 12, 10, 'Y'); p.px(144 + 14, 10, 'Y');
  // 13 puddle of confiscated shampoo
  p.rect(208 + 0, 18, 15, 2, 'q'); p.rect(208 + 2, 17, 9, 1, 'q'); p.px(208 + 4, 18, 'W'); p.px(208 + 10, 18, 'W'); p.px(208 + 3, 14, 'A'); p.px(208 + 13, 12, 'A');
  p.box(208 + 6, 12, 9, 6, 'P', 'K'); p.rect(208 + 4, 13, 2, 4, 'W'); p.rect(208 + 9, 14, 3, 2, 'W');
  // 14 tangle of studio cable with a microphone
  p.line(224 + 1, 19, 224 + 6, 14, 'l', 1); p.line(224 + 6, 14, 224 + 12, 18, 'l', 1); p.line(224 + 2, 16, 224 + 13, 19, 'm', 1); p.line(224 + 4, 19, 224 + 9, 15, 'l', 1);
  p.box(224 + 9, 9, 5, 5, 'l', 'm'); p.rect(224 + 10, 14, 3, 5, 'F'); p.px(224 + 11, 10, 'W');
  // 12 wet leaves (the railways' LEGO)
  for (const [x, y, c] of [[1, 17, 'B'], [4, 18, 'F'], [7, 16, 'C'], [9, 18, 'B'], [12, 17, 'F'], [5, 15, 'B'], [10, 15, 'Q'], [3, 19, 'C'], [13, 19, 'B']]) { p.rect(192 + x, y, 3, 2, c); p.px(192 + x + 1, y, 'Y'); }
  p.px(192 + 2, 12, 'A'); p.px(192 + 13, 11, 'A');
  // 11 puddle of hand gel with the pump bottle (the lockdown's LEGO)
  p.rect(176 + 1, 18, 14, 2, 'A'); p.rect(176 + 3, 17, 9, 1, 'A'); p.rect(176 + 4, 18, 4, 1, 'W');
  p.box(176 + 8, 10, 6, 8, 'i', 'a'); p.rect(176 + 9, 13, 4, 2, 'W'); p.rect(176 + 10, 7, 2, 3, 'g'); p.rect(176 + 7, 7, 4, 1, 'g');
  // 10 apple core (the NAVO summit's LEGO)
  p.rect(160 + 5, 10, 6, 2, 'M'); p.rect(160 + 6, 12, 4, 5, 'b'); p.rect(160 + 5, 17, 6, 3, 'M'); p.px(160 + 7, 14, 'x'); p.px(160 + 8, 13, 'x');
  p.px(160 + 5, 12, 'M'); p.px(160 + 10, 12, 'M'); p.line(160 + 8, 9, 160 + 9, 6, 'x', 1); p.rect(160 + 10, 6, 3, 2, 'V'); p.px(160 + 6, 18, 'q');
  p.save('sprites/props.png');
}

// PARTICLES (6x6): 0 paper scrap, 1 key cap, 2 pink spark, 3 steam puff
// ---------------------------------------------------------------------------
// ENEMIES
// ---------------------------------------------------------------------------
// Krantenkop: an angry walking newspaper, 24x24, faces LEFT.
// Frames: 0-3 walk, 4 squashed flat (stomped).
function drawKrantenkop(img, ox, { legA, legB, bob }) {
  const y0 = 2 + bob;
  // arms (angry fists up)
  img.line(ox + 5, y0 + 9, ox + 2, y0 + 6, 'K', 1); img.rect(ox + 1, y0 + 4, 2, 2, 'K');
  img.line(ox + 18, y0 + 9, ox + 21, y0 + 6, 'K', 1); img.rect(ox + 21, y0 + 4, 2, 2, 'K');
  // paper body
  img.box(ox + 5, y0, 14, 17, 'W');
  img.rect(ox + 6, y0 + 1, 12, 3, 'P');                       // masthead
  img.rect(ox + 7, y0 + 2, 2, 1, 'W'); img.rect(ox + 10, y0 + 2, 1, 1, 'W'); img.rect(ox + 12, y0 + 2, 3, 1, 'W');
  img.px(ox + 17, y0 + 1, 'q');
  img.rect(ox + 18, y0 + 1, 1, 15, 'l');                     // page edge shading
  // angry face: slanted brows, eyes, frown
  img.line(ox + 6, y0 + 5, ox + 9, y0 + 7, 'K', 1);
  img.line(ox + 14, y0 + 5, ox + 11, y0 + 7, 'K', 1);
  img.rect(ox + 7, y0 + 8, 2, 2, 'K'); img.px(ox + 7, y0 + 8, 'W');
  img.rect(ox + 11, y0 + 8, 2, 2, 'K'); img.px(ox + 11, y0 + 8, 'W');
  img.rect(ox + 8, y0 + 12, 4, 1, 'K'); img.px(ox + 7, y0 + 13, 'K'); img.px(ox + 12, y0 + 13, 'K');
  // text lines
  img.rect(ox + 14, y0 + 9, 3, 1, 'm'); img.rect(ox + 14, y0 + 11, 3, 1, 'm'); img.rect(ox + 14, y0 + 13, 3, 1, 'm');
  img.rect(ox + 7, y0 + 15, 10, 1, 'l');
  // legs + shoes (pointing left)
  const legTop = y0 + 17;
  for (const [lx, lift] of [legA, legB]) {
    img.rect(ox + lx, legTop, 1, 21 - legTop - lift + 1, 'K');
    img.rect(ox + lx - 2, 22 - lift, 3, 2, 'K');
  }
}

function makeKrantenkop() {
  const img = new Img(24 * 5, 24);
  const frames = [
    { legA: [9, 0], legB: [14, 0], bob: 0 },
    { legA: [8, 1], legB: [15, 0], bob: -1 },
    { legA: [9, 0], legB: [14, 0], bob: 0 },
    { legA: [10, 0], legB: [13, 1], bob: -1 },
  ];
  frames.forEach((f, i) => drawKrantenkop(img, i * 24, f));
  // 4: squashed flat
  const ox = 96;
  img.box(ox + 2, 18, 20, 6, 'W');
  img.rect(ox + 3, 19, 18, 1, 'P');
  img.rect(ox + 6, 21, 3, 1, 'K'); img.rect(ox + 14, 21, 3, 1, 'K');
  img.px(ox + 7, 21, 'W'); img.px(ox + 15, 21, 'W');
  img.save('sprites/krantenkop.png');
}

// BREAKING: a news banner racing in low, 64x16, moves LEFT. 2 frames.
function makeBreaking() {
  const img = new Img(128, 16);
  for (let f = 0; f < 2; f++) {
    const ox = f * 64;
    // pointy nose on the left
    for (let k = 0; k < 6; k++) img.rect(ox + 1 + k, 7 - k, 1, 2 + k * 2, 'K');
    for (let k = 1; k < 6; k++) img.rect(ox + 2 + k, 8 - k, 1, k * 2, 'P');
    img.box(ox + 7, 2, 50, 12, 'P');
    img.rect(ox + 8, 3, 48, 1, 'q');
    img.rect(ox + 8, 12, 48, 1, 'p');
    img.text('BREAKING', ox + 9, 5, 'W');
    // speed streaks behind it (right side)
    const streaks = f === 0 ? [[4, 6], [8, 4], [11, 7]] : [[5, 4], [9, 7], [12, 5]];
    for (const [y, len] of streaks) img.rect(ox + 58, y, len, 1, 'L');
  }
  img.save('sprites/breaking.png');
}

// THE GOAL: Opa's old computer on a desk, with the comment page on screen. 48x48.
// SNOR's workbench (56x30): vice, tools, a crate of beer next to it. Stands in front of him.
function makeWerkbank() {
  const img = new Img(56, 30);
  img.rect(0, 8, 46, 5, 'K'); img.rect(1, 9, 44, 3, 'y'); img.rect(1, 9, 44, 1, 'B');
  img.rect(3, 13, 4, 17, 'x'); img.rect(39, 13, 4, 17, 'x');
  img.box(6, 13, 34, 15, 'w', 'x');                                                             // front panel with drawers
  img.box(9, 15, 13, 5, 'y', 'x'); img.box(24, 15, 13, 5, 'y', 'x'); img.rect(14, 17, 3, 1, 'K'); img.rect(29, 17, 3, 1, 'K');
  img.box(9, 21, 28, 5, 'y', 'x'); img.rect(21, 23, 4, 1, 'K');
  img.box(4, 3, 9, 6, 'g'); img.rect(5, 1, 7, 2, 'm'); img.rect(13, 5, 4, 1, 'm');           // vice
  img.line(20, 7, 30, 5, 'x', 2); img.box(29, 2, 5, 5, 'm');                                    // hammer
  img.rect(36, 6, 8, 2, 'l'); for (let x = 36; x < 44; x += 2) img.px(x, 8, 'l');               // saw
  img.box(46, 16, 10, 14, 'M', 'K'); img.rect(47, 17, 8, 2, 'u');                               // crate of beer
  for (const x of [47, 50, 53]) { img.rect(x, 12, 2, 4, 'x'); img.px(x, 11, 'Y'); }
  img.save('sprites/werkbank.png');
}

// OMA's picnic table (64x30): checked tablecloth, meatballs, bread, cheese and a bottle of white wine.
function makePicknick() {
  const img = new Img(64, 30);
  img.rect(2, 10, 60, 4, 'K');
  for (let x = 3; x < 61; x++) for (let y = 11; y < 13; y++) img.px(x, y, (Math.floor(x / 3) + y) % 2 ? 'M' : 'W');
  // the tablecloth hangs down at the front (and hides her legs)
  for (let x = 3; x < 61; x++) for (let y = 13; y < 29; y++) img.px(x, y, (Math.floor(x / 3) + Math.floor(y / 2)) % 2 ? 'M' : 'W');
  img.rect(2, 13, 1, 16, 'K'); img.rect(61, 13, 1, 16, 'K');
  for (let x = 3; x < 61; x += 3) img.px(x, 29, 'M');
  img.box(6, 7, 14, 4, 'W'); for (const x of [9, 12, 15]) img.disc(x, 6, 2, 'c');              // plate of meatballs
  img.box(22, 6, 10, 5, 'B'); img.rect(23, 6, 8, 1, 'y');                                       // bread
  img.box(34, 7, 7, 4, 'Y'); img.px(36, 8, 'B'); img.px(39, 9, 'B');                             // cheese
  img.box(46, 0, 5, 11, 'b', 'K'); img.rect(47, 0, 3, 2, 'O'); img.rect(47, 5, 3, 3, 'W');       // dry white wine
  img.rect(53, 6, 3, 1, 'l'); img.rect(54, 7, 1, 3, 'l'); img.rect(53, 10, 3, 1, 'l');          // an empty glass
  img.save('sprites/picknick.png');
}

// VEGAMUTS' tree (40x112): a big trunk she wraps her arms around, crown at the top.
function makeKnuffelboom() {
  const img = new Img(40, 112);
  img.rect(10, 40, 18, 72, 'K'); img.rect(11, 40, 16, 72, 'w');
  img.rect(11, 40, 4, 72, 'y'); img.rect(23, 40, 3, 72, 'x');
  for (let y = 46; y < 108; y += 7) img.rect(13 + (y % 3) * 3, y, 4, 1, 'x');
  img.rect(8, 108, 22, 4, 'x');
  for (const [x, y, r] of [[20, 22, 18], [8, 34, 10], [32, 32, 9], [20, 8, 11]]) { img.disc(x, y, r, 'o'); img.disc(x - 2, y - 2, r - 3, 'O'); }
  img.px(14, 18, 'J'); img.px(24, 12, 'J'); img.px(28, 28, 'J');
  img.save('sprites/knuffelboom.png');
}

function makeComputer() {
  const img = new Img(48, 48);
  // desk
  img.box(1, 30, 46, 5, 'y');
  img.rect(2, 31, 44, 1, 'B');
  img.box(3, 34, 5, 14, 'w');
  img.box(40, 34, 5, 14, 'w');
  img.box(8, 34, 32, 6, 'w');                  // drawer
  img.rect(22, 36, 4, 1, 'l');
  // CRT monitor
  img.box(10, 5, 28, 22, 'E');
  img.rect(11, 6, 26, 1, 'W');
  img.box(13, 8, 22, 15, 'K');
  img.rect(14, 9, 20, 3, 'P');                 // pink site header
  img.rect(15, 10, 6, 1, 'W');
  img.rect(14, 13, 20, 9, 'W');                // comment box
  for (const y of [14, 16, 18]) img.rect(15, y, 12 - (y % 4) * 2, 1, 'm');
  img.rect(15, 20, 8, 2, 'P');                 // the "Reageer" button
  img.rect(16, 20, 6, 1, 'q');
  img.rect(29, 20, 4, 1, 'g');                 // +217
  img.px(35, 24, 'P');                         // power light
  img.box(20, 27, 8, 3, 'l');                  // stand
  // keyboard + coffee mug
  img.box(12, 28, 16, 3, 'E');
  for (let x = 14; x < 27; x += 2) img.px(x, 29, 'e');
  img.box(33, 25, 5, 5, 'W');
  img.px(38, 27, 'W'); img.px(38, 26, 'K'); img.px(38, 28, 'K');
  img.rect(34, 26, 3, 1, 'c');
  img.save('sprites/computer.png');
}

// ---------------------------------------------------------------------------
// BOSS: De Moderator (64x64, faces LEFT). A generic forum moderator: black
// hoodie with MOD on it, headset, rolling office chair, giant pink banhammer.
// Frames: 0-1 idle, 2-3 rolling, 4 hammer up, 5 hammer slammed down, 6 hurt.
// ---------------------------------------------------------------------------
function drawModerator(img, ox, { bob = 0, wheel = 0, hammer = 'rest', hurt = false, lean = 0 }) {
  const y0 = bob;
  // office chair: backrest (behind him, on the right), seat, post, base, wheels
  img.box(ox + 40 + lean, y0 + 18, 8, 26, 'D');
  img.rect(ox + 41 + lean, y0 + 19, 2, 24, 'g');
  img.box(ox + 18, y0 + 40, 28, 6, 'D');
  img.rect(ox + 30, y0 + 46, 4, 7, 'g'); img.rect(ox + 30, y0 + 46, 1, 7, 'K'); img.rect(ox + 33, y0 + 46, 1, 7, 'K');
  img.box(ox + 16, 53, 32, 3, 'g');
  for (const [i, wx] of [16, 30, 44].entries()) {
    img.disc(ox + wx, 58, 3, 'K');
    img.px(ox + wx + ((wheel + i) % 2 ? 1 : -1), 57, 'm');
  }
  // legs: jeans, sitting, sneakers pointing left
  img.box(ox + 12, y0 + 38, 20, 7, 'T');
  img.box(ox + 12, y0 + 38, 7, 16 - y0, 'T');
  img.rect(ox + 13, y0 + 44, 5, 1, 't');
  img.box(ox + 6, 51, 13, 5, 'W');
  img.rect(ox + 7, 54, 11, 1, 'l'); img.rect(ox + 8, 52, 3, 1, 'P');
  // body: black hoodie with pink MOD
  const face = hurt ? { S: 'W', s: 'L' } : {};
  img.box(ox + 20 + lean, y0 + 22, 22, 20, 'k');
  img.rect(ox + 22 + lean, y0 + 23, 18, 1, 'G');
  img.text('MOD', ox + 23 + lean, y0 + 28, 'P');
  img.rect(ox + 22 + lean, y0 + 37, 18, 1, 'G');
  // head in a hood, facing left, with headset and glasses
  const hx = ox + 20 + lean, hy = y0 + 5;
  img.box(hx, hy, 20, 19, 'k');                       // hood
  img.rect(hx + 1, hy + 1, 18, 1, 'G');
  img.box(hx - 1, hy + 4, 13, 14, face.S ?? 'S');     // face sticking out of the hood
  img.rect(hx, hy + 5, 11, 1, face.S ?? 'S');
  img.rect(hx + 9, hy + 6, 2, 11, face.s ?? 's');
  img.box(hx, hy + 7, 5, 4, 'K'); img.box(hx + 5, hy + 7, 5, 4, 'K');   // glasses
  img.rect(hx + 1, hy + 8, 3, 2, hurt ? 'W' : 'n'); img.rect(hx + 6, hy + 8, 3, 2, hurt ? 'W' : 'n');
  img.px(hx + 1, hy + 8, 'W'); img.px(hx + 6, hy + 8, 'W');
  if (hurt) { img.rect(hx + 2, hy + 13, 5, 3, 'K'); img.rect(hx + 3, hy + 14, 3, 1, 'F'); }
  else { img.rect(hx + 2, hy + 14, 5, 1, 'K'); img.px(hx + 7, hy + 13, 'K'); }    // smug smile
  img.px(hx - 2, hy + 11, 's');                                                     // nose
  // headset: band over the hood, ear cup, microphone to the mouth
  img.rect(hx + 4, hy - 1, 12, 2, 'g');
  img.box(hx + 12, hy + 7, 5, 7, 'g'); img.px(hx + 14, hy + 9, 'P');
  img.line(hx + 12, hy + 13, hx + 4, hy + 16, 'K', 1); img.rect(hx + 2, hy + 15, 3, 2, 'g');
  // arm + giant pink banhammer
  const hand = hammer === 'up' ? [ox + 16, y0 + 15] : hammer === 'down' ? [ox + 12, y0 + 34] : [ox + 16, y0 + 31];
  img.line(ox + 26 + lean, y0 + 25, hand[0], hand[1], 'K', 5);
  img.line(ox + 26 + lean, y0 + 25, hand[0], hand[1], 'k', 3);
  const head = hammer === 'up' ? [ox + 0, y0 + 0] : hammer === 'down' ? [ox + 0, y0 + 46] : [ox + 0, y0 + 16];
  img.line(hand[0], hand[1], head[0] + 9, head[1] + 6, 'K', 4);
  img.line(hand[0], hand[1], head[0] + 9, head[1] + 6, 'y', 2);
  img.box(head[0], head[1], 19, 11, 'P');
  img.rect(head[0] + 1, head[1] + 1, 17, 1, 'q'); img.rect(head[0] + 1, head[1] + 9, 17, 1, 'p');
  img.text('BAN', head[0] + 1, head[1] + 2, 'W');
  img.rect(hand[0] - 2, hand[1] - 2, 5, 5, 'K'); img.rect(hand[0] - 1, hand[1] - 1, 3, 3, face.S ?? 'S');
}

function makeModerator() {
  const frames = [
    { bob: 0 }, { bob: 1 },
    { wheel: 0, lean: -2 }, { wheel: 1, lean: -2, bob: 1 },
    { hammer: 'up' }, { hammer: 'down', bob: 1 },
    { hurt: true, hammer: 'up' },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => drawModerator(img, i * 64, f));
  img.save('sprites/moderator.png');

  // BAN shockwave along the floor (24x12, 2 frames) and the yellow warning card (10x12)
  const wave = new Img(48, 12);
  for (let f = 0; f < 2; f++) {
    const ox = f * 24;
    for (let k = 0; k < 12; k++) {
      const h = Math.round(10 * Math.sin((k / 11) * Math.PI)) + (f ? 1 : 0);
      wave.rect(ox + 6 + k, 12 - h, 1, h, k % 3 === 0 ? 'q' : 'P');
      wave.px(ox + 6 + k, 12 - h, 'W');
    }
    wave.rect(ox + 1, 10 - f, 4, 1, 'L'); wave.rect(ox + 19, 9 + f, 4, 1, 'L');
  }
  wave.save('sprites/banwave.png');
  const card = new Img(10, 12);
  card.box(0, 0, 10, 12, 'Y');
  card.rect(1, 1, 8, 1, 'W');
  card.rect(4, 3, 2, 5, 'K'); card.rect(4, 9, 2, 1, 'K');
  card.save('sprites/waarschuwing.png');
}

// POWER-UPS (16x16): 0 banhammer, 1 aluhoedje, 2 bakkie koffie, 3 oma's gehaktballetje
// ---------------------------------------------------------------------------
// MORE ENEMIES (all face LEFT, like the walking newspaper)
// ---------------------------------------------------------------------------
// Shared little face: brows, eyes and a mouth on a paper body.
function paperFace(img, x, y, { brows = 'angry', mouth = 'frown' } = {}) {
  if (brows === 'angry') { img.line(x, y, x + 3, y + 2, 'K', 1); img.line(x + 8, y, x + 5, y + 2, 'K', 1); }
  img.rect(x + 1, y + 3, 2, 2, 'K'); img.px(x + 1, y + 3, 'W');
  img.rect(x + 5, y + 3, 2, 2, 'K'); img.px(x + 5, y + 3, 'W');
  if (mouth === 'frown') { img.rect(x + 2, y + 7, 4, 1, 'K'); img.px(x + 1, y + 8, 'K'); img.px(x + 6, y + 8, 'K'); }
  if (mouth === 'smug') { img.rect(x + 2, y + 7, 4, 1, 'K'); img.px(x + 6, y + 6, 'K'); }
}
function paperLegs(img, ox, top, legs, bottom = 21) {
  for (const [lx, lift] of legs) {
    img.rect(ox + lx, top, 1, bottom - top - lift + 1, 'K');
    img.rect(ox + lx - 2, bottom + 1 - lift, 3, 2, 'K');
  }
}

// CLICKBAIT (24x24): 0 lure (a shiny pink prize box), 1 reveal (eyes + teeth), 2-3 chomping hop.
function makeClickbait() {
  const img = new Img(24 * 4, 24);
  const draw = (ox, { teeth, open, dy = 0 }) => {
    const y = 6 + dy;
    img.box(ox + 3, y, 18, 16, 'P');
    img.rect(ox + 4, y + 1, 16, 2, 'q');
    img.rect(ox + 4, y + 13, 16, 2, 'p');
    img.rect(ox + 11, y, 2, 16, 'Y');                 // gift ribbon
    img.rect(ox + 3, y + 6, 18, 2, 'Y');
    img.rect(ox + 8, y - 4, 3, 4, 'K'); img.rect(ox + 13, y - 4, 3, 4, 'K');   // bow
    img.rect(ox + 9, y - 3, 1, 2, 'Y'); img.rect(ox + 14, y - 3, 1, 2, 'Y');
    if (!teeth) { // sparkles: "free stuff!"
      img.px(ox + 1, y + 2, 'W'); img.px(ox + 22, y + 4, 'W'); img.px(ox + 2, y + 12, 'L');
      return;
    }
    // angry eyes
    img.line(ox + 4, y + 2, ox + 8, y + 4, 'K', 1); img.line(ox + 19, y + 2, ox + 15, y + 4, 'K', 1);
    img.rect(ox + 5, y + 4, 3, 2, 'W'); img.px(ox + 5, y + 4, 'K');
    img.rect(ox + 16, y + 4, 3, 2, 'W'); img.px(ox + 16, y + 4, 'K');
    // big mouth with zig-zag teeth
    const mh = open ? 6 : 3;
    img.rect(ox + 4, y + 8, 16, mh, 'K');
    img.rect(ox + 5, y + 9, 14, mh - 2, 'v');
    for (let i = 0; i < 8; i++) { img.px(ox + 5 + i * 2, y + 9, 'W'); img.px(ox + 6 + i * 2, y + 8 + mh - 2, 'W'); }
  };
  draw(0, { teeth: false });
  draw(24, { teeth: true, open: true });
  draw(48, { teeth: true, open: false, dy: -2 });
  draw(72, { teeth: true, open: true });
  img.save('sprites/clickbait.png');
}

// BETAALMUUR (paywall), 16x64 per frame: 0 whole, 1 cracked, 2 badly cracked.
function makeBetaalmuur() {
  const img = new Img(16 * 3, 64);
  for (let f = 0; f < 3; f++) {
    const ox = f * 16;
    img.box(ox, 0, 16, 64, 'g');
    for (let y = 2; y < 62; y += 6) {             // bricks
      img.rect(ox + 1, y + 5, 14, 1, 'G');
      img.rect(ox + ((y / 6) % 2 ? 5 : 10), y, 1, 5, 'G');
    }
    img.rect(ox + 1, 1, 14, 1, 'm');
    // pink sign with € and a padlock
    img.box(ox + 1, 14, 14, 11, 'P');
    img.rect(ox + 4, 16, 6, 1, 'W'); img.rect(ox + 3, 17, 2, 5, 'W'); img.rect(ox + 4, 22, 6, 1, 'W');
    img.rect(ox + 2, 18, 7, 1, 'W'); img.rect(ox + 2, 20, 7, 1, 'W');
    img.rect(ox + 10, 17, 3, 1, 'Y');
    img.box(ox + 4, 34, 8, 8, 'Y');                // padlock
    img.rect(ox + 5, 30, 1, 4, 'K'); img.rect(ox + 10, 30, 1, 4, 'K'); img.rect(ox + 5, 29, 6, 1, 'K');
    img.rect(ox + 7, 36, 2, 3, 'K');
    if (f >= 1) { img.line(ox + 3, 44, ox + 8, 52, 'K', 1); img.line(ox + 8, 52, ox + 6, 58, 'K', 1); img.line(ox + 12, 6, ox + 9, 12, 'K', 1); }
    if (f >= 2) { img.line(ox + 13, 26, ox + 9, 33, 'K', 1); img.line(ox + 2, 27, ox + 5, 31, 'K', 1); img.line(ox + 11, 46, ox + 14, 55, 'K', 1); img.rect(ox + 12, 0, 4, 3, 'D'); }
  }
  img.save('sprites/betaalmuur.png');
}

// LIVEBLOG (24x24): a grumpy laptop with a red LIVE light. 0-1 blinking, 2 hurt.
function makeLiveblog() {
  const img = new Img(24 * 3, 24);
  for (let f = 0; f < 3; f++) {
    const ox = f * 24;
    img.box(ox + 3, 3, 18, 14, 'g');              // screen lid
    img.box(ox + 5, 5, 14, 10, f === 2 ? 'F' : 'W');
    img.rect(ox + 6, 6, 12, 2, 'P');
    img.rect(ox + 7, 9, 9, 1, 'm'); img.rect(ox + 7, 11, 7, 1, 'm'); img.rect(ox + 7, 13, 8, 1, 'm');
    img.disc(ox + 17, 4, 2, 'K');                 // LIVE light
    img.disc(ox + 17, 4, 1, f === 1 ? 'r' : 'M');
    img.rect(ox + 1, 17, 22, 4, 'K');             // keyboard base
    img.rect(ox + 2, 18, 20, 2, 'l');
    for (let x = 3; x < 21; x += 2) img.px(ox + x, 18, 'E');
    img.rect(ox + 6, 21, 3, 2, 'K'); img.rect(ox + 15, 21, 3, 2, 'K');   // stubby feet
  }
  img.save('sprites/liveblog.png');
  // the little "UPDATE" papers it sends out (12x12, 2 frames)
  const u = new Img(24, 12);
  for (let f = 0; f < 2; f++) {
    const ox = f * 12;
    u.box(ox + 2, 0, 9, 8, 'W');
    u.rect(ox + 3, 1, 7, 1, 'P');
    u.px(ox + 4, 3, 'K'); u.px(ox + 7, 3, 'K');
    u.rect(ox + 4, 5, 4, 1, 'K');
    u.rect(ox + 4, 8, 1, 3 - f, 'K'); u.rect(ox + 8, 8, 1, 2 + f, 'K');
    u.rect(ox + 3, 11 - f, 2, 1, 'K'); u.rect(ox + 7, 10 + f, 2, 1, 'K');
  }
  u.save('sprites/updateje.png');
}

// OPINIESTUK (32x32): a fat, smug folded newspaper with glasses and a pipe.
// 0-3 walk, 4 hurt.
function makeOpiniestuk() {
  const img = new Img(32 * 5, 32);
  const legsets = [[[11, 0], [20, 0]], [[10, 1], [21, 0]], [[11, 0], [20, 0]], [[12, 0], [19, 1]]];
  for (let f = 0; f < 5; f++) {
    const ox = f * 32, y0 = f % 2 ? 1 : 0;
    // arms crossed / fists
    img.line(ox + 4, y0 + 14, ox + 1, y0 + 10, 'K', 2);
    img.line(ox + 27, y0 + 14, ox + 30, y0 + 10, 'K', 2);
    img.box(ox + 4, y0 + 2, 24, 24, f === 4 ? 'q' : 'W');
    img.rect(ox + 5, y0 + 3, 22, 4, 'v');                         // dark masthead: OPINIE
    img.rect(ox + 7, y0 + 4, 3, 2, 'W'); img.rect(ox + 11, y0 + 4, 4, 2, 'W'); img.rect(ox + 16, y0 + 4, 6, 2, 'W');
    img.rect(ox + 26, y0 + 3, 1, 22, 'l');                        // fold shading
    img.rect(ox + 16, y0 + 8, 1, 17, 'l');                        // middle fold
    // face (left half): glasses, smug mouth, pipe
    img.line(ox + 6, y0 + 9, ox + 9, y0 + 10, 'K', 1); img.line(ox + 14, y0 + 9, ox + 11, y0 + 10, 'K', 1);
    img.box(ox + 6, y0 + 11, 4, 4, 'A'); img.box(ox + 11, y0 + 11, 4, 4, 'A');
    img.rect(ox + 10, y0 + 12, 1, 1, 'K');
    img.px(ox + 7, y0 + 12, 'K'); img.px(ox + 12, y0 + 12, 'K');
    img.rect(ox + 8, y0 + 18, 5, 1, 'K'); img.px(ox + 13, y0 + 17, 'K');
    img.rect(ox + 3, y0 + 18, 5, 1, 'x'); img.rect(ox + 2, y0 + 16, 2, 3, 'x');   // pipe
    if (f === 4) for (const [x, y] of [[1, 12], [2, 10], [0, 9]]) img.px(ox + x, y0 + y, 'L');
    else img.px(ox + 2, y0 + 14, 'L');
    // text columns
    for (let y = 9; y < 24; y += 2) img.rect(ox + 18, y0 + y, 7, 1, 'm');
    img.rect(ox + 6, y0 + 22, 9, 1, 'm');
    const legs = legsets[f % 4];
    for (const [lx, lift] of legs) {
      img.rect(ox + lx, y0 + 26, 2, 29 - y0 - 26 - lift + 1, 'K');
      img.rect(ox + lx - 3, 30 - lift, 5, 2, 'K');
    }
  }
  img.save('sprites/opiniestuk.png');
}

// FACTCHECKER (24x24): a newspaper with a big magnifying glass.
// 0-3 walk (glass held up front = blocking), 4 checking (glass to its eye: vulnerable).
function makeFactchecker() {
  const img = new Img(24 * 5, 24);
  const legsets = [[[9, 0], [14, 0]], [[8, 1], [15, 0]], [[9, 0], [14, 0]], [[10, 0], [13, 1]]];
  for (let f = 0; f < 5; f++) {
    const ox = f * 24, y0 = f % 2 ? 1 : 0;
    img.box(ox + 6, y0 + 2, 13, 15, 'W');
    img.rect(ox + 7, y0 + 3, 11, 2, 'O');                         // green masthead: CHECK
    img.rect(ox + 8, y0 + 3, 1, 1, 'W'); img.rect(ox + 11, y0 + 3, 3, 1, 'W');
    img.rect(ox + 17, y0 + 3, 1, 13, 'l');
    for (let y = 11; y < 16; y += 2) img.rect(ox + 13, y0 + y, 3, 1, 'm');
    if (f < 4) {
      paperFace(img, ox + 7, y0 + 5, { brows: 'angry', mouth: 'smug' });
      // magnifying glass held out in front (to the left)
      img.line(ox + 7, y0 + 13, ox + 4, y0 + 11, 'K', 2);
      img.disc(ox + 3, y0 + 7, 4, 'K');
      img.disc(ox + 3, y0 + 7, 3, 'A');
      img.px(ox + 2, y0 + 5, 'W'); img.px(ox + 1, y0 + 6, 'W');
    } else {
      // checking: glass to the eye, one huge eye, "hmm" mouth
      paperFace(img, ox + 7, y0 + 5, { brows: 'none', mouth: 'smug' });
      img.disc(ox + 9, y0 + 9, 4, 'K');
      img.disc(ox + 9, y0 + 9, 3, 'A');
      img.rect(ox + 8, y0 + 8, 3, 3, 'K'); img.px(ox + 8, y0 + 8, 'W');
      img.line(ox + 6, y0 + 12, ox + 3, y0 + 15, 'K', 2);
    }
    paperLegs(img, ox, y0 + 17, legsets[f % 4]);
  }
  img.save('sprites/factchecker.png');
}

// SCOOTMOBIEL (40x24, faces right): red mobility scooter with a basket and a
// little orange flag. Drawn in front of the player, so it hides the legs.
function makeScootmobiel() {
  const img = new Img(40 * 2, 24);
  for (let f = 0; f < 2; f++) {
    const ox = f * 40;
    img.line(ox + 6, 0, ox + 6, 12, 'K', 1);                       // flag pole
    img.rect(ox + 7, 0 + f, 5, 3, 'K'); img.rect(ox + 7, 1 + f, 4, 1, 'F');
    img.box(ox + 4, 8, 6, 9, 'D');                                 // seat back
    img.box(ox + 2, 13, 34, 6, 'r');                               // body
    img.rect(ox + 3, 14, 32, 1, 'M'); img.rect(ox + 3, 17, 32, 1, 'R');
    img.line(ox + 31, 13, ox + 33, 3, 'K', 2);                     // steering column
    img.rect(ox + 30, 2, 7, 2, 'K');                               // handlebar
    img.box(ox + 33, 6, 6, 6, 'l');                                // basket
    img.rect(ox + 34, 8, 4, 1, 'm'); img.px(ox + 35, 5, 'Y'); img.px(ox + 36, 4, 'Y');
    img.px(ox + 37, 15, 'Y');                                      // headlight
    for (const wx of [8, 30]) {                                    // wheels
      img.disc(ox + wx, 20, 3, 'K');
      img.disc(ox + wx, 20, 1, f ? 'l' : 'm');
    }
  }
  img.save('sprites/scootmobiel.png');
}

// SNOR's 4x4 (56x30, faces right): a lifted diesel pickup with an open bed
// at the back (SNOR stands in it), cab, light bar, bull bar, exhaust stack,
// mud and big tyres. Frame 1 has the wheels turned and a puff of diesel smoke.
function makeTerreinwagen() {
  const img = new Img(56 * 2, 30);
  for (let f = 0; f < 2; f++) {
    const ox = f * 56;
    // exhaust stack behind the cab with a smoke puff
    img.rect(ox + 27, 0, 2, 10, 'K'); img.rect(ox + 27, 1, 1, 8, 'g');
    if (f === 1) { img.rect(ox + 23, 0, 3, 2, 'g'); img.px(ox + 21, 0, 'm'); }
    // bed (left) and lower body
    img.box(ox + 2, 8, 27, 8, 'o');
    img.rect(ox + 3, 9, 25, 1, 'O');
    img.box(ox + 2, 13, 52, 9, 'O');
    img.rect(ox + 3, 14, 50, 1, 'j');
    img.rect(ox + 3, 20, 50, 1, 'o');
    // cab
    img.box(ox + 28, 1, 18, 13, 'O');
    img.rect(ox + 29, 2, 16, 1, 'j');
    img.box(ox + 36, 3, 9, 7, 'A');                   // window
    img.px(ox + 38, 4, 'W'); img.px(ox + 37, 5, 'W');
    img.rect(ox + 30, 4, 4, 1, 'o'); img.rect(ox + 33, 9, 2, 1, 'K');   // door line, handle
    for (let x = 30; x < 45; x += 3) img.px(ox + x, 0, 'Y');            // light bar
    // hood, bull bar, headlight
    img.box(ox + 45, 7, 9, 7, 'O');
    img.rect(ox + 46, 8, 7, 1, 'j');
    img.rect(ox + 53, 7, 3, 13, 'K'); img.rect(ox + 54, 8, 1, 11, 'l');
    img.rect(ox + 51, 9, 2, 2, 'Y');
    // mud splashes
    for (const [x, y] of [[4, 19], [7, 18], [20, 19], [33, 19], [40, 18], [49, 19]]) img.rect(ox + x, y, 2, 2, 'c');
    // big tyres with fender flares
    for (const wx of [12, 43]) {
      img.rect(ox + wx - 8, 14, 17, 2, 'K');
      img.disc(ox + wx, 23, 6, 'K');
      img.disc(ox + wx, 23, 3, 'm');
      img.disc(ox + wx, 23, 1, 'l');
      const spoke = f ? [[-2, -2], [2, 2]] : [[0, -2], [0, 2]];
      for (const [dx, dy] of spoke) img.px(ox + wx + dx, 23 + dy, 'K');
    }
  }
  img.save('sprites/terreinwagen.png');
}

// VEGAMUTS's bakfiets (48x28, faces right): a cargo bike with a wooden box
// full of vegetables at the front. She stands on the pedals at the back.
function makeBakfiets() {
  const img = new Img(48 * 2, 28);
  const ring = (ox, cx, cy, r, spin) => {
    for (let a = 0; a < 6.3; a += 0.08) img.px(ox + cx + Math.cos(a) * r, cy + Math.sin(a) * r, 'K');
    for (let k = 0; k < 4; k++) {
      const a = spin + k * Math.PI / 2;
      img.line(ox + cx, cy, ox + cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 'l', 1);
    }
    img.px(ox + cx, cy, 'g');
  };
  for (let f = 0; f < 2; f++) {
    const ox = f * 48;
    // frame, saddle post, handlebars
    img.line(ox + 9, 21, ox + 18, 21, 'K', 2);
    img.line(ox + 18, 21, ox + 28, 19, 'K', 2);
    img.line(ox + 14, 21, ox + 17, 9, 'g', 2);
    img.rect(ox + 15, 8, 5, 2, 'K');                                // saddle
    img.line(ox + 26, 19, ox + 25, 6, 'g', 2);
    img.rect(ox + 23, 5, 5, 2, 'K'); img.px(ox + 28, 5, 'Y');      // handlebar + bell
    img.disc(ox + 18, 21, 2, 'g');                                  // pedals / chainring
    img.px(ox + 18 + (f ? 2 : -2), 21 + (f ? -1 : 1), 'K');
    // the wooden cargo box
    img.box(ox + 28, 9, 19, 11, 'y');
    img.rect(ox + 29, 10, 17, 1, 'B');
    img.rect(ox + 29, 14, 17, 1, 'w');
    img.rect(ox + 29, 18, 17, 1, 'w');
    // vegetables sticking out: carrots, a cabbage, a leek
    img.line(ox + 31, 9, ox + 30, 4, 'F', 2); img.px(ox + 30, 2, 'V'); img.px(ox + 29, 3, 'I'); img.px(ox + 31, 2, 'J');
    img.line(ox + 34, 9, ox + 34, 5, 'F', 2); img.px(ox + 34, 3, 'V'); img.px(ox + 35, 3, 'J');
    img.disc(ox + 39, 7, 3, 'I'); img.disc(ox + 39, 7, 2, 'V'); img.px(ox + 38, 6, 'J');
    img.line(ox + 44, 9, ox + 45, 1, 'L', 2); img.line(ox + 45, 4, ox + 46, 0, 'V', 2);
    // wheels
    ring(ox, 9, 21, 6, f * 0.4);
    ring(ox, 40, 23, 4, f * 0.4);
  }
  img.save('sprites/bakfiets.png');
}

// OMA's boodschappenkarretje (38x26, faces right): a shopping trolley she
// pushes in front of her, full of bread, cheese and a bottle of dry white.
function makeKarretje() {
  const img = new Img(38 * 2, 26);
  for (let f = 0; f < 2; f++) {
    const ox = f * 38;
    // handle on the left (where OMA holds it) and the push bar
    img.rect(ox + 0, 5, 5, 2, 'K'); img.rect(ox + 1, 5, 3, 1, 'P');
    img.line(ox + 3, 6, ox + 7, 9, 'K', 1);
    // the shopping: baguette, white wine bottle, cheese wedge, leek
    img.line(ox + 10, 9, ox + 15, 1, 'K', 4); img.line(ox + 10, 9, ox + 15, 1, 'B', 2); img.px(ox + 13, 4, 'y'); img.px(ox + 12, 6, 'y');
    img.rect(ox + 19, 2, 4, 8, 'K'); img.rect(ox + 20, 3, 2, 6, 'o'); img.rect(ox + 20, 0, 2, 3, 'K'); img.rect(ox + 20, 5, 2, 2, 'W');
    img.rect(ox + 24, 5, 7, 5, 'K'); img.rect(ox + 25, 6, 5, 3, 'Y'); img.px(ox + 26, 7, 'B'); img.px(ox + 28, 6, 'B');
    img.line(ox + 31, 9, ox + 34, 2, 'L', 2); img.line(ox + 33, 4, ox + 35, 0, 'V', 2);
    // wire basket: a trapezoid with a grid
    for (let y = 8; y <= 18; y++) {
      const l = 7 + Math.floor((y - 8) / 3), r = 36;
      for (let x = l; x <= r; x++) {
        const edge = y === 8 || y === 18 || x === l || x === r;
        if (edge) img.px(ox + x, y, 'K');
        else if (x % 3 === 0 || y % 3 === 0) img.px(ox + x, y, 'l');
      }
    }
    // base frame and wheels
    img.rect(ox + 9, 20, 27, 1, 'K');
    img.line(ox + 10, 18, ox + 10, 21, 'K', 1); img.line(ox + 35, 18, ox + 35, 21, 'K', 1);
    for (const wx of [11, 33]) { img.disc(ox + wx, 23, 2, 'K'); img.px(ox + wx, 23, f ? 'l' : 'm'); }
  }
  img.save('sprites/karretje.png');
}

function makePowerups() {
  const img = new Img(224, 16);
  // 0 banhammer
  img.line(4, 14, 10, 7, 'K', 4); img.line(4, 14, 10, 7, 'y', 2);
  img.box(6, 1, 9, 9, 'P');
  img.rect(7, 2, 7, 1, 'q'); img.rect(7, 8, 7, 1, 'p');
  img.rect(7, 5, 7, 1, 'W');
  // 1 aluhoedje (tin-foil hat)
  const ox = 16;
  for (let k = 0; k < 10; k++) img.rect(ox + 8 - Math.floor(k * 0.7) - 1, 2 + k, Math.floor(k * 1.4) + 2, 1, 'K');
  for (let k = 1; k < 9; k++) img.rect(ox + 8 - Math.floor(k * 0.7), 2 + k, Math.floor(k * 1.4), 1, k % 3 === 0 ? 'l' : 'L');
  img.rect(ox + 1, 12, 14, 2, 'K'); img.rect(ox + 2, 12, 12, 1, 'l');
  img.px(ox + 7, 5, 'W'); img.px(ox + 6, 8, 'W'); img.px(ox + 9, 7, 'm'); img.px(ox + 5, 10, 'm');
  // 2 bakkie leut: white mug with a pink stripe, steam
  const cx = 32;
  img.box(cx + 3, 6, 9, 9, 'W');
  img.rect(cx + 4, 7, 7, 1, 'c');
  img.rect(cx + 4, 10, 7, 2, 'P');
  img.rect(cx + 12, 8, 2, 1, 'K'); img.rect(cx + 13, 9, 1, 3, 'K'); img.rect(cx + 12, 12, 2, 1, 'K');
  for (const [x, y] of [[5, 4], [6, 3], [5, 2], [9, 4], [10, 3], [9, 1]]) img.px(cx + x, y, 'L');
  // 3 oma's gehaktballetje: a meatball on a little plate, with gravy shine and parsley
  const px0 = 48;
  img.rect(px0 + 1, 12, 14, 3, 'K');                 // plate
  img.rect(px0 + 2, 12, 12, 2, 'W'); img.rect(px0 + 3, 14, 10, 1, 'l');
  img.disc(px0 + 8, 8, 5, 'K');                      // meatball
  img.disc(px0 + 8, 8, 4, 'c');
  img.rect(px0 + 5, 9, 7, 3, 'x');                   // darker underside
  img.rect(px0 + 6, 5, 3, 2, 'C'); img.px(px0 + 6, 5, 'y'); img.px(px0 + 7, 4, 'W');   // gravy shine
  img.px(px0 + 10, 7, 'x'); img.px(px0 + 5, 7, 'x'); img.px(px0 + 9, 10, 'C');        // texture
  img.px(px0 + 11, 4, 'j'); img.px(px0 + 12, 3, 'O'); img.px(px0 + 12, 4, 'j');       // parsley
  // 4 EERSTE!: a pink comment badge with a big white 1
  const ex = 64;
  img.box(ex + 1, 1, 14, 11, 'P');
  img.rect(ex + 2, 2, 12, 1, 'q');
  img.rect(ex + 3, 12, 3, 2, 'P'); img.px(ex + 3, 14, 'P'); img.rect(ex + 2, 12, 1, 3, 'K'); img.px(ex + 6, 12, 'K');
  img.rect(ex + 7, 3, 2, 7, 'W'); img.px(ex + 6, 4, 'W'); img.rect(ex + 6, 9, 4, 1, 'W');
  img.rect(ex + 11, 3, 1, 5, 'Y'); img.px(ex + 11, 9, 'Y');
  // 5 scootmobiel: tiny red scooter
  const sx = 80;
  img.box(sx + 1, 8, 14, 4, 'r');
  img.rect(sx + 2, 9, 12, 1, 'M');
  img.box(sx + 2, 4, 3, 5, 'D');
  img.line(sx + 12, 8, sx + 13, 2, 'K', 1); img.rect(sx + 11, 2, 4, 1, 'K');
  img.disc(sx + 4, 13, 2, 'K'); img.disc(sx + 12, 13, 2, 'K');
  img.px(sx + 4, 13, 'm'); img.px(sx + 12, 13, 'm');
  img.line(sx + 3, 0, sx + 3, 4, 'K', 1); img.rect(sx + 4, 0, 2, 2, 'F');
  // 6 OMA's version of the coffee: a glass of dry white wine
  const wx = 96;
  img.rect(wx + 4, 1, 8, 1, 'K');
  for (let y = 2; y < 7; y++) { img.px(wx + 3 + Math.floor((y - 2) / 3), y, 'K'); img.px(wx + 12 - Math.floor((y - 2) / 3), y, 'K'); }
  img.rect(wx + 4, 2, 8, 2, 'L');                    // empty top of the glass
  img.rect(wx + 4, 4, 8, 3, 'b');                    // dry white wine
  img.rect(wx + 5, 7, 6, 1, 'K'); img.rect(wx + 5, 6, 6, 1, 'b');
  img.rect(wx + 6, 8, 4, 1, 'K');
  img.px(wx + 5, 3, 'W'); img.px(wx + 5, 4, 'W');    // shine
  img.rect(wx + 7, 9, 2, 4, 'l');                    // stem
  img.rect(wx + 4, 13, 8, 2, 'K'); img.rect(wx + 5, 13, 6, 1, 'l');
  // 7 VEGAMUTS's version of the meatball: a block of tofu on a little plate
  const tx = 112;
  img.rect(tx + 1, 12, 14, 3, 'K');
  img.rect(tx + 2, 12, 12, 2, 'W'); img.rect(tx + 3, 14, 10, 1, 'l');
  img.box(tx + 3, 5, 10, 8, 'L');                    // front face
  img.rect(tx + 4, 3, 10, 2, 'K'); img.rect(tx + 5, 4, 8, 1, 'W');   // top face
  img.rect(tx + 13, 4, 1, 8, 'K'); img.rect(tx + 12, 5, 1, 7, 'l');  // side
  img.px(tx + 6, 8, 'l'); img.px(tx + 9, 7, 'l'); img.px(tx + 8, 10, 'l');  // texture
  img.px(tx + 12, 2, 'j'); img.px(tx + 13, 1, 'O'); img.px(tx + 13, 2, 'j');   // a leaf of herbs
  // 8 SNOR's version of the coffee: a pint of beer with a foam head
  const bx = 128;
  img.box(bx + 3, 3, 9, 12, 'Y');                    // glass full of beer
  img.rect(bx + 4, 4, 7, 10, 'Y'); img.rect(bx + 9, 4, 2, 10, 'B');   // shading
  img.px(bx + 5, 8, 'W'); img.px(bx + 7, 11, 'W'); img.px(bx + 6, 6, 'L');   // bubbles
  img.rect(bx + 2, 1, 11, 4, 'K');                   // foam head
  img.rect(bx + 3, 1, 9, 3, 'W'); img.px(bx + 2, 1, '.'); img.px(bx + 12, 1, '.');
  img.rect(bx + 4, 0, 3, 1, 'K'); img.rect(bx + 8, 0, 3, 1, 'K'); img.rect(bx + 5, 0, 1, 1, 'W');
  img.rect(bx + 12, 6, 2, 1, 'K'); img.rect(bx + 13, 7, 1, 4, 'K'); img.rect(bx + 12, 11, 2, 1, 'K');   // handle
  // 9 SNOR's version of the scootmobiel: a lifted 4x4 pickup
  const vx = 144;
  img.box(vx + 1, 6, 14, 5, 'O');                     // body
  img.box(vx + 7, 2, 6, 5, 'O'); img.rect(vx + 9, 3, 3, 2, 'A');      // cab + window
  img.rect(vx + 8, 1, 4, 1, 'Y');                     // light bar
  img.disc(vx + 4, 12, 3, 'K'); img.disc(vx + 12, 12, 3, 'K');
  img.px(vx + 4, 12, 'm'); img.px(vx + 12, 12, 'm');
  img.px(vx + 15, 7, 'Y'); img.rect(vx + 2, 9, 3, 1, 'c');           // headlight, mud
  // 10 SNOR's version of the meatball: a sausage roasted on a stick over the campfire
  const wx2 = 160;
  img.line(wx2 + 1, 14, wx2 + 9, 6, 'K', 2); img.line(wx2 + 1, 14, wx2 + 9, 6, 'y', 1);   // stick
  img.line(wx2 + 7, 9, wx2 + 13, 3, 'K', 4);            // sausage
  img.line(wx2 + 7, 9, wx2 + 13, 3, 'u', 2);
  img.px(wx2 + 9, 6, 'Q'); img.px(wx2 + 11, 4, 'Q'); img.px(wx2 + 12, 4, 'F');   // grill marks / shine
  img.px(wx2 + 3, 4, 'L'); img.px(wx2 + 4, 2, 'L'); img.px(wx2 + 14, 8, 'L');     // smoke
  // 11 VEGAMUTS's version of the scootmobiel: a bakfiets (cargo bike) full of vegetables
  const fx = 176;
  img.box(fx + 8, 6, 7, 5, 'y'); img.rect(fx + 9, 8, 5, 1, 'w');                  // cargo box
  img.px(fx + 10, 4, 'F'); img.px(fx + 10, 5, 'F'); img.px(fx + 10, 3, 'V'); img.px(fx + 13, 5, 'V'); img.px(fx + 12, 4, 'J');
  img.line(fx + 3, 12, fx + 9, 11, 'g', 1); img.line(fx + 5, 12, fx + 6, 5, 'g', 1); img.rect(fx + 5, 4, 3, 1, 'K');
  for (const [cx, r] of [[3, 3], [12, 2]]) for (let a = 0; a < 6.3; a += 0.3) img.px(fx + cx + Math.cos(a) * r, 12 + Math.sin(a) * r, 'K');
  // 12 OMA's version of the scootmobiel: a shopping trolley with bread and wine
  const kx = 192;
  img.line(kx + 1, 4, kx + 4, 4, 'K', 1);                                       // handle
  for (let y = 5; y < 11; y++) img.rect(kx + 3 + Math.floor((y - 5) / 3), y, 11 - Math.floor((y - 5) / 3), 1, y % 2 ? 'K' : 'l');
  img.line(kx + 5, 3, kx + 7, 0, 'B', 2); img.rect(kx + 10, 1, 2, 4, 'o'); img.px(kx + 10, 0, 'K');   // bread, wine
  img.rect(kx + 4, 11, 10, 1, 'K');
  img.disc(kx + 5, 13, 1, 'K'); img.disc(kx + 12, 13, 1, 'K');
  // 13 VEGAMUTS's version of the coffee: a jar of home-brewed kombucha with the
  // slimy SCOBY floating on top and a cloth tied over the lid
  const mx = 208;
  img.box(mx + 3, 3, 10, 12, 'L');                          // glass jar
  img.rect(mx + 4, 6, 8, 8, 'B');                           // amber kombucha
  img.rect(mx + 4, 5, 8, 2, 'y'); img.px(mx + 5, 6, 'w'); img.px(mx + 10, 5, 'w');   // the SCOBY
  img.px(mx + 6, 10, 'Y'); img.px(mx + 9, 12, 'Y'); img.px(mx + 8, 8, 'Y');           // bubbles
  img.rect(mx + 4, 4, 1, 9, 'W');                           // glass shine
  img.rect(mx + 2, 1, 12, 3, 'K'); img.rect(mx + 3, 2, 10, 1, 'q');   // cloth over the top
  img.px(mx + 2, 4, 'q'); img.px(mx + 13, 4, 'q');
  img.save('sprites/powerups.png');

  // The hat as worn on Opa's head (16x10), facing right
  const hat = new Img(16, 10);
  for (let k = 0; k < 8; k++) hat.rect(8 - Math.floor(k * 0.8) - 1, k, Math.floor(k * 1.6) + 2, 1, 'K');
  for (let k = 1; k < 7; k++) hat.rect(8 - Math.floor(k * 0.8), k, Math.floor(k * 1.6), 1, k % 3 === 0 ? 'l' : 'L');
  hat.rect(0, 7, 16, 3, 'K'); hat.rect(1, 8, 14, 1, 'l');
  hat.px(7, 3, 'W'); hat.px(5, 5, 'W'); hat.px(10, 4, 'm');
  hat.save('sprites/aluhoed.png');
}

function makeParticles() {
  const p = new Img(24, 6);
  p.box(0, 1, 6, 5, 'W'); p.rect(1, 3, 3, 1, 'm');
  p.box(6, 1, 5, 5, 'E'); p.rect(7, 2, 3, 2, 'L'); p.rect(7, 4, 3, 1, 'e');
  p.rect(14, 0, 2, 6, 'P'); p.rect(12, 2, 6, 2, 'P'); p.rect(14, 2, 2, 2, 'W');
  p.disc(21, 3, 2, 'L'); p.px(20, 2, 'W');
  p.save('sprites/particles.png');
}

// ---------------------------------------------------------------------------
// BACKGROUNDS (480x270)
// ---------------------------------------------------------------------------
function makeAtticFar() {
  const b = new Img(480, 270);
  // plank wall
  b.rect(0, 0, 480, 270, 'x');
  for (let x = 0; x < 480; x += 20) {
    b.rect(x, 0, 1, 270, 'K');
    b.rect(x + 1, 0, 1, 270, 'w');
    for (let k = 0; k < 2; k++) {
      const ky = Math.floor(rnd() * 220) + 20, kx = x + 6 + Math.floor(rnd() * 8);
      b.disc(kx, ky, 1, 'c');
    }
  }
  // roof underside above the slanted line, symmetric so the layer tiles
  const roofY = (x) => Math.round(160 - 185 * (1 - Math.abs(x - 240) / 240));
  for (let x = 0; x < 480; x++) {
    const ry = roofY(x);
    for (let y = 0; y < ry; y++) b.px(x, y, (y + Math.round(Math.abs(x - 240) * 0.77)) % 14 === 0 ? 'D' : 'k');
  }
  // rafters along the roof line
  for (let x = 0; x < 480; x++) {
    const ry = roofY(x);
    b.rect(x, ry - 3, 1, 7, 'w');
    b.px(x, ry - 3, 'y');
    b.px(x, ry + 3, 'K');
  }
  // round window with the night sky and a crescent moon
  const cx = 240, cy = 92;
  b.disc(cx, cy, 27, 'K');
  b.disc(cx, cy, 25, 'w');
  b.disc(cx, cy, 22, 'K');
  b.disc(cx, cy, 21, 'N');
  for (let y = -21; y <= 21; y++)
    for (let x = -21; x <= 21; x++)
      if (x * x + y * y < 400 && y > 6 && (x + y) % 3 === 0) b.px(cx + x, cy + y, 'n');
  b.disc(cx + 9, cy - 8, 7, 'Y');
  b.disc(cx + 12, cy - 11, 6, 'N');
  for (const [x, y] of [[-12, -10], [-6, -15], [-15, 2], [4, 5], [14, 8], [-4, -4]]) b.px(cx + x, cy + y, 'W');
  b.rect(cx - 1, cy - 22, 3, 44, 'w');
  b.rect(cx - 22, cy - 1, 44, 3, 'w');
  b.save('backgrounds/zolder_ver.png');
}

// ---------------------------------------------------------------------------
// THEME 2: HET DORPSPLEIN (village square)
// ---------------------------------------------------------------------------
function makeDorpTiles() {
  const t = new Img(80, 16);
  // 0 cobblestones with a kerb on top
  t.rect(0, 0, 16, 16, 'Z');
  t.rect(0, 0, 16, 2, 'l'); t.rect(0, 2, 16, 1, 'm');
  for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) {
    const x = (i * 6 + (row % 2) * 3) % 16, y = 4 + row * 4;
    t.rect(x, y, 5, 3, 'U'); t.px(x, y, 'L');
  }
  // 1 sand underneath
  t.rect(16, 0, 16, 16, 'B');
  for (const [x, y] of [[3, 3], [10, 6], [6, 11], [13, 13], [1, 9]]) t.px(16 + x, y, 'C');
  // 2 vegetable crate from the market
  t.box(32, 0, 16, 16, 'y');
  t.rect(33, 5, 14, 1, 'w'); t.rect(33, 10, 14, 1, 'w');
  t.rect(34, 1, 4, 3, 'F'); t.rect(39, 1, 3, 3, 'j'); t.rect(43, 1, 3, 3, 'F'); t.px(35, 1, 'q');
  t.rect(32 + 7, 12, 2, 3, 'x');
  // 3 brick flower planter
  t.box(48, 4, 16, 12, 'Q');
  t.rect(49, 8, 14, 1, 'u'); t.rect(49, 12, 14, 1, 'u'); t.rect(55, 5, 1, 3, 'u'); t.rect(52, 9, 1, 3, 'u'); t.rect(59, 9, 1, 3, 'u');
  t.rect(49, 2, 14, 2, 'O');
  for (const [x, c] of [[50, 'P'], [53, 'Y'], [57, 'P'], [60, 'W']]) { t.rect(x, 0, 2, 2, c); }
  // 4 market stall awning (one-way platform): pink and white stripes
  for (let x = 0; x < 16; x++) t.rect(64 + x, 0, 1, 4, Math.floor(x / 4) % 2 ? 'W' : 'P');
  t.rect(64, 4, 16, 1, 'K');
  for (let x = 0; x < 16; x += 4) { t.px(64 + x + 1, 5, Math.floor(x / 4) % 2 ? 'W' : 'P'); t.px(64 + x + 2, 5, Math.floor(x / 4) % 2 ? 'W' : 'P'); }
  t.save('tiles/dorp.png');
}

function makeDorpFar() {
  const b = new Img(480, 270);
  // sky with soft bands and clouds
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 120 ? 'a' : 'A');
  for (let y = 100; y < 140; y += 2) b.rect(0, y, 480, 1, 'A');
  for (const [cx, cy, w] of [[60, 40, 50], [250, 25, 70], [400, 55, 45]]) {
    b.rect(cx - w / 2, cy, w, 8, 'W'); b.rect(cx - w / 3, cy - 5, w / 1.6, 6, 'W'); b.rect(cx - w / 2 + 4, cy + 7, w - 8, 2, 'L');
  }
  // church tower far away
  b.rect(330, 70, 22, 150, 'm'); b.rect(326, 66, 30, 6, 'g');
  for (let k = 0; k < 30; k++) b.rect(341 - Math.floor(k / 2.5), 36 + k, Math.floor(k / 1.25) + 1, 1, 'g');
  b.disc(341, 95, 6, 'L'); b.px(341, 92, 'K'); b.rect(341, 93, 1, 3, 'K'); b.rect(342, 95, 3, 1, 'K');
  b.rect(340, 26, 2, 10, 'K'); b.rect(337, 29, 8, 2, 'K');
  // row of Dutch gabled houses
  let x = 0;
  const colors = [['Q', 'u'], ['g', 'G'], ['y', 'w'], ['Q', 'u'], ['m', 'g'], ['c', 'x']];
  let i = 0;
  while (x < 480) {
    const w = 52 + ((i * 17) % 20), h = 80 + ((i * 29) % 40), [c1, c2] = colors[i % colors.length];
    const top = 230 - h;
    b.rect(x, top, w, h, c1);
    // stepped gable
    for (let s2 = 0; s2 < 4; s2++) b.rect(x + 4 + s2 * 5, top - 6 - s2 * 6, w - 8 - s2 * 10, 6 + s2 * 6, c1);
    b.rect(x + w / 2 - 3, top - 30, 6, 6, 'W'); b.rect(x + w / 2 - 2, top - 29, 4, 4, 'n');
    // windows
    for (let wy = top + 10; wy < 210; wy += 26) for (let wx = x + 8; wx < x + w - 14; wx += 16) {
      b.box(wx, wy, 10, 14, 'A', 'W'); b.rect(wx + 4, wy + 1, 1, 12, 'W'); b.rect(wx + 1, wy + 6, 8, 1, 'W');
    }
    b.box(x + w / 2 - 6, 206, 12, 24, c2, 'K'); b.px(x + w / 2 + 3, 218, 'Y');
    b.rect(x, top, 1, h, c2); b.rect(x + w - 1, top, 1, h, c2);
    x += w; i++;
  }
  b.rect(0, 230, 480, 40, 'Z');
  b.save('backgrounds/dorp_ver.png');
}

function makeDorpMid() {
  const b = new Img(480, 270);
  // street lamps with pink-and-white bunting between them
  for (const lx of [40, 280]) {
    b.rect(lx, 120, 4, 120, 'K'); b.rect(lx + 1, 120, 1, 120, 'g');
    b.box(lx - 4, 110, 12, 12, 'Y'); b.rect(lx - 5, 108, 14, 3, 'K');
  }
  for (let k = 0; k <= 240; k += 2) {
    const yy = 124 + Math.round(18 * Math.sin((k / 240) * Math.PI));
    b.px(44 + k, yy, 'K');
    if (k % 16 === 0 && k > 0 && k < 240) for (let f = 0; f < 6; f++) b.rect(44 + k - 3 + f / 2, yy + 1 + f, 6 - f, 1, (k / 16) % 2 ? 'P' : 'W');
  }
  // snack bar kiosk with a pink sign
  b.box(360, 150, 100, 90, 'L');
  b.box(356, 138, 108, 16, 'P');
  b.textCentered('SNACKBAR', 410, 143, 'W');
  b.box(372, 168, 68, 30, 'n', 'K');
  b.rect(373, 169, 66, 4, 'A');
  b.rect(360, 198, 100, 3, 'g');
  b.textCentered('FRIKANDEL', 406, 210, 'Q');
  b.save('backgrounds/dorp_midden.png');
}

// BOSS 2: Frans de Klimaatpaus (64x64, faces LEFT). Grey beard, glasses, green
// papal robes, a tall mitre with a leaf, and a wind turbine on his staff.
// Frames: 0-1 idle, 2-3 walking (preaching), 4 staff raised, 5 throwing, 6 hurt.
function drawKlimaatpaus(img, ox, { bob = 0, step = 0, staff = 'rest', hurt = false }) {
  const y0 = bob;
  // robe
  for (let k = 0; k < 30; k++) img.rect(ox + 22 - Math.floor(k / 3), y0 + 28 + k, 20 + Math.floor(k / 1.5), 1, k % 7 === 0 ? 'o' : 'O');
  img.rect(ox + 30, y0 + 28, 4, 30, 'Y');                       // golden stripe
  img.rect(ox + 18 + step, 59, 8, 3, 'K'); img.rect(ox + 34 - step, 59, 8, 3, 'K');
  // shoulders + collar
  img.box(ox + 20, y0 + 24, 24, 8, 'O'); img.rect(ox + 24, y0 + 24, 16, 2, 'W');
  // head: bald-ish with grey beard and glasses, facing left
  const hx = ox + 22, hy = y0 + 6;
  img.box(hx, hy + 4, 18, 16, hurt ? 'W' : 'S');
  img.rect(hx + 13, hy + 6, 4, 12, hurt ? 'L' : 's');
  img.rect(hx + 1, hy + 12, 16, 9, 'l'); img.rect(hx + 2, hy + 19, 12, 4, 'l'); img.rect(hx + 4, hy + 22, 7, 2, 'm'); // beard
  img.rect(hx + 3, hy + 15, 6, 1, 'K');                         // mouth in the beard
  img.box(hx, hy + 7, 6, 5, 'K'); img.box(hx + 6, hy + 7, 6, 5, 'K');
  img.rect(hx + 1, hy + 8, 4, 3, hurt ? 'W' : 'A'); img.rect(hx + 7, hy + 8, 4, 3, hurt ? 'W' : 'A');
  img.px(hx - 1, hy + 11, 's');
  // mitre with a green leaf
  for (let k = 0; k < 12; k++) img.rect(hx + 3 + Math.floor(k / 3), hy + 4 - k, 12 - Math.floor(k / 1.5), 1, 'W');
  img.rect(hx + 2, hy + 2, 15, 3, 'Y');
  img.rect(hx + 8, hy - 5, 3, 5, 'j'); img.px(hx + 9, hy - 6, 'O'); img.rect(hx + 9, hy - 3, 1, 4, 'O');
  // staff with a little wind turbine on top
  const top = staff === 'up' ? [ox + 8, y0 + 0] : staff === 'throw' ? [ox + 2, y0 + 20] : [ox + 12, y0 + 6];
  const hand = staff === 'up' ? [ox + 14, y0 + 20] : staff === 'throw' ? [ox + 10, y0 + 30] : [ox + 16, y0 + 34];
  img.line(top[0], top[1] + 8, ox + 14, 60, 'K', 3); img.line(top[0], top[1] + 8, ox + 14, 60, 'l', 1);
  img.disc(top[0], top[1] + 8, 2, 'W');
  const r = 7, ang = step * 0.6 + (staff === 'up' ? 0.3 : 0);
  for (let bl = 0; bl < 3; bl++) {
    const a = ang + (bl * 2 * Math.PI) / 3;
    img.line(top[0], top[1] + 8, top[0] + Math.cos(a) * r, top[1] + 8 + Math.sin(a) * r, 'W', 1);
  }
  img.line(ox + 26, y0 + 30, hand[0], hand[1], 'O', 4);
  img.rect(hand[0] - 2, hand[1] - 2, 5, 5, 'K'); img.rect(hand[0] - 1, hand[1] - 1, 3, 3, 'S');
}

function makeKlimaatpaus() {
  const frames = [
    { bob: 0 }, { bob: 1, step: 1 },
    { step: 2 }, { step: 0, bob: 1 },
    { staff: 'up' }, { staff: 'throw' },
    { hurt: true, staff: 'up' },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => drawKlimaatpaus(img, i * 64, f));
  img.save('sprites/klimaatpaus.png');

  // wind turbine he plants (32x56, 3 frames of spinning blades), blowing LEFT
  const w = new Img(96, 56);
  for (let f = 0; f < 3; f++) {
    const ox = f * 32, cx = ox + 16, cy = 14;
    w.rect(cx - 1, cy, 3, 42, 'K'); w.rect(cx, cy, 1, 42, 'W');
    w.rect(cx - 3, 52, 7, 4, 'K'); w.rect(cx - 2, 53, 5, 2, 'l');
    for (let bl = 0; bl < 3; bl++) {
      const a = f * 0.7 + (bl * 2 * Math.PI) / 3;
      w.line(cx, cy, cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, 'K', 3);
      w.line(cx, cy, cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 'W', 1);
    }
    w.disc(cx, cy, 2, 'l');
    // wind lines
    for (const [y, l] of [[10 + f, 4], [18 - f, 3]]) w.rect(ox + 1 + f, y, l, 1, 'L');
  }
  w.save('sprites/windmolen.png');

  // rolled-up climate agreement he throws (14x8)
  const s2 = new Img(14, 8);
  s2.box(0, 1, 14, 6, 'L');
  s2.rect(1, 2, 12, 1, 'W');
  s2.rect(6, 1, 2, 6, 'j');
  s2.save('sprites/akkoord.png');
}

// ---------------------------------------------------------------------------
// THEME 3: HET WEILAND (the meadow) - classic windmills, tulip fields, cows
// ---------------------------------------------------------------------------
function makeWeilandTiles() {
  const t = new Img(80, 16);
  // 0 grass on top of soil
  t.rect(0, 0, 16, 16, 'c');
  t.rect(0, 0, 16, 5, 'V'); t.rect(0, 0, 16, 1, 'J');
  for (const x of [1, 4, 7, 10, 13]) { t.px(x, 5, 'V'); t.px(x + 1, 6, 'I'); }
  for (const [x, y] of [[3, 10], [11, 9], [7, 13], [14, 14]]) t.px(x, y, 'x');
  // 1 soil
  t.rect(16, 0, 16, 16, 'c');
  for (const [x, y] of [[2, 3], [9, 5], [5, 11], [13, 12], [11, 1]]) t.px(16 + x, y, 'x');
  t.px(16 + 7, 8, 'y');
  // 2 hay bale
  t.box(32, 1, 16, 15, 'Y');
  for (let y = 3; y < 15; y += 3) t.rect(33, y, 14, 1, 'B');
  t.rect(36, 1, 1, 15, 'C'); t.rect(43, 1, 1, 15, 'C');
  t.px(34, 2, 'W'); t.px(40, 6, 'W');
  // 3 milk churns
  for (const ox of [49, 57]) {
    t.box(ox, 3, 7, 13, 'l');
    t.rect(ox + 1, 4, 5, 1, 'W'); t.rect(ox + 1, 9, 5, 1, 'm');
    t.box(ox + 2, 0, 3, 4, 'm');
  }
  // 4 fence plank (one-way platform)
  t.box(64, 0, 16, 5, 'y');
  t.rect(65, 1, 14, 1, 'B');
  t.rect(66, 5, 3, 11, 'w'); t.rect(66, 5, 1, 11, 'x');
  t.rect(75, 5, 3, 11, 'w'); t.rect(75, 5, 1, 11, 'x');
  t.save('tiles/weiland.png');
}

// A classic Dutch windmill: tapered thatched body, white window, cap, lattice sails.
function drawMolen(b, cx, base, h, angle) {
  const top = base - h;
  for (let y = top; y < base; y++) {
    const k = (y - top) / h;
    const half = Math.round(7 + k * 9);
    b.rect(cx - half, y, half * 2, 1, (y % 4 === 0) ? 'g' : 'G');
  }
  b.rect(cx - 17, base - Math.round(h * 0.35), 34, 3, 'w');          // gallery (stelling)
  b.rect(cx - 3, base - 12, 6, 12, 'x');                              // door
  b.rect(cx - 2, top + 14, 4, 5, 'W'); b.rect(cx - 1, top + 15, 2, 3, 'n');
  b.rect(cx - 9, top - 6, 18, 7, 'w'); b.rect(cx - 7, top - 9, 14, 3, 'w'); b.rect(cx - 8, top - 6, 16, 1, 'y'); // cap
  const hx = cx + 1, hy = top - 2;
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 2;
    const ex = hx + Math.cos(a) * 34, ey = hy + Math.sin(a) * 34;
    b.line(hx, hy, ex, ey, 'x', 2);
    // lattice sail along one side of the arm
    const px = -Math.sin(a), py = Math.cos(a);
    for (let k = 8; k <= 34; k += 3) {
      const sx = hx + Math.cos(a) * k, sy = hy + Math.sin(a) * k;
      b.line(sx, sy, sx + px * 7, sy + py * 7, 'L', 1);
    }
    b.line(hx + Math.cos(a) * 8 + px * 7, hy + Math.sin(a) * 8 + py * 7, ex + px * 7, ey + py * 7, 'W', 1);
  }
  b.disc(hx, hy, 2, 'K');
}

function makeWeilandFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 100 ? 'a' : 'A');
  for (const [cx, cy, w] of [[90, 35, 60], [300, 50, 50], [430, 22, 40]]) {
    b.rect(cx - w / 2, cy, w, 8, 'W'); b.rect(cx - w / 3, cy - 5, w / 1.6, 6, 'W');
  }
  // far meadow and a long dike line
  b.rect(0, 160, 480, 110, 'V');
  b.rect(0, 156, 480, 4, 'J');
  // classic windmills on the horizon
  drawMolen(b, 70, 162, 62, 0.35);
  drawMolen(b, 205, 160, 48, 1.1);
  drawMolen(b, 395, 163, 70, 0.75);
  // red barn with a white trim
  b.rect(280, 128, 60, 34, 'Q'); b.rect(280, 128, 60, 1, 'u');
  for (let k = 0; k < 18; k++) b.rect(280 + k * 1.7, 128 - k, 60 - k * 3.4, 1, 'u');
  b.box(302, 140, 16, 22, 'W'); b.rect(303, 141, 14, 20, 'u'); b.line(303, 141, 316, 160, 'W', 1); b.line(316, 141, 303, 160, 'W', 1);
  // tulip fields: coloured stripes that narrow towards the horizon
  const colors = ['M', 'P', 'Y', 'M', 'q', 'Y', 'P'];
  for (let row = 0; row < 7; row++) {
    const y = 176 + row * 8, hgt = 3 + Math.floor(row / 2);
    b.rect(0, y, 480, hgt, colors[row]);
    b.rect(0, y + hgt, 480, 2, row % 2 ? 'I' : 'V');
    for (let x = (row * 7) % 6; x < 480; x += 6) b.px(x, y - 1, colors[row]);
  }
  // grazing cows
  for (const [cx, cy] of [[150, 168], [180, 170], [445, 167]]) {
    b.rect(cx, cy, 12, 6, 'W'); b.rect(cx + 3, cy + 1, 4, 3, 'K'); b.rect(cx + 9, cy, 2, 2, 'K');
    b.rect(cx - 3, cy + 1, 4, 4, 'W'); b.px(cx - 3, cy + 4, 'q');
    for (const lx of [cx + 1, cx + 3, cx + 8, cx + 10]) b.rect(lx, cy + 6, 1, 3, 'K');
  }
  b.save('backgrounds/weiland_ver.png');
}

function makeWeilandMid() {
  const b = new Img(480, 270);
  // tulips up close along the bottom
  const cols = ['M', 'P', 'Y', 'W', 'q'];
  for (let x = 4; x < 480; x += 9) {
    const c = cols[(x * 7) % cols.length];
    const y = 214 + ((x * 13) % 9);
    b.rect(x + 1, y + 4, 1, 240 - y, 'I');
    b.px(x, y + 9, 'V'); b.px(x + 2, y + 11, 'V');
    b.rect(x, y, 3, 4, c); b.px(x, y - 1, c); b.px(x + 2, y - 1, c);
  }
  // wooden fence with barbed wire
  for (let x = 20; x < 480; x += 60) { b.rect(x, 186, 4, 54, 'w'); b.rect(x, 186, 1, 54, 'y'); }
  for (const y of [196, 212]) for (let x = 0; x < 480; x++) if ((x + y) % 7) b.px(x, y + Math.round(Math.sin(x / 9)), 'g');
  // a big friendly cow
  const cx = 330, cy = 176;
  b.box(cx, cy, 34, 20, 'W');
  b.rect(cx + 6, cy + 3, 10, 8, 'K'); b.rect(cx + 22, cy + 10, 8, 7, 'K');
  b.box(cx - 12, cy + 2, 14, 13, 'W'); b.rect(cx - 12, cy + 10, 14, 5, 'q'); b.px(cx - 9, cy + 12, 'K'); b.px(cx - 4, cy + 12, 'K');
  b.px(cx - 8, cy + 5, 'K'); b.rect(cx - 13, cy, 3, 3, 'l'); b.rect(cx, cy, 3, 3, 'l');
  for (const lx of [cx + 3, cx + 9, cx + 24, cx + 30]) b.rect(lx, cy + 20, 3, 14, 'W');
  b.rect(cx + 33, cy + 4, 2, 12, 'K');
  b.box(cx + 12, cy + 19, 8, 4, 'q');
  b.save('backgrounds/weiland_midden.png');
}

// BOSS 3: Stikstof-Stientje (64x64, faces LEFT). A parody of nitrogen policy:
// civil servant with a blonde bob, glasses, green blazer, clipboard and a beeping
// nitrogen meter. Frames: 0-1 idle, 2-3 walking, 4 measuring, 5 throwing, 6 hurt.
function drawStientje(img, ox, { bob = 0, step = 0, arm = 'rest', hurt = false }) {
  const y0 = bob;
  // legs + shoes
  img.rect(ox + 26 - step, y0 + 44, 4, 14, 'S'); img.rect(ox + 34 + step, y0 + 44, 4, 14, 'S');
  img.rect(ox + 24 - step, 58, 7, 4, 'K'); img.rect(ox + 33 + step, 58, 7, 4, 'K');
  // skirt + blazer
  img.box(ox + 23, y0 + 38, 18, 9, 'G');
  img.box(ox + 21, y0 + 20, 22, 20, 'O');
  img.rect(ox + 29, y0 + 21, 6, 12, 'W'); img.rect(ox + 31, y0 + 22, 2, 10, 'L');
  img.rect(ox + 22, y0 + 21, 2, 18, 'o');
  img.rect(ox + 37, y0 + 26, 4, 3, 'P');                         // name badge
  // head with a blonde bob and glasses, facing left
  const hx = ox + 23, hy = y0 + 3;
  img.box(hx, hy, 18, 18, 'Y');                                   // hair
  img.rect(hx + 1, hy + 1, 16, 2, 'W');
  img.box(hx - 1, hy + 5, 13, 13, hurt ? 'W' : 'S');              // face
  img.rect(hx + 10, hy + 5, 6, 14, 'Y'); img.rect(hx + 12, hy + 18, 6, 3, 'B');
  img.box(hx, hy + 8, 5, 4, 'K'); img.box(hx + 5, hy + 8, 5, 4, 'K');
  img.rect(hx + 1, hy + 9, 3, 2, hurt ? 'W' : 'A'); img.rect(hx + 6, hy + 9, 3, 2, hurt ? 'W' : 'A');
  img.px(hx - 2, hy + 12, 's');
  if (hurt) img.rect(hx + 2, hy + 14, 4, 3, 'K'); else { img.rect(hx + 2, hy + 15, 5, 1, 'F'); }
  // arm with clipboard or nitrogen meter
  if (arm === 'measure') {
    img.line(ox + 26, y0 + 24, ox + 12, y0 + 14, 'O', 4);
    img.box(ox + 4, y0 + 6, 9, 14, 'g'); img.rect(ox + 5, y0 + 8, 7, 4, 'n'); img.rect(ox + 6, y0 + 9, 4, 1, 'J');
    img.rect(ox + 7, y0 + 1, 1, 5, 'K'); img.disc(ox + 7, y0 + 1, 1, 'M');
    img.textCentered('N', ox + 9, y0 + 12, 'W');
  } else if (arm === 'throw') {
    img.line(ox + 26, y0 + 24, ox + 10, y0 + 28, 'O', 4);
    img.box(ox + 2, y0 + 22, 10, 13, 'W'); img.rect(ox + 4, y0 + 25, 6, 1, 'm'); img.rect(ox + 4, y0 + 28, 5, 3, 'M');
  } else {
    img.line(ox + 26, y0 + 24, ox + 16, y0 + 34, 'O', 4);
    img.box(ox + 10, y0 + 26, 11, 15, 'y'); img.box(ox + 11, y0 + 28, 9, 12, 'W');
    img.rect(ox + 13, y0 + 25, 5, 3, 'l');
    for (const yy of [31, 34, 37]) img.rect(ox + 12, y0 + yy, 7, 1, 'm');
  }
  if (arm === 'rest') img.rect(ox + 14, y0 + 30, 3, 3, hurt ? 'W' : 'S');
}

function makeStientje() {
  const frames = [
    { bob: 0 }, { bob: 1 },
    { step: 2 }, { step: -2, bob: 1 },
    { arm: 'measure' }, { arm: 'throw' },
    { hurt: true, arm: 'measure' },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => drawStientje(img, i * 64, f));
  img.save('sprites/stientje.png');

  // red nitrogen zone on the ground (48x10): 0 warning outline, 1 active
  const z = new Img(96, 10);
  for (let x = 0; x < 48; x += 4) { z.rect(x, 0, 2, 1, 'M'); z.rect(x + 2, 9, 2, 1, 'M'); }
  z.rect(0, 0, 1, 10, 'M'); z.rect(47, 0, 1, 10, 'M');
  z.box(48, 0, 48, 10, 'M', 'u');
  for (let x = 50; x < 94; x += 6) z.line(x, 8, x + 4, 1, 'F', 1);
  z.text('N', 48 + 21, 2, 'W');
  z.save('sprites/stikstofzone.png');

  // "VERGUNNING GEWEIGERD" form she throws (12x14)
  const f = new Img(12, 14);
  f.box(0, 0, 12, 14, 'W');
  f.rect(2, 2, 8, 1, 'm'); f.rect(2, 4, 6, 1, 'm');
  f.box(2, 7, 8, 5, 'M'); f.rect(3, 9, 6, 1, 'W');
  f.save('sprites/formulier.png');
}

// ---------------------------------------------------------------------------
// THEME 4: HET BINNENHOF (under renovation, of course)
// ---------------------------------------------------------------------------
function makeBinnenhofTiles() {
  const t = new Img(80, 16);
  // 0 stone paving
  t.rect(0, 0, 16, 16, 'l');
  t.rect(0, 0, 16, 1, 'L'); t.rect(0, 7, 16, 1, 'm'); t.rect(0, 15, 16, 1, 'm');
  t.rect(7, 1, 1, 6, 'm'); t.rect(3, 8, 1, 7, 'm'); t.rect(12, 8, 1, 7, 'm');
  t.px(10, 3, 'U'); t.px(6, 11, 'U');
  // 1 foundation
  t.rect(16, 0, 16, 16, 'g');
  t.rect(16, 7, 16, 1, 'G'); t.rect(16 + 9, 0, 1, 7, 'G'); t.rect(16 + 4, 8, 1, 8, 'G');
  // 2 archive box full of files
  t.box(32, 1, 16, 15, 'L');
  t.rect(33, 2, 14, 2, 'l');
  t.box(36, 6, 8, 5, 'W'); t.rect(37, 8, 6, 1, 'm');
  t.rect(33, 13, 14, 1, 'l');
  t.px(45, 2, 'P');
  // 3 stone pedestal
  t.box(48, 0, 16, 16, 'U');
  t.rect(49, 1, 14, 2, 'L'); t.rect(49, 13, 14, 2, 'Z');
  t.rect(51, 4, 1, 8, 'Z'); t.rect(60, 4, 1, 8, 'Z');
  // 4 scaffold plank (one-way platform)
  t.box(64, 0, 16, 5, 'y');
  t.rect(65, 1, 14, 1, 'B');
  t.rect(64, 5, 2, 11, 'm'); t.rect(78, 5, 2, 11, 'm');
  t.line(66, 6, 77, 15, 'm', 1);
  t.save('tiles/binnenhof.png');
}

function makeBinnenhofFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 90 ? 'a' : 'A');
  for (const [cx, cy, w] of [[60, 30, 60], [260, 45, 80], [420, 25, 50]]) {
    b.rect(cx - w / 2, cy, w, 8, 'W'); b.rect(cx - w / 3, cy - 5, w / 1.6, 6, 'L');
  }
  // wings of buildings on both sides
  for (const [x, w] of [[0, 150], [330, 150]]) {
    b.rect(x, 110, w, 80, 'Q');
    for (let wx = x + 8; wx < x + w - 10; wx += 18) { b.box(wx, 122, 10, 16, 'A', 'W'); b.box(wx, 150, 10, 16, 'A', 'W'); }
    b.rect(x, 104, w, 6, 'g');
  }
  // the Ridderzaal: gothic front with two round towers and a steep roof
  const cx = 240;
  b.rect(cx - 70, 60, 140, 130, 'Q');
  for (let k = 0; k < 40; k++) b.rect(cx - 70 + k * 1.75, 60 - k, 140 - k * 3.5, 1, 'G');
  b.disc(cx, 105, 18, 'W'); b.disc(cx, 105, 16, 'n');
  for (let a = 0; a < 8; a++) b.line(cx, 105, cx + Math.cos(a * 0.785) * 16, 105 + Math.sin(a * 0.785) * 16, 'W', 1);
  b.box(cx - 14, 150, 28, 40, 'x', 'K');
  for (const tx of [cx - 78, cx + 62]) {
    b.rect(tx, 40, 16, 150, 'Q'); b.rect(tx + 2, 40, 2, 150, 'u');
    for (let k = 0; k < 22; k++) b.rect(tx + Math.floor(k / 2.7), 40 - k, 16 - Math.floor(k / 1.35), 1, 'G');
    b.rect(tx + 7, 8, 2, 12, 'Y');
    b.box(tx + 4, 70, 8, 14, 'A', 'W');
  }
  // scaffolding over half the building (it's been under renovation for ages)
  for (let x = cx - 10; x <= cx + 80; x += 15) b.rect(x, 50, 1, 140, 'y');
  for (let y = 60; y <= 190; y += 16) b.rect(cx - 10, y, 91, 1, 'y');
  for (let y = 60; y < 180; y += 32) b.line(cx - 10, y, cx + 80, y + 16, 'B', 1);
  b.rect(cx + 5, 76, 60, 12, 'W'); b.textCentered('RENOVATIE', cx + 35, 79, 'Q');
  // the Torentje on the right, by the water
  b.rect(410, 120, 24, 70, 'Q'); b.rect(408, 116, 28, 5, 'g');
  for (let k = 0; k < 20; k++) b.rect(422 - Math.floor(k / 1.7), 96 + k, Math.floor(k / 0.85) + 1, 1, 'G');
  b.box(416, 135, 12, 18, 'Y', 'W');
  // the Hofvijver with a fountain
  b.rect(0, 190, 480, 50, 'n');
  for (let y = 192; y < 240; y += 5) for (let x = (y * 3) % 11; x < 480; x += 22) b.rect(x, y, 8, 1, 'a');
  b.rect(0, 190, 480, 2, 'g');
  b.rect(118, 178, 2, 14, 'W'); for (const [dx, dy] of [[-3, 176], [3, 176], [-5, 180], [5, 180], [0, 174]]) b.px(119 + dx, dy, 'W');
  b.rect(0, 238, 480, 32, 'l');
  b.save('backgrounds/binnenhof_ver.png');
}

function makeBinnenhofMid() {
  const b = new Img(480, 270);
  // construction fence panels
  for (let x = 0; x < 480; x += 40) {
    b.rect(x, 190, 2, 50, 'm'); b.rect(x, 190, 40, 2, 'm'); b.rect(x, 238, 40, 1, 'm');
    for (let gx = x + 4; gx < x + 40; gx += 4) b.rect(gx, 192, 1, 46, 'l');
    for (let gy = 196; gy < 238; gy += 6) b.rect(x, gy, 40, 1, 'l');
    b.box(x + 4, 236, 10, 4, 'D');
  }
  // the sign
  b.box(150, 196, 130, 26, 'P');
  b.textCentered('BINNENHOF GESLOTEN', 215, 201, 'W');
  b.textCentered('WEGENS RENOVATIE', 215, 211, 'W');
  // flagpole with the Dutch flag
  b.rect(380, 120, 2, 120, 'm');
  b.rect(382, 122, 30, 6, 'M'); b.rect(382, 128, 30, 6, 'W'); b.rect(382, 134, 30, 6, 'n');
  b.disc(381, 119, 2, 'Y');
  b.save('backgrounds/binnenhof_midden.png');
}

// BOSS 4: Rob Jet-Set (64x64, faces LEFT). A parody prime minister: slick hair,
// slim suit, big smile and a jetpack. Frames: 0-1 idle, 2-3 spinning, 4 throwing,
// 5 flying (jetpack on), 6 hurt.
function drawJetset(img, ox, { bob = 0, spin = -1, arm = 'rest', fly = false, hurt = false }) {
  const y0 = bob + (fly ? -4 : 0);
  if (spin >= 0) {
    // spinning top: a blur of suit with speed lines
    img.disc(ox + 32, y0 + 34, 16, 'N');
    img.disc(ox + 32, y0 + 34, 12, 'n');
    img.rect(ox + 30, y0 + 22, 4, 26, spin ? 'W' : 'O');
    img.disc(ox + 32, y0 + 14, 8, 'S'); img.rect(ox + 25, y0 + 6, 14, 5, 'c');
    for (let i = 0; i < 4; i++) img.rect(ox + 6 + (spin * 3 + i * 7) % 18, y0 + 20 + i * 8, 8, 1, 'L');
    img.rect(ox + 24, 54, 16, 6, 'K');
    img.rect(ox + 16, 60, 32, 2, 'g');
    return;
  }
  // jetpack on his back (right side), flame when flying
  img.box(ox + 40, y0 + 22, 9, 18, 'g'); img.rect(ox + 41, y0 + 23, 2, 16, 'l');
  if (fly) { img.rect(ox + 41, y0 + 40, 7, 6, 'Y'); img.rect(ox + 42, y0 + 46, 5, 6, 'F'); img.rect(ox + 43, y0 + 52, 3, 4, 'M'); }
  // legs
  img.rect(ox + 25, y0 + 42, 6, 16, 'N'); img.rect(ox + 33, y0 + 42, 6, 16, 'N');
  img.rect(ox + 22, y0 + 56, 10, 4, 'K'); img.rect(ox + 33, y0 + 56, 9, 4, 'K');
  // slim suit with white shirt and a green tie
  img.box(ox + 21, y0 + 20, 22, 24, 'N');
  img.rect(ox + 29, y0 + 21, 6, 14, 'W'); img.rect(ox + 31, y0 + 22, 2, 12, 'O');
  img.rect(ox + 22, y0 + 21, 2, 22, 'n');
  img.rect(ox + 38, y0 + 26, 3, 2, 'P');               // pink pocket square
  // head: neat quiff, clean shaven, big smile, facing left
  const hx = ox + 22, hy = y0 + 2;
  img.box(hx, hy + 3, 17, 17, hurt ? 'W' : 'S');
  img.rect(hx + 12, hy + 5, 4, 13, hurt ? 'L' : 's');
  img.rect(hx - 1, hy, 18, 5, 'c'); img.rect(hx - 2, hy + 1, 6, 3, 'c'); img.rect(hx + 13, hy + 4, 4, 6, 'c'); img.px(hx + 2, hy, 'y');
  img.rect(hx + 1, hy + 9, 3, 2, 'K'); img.rect(hx + 6, hy + 9, 3, 2, 'K');
  img.rect(hx + 1, hy + 7, 3, 1, 'c'); img.rect(hx + 6, hy + 7, 3, 1, 'c');
  img.px(hx - 1, hy + 12, 's');
  if (hurt) img.rect(hx + 2, hy + 14, 5, 3, 'K');
  else { img.rect(hx + 1, hy + 14, 8, 2, 'W'); img.rect(hx + 1, hy + 16, 8, 1, 'K'); img.px(hx, hy + 13, 'K'); img.px(hx + 9, hy + 13, 'K'); }
  // arm
  if (arm === 'throw') { img.line(ox + 25, y0 + 25, ox + 10, y0 + 18, 'N', 4); img.box(ox + 2, y0 + 12, 10, 12, 'O'); img.rect(ox + 3, y0 + 16, 8, 2, 'W'); }
  else if (fly) { img.line(ox + 25, y0 + 25, ox + 14, y0 + 12, 'N', 4); img.rect(ox + 12, y0 + 9, 4, 4, 'S'); }
  else { img.line(ox + 25, y0 + 25, ox + 18, y0 + 38, 'N', 4); img.rect(ox + 16, y0 + 37, 4, 4, 'S'); }
}

function makeJetset() {
  const frames = [
    { bob: 0 }, { bob: 1 },
    { spin: 0 }, { spin: 1 },
    { arm: 'throw' }, { fly: true },
    { hurt: true, fly: true },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => drawJetset(img, i * 64, f));
  img.save('sprites/jetset.png');

  // coalition agreement book "AAN DE SLAG" (16x12)
  const book = new Img(16, 12);
  book.box(0, 0, 16, 12, 'O');
  book.rect(1, 1, 2, 10, 'o');
  book.rect(4, 3, 10, 2, 'W'); book.rect(4, 7, 8, 1, 'J');
  book.rect(14, 1, 1, 10, 'L');
  book.save('sprites/boek.png');

  // the infamous blue tax envelope (14x9)
  const env = new Img(14, 9);
  env.box(0, 0, 14, 9, 'a');
  env.line(1, 1, 7, 5, 'n', 1); env.line(12, 1, 7, 5, 'n', 1);
  env.rect(2, 5, 5, 2, 'W');
  env.save('sprites/envelop.png');
}

// ---------------------------------------------------------------------------
// THEME 5: BRUSSEL (the finale)
// ---------------------------------------------------------------------------
function makeBrusselTiles() {
  const t = new Img(80, 16);
  // 0 shiny blue-grey office plaza tiles
  t.rect(0, 0, 16, 16, 'g');
  t.rect(0, 0, 16, 2, 'l'); t.rect(0, 2, 16, 1, 'm');
  t.rect(0, 9, 16, 1, 'G'); t.rect(8, 3, 1, 6, 'G'); t.rect(3, 10, 1, 6, 'G'); t.rect(12, 10, 1, 6, 'G');
  t.px(4, 5, 'a'); t.px(13, 12, 'a');
  // 1 underground
  t.rect(16, 0, 16, 16, 'G');
  t.rect(16, 7, 16, 1, 'D'); t.rect(16 + 5, 0, 1, 7, 'D'); t.rect(16 + 11, 8, 1, 8, 'D');
  // 2 pile of dossiers
  for (let i = 0; i < 4; i++) {
    const y = 12 - i * 4, sh = (i % 2) * 2;
    t.box(33 + sh, y, 14 - sh, 4, i % 2 ? 'L' : 'W');
    t.rect(34 + sh, y + 1, 4, 2, i % 2 ? 'n' : 'O');
  }
  t.rect(36, 1, 6, 1, 'm');
  // 3 grey filing cabinet
  t.box(48, 0, 16, 16, 'l');
  t.rect(49, 5, 14, 1, 'm'); t.rect(49, 10, 14, 1, 'm');
  for (const y of [2, 7, 12]) { t.rect(54, y, 4, 1, 'G'); t.px(51, y, 'W'); }
  // 4 office desk (one-way platform)
  t.box(64, 0, 16, 5, 'w');
  t.rect(65, 1, 14, 1, 'y');
  t.rect(65, 5, 3, 11, 'G'); t.rect(76, 5, 3, 11, 'G');
  t.rect(70, 5, 5, 3, 'l');
  t.save('tiles/brussel.png');
}

// a flag with a circle of yellow stars on blue
function euroFlag(b, x, y, w, h) {
  b.box(x, y, w, h, 'n', 'K');
  const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.32;
  for (let i = 0; i < 12; i++) b.px(cx + Math.cos((i / 12) * Math.PI * 2) * r, cy + Math.sin((i / 12) * Math.PI * 2) * r, 'Y');
}

function makeBrusselFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 110 ? 'l' : 'L');   // grey Brussels sky
  for (const [cx, cy, w] of [[80, 30, 90], [300, 50, 110], [450, 20, 60]]) {
    b.rect(cx - w / 2, cy, w, 10, 'W'); b.rect(cx - w / 3, cy - 6, w / 1.6, 7, 'W'); b.rect(cx - w / 2 + 6, cy + 9, w - 12, 3, 'l');
  }
  // glass office blocks
  for (const [x, w, h] of [[0, 90, 150], [100, 70, 120], [330, 80, 170], [420, 60, 130]]) {
    const top = 230 - h;
    b.rect(x, top, w, h, 'n');
    for (let gy = top + 4; gy < 230; gy += 8) for (let gx = x + 3; gx < x + w - 3; gx += 7) b.rect(gx, gy, 5, 5, (gx + gy) % 3 ? 'a' : 'A');
    b.rect(x, top, w, 2, 'G');
  }
  // the Atomium
  const ax = 250, ay = 100, d = 34;
  const nodes = [[0, -d], [-d, 0], [d, 0], [0, d], [0, 0], [-d * 0.6, -d * 0.6], [d * 0.6, d * 0.6], [-d * 0.6, d * 0.6], [d * 0.6, -d * 0.6]];
  for (const [nx, ny] of nodes) b.line(ax, ay, ax + nx, ay + ny, 'm', 3);
  for (const [i, j] of [[0, 1], [0, 2], [1, 3], [2, 3]]) b.line(ax + nodes[i][0], ay + nodes[i][1], ax + nodes[j][0], ay + nodes[j][1], 'm', 2);
  b.line(ax - 14, ay + d, ax - 22, 230, 'm', 3); b.line(ax + 14, ay + d, ax + 22, 230, 'm', 3); b.line(ax, ay + d, ax, 230, 'm', 3);
  for (const [nx, ny] of nodes) { b.disc(ax + nx, ay + ny, 9, 'K'); b.disc(ax + nx, ay + ny, 8, 'l'); b.disc(ax + nx - 3, ay + ny - 3, 3, 'W'); }
  // row of flags
  for (let x = 20; x < 480; x += 70) { b.rect(x, 170, 2, 60, 'm'); euroFlag(b, x + 2, 172, 22, 15); }
  b.rect(0, 230, 480, 40, 'g');
  b.save('backgrounds/brussel_ver.png');
}

function makeBrusselMid() {
  const b = new Img(480, 270);
  // Opa's conspiracy board: corkboard on posts, everything linked with red string
  const bx = 286, by = 132, bw = 150, bh = 96;
  b.rect(bx + 14, by + bh, 4, 240 - by - bh, 'w'); b.rect(bx + bw - 18, by + bh, 4, 240 - by - bh, 'w');
  b.box(bx - 3, by - 3, bw + 6, bh + 6, 'x');
  b.rect(bx, by, bw, bh, 'B');
  for (let i = 0; i < 60; i++) b.px(bx + ((i * 37) % bw), by + ((i * 53) % bh), 'C');   // cork texture
  b.rect(bx, by, bw, 11, 'P'); b.textCentered('HET ZIT ALLEMAAL ZO:', bx + bw / 2, by + 2, 'W');
  const pins = [];
  const card = (x, y, w, h, fill = 'W') => { b.box(x, y, w, h, fill); pins.push([x + Math.floor(w / 2), y + 1]); };
  // 1. cartoon of a blonde EU lady with pearls: "URSULA?"
  card(bx + 4, by + 16, 46, 40);
  b.rect(bx + 17, by + 19, 20, 14, 'Y'); b.rect(bx + 20, by + 23, 14, 12, 'S');
  b.rect(bx + 22, by + 27, 2, 1, 'K'); b.rect(bx + 29, by + 27, 2, 1, 'K'); b.rect(bx + 24, by + 31, 6, 1, 'F');
  b.rect(bx + 17, by + 36, 20, 7, 'n'); for (let x = bx + 20; x < bx + 35; x += 2) b.px(x, by + 36, 'W');
  b.text('URSULA?', bx + 6, by + 46, 'K');
  // 2. "IMF!!" note
  card(bx + 58, by + 18, 34, 14, 'Y'); b.text('IMF!!', bx + 61, by + 22, 'M');
  // 3. circle of stars
  card(bx + 108, by + 16, 30, 22, 'n');
  for (let i = 0; i < 12; i++) b.px(bx + 123 + Math.cos((i / 12) * Math.PI * 2) * 7, by + 27 + Math.sin((i / 12) * Math.PI * 2) * 7, 'Y');
  // 4. "GELD?!" note
  card(bx + 54, by + 46, 38, 14, 'q'); b.text('GELD?!', bx + 56, by + 50, 'K');
  // 5. bottle with the tethered cap: "DE DOP!"
  card(bx + 104, by + 48, 38, 30);
  b.rect(bx + 112, by + 58, 6, 16, 'A'); b.rect(bx + 113, by + 54, 4, 4, 'A'); b.rect(bx + 113, by + 52, 4, 2, 'M');
  b.line(bx + 117, by + 53, bx + 121, by + 56, 'M', 1);
  b.text('DE', bx + 122, by + 58, 'K'); b.text('DOP', bx + 120, by + 67, 'K');
  // question marks and "WAKKER WORDEN!"
  b.text('?', bx + 52, by + 36, 'M'); b.text('?!', bx + 94, by + 36, 'M'); b.text('??', bx + 40, by + 62, 'M');
  b.rect(bx + 6, by + 80, 100, 11, 'W'); b.text('WAKKER WORDEN!', bx + 9, by + 82, 'M');
  // red strings between the pins
  for (const [i, j] of [[0, 1], [1, 2], [0, 3], [3, 4], [1, 3], [2, 4], [0, 4]])
    b.line(pins[i][0], pins[i][1], pins[j][0], pins[j][1], 'M', 1);
  for (const [x, y] of pins) { b.disc(x, y, 1, 'P'); b.px(x, y - 1, 'W'); }

  // lamp posts with flags
  for (const lx of [60, 210]) {
    b.rect(lx, 130, 3, 110, 'K'); b.box(lx - 5, 122, 13, 10, 'Y');
    euroFlag(b, lx + 3, 140, 16, 11);
  }
  b.save('backgrounds/brussel_midden.png');
}

// FINAL BOSS: Brussel (80x80, faces LEFT). A gigantic blob of paperwork with an
// official seal, angry eyes and a huge rubber stamp.
// Frames: 0-1 idle (breathing), 2-3 crawling, 4 stamp raised, 5 stamp down, 6 hurt.
function drawBrussel(img, ox, { breathe = 0, crawl = -1, stamp = 'rest', hurt = false }) {
  const top = 14 - breathe;
  const shift = crawl >= 0 ? crawl * 2 - 1 : 0;
  // body: a mound of stacked paper
  for (let y = top; y < 78; y++) {
    const k = (y - top) / (78 - top);
    const half = Math.round(18 + Math.sqrt(k) * 20);
    img.rect(ox + 42 + shift - half, y, half * 2, 1, 'K');
    img.rect(ox + 43 + shift - half, y, half * 2 - 2, 1, (y % 5 === 0) ? 'l' : (y % 5 === 2 ? 'L' : 'W'));
  }
  for (let y = top + 6; y < 76; y += 5) img.rect(ox + 30 + shift + ((y * 7) % 9), y, 10 + (y % 7), 1, 'm');   // text lines
  // paper corners sticking out
  for (const [x, y] of [[20, 50], [62, 44], [26, 68], [60, 66]]) { img.box(ox + x + shift, y, 8, 6, 'W'); img.rect(ox + x + 1 + shift, y + 2, 5, 1, 'm'); }
  // official seal: blue with a ring of stars
  img.disc(ox + 44 + shift, 50, 10, 'K'); img.disc(ox + 44 + shift, 50, 9, 'n');
  for (let i = 0; i < 12; i++) img.px(ox + 44 + shift + Math.cos((i / 12) * Math.PI * 2) * 6, 50 + Math.sin((i / 12) * Math.PI * 2) * 6, 'Y');
  // angry eyes and mouth
  const ey = top + 14;
  img.box(ox + 28 + shift, ey, 10, 8, hurt ? 'W' : 'W', 'K'); img.box(ox + 42 + shift, ey, 10, 8, 'W', 'K');
  if (hurt) { img.line(ox + 29 + shift, ey + 1, ox + 36 + shift, ey + 6, 'K', 1); img.line(ox + 36 + shift, ey + 1, ox + 29 + shift, ey + 6, 'K', 1); img.line(ox + 43 + shift, ey + 1, ox + 50 + shift, ey + 6, 'K', 1); img.line(ox + 50 + shift, ey + 1, ox + 43 + shift, ey + 6, 'K', 1); }
  else { img.rect(ox + 30 + shift, ey + 3, 3, 3, 'K'); img.rect(ox + 44 + shift, ey + 3, 3, 3, 'K'); }
  img.line(ox + 27 + shift, ey - 3, ox + 37 + shift, ey + 1, 'K', 2); img.line(ox + 53 + shift, ey - 3, ox + 43 + shift, ey + 1, 'K', 2);
  img.box(ox + 34 + shift, ey + 12, 12, hurt ? 6 : 3, 'K'); if (!hurt) img.rect(ox + 35 + shift, ey + 13, 10, 1, 'F');
  // paper arm + giant rubber stamp
  const hand = stamp === 'up' ? [ox + 14, 10] : stamp === 'down' ? [ox + 10, 52] : [ox + 16, 40];
  img.line(ox + 30 + shift, 44, hand[0], hand[1], 'K', 5); img.line(ox + 30 + shift, 44, hand[0], hand[1], 'L', 3);
  const sx = hand[0] - 10, sy = stamp === 'down' ? hand[1] + 2 : hand[1] - 2;
  img.box(sx + 7, sy - 8, 6, 9, 'x');                     // handle
  img.disc(sx + 10, sy - 10, 4, 'K'); img.disc(sx + 10, sy - 10, 3, 'w');
  img.box(sx, sy, 20, 8, 'M', 'K'); img.rect(sx + 1, sy + 6, 18, 1, 'u');
}

function makeBrussel() {
  const frames = [
    { breathe: 0 }, { breathe: 2 },
    { crawl: 0 }, { crawl: 1, breathe: 1 },
    { stamp: 'up' }, { stamp: 'down', breathe: -1 },
    { hurt: true, stamp: 'up' },
  ];
  const img = new Img(80 * frames.length, 80);
  frames.forEach((f, i) => drawBrussel(img, i * 80, f));
  img.save('sprites/brussel.png');

  // little walking rule (§) that splits off (16x18, 2 frames), faces LEFT
  const r = new Img(32, 18);
  for (let f = 0; f < 2; f++) {
    const ox = f * 16;
    r.box(ox + 2, 0, 12, 13, 'W');
    // a § sign
    r.rect(ox + 6, 2, 4, 1, 'K'); r.px(ox + 5, 3, 'K'); r.rect(ox + 6, 4, 3, 1, 'K'); r.px(ox + 9, 5, 'K'); r.rect(ox + 6, 6, 3, 1, 'K');
    r.px(ox + 5, 7, 'K'); r.rect(ox + 6, 8, 3, 1, 'K'); r.px(ox + 9, 9, 'K'); r.rect(ox + 5, 10, 4, 1, 'K');
    r.line(ox + 3, 2, ox + 5, 1, 'K', 1); r.px(ox + 3, 4, 'M');
    const [a, bq] = f ? [[5, 0], [10, 2]] : [[5, 2], [10, 0]];
    r.rect(ox + a[0], 13, 1, 4 - a[1], 'K'); r.rect(ox + a[0] - 2, 17 - a[1], 3, 1, 'K');
    r.rect(ox + bq[0], 13, 1, 4 - bq[1], 'K'); r.rect(ox + bq[0] - 2, 17 - bq[1], 3, 1, 'K');
  }
  r.save('sprites/regeltje.png');

  // a falling sheet of paper (12x10)
  const sheet = new Img(12, 10);
  sheet.box(0, 0, 12, 10, 'W');
  sheet.rect(2, 2, 7, 1, 'm'); sheet.rect(2, 4, 8, 1, 'm'); sheet.rect(2, 6, 5, 1, 'm');
  sheet.px(9, 7, 'n'); sheet.px(10, 7, 'Y');
  sheet.save('sprites/richtlijn.png');
}

function makeAtticMid() {
  const b = new Img(480, 270);
  // tie beam
  b.rect(0, 100, 480, 9, 'K');
  b.rect(0, 101, 480, 7, 'w');
  b.rect(0, 101, 480, 1, 'y');
  b.rect(0, 107, 480, 1, 'x');
  // posts
  for (const px of [60, 300]) {
    b.rect(px, 108, 12, 162, 'K');
    b.rect(px + 1, 108, 10, 162, 'w');
    b.rect(px + 1, 108, 1, 162, 'y');
    b.rect(px + 9, 108, 2, 162, 'x');
    // cobweb
    for (let i = 0; i < 4; i++) b.line(px + 12, 109, px + 12 + 16 - i * 4, 109 + i * 5, 'm');
    b.line(px + 16, 109, px + 13, 113, 'l');
    b.line(px + 21, 109, px + 14, 118, 'l');
  }
  // hanging light bulb
  b.rect(180, 108, 1, 32, 'K');
  b.box(178, 139, 5, 5, 'g');
  b.disc(180, 149, 5, 'K');
  b.disc(180, 149, 4, 'Y');
  b.px(178, 147, 'W'); b.px(179, 146, 'W');
  // pink poster on the right post
  b.box(286, 136, 40, 44, 'P');
  b.rect(287, 137, 38, 1, 'q');
  ['OPA', 'HEEFT', 'ALTIJD', 'GELIJK'].forEach((s, i) => b.textCentered(s, 306, 141 + i * 9, 'W'));
  b.px(288, 138, 'l'); b.px(323, 138, 'l');
  b.save('backgrounds/zolder_midden.png');
}

// ---------------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------------
function makeFont() {
  const perRow = 16;
  const img = new Img(perRow * 6, Math.ceil(CHARS.length / perRow) * 8);
  [...CHARS].forEach((ch, i) => img.text(ch, (i % perRow) * 6, Math.floor(i / perRow) * 8, 'W'));
  img.save('ui/font.png');

  // Bold variant (7x8 cells): every pixel doubled to the right.
  const bold = new Img(perRow * 7, Math.ceil(CHARS.length / perRow) * 8);
  [...CHARS].forEach((ch, n) => {
    const ox = (n % perRow) * 7, oy = Math.floor(n / perRow) * 8;
    GLYPHS[ch].forEach((row, j) => [...row].forEach((p, i) => {
      if (p === '#') { bold.px(ox + i, oy + j, 'W'); bold.px(ox + i + 1, oy + j, 'W'); }
    }));
  });
  bold.save('ui/font_bold.png');
}

function makeHudIcon() {
  // Pink block with a white "stencil" of Opa's head, a nod to the site header.
  const img = new Img(20, 20);
  img.rect(0, 0, 20, 20, 'P');
  img.stamp(HEAD, 1, 0, { map: { K: 'P', h: 'W', S: 'W', s: 'W', m: 'W', l: 'W', L: 'W', W: 'P' } });
  img.save('ui/hud_icon.png');

  // SNOR's icon: his head in full colour on the pink block (hat and moustache read better than a stencil)
  const icon = new Img(20, 20);
  icon.rect(0, 0, 20, 20, 'P');
  icon.stamp(COWBOY_HEAD, -2, 0);
  icon.save('ui/hud_icon_snor.png');

  const ama = new Img(20, 20);
  ama.rect(0, 0, 20, 20, 'P');
  ama.stamp(AMAZONE_HEAD, 0, 0);
  ama.save('ui/hud_icon_amazone.png');

  const oma = new Img(20, 20);
  oma.rect(0, 0, 20, 20, 'P');
  oma.stamp(OMA_HEAD, 1, 1);
  oma.save('ui/hud_icon_oma.png');
}

// App icon for the browser tab and the iPad home screen: Opa's pink stencil
// head, scaled up 9x (180x180) and 2x for the tab.
function makeAppIcon() {
  const small = new Img(20, 20);
  small.rect(0, 0, 20, 20, 'P');
  small.stamp(HEAD, 1, 0, { map: { K: 'P', h: 'W', S: 'W', s: 'W', m: 'W', l: 'W', L: 'W', W: 'P' } });
  for (const [n, file] of [[9, 'ui/app_icon.png'], [2, 'ui/favicon.png']]) {
    const big = new Img(20 * n, 20 * n);
    for (let y = 0; y < 20 * n; y++) for (let x = 0; x < 20 * n; x++) {
      const i = (Math.floor(y / n) * 20 + Math.floor(x / n)) * 4;
      big.d.set(small.d.subarray(i, i + 4), (y * 20 * n + x) * 4);
    }
    big.save(file);
  }
}

function makeTouchButtons() {
  // 0 left, 1 right, 2 jump, 3 attack, 4 CAPS LOCK (rage)
  const img = new Img(120, 24);
  img.disc(108, 12, 11, 'W');
  img.disc(108, 12, 9, 'P');
  for (let k = 0; k < 6; k++) img.rect(108 - k, 4 + k, k * 2 + 1, 1, 'W'); // arrow head
  img.rect(106, 10, 5, 4, 'W');                                           // arrow stem
  img.rect(105, 16, 7, 2, 'W');                                           // caps bar
  for (let i = 0; i < 4; i++) {
    const cx = i * 24 + 12, cy = 12;
    img.disc(cx, cy, 11, 'P');
    img.disc(cx, cy, 9, 'K');
  }
  const tri = (cx, cy, dir) => {
    for (let k = 0; k < 6; k++) {
      if (dir === 'L') img.rect(cx - 3 + k, cy - k, 1, k * 2 + 1, 'W');
      if (dir === 'R') img.rect(cx + 3 - k, cy - k, 1, k * 2 + 1, 'W');
      if (dir === 'U') img.rect(cx - k, cy - 3 + k, k * 2 + 1, 1, 'W');
    }
  };
  tri(12, 12, 'L');
  tri(36, 12, 'R');
  tri(60, 11, 'U');
  img.rect(57, 15, 7, 2, 'W');
  // keyboard icon
  img.box(76, 9, 16, 8, 'E', 'W');
  for (let x = 78; x < 90; x += 2) { img.px(x, 11, 'K'); img.px(x, 13, 'K'); }
  img.rect(80, 15, 8, 1, 'K');
  img.save('ui/touch_buttons.png');
}

function makePaletteFiles() {
  const img = new Img(64, 40);
  PALETTE.forEach(([k], i) => img.rect((i % 8) * 8, Math.floor(i / 8) * 8, 8, 8, k));
  img.save('palette.png');
  const gpl = ['GIMP Palette', 'Name: Reaguurder', 'Columns: 8', '#']
    .concat(PALETTE.map(([k, h, name]) => `${rgb(h).map((v) => String(v).padStart(3)).join(' ')}\t${name} (${k})`))
    .join('\n');
  fs.writeFileSync(path.join(ROOT, 'assets', 'palette.gpl'), gpl + '\n');
  console.log('  wrote assets/palette.gpl');
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// THEME 6: HET NATURISTENBOS (chase level: no boss, escape the forest)
// ---------------------------------------------------------------------------
function makeBosTiles() {
  const t = new Img(80, 16);
  // 0 forest floor: moss on top, dark soil with leaves
  t.rect(0, 0, 16, 16, 'x');
  t.rect(0, 0, 16, 3, 'I'); t.rect(0, 0, 16, 1, 'V');
  for (const [x, y] of [[2, 3], [7, 3], [12, 3], [4, 4]]) t.px(x, y, 'o');
  for (const [x, y] of [[3, 8], [10, 6], [13, 11], [6, 13]]) t.px(x, y, 'w');
  t.px(9, 10, 'C'); t.px(1, 12, 'C'); t.px(14, 5, 'y');
  // 1 soil with roots
  t.rect(16, 0, 16, 16, 'x');
  t.line(16 + 2, 0, 16 + 6, 9, 'c', 1); t.line(16 + 6, 9, 16 + 4, 15, 'c', 1); t.line(16 + 12, 2, 16 + 13, 12, 'c', 1);
  t.px(16 + 9, 5, 'w'); t.px(16 + 1, 11, 'w');
  // 2 tree stump
  t.box(32, 2, 16, 14, 'w', 'K');
  t.rect(33, 3, 14, 3, 'y'); t.rect(36, 4, 8, 1, 'B'); t.px(40, 4, 'c');
  for (let y = 7; y < 15; y += 2) t.rect(33 + (y % 4), y, 2, 1, 'x');
  t.px(45, 9, 'x'); t.px(34, 12, 'V'); t.px(46, 13, 'V');
  // 3 mossy rock
  t.box(48, 1, 16, 15, 'm', 'K');
  t.rect(49, 2, 14, 3, 'V'); t.rect(50, 2, 6, 1, 'J'); t.px(49, 5, 'V'); t.px(60, 5, 'V');
  t.rect(52, 8, 4, 1, 'l'); t.rect(57, 11, 3, 1, 'g'); t.px(51, 13, 'g');
  // 4 branch (one-way platform)
  t.rect(64, 1, 16, 5, 'K'); t.rect(64, 2, 16, 3, 'w'); t.rect(64, 2, 16, 1, 'y');
  t.px(67, 3, 'x'); t.px(74, 3, 'x');
  t.rect(70, 0, 3, 1, 'V'); t.px(76, 0, 'J'); t.rect(66, 6, 2, 2, 'V');
  t.save('tiles/bos.png');
}

function drawBoom(b, x, trunkW, top, bottom, kroon) {
  b.rect(x, top, trunkW, bottom - top, 'x');
  b.rect(x + 1, top, Math.max(1, trunkW - 3), bottom - top, 'w');
  for (let y = top + 6; y < bottom; y += 9) b.rect(x + 1 + (y % 3), y, 2, 1, 'x');
  for (const [dx, dy, r] of kroon) { b.disc(x + trunkW / 2 + dx, top + dy, r, 'k'); b.disc(x + trunkW / 2 + dx - 2, top + dy - 2, r - 3, 'o'); }
}

function makeBosFar() {
  const b = new Img(480, 270);
  // night sky, moon and stars
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 90 ? 'N' : 'n');
  for (let i = 0; i < 70; i++) b.px((i * 97) % 480, (i * 41) % 110, i % 5 ? 'L' : 'Y');
  b.disc(380, 50, 18, 'Y'); b.disc(388, 44, 15, 'N');               // crescent moon
  // distant trees: dark silhouettes
  for (let x = -10; x < 490; x += 34) {
    const h = 90 + ((x * 7) % 40);
    b.rect(x + 12, 230 - h, 6, h, 'k');
    b.disc(x + 15, 230 - h, 22, 'D'); b.disc(x + 4, 240 - h, 16, 'D'); b.disc(x + 26, 238 - h, 16, 'D');
  }
  // moonbeams through the trees
  for (const x of [330, 400]) for (let y = 70; y < 230; y++) if ((y + x) % 4 === 0) b.px(x - (y - 70) / 3, y, 'g');
  // fireflies
  for (let i = 0; i < 26; i++) b.px((i * 137) % 480, 150 + ((i * 53) % 80), 'Y');
  b.rect(0, 230, 480, 40, 'k');
  b.save('backgrounds/bos_ver.png');
}

function makeBosMid() {
  const b = new Img(480, 270);
  drawBoom(b, 20, 14, 60, 240, [[0, 0, 26], [-18, 14, 18], [18, 12, 20]]);
  drawBoom(b, 300, 12, 80, 240, [[0, 0, 24], [16, 14, 16], [-16, 10, 16]]);
  drawBoom(b, 430, 10, 100, 240, [[0, 0, 20], [-12, 10, 14]]);
  // ferns
  for (const x of [70, 150, 250, 360]) for (let i = -3; i <= 3; i++) b.line(x, 240, x + i * 7, 222 + Math.abs(i) * 3, i % 2 ? 'I' : 'o', 2);
  // the sign: NATURISTEN TERREIN
  b.rect(160, 170, 4, 70, 'x'); b.rect(222, 170, 4, 70, 'x');
  b.box(150, 160, 86, 30, 'y', 'x');
  b.textCentered('NATURISTEN', 193, 165, 'x');
  b.textCentered('TERREIN', 193, 177, 'x');
  b.rect(192, 150, 2, 10, 'K'); b.box(189, 144, 8, 7, 'Y'); b.px(192, 147, 'W');
  // a bench with a neat pile of clothes and sandals next to it
  b.rect(330, 222, 50, 4, 'w'); b.rect(330, 222, 50, 1, 'y'); b.rect(333, 226, 3, 14, 'x'); b.rect(374, 226, 3, 14, 'x');
  b.box(340, 216, 14, 6, 'a'); b.box(342, 212, 10, 4, 'M'); b.rect(357, 219, 10, 3, 'T');
  b.rect(386, 236, 5, 2, 'x'); b.rect(393, 236, 5, 2, 'x');
  b.save('backgrounds/bos_midden.png');
}

// Naturist (24x32, faces LEFT). v 0: straw hat + grey beard, v 1: bald with glasses and a belly.
// Censored by a fig leaf, of course. Frames: 0-3 walk (v0), 4-7 walk (v1), 8 flee (v0), 9 flee (v1).
function drawNaturist(img, ox, { v = 0, step = 0, flee = false }) {
  const belly = v === 1 ? 1 : 0;
  // legs, white socks, sandals
  const legs = [[8, step % 2 ? 1 : 0], [13, step % 2 ? 0 : 1]];
  for (const [lx, lift] of legs) {
    const sx = lx + (step === 1 ? -1 : step === 3 ? 1 : 0) * (lx === 8 ? 1 : -1);
    img.rect(ox + sx, 22, 3, 5 - lift, 'S'); img.px(ox + sx + 2, 23, 's');
    img.rect(ox + sx, 27 - lift, 3, 2, 'L');
    img.rect(ox + sx - 1, 29 - lift, 4, 2, 'x');
  }
  // body
  img.box(ox + 6 - belly, 12, 12 + belly * 2, 11, 'S');
  img.rect(ox + 15 + belly, 13, 2, 9, 's');
  if (belly) { img.rect(ox + 6, 17, 1, 4, 's'); img.px(ox + 10, 18, 'z'); }
  img.px(ox + 9, 14, 'z'); img.px(ox + 11, 15, 'z');
  // the fig leaf
  img.rect(ox + 9, 20, 6, 3, 'V'); img.rect(ox + 10, 23, 4, 1, 'V'); img.px(ox + 9, 20, 'I'); img.px(ox + 14, 20, 'I'); img.px(ox + 12, 19, 'I');
  // head
  img.box(ox + 7, 3, 10, 10, flee ? 'F' : 'S');
  img.rect(ox + 15, 4, 1, 8, 's');
  if (v === 0) {
    img.rect(ox + 7, 10, 8, 3, 'l'); img.px(ox + 7, 9, 'l');          // grey beard
    img.rect(ox + 4, 2, 15, 2, 'B'); img.rect(ox + 7, 0, 9, 2, 'B'); img.rect(ox + 7, 1, 9, 1, 'r');   // straw hat
  } else {
    img.px(ox + 13, 4, 'W'); img.px(ox + 12, 5, 'W');                  // shiny bald head
    img.rect(ox + 15, 6, 2, 3, 'l');                                    // grey fringe at the back
    img.rect(ox + 7, 6, 8, 1, 'K'); img.box(ox + 7, 6, 3, 3, 'A'); img.box(ox + 11, 6, 3, 3, 'A');
  }
  if (flee) {
    img.px(ox + 8, 7, 'K'); img.px(ox + 11, 7, 'K');
    img.rect(ox + 9, 10, 2, 2, 'K');                                    // "oei!"
    img.px(ox + 18, 4, 'A'); img.px(ox + 19, 6, 'A');                  // sweat
    img.rect(ox + 7, 19, 10, 3, 'S'); img.rect(ox + 7, 19, 10, 1, 's');   // both hands in front
  } else {
    if (v === 0) { img.px(ox + 8, 7, 'K'); img.px(ox + 11, 7, 'K'); }
    img.rect(ox + 8, v === 0 ? 9 : 10, 4, 1, 'z');                      // friendly smile
    // waving arm
    const up = step % 2 === 0;
    img.line(ox + 7, 14, ox + 2, up ? 7 : 10, 'K', 3); img.line(ox + 7, 14, ox + 2, up ? 7 : 10, 'S', 1);
    img.rect(ox + 1, up ? 5 : 8, 3, 3, 'S');
    img.rect(ox + 17 + belly, 13, 2, 7, 's');
  }
}

function makeNaturist() {
  const frames = [
    ...[0, 1, 2, 3].map((step) => ({ v: 0, step })),
    ...[0, 1, 2, 3].map((step) => ({ v: 1, step })),
    { v: 0, flee: true }, { v: 1, flee: true },
  ];
  const img = new Img(24 * frames.length, 32);
  frames.forEach((f, i) => drawNaturist(img, i * 24, f));
  img.save('sprites/naturist.png');
}

// Opa's dog: a dachshund (24x14, faces RIGHT). Frames 0-3 trotting, 4 sitting.
function makeHond() {
  const img = new Img(24 * 5, 14);
  for (let f = 0; f < 5; f++) {
    const ox = f * 24, sit = f === 4;
    if (sit) {
      img.box(ox + 7, 4, 10, 9, 'C'); img.rect(ox + 8, 12, 9, 2, 'c');
      img.box(ox + 13, 0, 8, 7, 'C'); img.rect(ox + 14, 1, 2, 5, 'c'); img.px(ox + 20, 3, 'K'); img.px(ox + 17, 2, 'K');
      img.rect(ox + 13, 6, 1, 3, 'P'); img.line(ox + 7, 10, ox + 3, 12, 'C', 1);
      continue;
    }
    const bob = f % 2;
    img.box(ox + 3, 5 + bob, 15, 6, 'C'); img.rect(ox + 4, 9 + bob, 13, 1, 'c');
    img.box(ox + 16, 2 + bob, 7, 6, 'C'); img.rect(ox + 17, 3 + bob, 2, 5, 'c');
    img.px(ox + 22, 5 + bob, 'K'); img.px(ox + 19, 4 + bob, 'K');
    img.rect(ox + 15, 5 + bob, 1, 4, 'P');                           // pink collar
    img.line(ox + 3, 6 + bob, ox + 0, 3 + (f % 2 ? 1 : 0) + bob, 'C', 1);   // wagging tail
    for (const [lx, ph] of [[5, 0], [8, 1], [13, 0], [16, 1]]) img.rect(ox + lx, 11 + bob, 2, (f + ph) % 2 ? 2 : 3 - bob, 'c');
  }
  img.save('sprites/hond.png');
}

// The exit of the forest: a signpost with a shirt on it ("clothes compulsory").
function makeUitgang() {
  const img = new Img(40, 48);
  img.rect(8, 10, 4, 38, 'x'); img.rect(28, 10, 4, 38, 'x');
  img.box(2, 6, 36, 22, 'y', 'x');
  // pink T-shirt
  img.rect(14, 11, 12, 12, 'P'); img.rect(10, 11, 4, 5, 'P'); img.rect(26, 11, 4, 5, 'P');
  img.rect(18, 11, 4, 2, 'y'); img.rect(14, 22, 12, 1, 'p');
  img.save('sprites/uitgang.png');
}

// ---------------------------------------------------------------------------
// THEME 7: DAVOS (boss: Klaus van Davos)
// ---------------------------------------------------------------------------
function makeDavosTiles() {
  const t = new Img(80, 16);
  // 0 snow on frozen ground
  t.rect(0, 0, 16, 16, 'm');
  t.rect(0, 0, 16, 5, 'W'); t.rect(0, 5, 16, 1, 'A'); t.px(3, 6, 'W'); t.px(11, 6, 'W'); t.px(7, 5, 'W');
  t.px(4, 10, 'g'); t.px(12, 13, 'g'); t.px(9, 9, 'l');
  // 1 frozen soil
  t.rect(16, 0, 16, 16, 'g'); t.px(16 + 3, 4, 'm'); t.px(16 + 11, 9, 'm'); t.px(16 + 6, 13, 'D'); t.px(16 + 13, 2, 'D');
  // 2 wooden crate with snow on top
  t.box(32, 2, 16, 14, 'w', 'x'); t.line(33, 3, 46, 14, 'x', 1); t.line(46, 3, 33, 14, 'x', 1);
  t.rect(32, 0, 16, 3, 'W'); t.px(34, 3, 'W'); t.px(43, 3, 'W');
  // 3 block of ice
  t.box(48, 0, 16, 16, 'A', 'a'); t.rect(50, 2, 5, 1, 'W'); t.rect(50, 3, 1, 4, 'W'); t.rect(58, 10, 4, 1, 'a');
  // 4 chalet balcony (one-way platform)
  t.rect(64, 0, 16, 3, 'W'); t.rect(64, 3, 16, 3, 'w'); t.rect(64, 6, 16, 1, 'x');
  for (let x = 65; x < 80; x += 4) t.rect(x, 7, 2, 6, 'w');
  t.save('tiles/davos.png');
}

function makeDavosFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 70 ? 'a' : 'A');
  // the Alps
  for (const [cx, h, w] of [[60, 150, 130], [190, 190, 160], [330, 160, 140], [450, 140, 120]]) {
    for (let y = 0; y < h; y++) {
      const half = (y / h) * w;
      const snow = y < h * 0.28 + ((y * 7) % 5);
      b.rect(cx - half, 230 - h + y, half, 1, snow ? 'W' : 'l');      // sunny side
      b.rect(cx, 230 - h + y, half, 1, snow ? 'L' : 'm');             // shadow side
    }
  }
  // cable car
  b.line(0, 70, 480, 120, 'K', 1);
  b.rect(300, 95, 1, 8, 'K'); b.box(294, 103, 14, 10, 'M'); b.rect(296, 105, 4, 3, 'A'); b.rect(302, 105, 4, 3, 'A');
  b.rect(0, 230, 480, 40, 'W');
  b.save('backgrounds/davos_ver.png');
}

function drawJet(b, x, y, flip = false) {
  const X = (dx) => (flip ? x + 63 - dx : x + dx);
  for (let dx = 4; dx < 58; dx++) { b.px(X(dx), y + 10, 'K'); b.px(X(dx), y + 18, 'K'); for (let dy = 11; dy < 18; dy++) b.px(X(dx), y + dy, 'W'); }
  for (let dx = 6; dx < 56; dx++) b.px(X(dx), y + 15, 'P');
  for (let dx = 14; dx < 46; dx += 5) b.px(X(dx), y + 12, 'n');
  for (let k = 0; k < 4; k++) { b.px(X(1 + k), y + 13 + Math.floor(k / 2), 'W'); b.px(X(k), y + 14, 'K'); }
  for (let dy = 0; dy < 10; dy++) for (let dx = 52 + Math.floor(dy / 2); dx < 60; dx++) b.px(X(dx), y + dy, dy === 0 ? 'K' : 'W');
  for (let dx = 52; dx < 60; dx++) b.px(X(dx), y + 3, 'P');
  for (let dx = 24; dx < 40; dx++) b.px(X(dx), y + 19 + Math.floor((dx - 24) / 6), 'l');
}

function makeDavosMid() {
  const b = new Img(480, 270);
  // chalets
  for (const [x, w] of [[10, 90], [330, 110]]) {
    b.box(x, 160, w, 80, 'w', 'x');
    for (let y = 168; y < 240; y += 8) b.rect(x + 1, y, w - 2, 1, 'x');
    b.rect(x + 14, 180, 16, 14, 'Y'); b.rect(x + w - 30, 180, 16, 14, 'Y'); b.rect(x + 21, 180, 1, 14, 'x'); b.rect(x + w - 23, 180, 1, 14, 'x');
    b.box(x + w / 2 - 8, 206, 16, 34, 'x');
    for (let k = 0; k < 30; k++) b.rect(x - 8 + k * (w + 16) / 60, 160 - k, w + 16 - k * (w + 16) / 30, 1, k < 6 ? 'W' : 'x');
  }
  // banner
  b.box(130, 150, 120, 30, 'W', 'K'); b.rect(131, 151, 118, 8, 'n');
  b.textCentered('DAVOS 2027', 190, 151, 'W'); b.textCentered('WERELD FORUM', 190, 165, 'n');
  b.rect(140, 180, 2, 60, 'm'); b.rect(238, 180, 2, 60, 'm');
  // private jet on the runway
  drawJet(b, 250, 200);
  b.rect(240, 228, 90, 2, 'g');
  // snowy fir trees
  for (const x of [110, 270, 455]) for (let k = 0; k < 40; k++) b.rect(x - k / 2.5, 200 + k, k / 1.25 + 1, 1, k % 9 < 2 ? 'W' : 'o');
  b.save('backgrounds/davos_midden.png');
}

// Klaus van Davos (64x64, faces LEFT): a smug bald professor in a grey suit,
// stroking a white cat like a film villain (a parody, not a real person).
// Frames: 0-1 idle with cat, 2-3 walk, 4 throw, 5 arm raised (commanding), 6 hurt.
function drawKlaus(img, ox, { bob = 0, step = -1, arm = 'cat', hurt = false }) {
  const y0 = bob;
  // legs
  const s = step < 0 ? 0 : step ? 2 : -2;
  img.rect(ox + 25 + s, y0 + 42, 6, 16, 'G'); img.rect(ox + 33 - s, y0 + 42, 6, 16, 'G');
  img.rect(ox + 22 + s, y0 + 56, 10, 4, 'K'); img.rect(ox + 33 - s, y0 + 56, 9, 4, 'K');
  // suit, shirt, tie
  img.box(ox + 20, y0 + 20, 24, 24, 'G');
  img.rect(ox + 29, y0 + 21, 6, 13, 'W'); img.rect(ox + 31, y0 + 22, 2, 11, 'n');
  img.line(ox + 28, y0 + 21, ox + 26, y0 + 30, 'D', 1); img.line(ox + 36, y0 + 21, ox + 38, y0 + 30, 'D', 1);
  img.rect(ox + 38, y0 + 26, 3, 2, 'n');
  // head: bald, grey fringe, round glasses, smug smile
  const hx = ox + 22, hy = y0 + 2;
  img.box(hx, hy + 2, 17, 18, hurt ? 'W' : 'S');
  img.rect(hx + 12, hy + 4, 4, 14, hurt ? 'L' : 's');
  img.rect(hx + 13, hy + 7, 4, 7, 'l'); img.px(hx + 4, hy + 3, 'W'); img.px(hx + 5, hy + 4, 'W');
  img.box(hx, hy + 8, 6, 5, hurt ? 'W' : 'A'); img.box(hx + 6, hy + 8, 6, 5, hurt ? 'W' : 'A'); img.px(hx + 6, hy + 10, 'K');
  if (hurt) { img.px(hx + 2, hy + 10, 'K'); img.px(hx + 8, hy + 10, 'K'); img.rect(hx + 2, hy + 15, 5, 3, 'K'); }
  else { img.px(hx + 2, hy + 10, 'K'); img.px(hx + 8, hy + 10, 'K'); img.rect(hx + 2, hy + 16, 7, 1, 'K'); img.px(hx + 8, hy + 15, 'K'); }
  // arms
  if (arm === 'cat') {
    // white cat in his arms
    img.box(ox + 10, y0 + 26, 16, 10, 'W'); img.rect(ox + 11, y0 + 33, 14, 2, 'l');
    img.box(ox + 7, y0 + 21, 9, 8, 'W'); img.px(ox + 8, y0 + 20, 'K'); img.px(ox + 14, y0 + 20, 'K'); img.px(ox + 8, y0 + 21, 'W'); img.px(ox + 14, y0 + 21, 'W');
    img.px(ox + 9, y0 + 24, 'Y'); img.px(ox + 13, y0 + 24, 'Y'); img.px(ox + 11, y0 + 26, 'q');
    img.line(ox + 25, y0 + 34, ox + 30, y0 + 38, 'W', 2);
    img.rect(ox + 18, y0 + 27, 5, 3, 'S');
  } else if (arm === 'throw') {
    img.line(ox + 24, y0 + 25, ox + 10, y0 + 20, 'G', 4); img.rect(ox + 6, y0 + 17, 5, 5, 'S');
    img.box(ox + 2, y0 + 12, 10, 7, 'B'); img.rect(ox + 3, y0 + 15, 8, 1, 'x'); img.line(ox + 2, y0 + 15, ox - 1, y0 + 11, 'V', 1);
  } else if (arm === 'up') {
    img.line(ox + 24, y0 + 24, ox + 14, y0 + 6, 'G', 4); img.rect(ox + 12, y0 + 2, 4, 5, 'S'); img.rect(ox + 13, y0 + 0, 2, 3, 'S');
  } else {
    img.line(ox + 24, y0 + 25, ox + 18, y0 + 38, 'G', 4); img.rect(ox + 16, y0 + 37, 4, 4, 'S');
  }
}

function makeKlaus() {
  const frames = [
    { bob: 0 }, { bob: 1 },
    { step: 0, arm: 'rest' }, { step: 1, arm: 'rest', bob: 1 },
    { arm: 'throw' }, { arm: 'up' },
    { hurt: true, arm: 'up' },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => drawKlaus(img, i * 64, f));
  img.save('sprites/klaus.png');

  // cricket burger (12x10)
  const kb = new Img(12, 10);
  kb.rect(1, 0, 10, 3, 'B'); kb.rect(2, 0, 8, 1, 'y'); kb.px(4, 1, 'W'); kb.px(7, 1, 'W');
  kb.rect(0, 3, 12, 1, 'V'); kb.rect(1, 4, 10, 2, 'x');
  kb.rect(1, 6, 10, 3, 'B'); kb.rect(2, 8, 8, 1, 'y');
  kb.line(10, 4, 12, 1, 'x', 1); kb.line(1, 5, -1, 2, 'x', 1);
  kb.save('sprites/krekelburger.png');

  // flyer from the private jet (12x10)
  const fl = new Img(12, 10);
  fl.box(0, 0, 12, 10, 'W'); fl.rect(1, 1, 10, 2, 'n'); fl.rect(2, 4, 8, 1, 'm'); fl.rect(2, 6, 6, 1, 'm'); fl.px(9, 7, 'P');
  fl.save('sprites/flyer.png');

  // boom barrier (40x22): post on the left, red-and-white bar, a QR sign hanging under it
  const sb = new Img(40, 22);
  sb.box(0, 0, 6, 22, 'l'); sb.rect(0, 19, 8, 3, 'g');
  for (let x = 5; x < 40; x++) { sb.px(x, 5, 'K'); sb.px(x, 10, 'K'); for (let y = 6; y < 10; y++) sb.px(x, y, Math.floor(x / 5) % 2 ? 'M' : 'W'); }
  sb.rect(39, 5, 1, 6, 'K');
  sb.box(18, 10, 12, 11, 'W');
  for (const [x, y] of [[20, 12], [21, 12], [20, 13], [26, 12], [27, 12], [27, 13], [20, 18], [21, 18], [20, 17], [23, 15], [24, 16], [26, 17], [27, 18]]) sb.px(x, y, 'K');
  sb.save('sprites/slagboom.png');

  // the private jet that flies over (64x24, faces LEFT)
  const jet = new Img(64, 24);
  drawJet(jet, 0, 2);
  jet.save('sprites/jet.png');
}

// ---------------------------------------------------------------------------
// THEME 8: HET DATACENTRUM (final boss: KLETS-GPT)
// ---------------------------------------------------------------------------
function makeAiTiles() {
  const t = new Img(80, 16);
  // 0 raised floor plates
  t.rect(0, 0, 16, 16, 'l'); t.rect(0, 0, 16, 1, 'L'); t.rect(0, 15, 16, 1, 'm'); t.rect(15, 0, 1, 16, 'm');
  for (let y = 4; y < 14; y += 3) for (let x = 3; x < 14; x += 3) t.px(x, y, 'm');
  // 1 under the floor: cables
  t.rect(16, 0, 16, 16, 'D');
  t.line(16, 4, 31, 6, 'i', 1); t.line(16, 10, 31, 8, 'P', 1); t.line(16, 13, 31, 14, 'g', 1);
  // 2 server rack
  t.box(32, 0, 16, 16, 'k', 'K');
  for (let y = 2; y < 15; y += 3) { t.rect(34, y, 12, 2, 'G'); t.px(35, y, 'i'); t.px(37, y, (y % 2) ? 'V' : 'M'); t.rect(40, y, 5, 1, 'D'); }
  // 3 cooling unit with a fan
  t.box(48, 0, 16, 16, 'm', 'K'); t.disc(56, 8, 5, 'g'); t.disc(56, 8, 1, 'K');
  t.line(52, 8, 60, 8, 'l', 1); t.line(56, 4, 56, 12, 'l', 1);
  // 4 metal grating (one-way platform)
  t.rect(64, 0, 16, 4, 'g'); for (let x = 65; x < 80; x += 2) t.px(x, 1, 'D'); t.px(65, 2, 'D');
  t.rect(64, 0, 16, 1, 'l'); t.rect(66, 4, 2, 6, 'g'); t.rect(76, 4, 2, 6, 'g');
  t.save('tiles/ai.png');
}

function makeAiFar() {
  const b = new Img(480, 270);
  b.rect(0, 0, 480, 270, 'd');
  // rows of server racks fading into the dark
  for (let x = 0; x < 480; x += 40) {
    b.rect(x + 4, 90, 30, 140, 'N');
    for (let y = 96; y < 226; y += 6) { b.px(x + 8, y, (x + y) % 3 ? 'i' : 'V'); b.px(x + 11, y, (x * y) % 5 ? 'n' : 'M'); }
  }
  // cable trays on the ceiling
  b.rect(0, 30, 480, 6, 'G'); for (let x = 0; x < 480; x += 30) b.rect(x, 36, 2, 20, 'G');
  b.line(0, 40, 480, 52, 'i', 1);
  b.rect(0, 230, 480, 40, 'G');
  b.save('backgrounds/ai_ver.png');
}

function makeAiMid() {
  const b = new Img(480, 270);
  // close server racks with blinking lights
  for (const x of [0, 40, 400, 440]) {
    b.box(x, 120, 38, 120, 'k', 'K');
    for (let y = 126; y < 236; y += 5) { b.rect(x + 4, y, 30, 3, 'G'); b.px(x + 6, y + 1, (x + y) % 2 ? 'i' : 'V'); b.px(x + 9, y + 1, (y % 3) ? 'D' : 'M'); }
  }
  // whiteboard: AGI IN 2 WEKEN
  b.box(140, 130, 100, 50, 'W', 'g');
  b.textCentered('AGI IN', 190, 138, 'n'); b.textCentered('2 WEKEN!', 190, 150, 'n');
  b.line(150, 166, 175, 172, 'M', 1); b.line(175, 172, 200, 160, 'M', 1); b.line(200, 160, 228, 140, 'M', 1);
  b.rect(150, 180, 2, 60, 'g'); b.rect(228, 180, 2, 60, 'g');
  // poster: VERTROUW MIJ
  b.box(280, 140, 70, 46, 'i', 'K');
  b.disc(315, 156, 7, 'd'); b.px(312, 155, 'W'); b.px(318, 155, 'W'); b.rect(312, 159, 7, 1, 'W');
  b.textCentered('VERTROUW', 315, 168, 'd'); b.textCentered('MIJ', 315, 177, 'd');
  // hanging cables
  for (const x of [100, 260, 370]) b.line(x, 0, x + 6, 110, 'K', 2);
  b.save('backgrounds/ai_midden.png');
}

// KLETS-GPT (80x72, faces LEFT): a big friendly floating chat window with a robot face.
// Frames: 0-1 idle, 2 talking, 3 loading, 4 angry, 5 error (hurt), 6 blue screen (defeated).
function drawGpt(img, ox, { bob = 0, mode = 'idle' }) {
  const x = ox + 10, y = 6 + bob;
  // glow
  for (let k = 0; k < 40; k++) img.px(x - 3 + ((k * 13) % 66), y - 3 + ((k * 7) % 3 === 0 ? 0 : 50), 'i');
  // antenna
  img.rect(x + 29, y - 6, 2, 6, 'm'); img.disc(x + 30, y - 6, 2, bob ? 'P' : 'M');
  // window
  img.box(x, y, 60, 46, 'L', 'K');
  img.rect(x + 1, y + 1, 58, 7, 'l');
  img.disc(x + 5, y + 4, 1, 'M'); img.disc(x + 10, y + 4, 1, 'Y'); img.disc(x + 15, y + 4, 1, 'V');
  img.rect(x + 22, y + 3, 24, 3, 'W');
  const blue = mode === 'dood';
  img.rect(x + 2, y + 9, 56, 35, blue ? 'n' : 'd');
  // speech-bubble tail
  for (let k = 0; k < 8; k++) img.rect(x + 8, y + 46 + k, 10 - k, 1, k === 7 ? 'K' : 'L');
  img.line(x + 8, y + 46, x + 8, y + 53, 'K', 1); img.line(x + 18, y + 46, x + 9, y + 54, 'K', 1);
  const fx = x + 30, fy = y + 22;
  if (mode === 'dood') { img.text(':(', fx - 6, fy - 4, 'W'); img.rect(fx - 18, fy + 8, 36, 1, 'W'); return; }
  if (mode === 'error') {
    img.line(fx - 16, fy - 4, fx - 8, fy + 4, 'M', 2); img.line(fx - 8, fy - 4, fx - 16, fy + 4, 'M', 2);
    img.line(fx + 8, fy - 4, fx + 16, fy + 4, 'M', 2); img.line(fx + 16, fy - 4, fx + 8, fy + 4, 'M', 2);
    img.text('ERROR', fx - 15, fy + 9, 'M');
    return;
  }
  const eye = mode === 'boos' ? 'F' : 'i';
  if (mode === 'laden') {
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; img.px(fx - 12 + Math.cos(a) * 5, fy + Math.sin(a) * 5, k < 5 ? 'i' : 'g'); img.px(fx + 12 + Math.cos(a) * 5, fy + Math.sin(a) * 5, k < 5 ? 'i' : 'g'); }
  } else {
    img.disc(fx - 12, fy, 6, eye); img.disc(fx + 12, fy, 6, eye);
    img.disc(fx - 13, fy - 1, 2, 'W'); img.disc(fx + 11, fy - 1, 2, 'W');
    if (mode === 'boos') { img.line(fx - 20, fy - 9, fx - 6, fy - 5, 'F', 2); img.line(fx + 20, fy - 9, fx + 6, fy - 5, 'F', 2); }
  }
  if (mode === 'praten') img.box(fx - 5, fy + 9, 10, 5, 'K', 'i');
  else if (mode === 'boos') img.rect(fx - 6, fy + 11, 12, 1, 'F');
  else { img.rect(fx - 7, fy + 10, 14, 1, 'i'); img.px(fx - 8, fy + 9, 'i'); img.px(fx + 7, fy + 9, 'i'); }
}

function makeGpt() {
  const frames = [
    { bob: 0 }, { bob: 1 },
    { mode: 'praten' }, { mode: 'laden' },
    { mode: 'boos' }, { mode: 'error' },
    { mode: 'dood' },
  ];
  const img = new Img(80 * frames.length, 72);
  frames.forEach((f, i) => drawGpt(img, i * 80, f));
  img.save('sprites/kletsgpt.png');

  // falling CAPTCHA box (14x14)
  const c = new Img(14, 14);
  c.box(0, 0, 14, 14, 'W', 'g');
  c.box(2, 3, 6, 6, 'W', 'K'); c.line(3, 6, 4, 7, 'V', 1); c.line(4, 7, 7, 3, 'V', 1);
  c.rect(9, 4, 3, 1, 'm'); c.rect(9, 6, 2, 1, 'm'); c.rect(2, 11, 10, 1, 'a');
  c.save('sprites/captcha.png');
}

// HUD-free: the in-level props are added to props.png in makeProps (7 nettles, 8 ice, 9 cables).

// ---------------------------------------------------------------------------
// THEME 9: DE NAVO-TOP (boss: Teflon Mark)
// ---------------------------------------------------------------------------
function makeNavoTiles() {
  const t = new Img(80, 16);
  // 0 red carpet on grey paving
  t.rect(0, 0, 16, 16, 'm'); t.rect(0, 0, 16, 4, 'M'); t.rect(0, 0, 16, 1, 'F'); t.rect(0, 4, 16, 1, 'Y'); t.rect(0, 5, 16, 1, 'g');
  t.rect(0, 11, 16, 1, 'g'); t.rect(7, 6, 1, 5, 'g'); t.rect(12, 12, 1, 4, 'g');
  // 1 foundation
  t.rect(16, 0, 16, 16, 'g'); t.rect(16, 7, 16, 1, 'G'); t.rect(16, 15, 16, 1, 'G'); t.rect(22, 0, 1, 7, 'G'); t.rect(28, 8, 1, 7, 'G');
  // 2 sandbags
  t.rect(32, 0, 16, 16, 'x');
  for (const [x, y, w] of [[32, 0, 8], [40, 0, 8], [32, 6, 4], [36, 6, 8], [44, 6, 4], [32, 11, 8], [40, 11, 8]]) { t.rect(x, y, w - 1, 4, 'B'); t.rect(x, y, w - 1, 1, 'b'); t.px(x + w - 2, y + 3, 'y'); }
  // 3 green army crate
  t.box(48, 0, 16, 16, 'O', 'K'); t.rect(49, 1, 14, 1, 'j'); t.rect(49, 5, 14, 1, 'o'); t.rect(49, 11, 14, 1, 'o');
  t.rect(54, 7, 4, 3, 'Y'); t.px(55, 8, 'K'); t.px(56, 8, 'K'); t.rect(50, 2, 2, 2, 'l'); t.rect(60, 2, 2, 2, 'l');
  // 4 conference table (one-way platform)
  t.rect(64, 0, 16, 4, 'w'); t.rect(64, 0, 16, 1, 'y'); t.rect(64, 4, 16, 1, 'K'); t.rect(64, 5, 16, 3, 'n'); t.rect(70, 1, 4, 1, 'W');
  t.save('tiles/navo.png');
}

// parody flag: blue with a white four-pointed compass star
function kompasVlag(b, x, y, w, h) {
  b.box(x, y, w, h, 'n', 'K');
  const cx = x + Math.floor(w / 2), cy = y + Math.floor(h / 2);
  for (let k = -3; k <= 3; k++) { b.px(cx + k, cy, 'W'); b.px(cx, cy + k, 'W'); }
  b.px(cx - 1, cy - 1, 'A'); b.px(cx + 1, cy + 1, 'A'); b.px(cx + 1, cy - 1, 'W'); b.px(cx - 1, cy + 1, 'W');
}

function makeNavoFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 80 ? 'a' : 'A');
  // three fighter jets with red, white and blue smoke
  for (const [x, y, c] of [[150, 34, 'M'], [130, 48, 'W'], [150, 62, 'n']]) {
    b.rect(x - 110, y + 2, 108, 3, c); b.rect(x - 130, y + 3, 20, 1, c);
    b.rect(x, y + 2, 16, 3, 'g'); b.rect(x + 16, y + 3, 4, 1, 'g'); b.line(x + 4, y + 2, x - 1, y - 3, 'g', 2); b.line(x + 4, y + 4, x - 1, y + 9, 'g', 2); b.px(x + 12, y + 2, 'A');
  }
  // The Hague skyline
  for (const [x, w, h, c] of [[10, 30, 90, 'l'], [44, 26, 120, 'm'], [300, 34, 130, 'm'], [338, 28, 104, 'l'], [372, 40, 144, 'm'], [420, 36, 96, 'l']]) {
    b.rect(x, 230 - h, w, h, c);
    for (let yy = 236 - h; yy < 224; yy += 8) for (let xx = x + 4; xx < x + w - 4; xx += 6) b.rect(xx, yy, 3, 4, (xx * yy) % 7 ? 'L' : 'Y');
  }
  b.rect(372, 78, 40, 8, 'g'); b.line(392, 78, 392, 62, 'g', 1);
  // the conference centre: a big curved glass hall
  for (let x = -90; x <= 90; x++) { const top = 150 + Math.round((x * x) / 260); b.rect(185 + x, top, 1, 230 - top, x % 12 === 0 ? 'g' : 'n'); b.px(185 + x, top, 'W'); b.px(185 + x, top + 1, 'g'); }
  for (let y = 176; y < 230; y += 14) b.rect(104, y, 162, 1, 'g');
  b.rect(0, 230, 480, 40, 'l');
  b.save('backgrounds/navo_ver.png');
}

function makeNavoMid() {
  const b = new Img(480, 270);
  // row of flags
  for (let x = 12; x < 130; x += 28) { b.rect(x, 140, 2, 100, 'l'); b.px(x, 139, 'Y'); kompasVlag(b, x + 2, 142, 21, 13); }
  // billboard
  b.rect(166, 190, 3, 50, 'g'); b.rect(246, 190, 3, 50, 'g');
  b.box(148, 140, 120, 52, 'W', 'K'); b.rect(149, 141, 118, 12, 'n'); b.textCentered('NAVO-TOP', 208, 144, 'W');
  b.textCentered('5 PROCENT!', 208, 160, 'M'); b.textCentered('KOOPJE!', 208, 174, 'K');
  // a tank with a flower in its barrel
  b.rect(300, 214, 84, 14, 'O'); b.rect(300, 214, 84, 2, 'j'); b.rect(296, 226, 92, 12, 'o'); b.rect(298, 238, 88, 2, 'K');
  for (let x = 302; x < 386; x += 13) { b.disc(x, 232, 5, 'K'); b.disc(x, 232, 3, 'g'); }
  b.rect(326, 200, 40, 14, 'O'); b.rect(326, 200, 40, 2, 'j'); b.rect(340, 195, 14, 5, 'o');
  b.rect(276, 205, 50, 5, 'o'); b.rect(276, 205, 50, 1, 'j'); b.rect(272, 203, 6, 9, 'O');
  b.line(272, 207, 262, 200, 'V', 1); b.disc(260, 198, 3, 'P'); b.px(260, 198, 'Y');
  // bicycle parked in the space of the delegation leader
  b.rect(420, 196, 2, 44, 'l'); b.box(410, 182, 44, 16, 'n', 'K'); b.textCentered('P MARK', 432, 187, 'W');
  for (const x of [436, 462]) { b.disc(x, 231, 8, 'K'); for (let yy = -8; yy <= 8; yy++) for (let xx = -8; xx <= 8; xx++) if (xx * xx + yy * yy <= 38) b.d.fill(0, ((231 + yy) * b.w + x + xx) * 4, ((231 + yy) * b.w + x + xx) * 4 + 4); b.px(x, 231, 'K'); }
  b.line(436, 231, 446, 219, 'K', 1); b.line(446, 219, 459, 219, 'K', 1); b.line(459, 219, 462, 231, 'K', 1); b.line(446, 219, 450, 231, 'K', 1); b.line(450, 231, 459, 219, 'K', 1); b.rect(442, 216, 7, 2, 'K'); b.rect(457, 214, 5, 2, 'K');
  b.save('backgrounds/navo_midden.png');
}

// Teflon Mark (64x64, faces LEFT): tall, glasses, huge grin, dark suit, always cheerful. A parody.
// Frames: 0-1 idle with a Teflon gleam, 2-3 on his bicycle, 4-5 eating his apple (no gleam: hit him now!),
// 6 throwing a phone, 7 sliding away laughing.
function drawMark(img, ox, { bob = 0, mode = 'idle', step = 0 }) {
  const fiets = mode === 'fiets', weg = mode === 'weg';
  const y0 = bob + (fiets ? -6 : 0), x0 = ox + (fiets ? 4 : 0);
  if (fiets) {
    for (const wx of [13, 47]) {
      for (let a = 0; a < 48; a++) { const r = (a / 48) * Math.PI * 2; img.px(ox + wx + Math.cos(r) * 9, 52 + Math.sin(r) * 9, 'K'); img.px(ox + wx + Math.cos(r) * 8, 52 + Math.sin(r) * 8, 'g'); }
      for (let a = 0; a < 4; a++) { const r = ((a + step * 0.5) / 4) * Math.PI; img.line(ox + wx - Math.cos(r) * 7, 52 - Math.sin(r) * 7, ox + wx + Math.cos(r) * 7, 52 + Math.sin(r) * 7, 'l', 1); }
    }
    img.line(ox + 13, 52, ox + 20, 36, 'n', 2); img.line(ox + 20, 40, ox + 40, 40, 'n', 2); img.line(ox + 20, 40, ox + 31, 52, 'n', 2); img.line(ox + 31, 52, ox + 40, 38, 'n', 2); img.line(ox + 31, 52, ox + 47, 52, 'n', 2); img.line(ox + 40, 40, ox + 47, 52, 'n', 2);
    img.rect(ox + 14, 34, 8, 2, 'K'); img.rect(ox + 36, 36, 9, 3, 'x'); img.disc(ox + 16, 32, 1, 'Y');
    img.line(x0 + 33, y0 + 43, ox + 29 + step * 4, 48, 'T', 4); img.line(ox + 29 + step * 4, 48, ox + 28 + step * 5, 56 - step * 4, 'T', 4); img.rect(ox + 24 + step * 5, 57 - step * 4, 8, 3, 'K');
  } else if (weg) {
    img.line(ox + 30, 42, ox + 14, 54, 'T', 6); img.line(ox + 35, 42, ox + 44, 56, 'T', 6); img.rect(ox + 6, 54, 10, 4, 'K'); img.rect(ox + 41, 56, 10, 4, 'K');
  } else {
    img.rect(ox + 25, y0 + 42, 6, 16, 'T'); img.rect(ox + 33, y0 + 42, 6, 16, 'T'); img.rect(ox + 31, y0 + 42, 2, 14, 't');
    img.rect(ox + 22, y0 + 56, 10, 4, 'K'); img.rect(ox + 33, y0 + 56, 9, 4, 'K');
  }
  // jacket, white shirt, blue tie
  img.box(x0 + 20, y0 + 20, 23, 24, 'T'); img.rect(x0 + 39, y0 + 21, 3, 22, 't');
  img.rect(x0 + 27, y0 + 21, 7, 13, 'W'); img.rect(x0 + 29, y0 + 22, 2, 12, 'a'); img.px(x0 + 28, y0 + 22, 'a'); img.px(x0 + 31, y0 + 22, 'a');
  img.line(x0 + 26, y0 + 21, x0 + 29, y0 + 34, 't', 1); img.line(x0 + 35, y0 + 21, x0 + 32, y0 + 34, 't', 1);
  // head: long, dark brown side parting, glasses, enormous grin
  const hx = x0 + 22, hy = y0 + 1;
  img.box(hx, hy + 2, 16, 19, 'S'); img.rect(hx + 12, hy + 6, 3, 14, 's');
  img.rect(hx - 1, hy, 18, 5, 'H'); img.rect(hx + 12, hy + 4, 5, 6, 'H'); img.rect(hx + 1, hy + 1, 7, 1, 'c'); img.px(hx, hy + 5, 'H'); img.rect(hx + 14, hy + 10, 2, 2, 'l');
  img.box(hx, hy + 7, 6, 5, 'A'); img.box(hx + 6, hy + 7, 6, 5, 'A'); img.rect(hx + 12, hy + 8, 3, 1, 'K');
  if (weg) { img.rect(hx + 1, hy + 9, 4, 1, 'K'); img.rect(hx + 7, hy + 9, 4, 1, 'K'); } else { img.px(hx + 2, hy + 9, 'K'); img.px(hx + 3, hy + 9, 'K'); img.px(hx + 8, hy + 9, 'K'); img.px(hx + 9, hy + 9, 'K'); }
  img.rect(hx - 1, hy + 11, 2, 3, 'S'); img.px(hx - 1, hy + 13, 's');
  const eten = mode === 'eten';
  if (eten) img.rect(hx + 2, hy + 15, 5, step ? 1 : 3, 'K');
  else { const g = weg ? 5 : 3; img.box(hx + 1, hy + 14, 10, g + 1, 'W'); if (weg) img.rect(hx + 2, hy + 17, 8, 2, 'r'); }
  // arms
  if (fiets) { img.line(x0 + 25, y0 + 26, ox + 18, 34, 'T', 4); img.rect(ox + 15, 32, 4, 4, 'S'); }
  else if (eten) {
    img.line(ox + 24, y0 + 26, ox + 15, y0 + 22, 'T', 4); img.rect(ox + 14, y0 + 18, 4, 4, 'S');
    img.disc(ox + 16, y0 + 15, 3, 'M'); img.rect(ox + 17, y0 + 13, 3, step ? 5 : 3, 'b'); img.px(ox + 15, y0 + 11, 'x'); img.px(ox + 16, y0 + 10, 'V');
  } else if (mode === 'gooi') {
    img.line(ox + 24, y0 + 25, ox + 10, y0 + 18, 'T', 4); img.rect(ox + 6, y0 + 15, 5, 5, 'S'); img.box(ox + 3, y0 + 6, 6, 10, 'N'); img.rect(ox + 4, y0 + 8, 4, 3, 'J');
  } else if (weg) {
    img.line(ox + 22, y0 + 25, ox + 10, y0 + 12, 'T', 4); img.rect(ox + 7, y0 + 8, 4, 4, 'S'); img.line(ox + 42, y0 + 25, ox + 54, y0 + 14, 'T', 4); img.rect(ox + 53, y0 + 10, 4, 4, 'S');
  } else {
    img.line(ox + 23, y0 + 25, ox + 16, y0 + 34, 'T', 4); img.rect(ox + 13, y0 + 33, 4, 4, 'S'); img.disc(ox + 12, y0 + 31, 3, 'M'); img.px(ox + 11, y0 + 30, 'q'); img.px(ox + 12, y0 + 27, 'V');
  }
  // the Teflon gleam
  if (mode === 'idle' || fiets || mode === 'gooi') {
    const g = step ? 4 : 0;
    for (const [sx, sy] of [[46, 12 + g], [17, 24 - g], [47, 36 - g]]) { for (let k = -2; k <= 2; k++) { img.px(ox + sx + k, y0 + sy, 'A'); img.px(ox + sx, y0 + sy + k, 'A'); } img.px(ox + sx, y0 + sy, 'W'); }
    img.line(x0 + 36, y0 + 24 + g, x0 + 41, y0 + 19 + g, 'W', 1);
  }
}

function makeMark() {
  const frames = [
    { }, { bob: 1, step: 1 },
    { mode: 'fiets' }, { mode: 'fiets', step: 1 },
    { mode: 'eten' }, { mode: 'eten', step: 1, bob: 1 },
    { mode: 'gooi' }, { mode: 'weg' },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => drawMark(img, i * 64, f));
  img.save('sprites/mark.png');
  // indestructible old phone (9x14)
  const n = new Img(9, 14);
  n.box(0, 1, 9, 13, 'N', 'K'); n.rect(6, 0, 2, 2, 'K'); n.rect(2, 3, 5, 4, 'J'); n.rect(3, 4, 3, 1, 'o');
  for (let y = 8; y < 13; y += 2) for (let x = 2; x < 7; x += 2) n.px(x, y, 'L');
  n.save('sprites/nokia.png');
  // the bill: 5% (14x11)
  const r = new Img(14, 11);
  r.box(0, 0, 14, 11, 'W', 'K'); r.rect(1, 1, 12, 1, 'M');
  for (const [x, y] of [[3, 3], [4, 3], [5, 3], [3, 4], [3, 5], [4, 5], [5, 5], [5, 6], [3, 7], [4, 7], [5, 7], [8, 3], [8, 7], [9, 6], [9, 5], [10, 4], [10, 3], [11, 7], [10, 7]]) r.px(x, y, 'M');
  r.rect(2, 9, 10, 1, 'l');
  r.save('sprites/rekening.png');
}


// ---------------------------------------------------------------------------
// THEME 10: LOCKDOWN (boss: Hugo de Schoen)
// ---------------------------------------------------------------------------
function makeLockdownTiles() {
  const t = new Img(80, 16);
  // 0 shopping street with a yellow distance stripe
  t.rect(0, 0, 16, 16, 'U'); t.rect(0, 0, 16, 1, 'L'); t.rect(0, 1, 7, 2, 'Y'); t.rect(8, 1, 7, 2, 'K');
  t.rect(0, 8, 16, 1, 'Z'); t.rect(5, 4, 1, 4, 'Z'); t.rect(12, 9, 1, 7, 'Z'); t.rect(3, 9, 1, 7, 'Z');
  // 1 below
  t.rect(16, 0, 16, 16, 'Z'); t.rect(16, 7, 16, 1, 'g'); t.rect(24, 0, 1, 7, 'g'); t.rect(19, 8, 1, 8, 'g'); t.rect(29, 8, 1, 8, 'g');
  // 2 hoarded toilet paper
  t.rect(32, 0, 16, 16, 'l');
  for (const [x, y] of [[32, 0], [40, 0], [32, 8], [40, 8]]) { t.box(x, y, 8, 8, 'W', 'm'); t.rect(x + 1, y + 1, 6, 2, 'L'); t.rect(x + 3, y + 1, 2, 2, 'B'); t.px(x + 2, y + 5, 'l'); t.px(x + 5, y + 5, 'l'); }
  // 3 crate of beer
  t.box(48, 0, 16, 16, 'O', 'K'); t.rect(50, 3, 12, 3, 'o'); t.rect(49, 8, 14, 4, 'W'); t.rect(51, 9, 10, 2, 'M');
  for (let x = 50; x < 62; x += 3) t.rect(x, 1, 2, 2, 'Y');
  // 4 shop awning shelf (one-way platform)
  for (let x = 0; x < 16; x++) t.rect(64 + x, 0, 1, x % 8 < 4 ? 6 : 5, x % 8 < 4 ? 'g' : 'l');
  t.rect(64, 0, 16, 1, 'K');
  t.save('tiles/lockdown.png');
}

function makeLockdownFar() {
  const b = new Img(480, 270);
  const lucht = ['N', 'N', 'n', 'n', 'f', 'X', 'q'];
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, lucht[Math.min(6, Math.floor(y / 30))]);
  for (let i = 0; i < 30; i++) b.px((i * 97) % 480, (i * 31) % 70, 'L');
  // dark rooftops, most windows lit: everybody is at home
  for (let x = 0; x < 480; x += 48) {
    const h = 84 + ((x * 5) % 36);
    b.rect(x, 230 - h, 46, h, 't'); for (let k = 0; k < 23; k++) b.rect(x + k, 230 - h - k, 46 - 2 * k, 1, 'k');
    for (let y = 238 - h; y < 222; y += 18) for (let xx = x + 6; xx < x + 40; xx += 13) { b.rect(xx, y, 8, 10, (xx * 3 + y) % 5 ? 'Y' : 'N'); if ((xx + y) % 4 === 0) { b.rect(xx + 2, y + 4, 4, 6, 'x'); b.rect(xx + 3, y + 2, 2, 2, 'x'); } }
  }
  // 5G masts on the horizon
  for (const x of [70, 246, 402]) {
    for (let y = 60; y < 170; y++) { const w = Math.round((y - 60) / 16) + 1; b.px(x - w, y, 'm'); b.px(x + w, y, 'm'); if (y % 10 === 0) b.rect(x - w, y, w * 2, 1, 'm'); }
    b.rect(x - 6, 62, 3, 12, 'L'); b.rect(x + 4, 62, 3, 12, 'L'); b.disc(x, 56, 1, 'M');
  }
  b.rect(0, 230, 480, 40, 'Z');
  b.save('backgrounds/lockdown_ver.png');
}

function makeLockdownMid() {
  const b = new Img(480, 270);
  const winkel = (x, w, kleur, naam) => {
    b.box(x, 134, w, 106, kleur, 'K');
    b.rect(x + 2, 164, w - 4, 14, 'K'); b.textCentered(naam, x + w / 2, 167, 'W');
    b.rect(x + 6, 182, w - 12, 58, 'g'); for (let y = 184; y < 240; y += 4) b.rect(x + 6, y, w - 12, 1, 'm');   // roller shutter
  };
  winkel(6, 92, 'Q', 'KAPPER'); winkel(104, 100, 'C', 'CAFE'); winkel(330, 104, 'Q', 'SNACKBAR');
  for (const [x, y] of [[24, 200], [126, 204], [354, 200]]) { b.box(x, y, 56, 15, 'W', 'K'); b.textCentered('GESLOTEN', x + 28, y + 4, 'M'); }
  // balcony with people clapping
  b.box(112, 140, 84, 24, 'C', 'K'); b.rect(116, 138, 76, 3, 'K');
  for (const [x, h, c] of [[126, 'c', 'M'], [148, 'Y', 'n'], [172, 'l', 'O']]) { b.rect(x, 128, 10, 12, c); b.rect(x + 2, 120, 7, 8, 'S'); b.rect(x + 2, 118, 7, 3, h); b.px(x + 3, 123, 'K'); b.px(x + 6, 123, 'K'); b.rect(x + 8, 129, 4, 3, 'S'); b.px(x + 13, 126, 'W'); b.px(x + 14, 129, 'W'); b.px(x + 13, 132, 'W'); }
  for (let x = 116; x < 194; x += 6) b.rect(x, 141, 1, 22, 'K');
  // distance sign
  b.rect(262, 170, 3, 70, 'g'); b.box(222, 138, 84, 34, 'Y', 'K'); b.textCentered('HOU', 264, 142, 'K'); b.textCentered('1,5 METER', 264, 152, 'K'); b.textCentered('AFSTAND', 264, 162, 'K');
  // last packet of toilet paper, chained to a lamp post
  b.rect(454, 110, 3, 130, 'K'); b.box(447, 102, 17, 10, 'Y', 'K'); b.box(462, 226, 14, 14, 'W', 'm'); b.disc(469, 233, 2, 'B'); b.line(456, 224, 464, 232, 'l', 2);
  b.save('backgrounds/lockdown_midden.png');
}

// Wappie (24x30, faces LEFT): tin-foil hat, wild eyes, megaphone... and his own "research".
// Frames 0-3 walking, 4 flattened.
function makeWappie() {
  const img = new Img(120, 30);
  for (let f = 0; f < 4; f++) {
    const ox = f * 24, bob = f % 2;
    for (const [lx, lift] of [[9, f === 1 ? 2 : 0], [14, f === 3 ? 2 : 0]]) { img.rect(ox + lx, 22, 3, 6 - lift, 'T'); img.rect(ox + lx - 1, 28 - lift, 5, 2, 'K'); }
    img.box(ox + 7, 13 + bob, 12, 11, 'j', 'K'); img.rect(ox + 9, 17 + bob, 6, 4, 'W'); img.px(ox + 10, 18 + bob, 'M'); img.px(ox + 12, 18 + bob, 'M'); img.px(ox + 11, 19 + bob, 'M'); img.px(ox + 13, 19 + bob, 'M');
    img.box(ox + 7, 5 + bob, 11, 10, 'S', 'K'); img.rect(ox + 15, 7 + bob, 2, 7, 's');
    img.rect(ox + 8, 8 + bob, 3, 3, 'W'); img.rect(ox + 12, 8 + bob, 3, 3, 'W'); img.px(ox + 8 + bob, 9 + bob, 'K'); img.px(ox + 14 - bob, 9 + bob, 'K'); img.px(ox + 11, 10 + bob, 's');   // wide, wild eyes
    img.rect(ox + 8, 12 + bob, 4, 1 + bob, 'r');
    img.rect(ox + 8, 14 + bob, 8, 2, 'B'); img.rect(ox + 14, 11 + bob, 3, 4, 'B');                                            // scruffy beard
    for (let k = 0; k < 6; k++) img.rect(ox + 7 + k, 5 + bob - k, 12 - 2 * k, 1, k % 2 ? 'L' : 'l'); img.px(ox + 10, 3 + bob, 'W'); img.px(ox + 14, 4 + bob, 'm');   // tin-foil hat
    const up = f % 2 ? 9 : 12;
    img.line(ox + 8, 16 + bob, ox + 3, up + 3, 'K', 3); img.line(ox + 8, 16 + bob, ox + 3, up + 3, 'j', 1); img.rect(ox + 1, up, 4, 4, 'S'); img.px(ox + 2, up - 1, 'S');   // raised finger
  }
  img.rect(96 + 2, 26, 20, 3, 'K'); img.rect(96 + 3, 27, 18, 1, 'j'); img.rect(96 + 3, 24, 8, 3, 'S'); img.rect(96 + 2, 22, 7, 2, 'l'); img.px(96 + 5, 25, 'K'); img.px(96 + 8, 25, 'K');
  img.save('sprites/wappie.png');
}

// BOA (40x32, faces LEFT): street warden with a 1.5 metre stick. Frames 0-3 walking, 4 flattened.
function makeBoa() {
  const img = new Img(200, 32);
  for (let f = 0; f < 4; f++) {
    const ox = f * 40, bob = f % 2;
    for (const [lx, lift] of [[25, f === 1 ? 2 : 0], [31, f === 3 ? 2 : 0]]) { img.rect(ox + lx, 23, 4, 7 - lift, 'N'); img.rect(ox + lx - 1, 30 - lift, 6, 2, 'K'); }
    img.box(ox + 22, 13 + bob, 15, 12, 'n', 'K'); img.rect(ox + 23, 17 + bob, 13, 2, 'Y'); img.rect(ox + 23, 21 + bob, 13, 2, 'Y'); img.rect(ox + 28, 14 + bob, 2, 10, 'L');
    img.box(ox + 24, 4 + bob, 11, 10, 'S', 'K'); img.rect(ox + 32, 6 + bob, 2, 7, 's'); img.rect(ox + 22, 4 + bob, 4, 2, 'K'); img.box(ox + 23, 0 + bob, 13, 5, 'N', 'K'); img.rect(ox + 24, 3 + bob, 11, 1, 'Y');
    img.px(ox + 26, 7 + bob, 'K'); img.px(ox + 29, 7 + bob, 'K'); img.rect(ox + 24, 9 + bob, 9, 4, 'a'); img.rect(ox + 24, 10 + bob, 9, 1, 'A'); img.px(ox + 33, 8 + bob, 'W');
    for (let x = 1; x < 26; x++) img.rect(ox + x, 18 + bob, 1, 2, Math.floor(x / 4) % 2 ? 'M' : 'W'); img.rect(ox + 0, 16 + bob, 2, 6, 'K');   // the 1.5 m stick
    img.rect(ox + 21, 17 + bob, 4, 4, 'S');
  }
  img.rect(160 + 14, 28, 24, 3, 'K'); img.rect(160 + 15, 29, 22, 1, 'n'); img.rect(160 + 15, 25, 8, 3, 'S'); img.rect(160 + 13, 23, 10, 2, 'N');
  img.save('sprites/boa.png');
}

// 5G mast (32x88): frames 0-1 blinking, 2 toppled stump.
function makeZendmast() {
  const img = new Img(96, 88);
  for (let f = 0; f < 2; f++) {
    const ox = f * 32;
    for (let y = 14; y < 86; y++) { const w = 2 + Math.round((y - 14) / 12); img.rect(ox + 16 - w, y, 2, 1, 'g'); img.rect(ox + 15 + w, y, 2, 1, 'm'); if (y % 9 === 0) img.rect(ox + 16 - w, y, w * 2, 1, 'm'); else { const k = Math.round(((y % 9) / 9) * 2 * w); img.px(ox + 16 - w + (Math.floor(y / 9) % 2 ? k : 2 * w - k), y, 'l'); } }
    img.box(ox + 5, 8, 6, 18, 'W', 'K'); img.box(ox + 21, 8, 6, 18, 'W', 'K'); img.box(ox + 13, 6, 6, 18, 'L', 'K');
    img.rect(ox + 15, 0, 2, 7, 'K'); img.disc(ox + 16, 1, 1, f ? 'M' : 'u'); if (f) { img.px(ox + 13, 1, 'F'); img.px(ox + 19, 1, 'F'); }
    img.box(ox + 7, 48, 18, 11, 'P', 'K'); img.text('5G', ox + 11, 50, 'W');
    img.rect(ox + 4, 85, 24, 3, 'g');
  }
  img.rect(64 + 4, 85, 24, 3, 'g'); for (const [x, y] of [[8, 76], [13, 79], [20, 74], [24, 80]]) img.line(64 + x, 86, 64 + x + 1, y, 'm', 2); img.px(64 + 16, 74, 'Y'); img.px(64 + 11, 72, 'F');
  img.save('sprites/zendmast.png');
}

// Hoarder's wall of toilet paper (3 frames of 16x64, like the paywall): whole, damaged, nearly broken.
function makeWcMuur() {
  const img = new Img(48, 64);
  for (let f = 0; f < 3; f++) for (let y = 0; y < 64; y += 8) for (let x = 0; x < 16; x += 8) {
    if ((f === 1 && (x * 3 + y) % 40 === 16) || (f === 2 && (x * 3 + y) % 24 >= 16)) continue;
    const dx = f ? ((x + y) % 3) - 1 : 0;
    img.box(f * 16 + x + (dx < 0 && x === 0 ? 0 : dx > 0 && x ? 0 : dx), y, 8, 8, 'W', 'm'); img.rect(f * 16 + x + 2, y + 2, 4, 1, 'l'); img.rect(f * 16 + x + 3, y + 4, 2, 2, 'B');
  }
  img.save('sprites/wcmuur.png');
}

// Hugo de Schoen (64x64, faces LEFT): tall minister, sleek hair, and THE shoes. A parody.
// Frames: 0-1 behind his lectern, 2 hammer up, 3 hammer down, 4-6 dancing, 7 throwing a mask, 8 hurt.
function drawHugo(img, ox, { bob = 0, mode = 'praat', dans = 0, hurt = false }) {
  const d = mode === 'dans', y0 = bob - (d && dans === 1 ? 4 : 0), lean = d ? (dans - 1) * 3 : 0;
  const schoen = (x, y, hoog) => {   // loud shoes: pink, yellow and cyan
    img.box(x, y, 13, 6, 'P', 'K'); img.rect(x + 1, y + 1, 4, 2, 'Y'); img.rect(x + 5, y + 1, 3, 4, 'i'); img.rect(x + 8, y + 1, 4, 3, 'F'); img.rect(x, y + 5, 13, 1, 'W'); if (hoog) { img.px(x - 2, y, 'W'); img.px(x - 3, y + 3, 'W'); }
  };
  const L = d ? [[24, 58], [12, 46], [20, 58]][dans] : [20, 58], R = d ? [[46, 46], [36, 58], [40, 52]][dans] : [34, 58];
  img.line(ox + 28, y0 + 42, ox + L[0] + 7, L[1], 'N', 6); img.line(ox + 36, y0 + 42, ox + R[0] + 5, R[1], 'N', 6);
  schoen(ox + L[0], L[1], d && dans === 1); schoen(ox + R[0], R[1], d && dans !== 1);
  // navy suit, white shirt, loud tie
  img.box(ox + 21 + lean, y0 + 20, 22, 24, 'N', 'K'); img.rect(ox + 28 + lean, y0 + 21, 7, 13, 'W'); img.rect(ox + 30 + lean, y0 + 22, 2, 11, 'P'); img.rect(ox + 39 + lean, y0 + 22, 2, 20, 'n');
  // head: high forehead, sleek dark hair combed back
  const hx = ox + 23 + lean * 1.4 | 0, hy = y0 + 2;
  img.box(hx, hy + 1, 16, 19, hurt ? 'W' : 'S'); img.rect(hx + 12, hy + 4, 3, 14, hurt ? 'L' : 's');
  img.rect(hx + 1, hy - 1, 15, 4, 'K'); img.rect(hx + 10, hy + 2, 7, 5, 'K'); img.rect(hx + 13, hy + 6, 4, 8, 'K'); img.rect(hx + 3, hy, 8, 1, 'g');
  img.rect(hx + 2, hy + 8, 3, 2, 'K'); img.rect(hx + 7, hy + 8, 3, 2, 'K'); img.rect(hx + 1, hy + 6, 4, 1, 'c'); img.rect(hx + 7, hy + 6, 4, 1, 'c'); img.rect(hx - 1, hy + 10, 2, 3, hurt ? 'W' : 'S');
  if (d) { img.box(hx + 2, hy + 14, 8, 4, 'W', 'K'); } else if (hurt) img.rect(hx + 3, hy + 14, 5, 4, 'K'); else img.rect(hx + 2, hy + 15, 7, bob ? 2 : 1, 'K');
  const arm = (x1, y1) => { img.line(ox + 24 + lean, y0 + 25, ox + x1, y0 + y1, 'N', 4); img.rect(ox + x1 - 2, y0 + y1 - 2, 4, 4, 'S'); };
  const arm2 = (x1, y1) => { img.line(ox + 41 + lean, y0 + 25, ox + x1, y0 + y1, 'N', 4); img.rect(ox + x1 - 2, y0 + y1 - 2, 4, 4, 'S'); };
  if (mode === 'praat') {
    arm(15, 30);
    // the lectern of the press conference
    img.box(ox + 2, 34, 18, 4, 'a', 'K'); img.box(ox + 5, 38, 12, 24, 'W', 'K'); img.rect(ox + 6, 42, 10, 4, 'a'); img.rect(ox + 3, 61, 16, 3, 'g'); img.line(ox + 11, 34, ox + 14, 27, 'K', 1); img.disc(ox + 14, 26, 1, 'g');
  }
  if (mode === 'op' || mode === 'neer') {
    const op = mode === 'op';
    if (op) { arm(15, 32); arm2(50, 18); img.line(ox + 50, y0 + 16, ox + 53, 8, 'y', 3); img.box(ox + 45, 0, 18, 10, 'M', 'K'); img.rect(ox + 46, 1, 16, 2, 'F'); }
    else { arm(12, 40); img.line(ox + 12, y0 + 40, ox + 7, 50, 'y', 3); img.box(ox + 0, 49, 15, 12, 'M', 'K'); img.rect(ox + 1, 50, 13, 2, 'F'); for (const x of [1, 8, 16]) img.px(ox + x, 47 - (x % 3), 'Y'); }
  }
  if (d) { [[() => arm(12, 14), () => arm2(54, 30)], [() => arm(14, 32), () => arm2(52, 12)], [() => arm(10, 24), () => arm2(52, 22)]][dans].forEach((a) => a()); img.px(ox + 8, 8 + dans * 3, 'Y'); img.rect(ox + 54, 6 + dans * 2, 1, 5, 'W'); img.rect(ox + 52, 10 + dans * 2, 2, 2, 'W'); }
  if (mode === 'gooi') { arm(10, 16); img.rect(ox + 2, y0 + 10, 11, 6, 'A'); img.rect(ox + 2, y0 + 12, 11, 1, 'a'); img.px(ox + 1, y0 + 10, 'W'); img.px(ox + 13, y0 + 10, 'W'); }
  if (hurt) { arm(10, 12); arm2(54, 12); }
}

function makeHugo() {
  const frames = [
    { }, { bob: 1 }, { mode: 'op' }, { mode: 'neer', bob: 1 },
    { mode: 'dans', dans: 0 }, { mode: 'dans', dans: 1 }, { mode: 'dans', dans: 2 },
    { mode: 'gooi' }, { mode: 'weg', hurt: true },
  ];
  const img = new Img(64 * frames.length, 64);
  frames.forEach((f, i) => { const één = new Img(64, 64); drawHugo(één, 0, f); img.blit(één, i * 64, 0); });
  img.save('sprites/hugo.png');
  // face mask (14x9)
  const m = new Img(14, 9);
  m.box(2, 1, 10, 7, 'A', 'a'); m.rect(3, 3, 8, 1, 'W'); m.rect(3, 5, 8, 1, 'a'); m.px(1, 2, 'W'); m.px(0, 3, 'W'); m.px(1, 5, 'W'); m.px(12, 2, 'W'); m.px(13, 3, 'W'); m.px(12, 5, 'W');
  m.save('sprites/mondkapje.png');
}


// ---------------------------------------------------------------------------
// THEME 11: DE NS (on the roof of a moving train; boss: Wouter Wisselstoring)
// ---------------------------------------------------------------------------
function makeNsTiles() {
  const t = new Img(80, 16);
  // 0 train roof: grey walkway, yellow side
  t.rect(0, 0, 16, 16, 'Y'); t.rect(0, 0, 16, 1, 'W'); t.rect(0, 1, 16, 4, 'm'); t.rect(0, 5, 16, 1, 'g'); for (let x = 1; x < 16; x += 4) t.rect(x, 2, 2, 1, 'l');
  t.rect(0, 13, 16, 3, 'n'); t.rect(0, 12, 16, 1, 'K'); t.px(15, 8, 'B');
  // 1 windows
  t.rect(16, 0, 16, 16, 'n'); t.box(17, 1, 14, 10, 'A', 'K'); t.line(20, 9, 26, 2, 'W', 1); t.rect(16, 13, 16, 3, 'Y');
  // 2 air conditioning unit
  t.box(32, 0, 16, 16, 'l', 'K'); for (let y = 3; y < 13; y += 2) t.rect(34, y, 12, 1, 'm'); t.rect(33, 1, 14, 1, 'W'); t.px(34, 14, 'K'); t.px(45, 14, 'K');
  // 3 strapped-down luggage
  t.box(48, 4, 16, 12, 'r', 'K'); t.rect(49, 5, 14, 1, 'F'); t.rect(52, 4, 2, 12, 'B'); t.rect(59, 4, 2, 12, 'B'); t.rect(53, 1, 6, 1, 'K'); t.rect(53, 2, 1, 2, 'K'); t.rect(58, 2, 1, 2, 'K'); t.box(55, 8, 4, 4, 'Y', 'K');
  // 4 blue sign board (one-way platform)
  t.rect(64, 0, 16, 6, 'n'); t.rect(64, 0, 16, 1, 'W'); t.rect(64, 5, 16, 1, 'K'); t.rect(66, 2, 5, 1, 'W'); t.rect(73, 2, 4, 1, 'Y');
  t.save('tiles/ns.png');
}

function makeNsFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 90 ? 'l' : 'L');                       // proper Dutch grey sky
  for (const [x, y, r] of [[60, 40, 18], [90, 46, 14], [230, 28, 20], [262, 36, 15], [400, 52, 18], [430, 46, 13]]) { b.disc(x, y, r, 'm'); b.disc(x, y - 3, r - 2, 'l'); }
  for (let i = 0; i < 90; i++) { const x = (i * 71) % 480, y = (i * 43) % 190; b.line(x, y, x - 2, y + 6, 'a', 1); }   // drizzle
  b.rect(0, 176, 480, 94, 'j'); b.rect(0, 176, 480, 2, 'O');
  for (let y = 186; y < 240; y += 14) b.rect(0, y, 480, 2, 'O');
  for (let x = 20; x < 480; x += 60) { b.rect(x, 160, 2, 17, 'x'); b.disc(x, 156, 7, 'O'); }
  for (const x of [130, 330]) { b.rect(x, 138, 14, 39, 'Q'); b.rect(x + 14, 160, 26, 17, 'Q'); for (let k = 0; k < 8; k++) b.rect(x + k, 137 - k, 14 - 2 * k, 1, 'u'); b.rect(x + 12, 158, 30, 2, 'u'); b.rect(x + 5, 146, 3, 5, 'Y'); }
  for (const x of [70, 250, 420]) { b.rect(x, 198, 12, 6, 'W'); b.rect(x + 3, 198, 4, 3, 'K'); b.rect(x - 4, 197, 5, 4, 'W'); b.rect(x + 1, 204, 2, 4, 'K'); b.rect(x + 9, 204, 2, 4, 'K'); }
  b.save('backgrounds/ns_ver.png');
}

function makeNsMid() {
  const b = new Img(480, 270);
  // overhead wires and their portals
  b.rect(0, 78, 480, 1, 'K'); b.rect(0, 98, 480, 1, 'K'); for (let x = 10; x < 480; x += 30) b.rect(x, 79, 1, 19, 'g');
  for (const x of [40, 280]) { b.rect(x, 60, 6, 210, 'g'); b.rect(x, 60, 2, 210, 'm'); b.rect(x - 16, 64, 100, 5, 'g'); b.rect(x - 16, 64, 100, 1, 'l'); b.line(x + 6, 84, x + 24, 68, 'g', 2); b.rect(x + 50, 69, 2, 10, 'x'); }
  // a red signal
  b.rect(196, 150, 4, 120, 'K'); b.box(188, 122, 20, 32, 'K', 'm'); b.disc(198, 130, 4, 'M'); b.disc(198, 130, 2, 'F'); b.disc(198, 145, 4, 'D');
  // sign: spoor 5 is now spoor 14b
  b.rect(368, 180, 3, 90, 'g'); b.rect(434, 180, 3, 90, 'g'); b.box(346, 142, 112, 40, 'n', 'W');
  b.textCentered('SPOOR 5', 402, 148, 'W'); b.textCentered('IS NU 14B', 402, 158, 'Y'); b.textCentered('SUCCES!', 402, 170, 'W');
  // bare tree dropping its leaves
  b.rect(110, 170, 5, 100, 'x'); b.line(112, 196, 92, 172, 'x', 2); b.line(112, 188, 134, 164, 'x', 2); b.line(112, 172, 104, 150, 'x', 2); b.line(112, 172, 124, 148, 'x', 2);
  for (const [x, y] of [[90, 168], [98, 178], [134, 160], [126, 172], [104, 148], [122, 146], [86, 190], [140, 186], [98, 206], [130, 212]]) b.rect(x, y, 4, 3, (x + y) % 3 ? 'B' : 'F');
  b.save('backgrounds/ns_midden.png');
}

// Conductor (24x32, faces LEFT): blue uniform, red-banded cap, ticket machine. 0-3 walking, 4 whistle (about to charge), 5 flattened.
function makeConducteur() {
  const img = new Img(144, 32);
  for (let f = 0; f < 5; f++) {
    const ox = f * 24, w = f < 4 ? f : 0, bob = w % 2;
    for (const [lx, lift] of [[8, w === 1 ? 2 : 0], [14, w === 3 ? 2 : 0]]) { img.rect(ox + lx, 23, 4, 7 - lift, 'N'); img.rect(ox + lx - 1, 30 - lift, 6, 2, 'K'); }
    img.box(ox + 6, 13 + bob, 14, 12, 'n', 'K'); img.rect(ox + 9, 14 + bob, 4, 6, 'W'); img.rect(ox + 10, 14 + bob, 2, 6, 'Y'); img.px(ox + 16, 17 + bob, 'Y'); img.px(ox + 16, 20 + bob, 'Y');
    img.box(ox + 7, 5 + bob, 11, 9, 'S', 'K'); img.rect(ox + 15, 7 + bob, 2, 6, 's'); img.box(ox + 6, 0 + bob, 13, 5, 'n', 'K'); img.rect(ox + 7, 3 + bob, 11, 1, 'M'); img.rect(ox + 4, 5 + bob, 6, 1, 'K');
    img.px(ox + 9, 8 + bob, 'K'); img.px(ox + 12, 8 + bob, 'K'); img.rect(ox + 8, 10 + bob, 6, 1, 'x'); img.rect(ox + 8, 11 + bob, 2, 1, 'x');   // moustache
    if (f === 4) { img.rect(ox + 4, 11, 4, 3, 'Y'); img.px(ox + 3, 11, 'K'); img.line(ox + 1, 9, ox + 2, 8, 'W', 1); img.line(ox + 0, 12, ox + 1, 12, 'W', 1); img.rect(ox + 5, 14, 3, 3, 'S'); }
    else { img.line(ox + 8, 17 + bob, ox + 4, 19 + bob, 'n', 2); img.box(ox + 1, 17 + bob, 6, 7, 'g', 'K'); img.rect(ox + 2, 18 + bob, 4, 2, 'J'); img.rect(ox + 2, 24 + bob, 3, 2 + bob, 'W'); }
  }
  img.rect(120 + 3, 28, 18, 3, 'K'); img.rect(120 + 4, 29, 16, 1, 'n'); img.rect(120 + 4, 25, 8, 3, 'S'); img.rect(120 + 2, 23, 10, 2, 'n'); img.rect(120 + 3, 24, 8, 1, 'M');
  img.save('sprites/conducteur.png');
}

// Rolling suitcase (20x24): frames 0-1 rolling, 2 burst open.
function makeKoffer() {
  const img = new Img(60, 24);
  for (let f = 0; f < 2; f++) {
    const ox = f * 20;
    img.rect(ox + 7, 0, 1, 6, 'g'); img.rect(ox + 12, 0, 1, 6, 'g'); img.rect(ox + 7, 0, 6, 1, 'K');
    img.box(ox + 3, 5, 14, 16, 'P', 'K'); img.rect(ox + 4, 6, 12, 1, 'q'); for (let y = 9; y < 20; y += 3) img.rect(ox + 5, y, 10, 1, 'p');
    img.rect(ox + 5, 10, 3, 3, 'W'); img.rect(ox + 10, 10, 3, 3, 'W'); img.px(ox + 5 + f, 11, 'K'); img.px(ox + 10 + f, 11, 'K'); img.line(ox + 4, 8, ox + 8, 9, 'K', 1); img.line(ox + 14, 8, ox + 10, 9, 'K', 1); img.rect(ox + 6, 16, 6, 2, 'K'); for (let x = 7; x < 12; x += 2) img.px(ox + x, 16, 'W');
    for (const x of [5, 14]) { img.disc(ox + x, 22, 1, 'K'); img.px(ox + x + (f ? 1 : 0), 22, 'l'); }
  }
  img.box(40 + 1, 16, 18, 7, 'P', 'K'); img.rect(40 + 3, 12, 5, 5, 'W'); img.rect(40 + 9, 10, 4, 7, 'a'); img.rect(40 + 13, 13, 5, 4, 'M');
  img.save('sprites/koffer.png');
}

// OV gates as a wall (3 frames of 16x64, like the paywall)
function makePoortje() {
  const img = new Img(48, 64);
  for (let f = 0; f < 3; f++) {
    const ox = f * 16;
    img.box(ox, 24, 16, 40, 'l', 'K'); img.rect(ox + 1, 25, 14, 2, 'W'); img.box(ox + 3, 30, 10, 9, f === 2 ? 'D' : 'M', 'K'); if (f < 2) { img.line(ox + 5, 32, ox + 10, 36, 'W', 1); img.line(ox + 10, 32, ox + 5, 36, 'W', 1); }
    img.disc(ox + 8, 47, 4, 'P'); img.disc(ox + 8, 47, 2, 'W'); img.rect(ox + 1, 58, 14, 3, 'n');
    img.rect(ox + 5 + f, 0, 6, 25, 'A'); img.rect(ox + 5 + f, 0, 1, 25, 'W'); img.rect(ox + 10 + f, 0, 1, 25, 'a');
    if (f) { img.line(ox + 3, 40, ox + 9, 56, 'K', 1); img.line(ox + 9, 56, ox + 13, 50, 'K', 1); }
    if (f === 2) { img.line(ox + 7, 4, ox + 11, 20, 'K', 1); img.px(ox + 2, 28, 'Y'); img.px(ox + 14, 36, 'F'); }
  }
  img.save('sprites/poortje.png');
}

// Wouter Wisselstoring (64x64, faces LEFT): railway boss in a suit and a conductor's cap, grey beard. A parody.
// Frames: 0-1 idle, 2-3 walking, 4 whistling, 5 throwing, 6-7 staring at his watch, 8 hurt.
function drawWouter(img, ox, { bob = 0, step = -1, mode = 'idle', tik = 0 }) {
  const y0 = bob, hurt = mode === 'hurt', s = step < 0 ? 0 : step ? 3 : -3;
  img.rect(ox + 25 + s, y0 + 43, 6, 15, 'T'); img.rect(ox + 33 - s, y0 + 43, 6, 15, 'T'); img.rect(ox + 22 + s, y0 + 56, 10, 4, 'K'); img.rect(ox + 33 - s, y0 + 56, 9, 4, 'K');
  img.box(ox + 20, y0 + 21, 24, 24, 'n', 'K'); img.rect(ox + 40, y0 + 22, 3, 22, 'N'); img.rect(ox + 27, y0 + 22, 7, 13, 'W'); img.rect(ox + 29, y0 + 23, 3, 12, 'Y'); img.rect(ox + 37, y0 + 28, 4, 2, 'Y');
  const hx = ox + 22, hy = y0 + 3;
  img.box(hx, hy + 3, 17, 17, hurt ? 'W' : 'S'); img.rect(hx + 12, hy + 6, 4, 12, hurt ? 'L' : 's');
  img.rect(hx + 1, hy + 13, 13, 6, 'l'); img.rect(hx + 12, hy + 9, 4, 9, 'l'); img.rect(hx + 3, hy + 14, 6, hurt ? 3 : 2, 'K');          // short grey beard
  img.box(hx - 1, hy - 3, 19, 7, 'n', 'K'); img.rect(hx, hy + 1, 17, 2, 'M'); img.rect(hx - 4, hy + 4, 11, 2, 'K'); img.rect(hx + 5, hy - 1, 4, 2, 'Y');   // the cap
  const kijk = mode === 'horloge'; img.rect(hx + 2, hy + 8 + (kijk ? 1 : 0), 2, 2, 'K'); img.rect(hx + 7, hy + 8 + (kijk ? 1 : 0), 2, 2, 'K'); img.line(hx + 1, hy + 7, hx + 4, hy + (kijk ? 5 : 7), 'm', 1); img.line(hx + 7, hy + (kijk ? 5 : 7), hx + 10, hy + 7, 'm', 1); img.rect(hx - 1, hy + 10, 2, 3, hurt ? 'W' : 'S');
  const arm = (x1, y1) => { img.line(ox + 24, y0 + 26, ox + x1, y0 + y1, 'n', 4); img.rect(ox + x1 - 2, y0 + y1 - 2, 4, 4, 'S'); };
  if (mode === 'fluit') { arm(16, 20); img.rect(ox + 15, y0 + 16, 7, 4, 'Y'); img.disc(ox + 15, y0 + 18, 2, 'Y'); for (const [x, y] of [[8, 12], [6, 18], [8, 24]]) img.line(ox + x, y0 + y, ox + x - 4, y0 + y + (y - 18) / 2, 'W', 1); }
  else if (mode === 'gooi') { arm(10, 20); img.box(ox + 3, y0 + 11, 9, 7, 'W', 'K'); img.rect(ox + 5, y0 + 13, 5, 1, 'M'); }
  else if (kijk) { arm(12, 30); img.box(ox + 8, y0 + 26, 7, 7, 'W', 'K'); img.px(ox + 11, y0 + 29, 'K'); img.px(ox + 11 + tik, y0 + 28, 'M'); img.px(ox + 50, 10 + tik * 3, 'A'); img.px(ox + 52, 16 - tik * 2, 'A'); img.text('?', ox + 48, 2 + tik, 'W'); }
  else if (hurt) { arm(10, 12); img.line(ox + 42, y0 + 26, ox + 54, y0 + 14, 'n', 4); img.rect(ox + 52, y0 + 11, 4, 4, 'S'); }
  else { arm(17, 38); img.box(ox + 11, y0 + 38, 10, 8, 'x', 'K'); img.rect(ox + 14, y0 + 36, 4, 2, 'K'); }                           // briefcase
}

function makeWouter() {
  const fr = [{}, { bob: 1 }, { step: 0 }, { step: 1, bob: 1 }, { mode: 'fluit' }, { mode: 'gooi' }, { mode: 'horloge' }, { mode: 'horloge', tik: 1, bob: 1 }, { mode: 'hurt' }];
  const img = new Img(64 * fr.length, 64);
  fr.forEach((f, i) => { const e = new Img(64, 64); drawWouter(e, 0, f); img.blit(e, i * 64, 0); });
  img.save('sprites/wouter.png');
  // luggage cart that comes racing by (40x26, 2 frames)
  const k = new Img(80, 26);
  for (let f = 0; f < 2; f++) { const ox = f * 40; k.box(ox + 4, 8, 14, 12, 'r', 'K'); k.box(ox + 17, 4, 12, 16, 'a', 'K'); k.box(ox + 8, 1, 10, 8, 'B', 'K'); k.rect(ox + 1, 19, 36, 3, 'Y'); k.rect(ox + 1, 21, 36, 1, 'K'); k.rect(ox + 34, 6, 2, 14, 'g'); k.rect(ox + 31, 6, 5, 2, 'g'); for (const x of [7, 30]) { k.disc(ox + x, 23, 2, 'K'); k.px(ox + x + (f ? 1 : -1), 23, 'l'); } }
  k.save('sprites/kofferkar.png');
  const b = new Img(12, 10); b.box(0, 0, 12, 10, 'W', 'K'); b.rect(1, 1, 10, 2, 'Y'); b.rect(2, 4, 8, 1, 'M'); b.rect(2, 6, 5, 1, 'm'); b.px(9, 7, 'M'); b.save('sprites/boete.png');
  const l = new Img(10, 8); l.disc(5, 4, 3, 'F'); l.rect(2, 3, 6, 2, 'B'); l.line(1, 6, 8, 1, 'x', 1); l.save('sprites/blad.png');
}


// ---------------------------------------------------------------------------
// THEME 12: SCHIPHOL (boss: Douanier Dirk)
// ---------------------------------------------------------------------------
function makeSchipholTiles() {
  const t = new Img(80, 16);
  // 0 polished floor   1 below
  t.rect(0, 0, 16, 16, 'l'); t.rect(0, 0, 16, 1, 'W'); t.rect(0, 1, 16, 2, 'L'); t.rect(0, 8, 16, 1, 'm'); t.rect(8, 3, 1, 5, 'm'); t.rect(3, 9, 1, 7, 'm'); t.line(10, 6, 13, 3, 'W', 1);
  t.rect(16, 0, 16, 16, 'm'); t.rect(16, 7, 16, 1, 'g'); t.rect(26, 0, 1, 7, 'g'); t.rect(20, 8, 1, 8, 'g');
  // 2 suitcase   3 stack of security trays   4 yellow sign (one-way platform)
  t.box(32, 2, 16, 14, 'a', 'K'); t.rect(33, 3, 14, 1, 'A'); for (let x = 35; x < 46; x += 3) t.rect(x, 5, 1, 9, 'n'); t.rect(37, 0, 6, 1, 'K'); t.rect(37, 0, 1, 3, 'K'); t.rect(42, 0, 1, 3, 'K'); t.rect(43, 11, 3, 3, 'Y');
  for (let y = 0; y < 16; y += 4) { t.box(48, y, 16, 4, 'g', 'K'); t.rect(49, y + 1, 14, 1, 'm'); }
  t.rect(64, 0, 16, 7, 'Y'); t.rect(64, 6, 16, 1, 'K'); t.rect(64, 0, 16, 1, 'b'); t.rect(67, 3, 6, 1, 'K'); t.px(72, 2, 'K'); t.px(72, 4, 'K'); t.rect(76, 2, 2, 3, 'K');
  t.save('tiles/schiphol.png');
  // conveyor belt (16x8, scrolls)
  const b = new Img(16, 8);
  b.rect(0, 0, 16, 8, 'D'); b.rect(0, 0, 16, 1, 'Y'); b.rect(0, 7, 16, 1, 'm');
  for (const x of [1, 9]) { b.line(x, 2, x + 2, 4, 'l', 1); b.line(x + 2, 4, x, 6, 'l', 1); }
  b.save('tiles/band.png');
}

function makeSchipholFar() {
  const b = new Img(480, 270);
  for (let y = 0; y < 270; y++) b.rect(0, y, 480, 1, y < 110 ? 'a' : 'A');
  for (const [x, y, w] of [[60, 60, 50], [210, 84, 60], [390, 56, 56]]) { b.rect(x, y, w, 6, 'W'); b.rect(x + 8, y - 4, w - 20, 5, 'W'); }
  b.rect(0, 200, 480, 70, 'g'); b.rect(0, 200, 480, 3, 'V'); for (let x = 0; x < 480; x += 40) b.rect(x, 216, 22, 2, 'W');
  // control tower
  b.rect(96, 96, 12, 106, 'L'); b.rect(96, 96, 3, 106, 'W'); b.box(84, 78, 36, 18, 'n', 'K'); b.rect(86, 82, 32, 7, 'A'); b.box(88, 72, 28, 7, 'L', 'K'); b.rect(101, 58, 2, 14, 'K'); b.px(101, 57, 'M');
  // parked aircraft
  for (const [x, c] of [[160, 'a'], [320, 'P']]) {
    b.rect(x, 176, 110, 18, 'W'); b.rect(x, 176, 110, 8, c); b.disc(x, 185, 8, 'W'); b.rect(x - 8, 183, 5, 4, 'K');
    for (let i = 12; i < 92; i += 7) b.rect(x + i, 184, 3, 3, 'n');
    for (let k = 0; k < 24; k++) b.rect(x + 92 + k / 2, 176 - k, 18 - k / 3, 1, c);
    b.rect(x + 40, 192, 40, 4, 'l'); b.disc(x + 56, 199, 4, 'g'); b.rect(x + 16, 194, 3, 8, 'K'); b.rect(x + 84, 194, 3, 8, 'K');
  }
  // terminal windows and ceiling
  for (let x = 0; x < 480; x += 80) { b.rect(x, 0, 5, 270, 'm'); b.rect(x, 0, 2, 270, 'l'); }
  b.rect(0, 130, 480, 2, 'm'); b.rect(0, 0, 480, 34, 'g'); for (let x = 20; x < 480; x += 48) b.rect(x, 30, 26, 4, 'W');
  b.save('backgrounds/schiphol_ver.png');
}

function makeSchipholMid() {
  const b = new Img(480, 270);
  // departures board
  b.rect(60, 34, 2, 46, 'g'); b.rect(196, 34, 2, 46, 'g'); b.box(30, 78, 200, 62, 'k', 'g');
  ['GATE B12: GEANNULEERD', 'GATE C3 : MORGEN?', 'GATE D44: 4 KM LOPEN', 'BALIE   : BOMVOL'].forEach((r, i) => b.text(r, 38, 86 + i * 13, i % 2 ? 'W' : 'Y'));
  // yellow sign
  b.rect(330, 34, 2, 60, 'g'); b.rect(430, 34, 2, 60, 'g'); b.box(296, 92, 168, 28, 'Y', 'K');
  b.textCentered('EINDE VAN DE RIJ:', 380, 96, 'K'); b.textCentered('UTRECHT', 380, 107, 'K');
  // the endless queue, behind posts with tape
  const haar = ['c', 'K', 'Y', 'l', 'H', 'Q', 'x'], jas = ['r', 'n', 'O', 'a', 'P', 'T', 'C', 'j'];
  for (let i = 0; i < 15; i++) {
    const x = 10 + i * 31, h = (i * 5) % 7;
    b.rect(x, 198 - h, 14, 26 + h, jas[i % 8]); b.rect(x + 2, 186 - h, 10, 12, 'S'); b.rect(x + 2, 184 - h, 10, 4, haar[i % 7]);
    b.px(x + 4, 192 - h, 'K'); b.px(x + 9, 192 - h, 'K'); b.rect(x + 5, 195 - h, 4, 1, 's'); b.rect(x + 1, 224, 5, 16, 't'); b.rect(x + 8, 224, 5, 16, 't');
    if (i % 3 === 1) { b.box(x + 16, 222, 11, 16, jas[(i + 3) % 8], 'K'); b.rect(x + 21, 212, 1, 10, 'K'); }
  }
  for (let x = 0; x < 480; x += 60) { b.rect(x, 206, 3, 34, 'K'); b.rect(x - 2, 238, 7, 2, 'K'); }
  b.rect(0, 209, 480, 4, 'n'); b.rect(0, 209, 480, 1, 'a');
  b.save('backgrounds/schiphol_midden.png');
}

// Tourist with a colossal backpack (32x32, faces LEFT): hits on the pack do nothing. 0-3 walking, 4 flattened.
function makeToerist() {
  const img = new Img(160, 32);
  for (let f = 0; f < 4; f++) {
    const ox = f * 32, bob = f % 2;
    for (const [lx, lift] of [[8, f === 1 ? 2 : 0], [13, f === 3 ? 2 : 0]]) { img.rect(ox + lx, 23, 3, 7 - lift, 'S'); img.rect(ox + lx, 27 - lift, 3, 2, 'W'); img.rect(ox + lx - 1, 30 - lift, 5, 2, 'x'); }
    // pack, sleeping mat and bottle
    img.box(ox + 16, 5 + bob, 14, 20, 'F', 'K'); img.rect(ox + 18, 8 + bob, 10, 1, 'M'); img.box(ox + 19, 14 + bob, 8, 7, 'M', 'K'); img.box(ox + 16, 1 + bob, 14, 5, 'O', 'K'); img.rect(ox + 29, 10 + bob, 2, 8, 'A');
    // holiday shirt, sunburnt face, sun hat and sunglasses
    img.box(ox + 6, 13 + bob, 11, 11, 'i', 'K'); for (const [x, y] of [[8, 15], [12, 16], [9, 19], [13, 20]]) { img.px(ox + x, y + bob, 'P'); img.px(ox + x + 1, y + bob, 'Y'); }
    img.box(ox + 6, 4 + bob, 10, 10, 'S', 'K'); img.rect(ox + 9, 10 + bob, 3, 1, 'F'); img.rect(ox + 5, 3 + bob, 12, 2, 'W'); img.rect(ox + 7, 1 + bob, 8, 2, 'W');
    img.rect(ox + 6, 7 + bob, 4, 2, 'K'); img.rect(ox + 11, 7 + bob, 4, 2, 'K'); img.rect(ox + 7, 12 + bob, 4, 1, 'r');
    // phone in front
    img.line(ox + 7, 16 + bob, ox + 3, 14 + bob, 'S', 2); img.box(ox + 0, 10 + bob, 5, 6, 'k', 'K'); img.rect(ox + 1, 11 + bob, 2, 3, 'A');
  }
  img.rect(128 + 3, 28, 26, 3, 'K'); img.rect(128 + 4, 29, 24, 1, 'i'); img.rect(128 + 14, 22, 14, 6, 'F'); img.rect(128 + 4, 25, 8, 3, 'S'); img.rect(128 + 3, 23, 10, 2, 'W');
  img.save('sprites/toerist.png');
}

// security gate as a wall (3 frames of 16x64)
function makeScanpoort() {
  const img = new Img(48, 64);
  for (let f = 0; f < 3; f++) {
    const ox = f * 16;
    img.box(ox, 0, 16, 64, f === 2 ? 'm' : 'L', 'K'); img.box(ox + 3, 4, 10, 10, 'k', 'K'); img.disc(ox + 8, 9, 2, f === 1 ? 'Y' : f ? 'g' : 'M');
    for (let y = 18; y < 60; y += 6) img.rect(ox + 4, y, 8, 2, 'a');
    img.rect(ox + 1, 1, 1, 62, 'W');
    if (f) { img.line(ox + 3, 22, ox + 10, 38, 'K', 1); img.line(ox + 10, 38, ox + 5, 50, 'K', 1); }
    if (f === 2) { img.line(ox + 12, 8, ox + 6, 26, 'K', 1); img.px(ox + 2, 20, 'Y'); img.px(ox + 13, 44, 'F'); }
  }
  img.save('sprites/scanpoort.png');
}

// Douanier Dirk (64x64, faces LEFT): customs officer, belly over his belt, not in the mood. Made up.
// Frames: 0-1 sighing, 2-3 walking, 4 stamp up, 5 stamp down, 6 grabbing, 7-8 sitting with his sandwich, 9 hurt.
function drawDirk(img, ox, { bob = 0, step = -1, mode = 'idle', hap = 0 }) {
  const zit = mode === 'zit', hurt = mode === 'hurt', y0 = bob + (zit ? 8 : 0), s = step < 0 ? 0 : step ? 3 : -3;
  if (zit) {   // folding chair, legs stretched, the clock says five
    img.rect(ox + 24, 48, 24, 3, 'm'); img.line(ox + 26, 50, ox + 44, 62, 'g', 2); img.line(ox + 44, 50, ox + 26, 62, 'g', 2); img.rect(ox + 45, 28, 3, 22, 'm');
    img.rect(ox + 12, 46, 22, 6, 'N'); img.rect(ox + 12, 50, 6, 10, 'N'); img.rect(ox + 20, 50, 6, 10, 'N'); img.rect(ox + 8, 59, 10, 4, 'K'); img.rect(ox + 17, 59, 9, 4, 'K');
    img.disc(ox + 55, 9, 7, 'K'); img.disc(ox + 55, 9, 5, 'W'); img.line(ox + 55, 9, ox + 55, 5, 'K', 1); img.line(ox + 55, 9, ox + 57, 12, 'M', 1);
  } else {
    img.rect(ox + 24 + s, y0 + 46, 8, 12, 'N'); img.rect(ox + 34 - s, y0 + 46, 8, 12, 'N'); img.rect(ox + 21 + s, y0 + 57, 12, 4, 'K'); img.rect(ox + 33 - s, y0 + 57, 11, 4, 'K');
  }
  // uniform shirt with a belly
  img.box(ox + 20, y0 + 21, 25, 25, 'a', 'K'); img.box(ox + 16, y0 + 29, 10, 14, 'a', 'K'); img.rect(ox + 19, y0 + 30, 8, 12, 'a'); img.rect(ox + 41, y0 + 22, 3, 22, 'n');
  img.rect(ox + 17, y0 + 43, 27, 3, 'K'); img.rect(ox + 22, y0 + 43, 4, 3, 'Y'); img.rect(ox + 26, y0 + 22, 3, 12, 'N'); img.rect(ox + 34, y0 + 26, 6, 4, 'Y'); img.rect(ox + 38, y0 + 21, 5, 2, 'Y');
  // tired face with bags under the eyes, moustache, cap
  const hx = ox + 22, hy = y0 + 3;
  img.box(hx, hy + 3, 18, 17, hurt ? 'W' : 'S'); img.rect(hx + 13, hy + 6, 4, 12, hurt ? 'L' : 's'); img.rect(hx + 1, hy + 17, 12, 2, hurt ? 'L' : 's');
  img.box(hx - 1, hy - 3, 20, 7, 'N', 'K'); img.rect(hx, hy + 2, 18, 1, 'Y'); img.rect(hx - 4, hy + 4, 11, 2, 'K'); img.rect(hx + 5, hy - 1, 4, 3, 'Y');
  img.rect(hx + 2, hy + 8, 4, 1, 's'); img.rect(hx + 8, hy + 8, 4, 1, 's'); img.rect(hx + 3, hy + 9, 2, 1, 'K'); img.rect(hx + 9, hy + 9, 2, 1, 'K'); img.rect(hx + 2, hy + 11, 3, 1, 's'); img.rect(hx + 8, hy + 11, 3, 1, 's');
  img.rect(hx - 1, hy + 10, 3, 3, hurt ? 'W' : 'S'); img.rect(hx + 1, hy + 13, 10, 3, 'x'); if (hurt || (zit && hap)) img.rect(hx + 3, hy + 16, 6, 2, 'K');
  const arm = (x1, y1) => { img.line(ox + 24, y0 + 26, ox + x1, y0 + y1, 'a', 4); img.rect(ox + x1 - 2, y0 + y1 - 2, 4, 4, 'S'); };
  if (mode === 'op') { arm(12, 14); img.box(ox + 4, y0 + 2, 13, 8, 'M', 'K'); img.rect(ox + 9, y0 + 9, 4, 4, 'x'); }
  else if (mode === 'neer') { arm(12, 44); img.box(ox + 5, 52, 14, 9, 'M', 'K'); img.rect(ox + 10, 47, 4, 5, 'x'); }
  else if (mode === 'pak') { arm(6, 26); img.rect(ox + 1, y0 + 22, 4, 2, 'S'); img.rect(ox + 1, y0 + 28, 4, 2, 'S'); }
  else if (zit) {   // the free sandwich
    arm(hap ? 16 : 12, hap ? 18 : 30);
    const bx = ox + (hap ? 9 : 5), by = y0 + (hap ? 13 : 25);
    img.rect(bx, by, 13, 3, 'B'); img.rect(bx + 1, by - 1, 11, 1, 'y'); img.rect(bx, by + 3, 13, 1, 'V'); img.rect(bx, by + 4, 13, 1, 'q'); img.rect(bx, by + 5, 13, 1, 'Y'); img.rect(bx, by + 6, 13, 3, 'B');
  } else if (hurt) { arm(10, 12); img.line(ox + 42, y0 + 26, ox + 54, y0 + 14, 'a', 4); img.rect(ox + 52, y0 + 11, 4, 4, 'S'); }
  else { arm(15, 38); if (step < 0) { img.px(ox + 14 - bob, 18, 'L'); img.px(ox + 12 - bob, 17, 'L'); img.px(ox + 10 - bob, 18, 'L'); } }
}

function makeDirk() {
  const fr = [{}, { bob: 1 }, { step: 0 }, { step: 1, bob: 1 }, { mode: 'op' }, { mode: 'neer' }, { mode: 'pak' }, { mode: 'zit' }, { mode: 'zit', hap: 1 }, { mode: 'hurt' }];
  const img = new Img(64 * fr.length, 64);
  fr.forEach((f, i) => { const e = new Img(64, 64); drawDirk(e, 0, f); img.blit(e, i * 64, 0); });
  img.save('sprites/dirk.png');
  // security tray sliding over the floor (32x16), with a laptop and a shoe
  const k = new Img(32, 16);
  k.box(0, 7, 32, 9, 'g', 'K'); k.rect(1, 8, 30, 1, 'l'); k.box(4, 2, 12, 6, 'l', 'K'); k.rect(6, 4, 8, 2, 'A'); k.rect(19, 4, 8, 4, 'x'); k.rect(24, 2, 3, 3, 'x');
  k.save('sprites/bak.png');
  const q = new Img(11, 13);
  q.box(0, 0, 11, 13, 'r', 'K'); q.rect(3, 3, 5, 4, 'Y'); q.rect(3, 9, 5, 1, 'Y');
  q.save('sprites/paspoort.png');
}

// ---------------------------------------------------------------------------
// THEME 13: HILVERSUM, DE NPO (boss: Arjen Luibach)
// ---------------------------------------------------------------------------
function makeNpoTiles() {
  const t = new Img(80, 16);
  // 0 shiny black studio floor with a tape mark   1 below
  t.rect(0, 0, 16, 16, 'k'); t.rect(0, 0, 16, 1, 'm'); t.rect(0, 1, 16, 1, 'G'); t.line(2, 7, 6, 3, 'G', 1); t.line(9, 13, 14, 8, 'G', 1); t.rect(0, 4, 2, 1, 'F');
  t.rect(16, 0, 16, 16, 'D'); for (let x = 16; x < 32; x += 4) t.rect(x, 0, 1, 16, 'k'); t.rect(16, 7, 16, 1, 'k');
  // 2 loudspeaker   3 flight case   4 lighting truss (one-way platform)
  t.box(32, 0, 16, 16, 'G', 'm'); t.disc(40, 5, 3, 'K'); t.disc(40, 5, 1, 'm'); t.disc(40, 11, 4, 'K'); t.disc(40, 11, 2, 'g'); t.px(45, 2, 'M');
  t.box(48, 0, 16, 16, 'n', 'K'); for (const [x, y] of [[48, 0], [61, 0], [48, 13], [61, 13]]) t.rect(x, y, 3, 3, 'l'); t.rect(49, 7, 14, 1, 'l'); t.rect(54, 6, 4, 3, 'L'); t.rect(52, 10, 8, 2, 'F');
  t.rect(64, 0, 16, 1, 'l'); t.rect(64, 6, 16, 1, 'm'); for (let x = 0; x < 16; x += 4) t.line(64 + x, x % 8 ? 5 : 1, 64 + x + 4, x % 8 ? 1 : 5, 'm', 1);
  t.save('tiles/npo.png');
}

function makeNpoFar() {
  const b = new Img(480, 270);
  b.rect(0, 0, 480, 270, 'N');
  for (let x = 0; x < 480; x += 12) { b.rect(x, 30, 5, 210, 'n'); b.rect(x + 10, 30, 2, 210, 'k'); }   // studio curtain
  // lights with beams
  b.rect(0, 0, 480, 32, 'k');
  for (let x = 24; x < 480; x += 60) {
    b.box(x, 22, 18, 12, 'D', 'K'); b.rect(x + 3, 34, 12, 3, 'Y');
    for (let y = 38; y < 150; y += 3) { const w = 6 + (y - 37) / 5; for (let k = -w + (y % 6 ? 2 : 0); k < w; k += 5) b.px(x + 9 + k, y, 'b'); }
  }
  // video wall
  for (const [x, t1, t2, c] of [[60, 'HERHALING', 'NR. 412', 'p'], [200, 'ZELFDE', 'GASTEN', 'O'], [340, 'NOG EEN', 'OMROEP!', 'p']]) {
    b.box(x, 62, 96, 44, 'K', 'l'); b.rect(x + 3, 65, 90, 38, c); b.textCentered(t1, x + 48, 72, 'W'); b.textCentered(t2, x + 48, 88, 'Y'); b.rect(x + 84, 67, 6, 4, 'F');
  }
  // rows of heads: the audience
  for (let r = 0; r < 3; r++) for (let x = (r % 2) * 9; x < 480; x += 18) { const y = 186 + r * 18; b.rect(x, y + 9, 16, 12, r % 2 ? 'k' : 'D'); b.disc(x + 8, y + 5, 5, r % 2 ? 'k' : 'D'); }
  b.rect(0, 238, 480, 32, 'k');
  b.save('backgrounds/npo_ver.png');
}

function makeNpoMid() {
  const b = new Img(480, 270);
  b.rect(60, 34, 1, 84, 'g'); b.rect(210, 34, 1, 84, 'g'); b.box(40, 118, 190, 22, 'F', 'K'); b.textCentered('UW BELASTINGGELD AAN HET WERK', 135, 125, 'W');
  // thirteen broadcasters, one corridor
  const deur = (x, n) => { b.box(x, 164, 32, 76, 'l', 'K'); b.rect(x + 2, 166, 28, 72, 'L'); b.rect(x + 25, 206, 3, 3, 'K'); b.box(x + 2, 172, 28, 19, 'n', 'K'); b.textCentered('OMR.', x + 16, 173, 'W'); b.textCentered(String(n), x + 16, 182, 'Y'); };
  deur(6, 11); deur(44, 12); deur(82, 13); b.box(120, 176, 50, 24, 'W', 'K'); b.textCentered('14 IN', 145, 179, 'M'); b.textCentered('DE MAAK', 145, 189, 'M');
  // studio camera
  b.line(296, 200, 282, 240, 'm', 3); b.line(296, 200, 310, 240, 'm', 3); b.rect(294, 198, 4, 42, 'm');
  b.box(274, 172, 44, 24, 'G', 'm'); b.box(262, 177, 13, 14, 'g', 'K'); b.rect(263, 179, 3, 10, 'A'); b.box(300, 164, 14, 9, 'G', 'm'); b.rect(279, 175, 2, 2, 'M'); b.text('NPO', 290, 180, 'W');
  // applause sign and the talk show table
  b.rect(398, 34, 1, 84, 'g'); b.box(356, 118, 86, 20, 'K', 'Y'); b.textCentered('LACHEN!', 399, 124, 'Y');
  b.rect(356, 206, 96, 5, 'x'); b.rect(356, 206, 96, 1, 'y'); b.rect(400, 211, 8, 27, 'g'); b.rect(388, 237, 32, 3, 'g');
  for (const x of [368, 396, 428]) { b.rect(x, 197, 5, 9, 'A'); b.rect(x, 201, 5, 5, 'W'); }
  for (const x of [344, 456]) { b.box(x, 204, 14, 4, 'P', 'K'); b.rect(x + 6, 208, 2, 31, 'g'); b.rect(x + 1, 238, 12, 2, 'g'); }
  b.save('backgrounds/npo_midden.png');
}

// Talk show guest (24x32) and cameraman (40x32), both facing LEFT: 0-3 walking, 4 flattened.
function makeNpoVolk() {
  const g = new Img(120, 32), c = new Img(200, 32);
  for (let f = 0; f < 4; f++) {
    const bob = f % 2;
    let ox = f * 24;
    for (const [lx, lift] of [[8, f === 1 ? 2 : 0], [13, f === 3 ? 2 : 0]]) { g.rect(ox + lx, 23, 4, 7 - lift, 'T'); g.rect(ox + lx - 1, 30 - lift, 6, 2, 'W'); }
    // turtleneck under a blazer, grey hair, round glasses, finger up, own book under the arm
    g.box(ox + 6, 13 + bob, 14, 12, 'f', 'K'); g.rect(ox + 9, 14 + bob, 4, 9, 'K'); g.rect(ox + 17, 14 + bob, 2, 10, 'X');
    g.box(ox + 7, 4 + bob, 11, 10, 'S', 'K'); g.rect(ox + 15, 6 + bob, 2, 7, 's'); g.rect(ox + 8, 2 + bob, 11, 3, 'l'); g.rect(ox + 15, 4 + bob, 4, 6, 'l');
    g.rect(ox + 8, 7 + bob, 3, 3, 'A'); g.rect(ox + 12, 7 + bob, 3, 3, 'A'); g.px(ox + 11, 8 + bob, 'M'); g.px(ox + 15, 8 + bob, 'M'); g.px(ox + 8, 8 + bob, 'K'); g.px(ox + 12, 8 + bob, 'K'); g.rect(ox + 8, 12 + bob, 4, 1 + bob, 'K');
    g.line(ox + 8, 17 + bob, ox + 3, 12 - bob * 3, 'f', 2); g.rect(ox + 1, 10 - bob * 3, 3, 4, 'S'); g.px(ox + 2, 9 - bob * 3, 'S'); g.box(ox + 17, 18 + bob, 6, 7, 'r', 'K'); g.rect(ox + 18, 20 + bob, 4, 1, 'Y');
    ox = f * 40;
    for (const [lx, lift] of [[25, f === 1 ? 2 : 0], [31, f === 3 ? 2 : 0]]) { c.rect(ox + lx, 23, 4, 7 - lift, 'T'); c.rect(ox + lx - 1, 30 - lift, 6, 2, 'W'); }
    c.box(ox + 22, 13 + bob, 15, 12, 'g', 'K'); c.rect(ox + 33, 14 + bob, 3, 10, 'G'); c.box(ox + 24, 3 + bob, 11, 11, 'S', 'K'); c.rect(ox + 24, 2 + bob, 11, 4, 'y'); c.rect(ox + 32, 5 + bob, 3, 6, 'y'); c.rect(ox + 33, 7 + bob, 3, 4, 'K'); c.rect(ox + 25, 1 + bob, 9, 1, 'K'); c.rect(ox + 25, 11 + bob, 5, 2, 'y');
    c.box(ox + 7, 8 + bob, 19, 12, 'l', 'K'); c.box(ox + 0, 10 + bob, 8, 9, 'g', 'K'); c.rect(ox + 1, 11 + bob, 2, 7, 'A'); c.rect(ox + 9, 10 + bob, 2, 2, bob ? 'M' : 'u'); c.rect(ox + 13, 12 + bob, 9, 4, 'F'); c.rect(ox + 11, 5 + bob, 9, 3, 'K'); c.rect(ox + 18, 19 + bob, 4, 4, 'S');
  }
  g.rect(96 + 3, 28, 18, 3, 'K'); g.rect(96 + 4, 29, 16, 1, 'f'); g.rect(96 + 4, 25, 8, 3, 'S'); g.rect(96 + 3, 23, 9, 2, 'l'); g.box(96 + 14, 24, 7, 5, 'r', 'K');
  c.rect(160 + 14, 28, 24, 3, 'K'); c.rect(160 + 26, 25, 8, 3, 'S'); c.box(160 + 8, 22, 15, 8, 'l', 'K'); c.px(160 + 12, 20, 'Y');
  g.save('sprites/gast.png'); c.save('sprites/cameraman.png');
  // a piece of scenery as a wall (3 frames of 16x64)
  const d = new Img(48, 64);
  for (let f = 0; f < 3; f++) {
    const ox = f * 16;
    d.box(ox, 0, 16, 64, 'F', 'K'); d.rect(ox + 2, 2, 12, 60, f === 2 ? 'r' : 'M'); d.box(ox + 2, 8, 12, 12, 'W', 'K'); d.rect(ox + 4, 11, 8, 1, 'K'); d.rect(ox + 4, 14, 8, 1, 'K'); d.rect(ox + 4, 17, 5, 1, 'K');
    for (let y = 26; y < 60; y += 8) d.rect(ox + 4, y, 8, 2, 'Y');
    if (f) { d.line(ox + 2, 24, ox + 12, 40, 'K', 1); d.line(ox + 12, 40, ox + 4, 56, 'K', 1); }
    if (f === 2) { d.line(ox + 13, 4, ox + 5, 30, 'K', 1); d.rect(ox + 6, 44, 5, 5, 'K'); }
  }
  d.save('sprites/decorstuk.png');
}

// Arjen Luibach (80x64, faces LEFT): satirist in a neat suit behind his desk, a screen beside his head. A parody.
// Frames: 0-1 talking, 2-3 explaining, 4 waiting for the laugh, 5 throwing, 6-7 the joke fell flat, 8 hurt.
function drawArjen(img, ox, { bob = 0, mode = 'praat', tik = 0 }) {
  const y0 = bob, hurt = mode === 'hurt', flop = mode === 'flop';
  if (!hurt) {   // the screen
    img.rect(ox + 64, 34, 2, 28, 'm'); img.box(ox + 50, 4, 29, 30, 'K', 'l'); img.rect(ox + 52, 6, 25, 26, flop ? 'D' : mode === 'uitleg' ? 'A' : 'n');
    if (flop) { for (let k = 0; k < 5; k++) img.px(ox + 56 + k * 4, 18 + ((k + tik) % 2), 'W'); }
    else if (mode === 'uitleg') { img.line(ox + 55, 28, ox + 62, 20 - tik * 3, 'M', 2); img.line(ox + 62, 20 - tik * 3, ox + 68, 24, 'M', 2); img.line(ox + 68, 24, ox + 74, 10, 'M', 2); }
    else { img.disc(ox + 64, 18, 7, 'Y'); img.px(ox + 61, 16, 'K'); img.px(ox + 66, 16, 'K'); img.rect(ox + 61, 20, 7, 1, 'K'); }
  }
  img.rect(ox + 27, y0 + 43, 6, 15, 'T'); img.rect(ox + 35, y0 + 43, 6, 15, 'T'); img.rect(ox + 24, y0 + 56, 10, 4, 'x'); img.rect(ox + 35, y0 + 56, 9, 4, 'x');
  img.box(ox + 22, y0 + 21, 22, 24, 'T', 'K'); img.rect(ox + 40, y0 + 22, 3, 22, 't'); img.rect(ox + 28, y0 + 22, 7, 13, 'W'); img.rect(ox + 30, y0 + 23, 2, 12, 'K');
  const hx = ox + 24, hy = y0 + 2;
  img.box(hx, hy + 2, 16, 18, hurt ? 'W' : 'S'); img.rect(hx + 12, hy + 5, 3, 13, hurt ? 'L' : 's');
  img.rect(hx - 1, hy - 1, 18, 5, 'w'); img.rect(hx + 11, hy + 3, 6, 7, 'w'); img.rect(hx - 1, hy + 3, 5, 2, 'w'); img.line(hx + 5, hy - 1, hx + 8, hy + 2, 'y', 1);   // side parting
  img.rect(hx + 2, hy + 8, 2, 2, 'K'); img.rect(hx + 7, hy + 8, 2, 2, 'K'); img.rect(hx + 1, hy + (flop ? 5 : 6), 4, 1, 'x'); img.rect(hx + 6, hy + (mode === 'grap' ? 4 : 6), 4, 1, 'x'); img.rect(hx - 1, hy + 10, 2, 3, hurt ? 'W' : 'S');
  if (mode === 'grap') img.box(hx + 1, hy + 14, 9, 4, 'W', 'K');
  else if (flop) { img.rect(hx + 2, hy + 15, 6, 1, 'K'); img.px(hx + 8, hy + 14, 'K'); img.px(hx + 14, hy + 4 + tik * 2, 'A'); img.px(hx - 3, hy + 6 + tik * 3, 'A'); }
  else img.rect(hx + 2, hy + 14, 6, hurt ? 4 : 1 + bob, 'K');
  const arm = (x1, y1) => { img.line(ox + 26, y0 + 26, ox + x1, y0 + y1, 'T', 4); img.rect(ox + x1 - 2, y0 + y1 - 2, 4, 4, 'S'); };
  if (hurt) { arm(12, 12); img.line(ox + 42, y0 + 26, ox + 54, y0 + 14, 'T', 4); img.rect(ox + 52, y0 + 11, 4, 4, 'S'); return; }
  if (mode === 'uitleg') { img.line(ox + 42, y0 + 26, ox + 50, y0 + 18, 'T', 4); img.rect(ox + 48, y0 + 14, 4, 4, 'S'); arm(18, 34); }
  else if (mode === 'gooi') { arm(10, 18); img.box(ox + 2, y0 + 9, 10, 11, 'W', 'K'); img.rect(ox + 4, y0 + 12, 6, 1, 'm'); img.rect(ox + 4, y0 + 14, 6, 1, 'm'); img.line(ox + 4, y0 + 17, ox + 9, y0 + 16, 'n', 1); }
  else if (mode === 'grap') { arm(10, 30); img.line(ox + 42, y0 + 26, ox + 50, y0 + 34, 'T', 4); }
  else arm(17, 35);
  // the desk
  img.box(ox + 2, 38, 24, 5, 'L', 'K'); img.box(ox + 3, 43, 22, 19, 'F', 'K'); img.box(ox + 7, 47, 14, 10, 'A', 'K'); img.rect(ox + 11, 50, 6, 4, 'W'); img.line(ox + 13, 46, ox + 10, 44, 'K', 1); img.line(ox + 14, 46, ox + 17, 44, 'K', 1);   // a TV (reads the same when mirrored) img.rect(ox + 6, 34, 3, 4, 'A');
  if (flop) { img.box(ox + 12, 34 - tik, 9, 5, 'W', 'm'); img.box(ox + 10, 35 + tik, 9, 4, 'W', 'm'); }
}

function makeArjen() {
  const fr = [{}, { bob: 1 }, { mode: 'uitleg' }, { mode: 'uitleg', tik: 1 }, { mode: 'grap' }, { mode: 'gooi' }, { mode: 'flop' }, { mode: 'flop', tik: 1 }, { mode: 'hurt' }];
  const img = new Img(80 * fr.length, 64);
  fr.forEach((f, i) => { const e = new Img(80, 64); drawArjen(e, 0, f); img.blit(e, i * 80, 0); });
  img.save('sprites/arjen.png');
  // three pictures that fly off his screen (22x18)
  const b = new Img(66, 18);
  [['n', 'M'], ['O', 'Y'], ['r', 'W']].forEach(([bg, c], i) => {
    const x = i * 22;
    b.box(x, 0, 22, 18, 'K', 'W'); b.rect(x + 2, 2, 18, 14, bg);
    if (i === 0) { b.line(x + 4, 13, x + 9, 8, c, 2); b.line(x + 9, 8, x + 17, 4, c, 2); }
    if (i === 1) { b.disc(x + 11, 9, 5, c); b.rect(x + 11, 4, 5, 5, 'F'); }
    if (i === 2) b.text('?!', x + 6, 5, c);
  });
  b.save('sprites/beeld.png');
  const q = new Img(11, 13);
  q.box(0, 0, 11, 13, 'W', 'K'); q.rect(2, 2, 7, 1, 'M'); for (const y of [5, 7, 9]) q.rect(2, y, 6, 1, 'm'); q.line(5, 11, 9, 10, 'n', 1);
  q.save('sprites/petitie.png');
}


console.log('Reaguurder art:');
makeOpa();
makeSnor();
makeAmazone();
makeOma();
makeTiles();
makeProps();
makeParticles();
makeKrantenkop();
makeBreaking();
makeComputer();
makeWerkbank();
makePicknick();
makeKnuffelboom();
makePowerups();
makeClickbait();
makeBetaalmuur();
makeLiveblog();
makeOpiniestuk();
makeFactchecker();
makeScootmobiel();
makeTerreinwagen();
makeBakfiets();
makeKarretje();
makeModerator();
makeAtticFar();
makeAtticMid();
makeDorpTiles();
makeDorpFar();
makeDorpMid();
makeKlimaatpaus();
makeWeilandTiles();
makeWeilandFar();
makeWeilandMid();
makeStientje();
makeBinnenhofTiles();
makeBinnenhofFar();
makeBinnenhofMid();
makeJetset();
makeBrusselTiles();
makeBrusselFar();
makeBrusselMid();
makeBrussel();
makeBosTiles();
makeBosFar();
makeBosMid();
makeNaturist();
makeHond();
makeUitgang();
makeDavosTiles();
makeDavosFar();
makeDavosMid();
makeKlaus();
makeAiTiles();
makeAiFar();
makeAiMid();
makeGpt();
makeNavoTiles();
makeNavoFar();
makeNavoMid();
makeMark();
makeLockdownTiles();
makeLockdownFar();
makeLockdownMid();
makeWappie();
makeBoa();
makeZendmast();
makeWcMuur();
makeHugo();
makeNsTiles();
makeNsFar();
makeNsMid();
makeConducteur();
makeKoffer();
makePoortje();
makeWouter();
makeSchipholTiles();
makeSchipholFar();
makeSchipholMid();
makeToerist();
makeScanpoort();
makeDirk();
makeNpoTiles();
makeNpoFar();
makeNpoMid();
makeNpoVolk();
makeArjen();
makeFont();
makeHudIcon();
makeTouchButtons();
makeAppIcon();
makePaletteFiles();
