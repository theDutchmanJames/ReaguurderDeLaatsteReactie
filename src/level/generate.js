import { CHUNKS } from './chunks.js';
import { POWERUPS, BOSS } from '../config.js';

const POWER_TYPES = ['banhammer', 'aluhoedje', 'koffie', 'pil', 'eerste', 'scoot'];
export function randomPowerup(rng) {
  const total = POWER_TYPES.reduce((n, t) => n + POWERUPS[t].kans, 0);
  let r = rng.frac() * total;
  for (const t of POWER_TYPES) if ((r -= POWERUPS[t].kans) < 0) return t;
  return 'pil';
}

export const FLOOR_ROW = 15;   // floor top at y = 240
const CHUNK_ROWS = 6;
const START_COLS = 12;         // empty run-up at the start
const GAP_COLS = 2;            // empty space between pieces
const END_COLS = 16;           // space for the computer at the end

// Check the pieces once, so a typo in chunks.js gives a clear message.
for (const c of CHUNKS) {
  if (c.rows.length !== CHUNK_ROWS) throw new Error(`Level piece "${c.naam}" needs ${CHUNK_ROWS} rows`);
  const w = c.rows[0].length;
  if (c.rows.some((r) => r.length !== w)) throw new Error(`Level piece "${c.naam}": all rows must be equally long`);
  if (/[^.BS=knlpcwbof]/.test(c.rows.join(''))) throw new Error(`Level piece "${c.naam}" has an unknown character`);
}

// Builds a level description: where every block, enemy and prop goes.
// rng is a Phaser.Math.RandomDataGenerator, so a seed gives the same level.
export function generateLevel(rng, ronde, opts = {}) {
  const maxDiff = Math.min(3, ronde);
  const count = Math.min(12, 5 + ronde);
  const pool = CHUNKS.filter((c) => c.moeilijk <= maxDiff);

  // pick pieces: use every available piece before any piece repeats
  const picked = [];
  let bag = [];
  for (let i = 0; i < count; i++) {
    if (!bag.length) bag = rng.shuffle(pool.slice());
    const c = bag.pop();
    picked.push({ c, key: c.moeilijk + rng.frac() * 1.6 });
  }
  picked.sort((a, b) => a.key - b.key); // easier pieces first-ish
  // after sorting, avoid the same piece twice in a row where possible
  for (let i = 1; i < picked.length; i++) {
    if (picked[i].c !== picked[i - 1].c) continue;
    const j = picked.findIndex((p, k) => k > i && p.c !== picked[i].c);
    if (j > 0) [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  // bosses: [{ startCol, cols, type }] in the order Opa meets them
  const level = { blocks: [], platforms: [], enemies: [], vijanden: [], muren: [], stacks: [], lego: [], powerups: [], naturisten: [], masten: [], banden: [], pieces: [], cols: 0, endCol: 0, bosses: [] };

  // The moderator: random rounds, random place (between any two pieces, or right before the end)
  // (never in the naturist forest: that level is a chase)
  const hasBoss = !opts.chase && (opts.boss ?? rng.frac() < BOSS.kans);
  const bossAt = hasBoss ? 1 + Math.floor(rng.frac() * picked.length) : -1;
  const addArena = (type) => {
    level.bosses.push({ startCol: col, cols: BOSS.arenaCols, type });
    level.pieces.push(`*** ${type.toUpperCase()} ***`);
    col += BOSS.arenaCols + GAP_COLS;
  };

  let col = START_COLS;
  for (const [i, { c }] of picked.entries()) {
    if (i === bossAt) addArena('moderator');
    level.pieces.push(c.naam);
    c.rows.forEach((row, r) => {
      const tileRow = FLOOR_ROW - CHUNK_ROWS + r;
      [...row].forEach((ch, i) => {
        const x = col + i;
        if (ch === 'B') level.blocks.push({ col: x, row: tileRow, frame: 2 });
        if (ch === 'S') level.blocks.push({ col: x, row: tileRow, frame: 3 });
        if (ch === '=') level.platforms.push({ col: x, row: tileRow });
        // the naturist forest: every enemy spot is a naturist, no paywalls or newspaper stacks
        if (opts.chase) {
          if ('kcbof'.includes(ch)) level.naturisten.push({ col: x, row: tileRow });
          if ('kcbofwn'.includes(ch)) return;
        }
        // a theme can have its own enemies (they also replace half of the newspapers)
        if (opts.soorten?.[ch] && !(ch === 'k' && rng.frac() < 0.5)) {
          level.vijanden.push({ col: x, row: tileRow, type: opts.soorten[ch] });
          return;
        }
        if (ch === 'k') level.enemies.push({ col: x, row: tileRow });
        if (ch === 'c') level.vijanden.push({ col: x, row: tileRow, type: 'clickbait' });
        if (ch === 'b') level.vijanden.push({ col: x, row: tileRow, type: 'liveblog' });
        if (ch === 'o') level.vijanden.push({ col: x, row: tileRow, type: 'opiniestuk' });
        if (ch === 'f') level.vijanden.push({ col: x, row: tileRow, type: 'factchecker' });
        if (ch === 'w') level.muren.push({ col: x, row: tileRow });
        if (ch === 'n') level.stacks.push({ col: x, row: tileRow });
        if (ch === 'l') level.lego.push({ col: x, row: tileRow });
        if (ch === 'p' && rng.frac() < POWERUPS.spotChance) level.powerups.push({ col: x, row: tileRow, type: randomPowerup(rng) });
      });
    });
    col += c.rows[0].length + GAP_COLS;
    if (opts.lockdown && i % 2 === 0) level.masten.push({ col: col - 1 });   // a 5G mast in the gap
  }
  if (bossAt === picked.length) addArena('moderator');
  // conveyor belts: on stretches of floor without anything solid on it
  if (opts.banden) {
    const vol = new Set([...level.blocks.filter((b) => b.row === FLOOR_ROW - 1), ...level.muren].map((b) => b.col));
    for (const a of level.bosses) for (let c = a.startCol - 1; c <= a.startCol + a.cols; c++) vol.add(c);
    let begin = START_COLS - 2;
    for (let c = begin; c <= col; c++) {
      if (c < col && !vol.has(c) && c - begin < 14) continue;
      const cols = c - begin;
      if (cols >= 5 && rng.frac() < opts.bandKans) level.banden.push({ col: begin, cols, dir: rng.frac() < 0.6 ? -1 : 1 });
      begin = c + 1;
    }
  }
  // the theme's own boss always waits at the end, just before the computer
  if (opts.themaBaas) addArena(opts.themaBaas);
  level.endCol = col + 7;
  level.cols = col + END_COLS;
  return level;
}
