// Shared constants. Tweak the numbers here to change how the game feels.

export const WIDTH = 480;
export const HEIGHT = 270;
export const TILE = 16;

// Colours (match assets/palette.png)
export const COLORS = {
  pink: 0xff2ea0,
  pinkDark: 0xc4137a,
  pinkLight: 0xff8ccc,
  black: 0x000000,
  grey: 0x333333,
  greyLight: 0xbdbdbd,
  white: 0xffffff,
  red: 0xe5533d,
};

// Must match CHARS in tools/font.mjs
export const FONT_CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.,:-'%/()+#@&*";

// Player names, texts and weapons per character: see src/spelers.js

export const OPA = {
  speed: 110,          // walking speed (px/s)
  accelGround: 0.35,   // how snappy walking is on the ground (0..1)
  accelAir: 0.15,      // ... and in the air
  jump: 330,           // jump strength
  gravity: 900,
  coyoteMs: 100,       // can still jump this long after walking off an edge
  jumpBufferMs: 120,   // jump pressed slightly early still counts
  attackCooldownMs: 330,
};

// Blood pressure is Opa's health. Higher = worse.
export const BLOEDDRUK = {
  start: 120,
  max: 200,          // at this point: game over
  min: 80,
};

// Opa calms down by himself if nothing annoys him for a while.
export const KALMEREN = {
  afterMs: 4000,      // quiet time before calming starts
  perSecond: 3,       // blood pressure drop per second (down to the start value)
};

export const VIJANDEN = {
  krantenkop: {
    speed: 34,          // walking speed
    damage: 15,         // blood pressure added on contact
    wakeDistance: 260,  // starts walking when Opa is this close
    hop: 230,           // hop strength to get over boxes
  },
  breaking: {
    speed: 230,
    damage: 20,
    warnMs: 1000,       // warning shown this long before it arrives
    everyMinMs: 7000,   // time between BREAKING news
    everyMaxMs: 12000,
    firstAfterMs: 6000,
  },
  naturist: {           // the naturist forest: they don't attack, they just want to chat
    speed: 40,          // the ones waiting in the forest
    chaseSpeed: 88,     // the ones running after Opa (Opa walks 110)
    damage: 10,
    wakeDistance: 240,
    hop: 230,
    spawnEveryMs: 2600, // a new one comes running from behind this often
    max: 5,             // at most this many chasers at once
  },
  wappie: { speed: 42, damage: 12, wakeDistance: 250, hop: 230, wildFactor: 1.9, hoedKans: 0.15 },   // wild = near a 5G mast; hoedKans = drops his tin-foil hat
  boa: { speed: 30, damage: 15, wakeDistance: 240, hop: 230, turnMs: 700 },                          // turnMs = how slowly he turns around
  conducteur: { speed: 34, damage: 15, wakeDistance: 260, hop: 230, fluitAfstand: 130, fluitMs: 550, renSpeed: 150, renMs: 750, rustMs: 2200 },   // whistles, then charges
  koffer: { speed: 95, damage: 12, wakeDistance: 300 },                                              // runaway suitcase
  toerist: { speed: 32, damage: 12, wakeDistance: 250, turnMs: 900 },     // his backpack blocks hits from behind
  gast: { speed: 46, damage: 12, wakeDistance: 250 },                     // talk show guest: sometimes an identical one shows up
  cameraman: { speed: 30, damage: 15, wakeDistance: 240, turnMs: 700 },   // the camera blocks hits from the front
  band: { duw: 62, kans: 0.55 },                                          // conveyor belts: how hard they push, how often they appear
  zendmast: { hp: 3, bereik: 110 },                                                                  // bereik = how near drives the wappies wild
  avondklok: { eersteMs: 15000, elkeMs: 28000, duurMs: 7000 },                                       // curfew: the lights go out
  clickbait: {          // looks like a prize, bites when you get close
    damage: 15, revealDistance: 56, hop: 190, hopSpeed: 85, hopEveryMs: 900,
  },
  betaalmuur: { hp: 3 },               // paywall: hits to break it (banhammer counts double)
  liveblog: {           // laptop that sends out little UPDATE papers
    damage: 10, hp: 2, wakeDistance: 240, everyMs: 2800, maxUpdates: 3,
  },
  opiniestuk: {         // fat, slow column: hits hard, takes 4 hits
    speed: 20, damage: 25, hp: 4, wakeDistance: 240, hop: 230,
  },
  factchecker: {        // blocks hits from the front, except while checking
    speed: 38, damage: 15, wakeDistance: 240, hop: 230, walkMs: 2200, checkMs: 1300,
  },
  stompBounce: 230,     // Opa bounces up after stomping a newspaper
};

// Rage meter ("woede") and CAPS LOCK MODE.
export const WOEDE = {
  max: 100,
  perKill: { krantenkop: 20, breaking: 25, stapel: 10 },
  perHurt: 5,             // getting hurt makes Opa angrier too
  drainAfterMs: 5000,     // meter starts draining after this long without action...
  drainPerSecond: 2,      // ...at this speed (a FULL meter never drains)
  capsMs: 8000,           // how long CAPS LOCK MODE lasts
  // in CAPS LOCK MODE every tap on Z or X fires a comment: the faster you tap, the more
  idleFireMs: 800,        // without tapping, one comment still slips out every ... ms
  commentSpeed: 150,      // how fast the comments fly (lower = easier to read)
  commentLifeMs: 4500,    // comments disappear after this long
  relief: 20,             // blood pressure drop afterwards ("DAT LUCHT OP!")
};

// Power-ups. 'kans' = how likely each type is at a power-up spot.
export const POWERUPS = {
  spotChance: 0.7,          // chance that a 'p' spot in a level piece gets a power-up
  dropChance: 0.1,          // chance a beaten newspaper drops a meatball
  banhammer: { kans: 20, ms: 25000 },
  aluhoedje: { kans: 20, hits: 3 },
  koffie: { kans: 25, ms: 12000, speed: 1.5, jump: 1.12 },
  pil: { kans: 35, minder: 40 },   // oma's gehaktballetje: blood pressure -40
  eerste: { kans: 12, ms: 15000 },              // EERSTE!: everything you beat counts double
  scoot: { kans: 10, ms: 9000, speed: 1.8 },    // scootmobiel: ride over everything
};

// Boss: De Moderator. Shows up at random: any round, anywhere in the level.
export const BOSS = {
  kans: 0.4,            // chance per round that the moderator shows up
  arenaCols: 30,        // arena width in tiles (30 = exactly one screen)
  hp: 10,               // hits needed (banhammer counts double)...
  hpPerRonde: 1.5,      // ...plus this much extra per round
  contactDamage: 20,
  waveDamage: 15,
  cardDamage: 10,
  rollSpeed: 150,
  invulnMs: 350,        // after a hit he can't be hit again for this long
  bonus: 150,           // extra duimpjes for beating a boss
  // Frans de Klimaatpaus' wind turbines
  windMs: 4000,         // how long a turbine keeps blowing
  windRange: 170,       // how far its wind reaches (pixels)
  // Stikstof-Stientje's red nitrogen zones
  zoneWarnMs: 900,      // the zone flashes this long before it hurts
  zoneMs: 3500,         // then it stays dangerous this long
  zoneDamage: 12,
  slagboomMs: 3000,     // Klaus van Davos' boom barriers stay down this long
  windForce: 80,        // how hard it pushes Opa (his walking speed is 110, so he can still walk against it)
};

// TEMPO setting in the start menu: how fast enemies and their attacks are.
// (Opa / SNOR himself always moves at normal speed.)
export const TEMPOS = [
  { naam: 'NORMAAL', factor: 1 },
  { naam: 'RUSTIG', factor: 0.75 },
  { naam: 'SLAKKENGANG', factor: 0.55 },
];

// Opa-modus: the easy mode (switch it on in the start menu).
// Each number multiplies the normal value.
export const OPA_MODUS = {
  damage: 0.5,             // everything hurts half as much
  enemySpeed: 0.75,        // newspapers walk slower
  breakingInterval: 1.6,   // BREAKING news less often
  bossHp: 0.6,             // the moderator gives up sooner
  calm: 2,                 // Opa calms down twice as fast
  rage: 1.5,               // rage meter fills faster
};

// The multipliers that apply right now (all 1 when Opa-modus is off).
export function moeilijkheid(registry) {
  if (!registry.get('opaModus')) return { damage: 1, enemySpeed: 1, breakingInterval: 1, bossHp: 1, calm: 1, rage: 1 };
  return OPA_MODUS;
}
