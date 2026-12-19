import { TILE, WIDTH, HEIGHT, COLORS, BLOEDDRUK, VIJANDEN, WOEDE, POWERUPS, BOSS, moeilijkheid } from '../config.js';
import { nieuwRecord, bewaar } from '../opslag.js';
import { Moderator } from '../objects/Moderator.js';
import { Klimaatpaus } from '../objects/Klimaatpaus.js';
import { Stientje } from '../objects/Stientje.js';
import { Jetset } from '../objects/Jetset.js';
import { Brussel } from '../objects/Brussel.js';
import { Klaus } from '../objects/Klaus.js';
import { KletsGPT } from '../objects/KletsGPT.js';
import { Mark } from '../objects/Mark.js';
import { Hugo } from '../objects/Hugo.js';
import { Wappie } from '../objects/Wappie.js';
import { Boa } from '../objects/Boa.js';
import { Wouter } from '../objects/Wouter.js';
import { Conducteur } from '../objects/Conducteur.js';
import { Koffer } from '../objects/Koffer.js';
import { Loper } from '../objects/Loper.js';
import { Dirk } from '../objects/Dirk.js';
import { Arjen } from '../objects/Arjen.js';
import { Naturist } from '../objects/Naturist.js';
import { Deepfake } from '../objects/Deepfake.js';
import { Regeltje } from '../objects/Regeltje.js';
import { themeVoorRonde } from '../themes.js';
import { geluid } from '../geluid.js';
import { THEMA_TOONSOORT } from '../muziek.js';
import { spelerVan, kies } from '../spelers.js';

const BAAS_KLASSEN = { moderator: Moderator, klimaatpaus: Klimaatpaus, stikstof: Stientje, jetset: Jetset, brussel: Brussel, klaus: Klaus, kletsgpt: KletsGPT, mark: Mark, hugo: Hugo, wouter: Wouter, dirk: Dirk, arjen: Arjen };
const SHOT_TEKSTEN = { banwave: 'GEBAND?! IK?!', waarschuwing: 'GELE KAART?!', akkoord: 'KLIMAATAKKOORD?!', formulier: 'VERGUNNING GEWEIGERD?!', boek: 'AAN DE SLAG?!', envelop: 'BLAUWE ENVELOP?!', richtlijn: 'NOG EEN RICHTLIJN?!', krekelburger: 'KREKELS?! IK WIL EEN KROKET!', flyer: 'NIETS BEZITTEN?!', captcha: 'IK BEN GEEN ROBOT!', nokia: 'HELAAS GEWIST?!', rekening: '5 PROCENT?!', mondkapje: 'MONDKAPJE?!', kofferkar: 'ZELF OPZIJ!', boete: 'EEN BOETE?!', blad: 'BLAADJES?!', bak: 'MIJN SCHENEN!', paspoort: 'DAT IS MIJN PASPOORT NIET!', beeld: 'IK SNAP HET AL!', petitie: 'IK TEKEN NIKS!' };
// KLETS-GPT's hallucinated newspapers
const HALLUCINATIES = ['OPA IS EIGENLIJK EEN KOELKAST', 'BRUSSEL BESTAAT NIET', 'DE MAAN IS VAN KAAS, BEVESTIGT ONDERZOEK', 'NEDERLAND WINT HET WK 1974 ALSNOG', 'KROKETTEN GROEIEN AAN BOMEN', 'OMA IS GEBOREN IN 2031'];
// the naturist forest: what the player says (a character can bring its own lines, see spelers.js)
const NATURIST_AU = ['DOE IN GODSNAAM EEN BROEK AAN!', 'IK HEB DIT NOOIT GEZIEN!', 'MIJN OGEN!'];
const NATURIST_WEG = ['WEG JIJ!', 'KLEED JE AAN!', 'OPGEHOEPELD!'];
import { Pickup } from '../objects/Pickup.js';
import { CAPS_WOORDEN } from '../woorden.js';
import { Opa } from '../objects/Opa.js';
import { Krantenkop } from '../objects/Krantenkop.js';
import { Clickbait } from '../objects/Clickbait.js';
import { Liveblog } from '../objects/Liveblog.js';
import { Opiniestuk } from '../objects/Opiniestuk.js';
import { Factchecker } from '../objects/Factchecker.js';
import { Breaking } from '../objects/Breaking.js';
import { Controls } from '../controls.js';
import { popText, SpeechBubble, makeLabel } from '../text.js';
import { generateLevel, FLOOR_ROW } from '../level/generate.js';

const SCHELDWOORDEN = ['OPHEF!', 'WEG ERMEE!', 'TSJA.', 'NEPNIEUWS!', 'BELACHELIJK!', 'SCHANDE!', 'KLAAR MEE!'];
const GERAAKT = ['#@%&!', 'ROT OP, KRANT!', 'GEEN COMMENTAAR!', 'AU!'];
const BREAKING_AU = ['AU! MIJN KNIE!', 'NIET WEER!', '#@%&!'];
const BREAKING_MEP = ['OUD NIEUWS!', 'WEG ERMEE!', 'KLAAR MEE!'];
// WEGGEJORIST is listed several times so Opa shouts it most often
const BAN_WOORDEN = ['WEGGEJORIST!', 'WEGGEJORIST!', 'WEGGEJORIST!', 'WEGGEJORIST!', 'GEBAND!', 'BAN!', 'VERBANNEN!', 'DOEI!'];

// Opa's head moves up/down by this much in some animation frames (see make-art.mjs)
const OVERREDEN = ['OVERREDEN!', 'TOET TOET!', 'OPZIJ!', 'PLAATS MAKEN!'];
// the default vehicle of the scootmobiel power-up (a character can bring its own)
const SCOOTMOBIEL = { key: 'scootmobiel', anim: 'scoot', lift: 0, dx: -2, tekst: 'UIT DE WEG!', op: 'ACCU LEEG...', woorden: OVERREDEN, geluid: 'toet' };
const BETAAL_NEE = ['IK BETAAL NIET!', '4,99 EURO?!', 'NEE!', 'ABONNEMENT?!'];
const HEAD_DY = { 1: 1, 3: -1, 5: -1, 6: -1, 13: 1, 15: 1 };

// What the player says when you press down: see src/spelers.js (bukken)

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    // --- round & random level ---
    if (!this.registry.has('ronde')) this.registry.set('ronde', 1);
    if (!this.registry.has('duimpjes')) this.registry.set('duimpjes', 0);
    const ronde = this.ronde = this.registry.get('ronde');
    this.mod = moeilijkheid(this.registry);
    this.tempo = this.registry.get('tempo') ?? 1;   // TEMPO setting: < 1 = slower enemies and attacks
    this.speedScale = Math.min(1.5, 1 + 0.08 * (ronde - 1)) * this.mod.enemySpeed * this.tempo;
    // ?seed=something in the address gives the same levels every time (handy for testing)
    const seedParam = new URLSearchParams(location.search).get('seed');
    const seed = seedParam ? `${seedParam}-${ronde}` : `${Date.now()}-${Math.random()}`;
    // ?boss=1 forces the moderator into every level, ?boss=0 turns him off (testing)
    const bossParam = new URLSearchParams(location.search).get('boss');
    const theme = this.theme = themeVoorRonde(ronde);
    this.registry.set('thema', theme.naam);
    if (ronde > 1) bewaar('verder', ronde);     // for VERDER SPELEN on the start screen
    const opts = bossParam === null ? {} : { boss: bossParam === '1' };
    opts.themaBaas = theme.baas;
    if (theme.chase) opts.chase = true;
    if (theme.lockdown) opts.lockdown = true;
    if (theme.soorten) opts.soorten = theme.soorten;
    if (theme.banden) { opts.banden = true; opts.bandKans = VIJANDEN.band.kans; }
    const level = this.level = generateLevel(new Phaser.Math.RandomDataGenerator([seed]), ronde, opts);
    const worldW = level.cols * TILE;

    this.physics.world.setBounds(0, -200, worldW, HEIGHT + 400);
    this.registry.set('bloeddruk', BLOEDDRUK.start);
    this.registry.set('gameOver', false);
    this.registry.set('levelDone', null);
    this.registry.set('kranten', 0);
    this.registry.set('woede', 0);
    this.registry.set('caps', false);
    this.lastWoede = 0;
    this.capsUntil = 0;
    this.comments = [];
    this.levelDone = false;
    this.bossState = 'none';   // 'fighting' while a boss is on screen
    this.nextBoss = 0;         // index into level.bosses
    this.windmolens = [];
    this.zones = [];
    // the scene object is reused for every round: forget the previous round's boss
    this.boss = null;
    this.bossShots = null;
    this.arenaWalls = null;
    this.modBubble = null;
    this.arena = null;
    this.tape = [];
    this.bossBonus = 0;
    this.finale = false;
    this.registry.set('boss', null);
    this.startTime = this.time.now;

    geluid.muziek(theme.muziek ?? 'level', { toonsoort: THEMA_TOONSOORT[theme.key] ?? 0 });
    this.events.once('shutdown', () => geluid.stopMuziek());
    for (const b of level.bosses) geluid.laad(BAAS_KLASSEN[b.type].MUZIEK);   // a boss with his own song: load it now
    geluid.laad(themeVoorRonde(ronde + 1).muziek);   // and the next level's song

    // --- backgrounds (parallax) ---
    this.bgFar = this.add.tileSprite(0, 0, WIDTH, HEIGHT, theme.ver).setOrigin(0).setScrollFactor(0);
    this.bgMid = this.add.tileSprite(0, 0, WIDTH, HEIGHT, theme.midden).setOrigin(0).setScrollFactor(0);

    // --- solid ground & boxes ---
    this.solids = this.physics.add.staticGroup();
    for (let c = 0; c < level.cols; c++) {
      this.add.image(c * TILE, FLOOR_ROW * TILE, theme.tiles, 0).setOrigin(0);
      this.add.image(c * TILE, (FLOOR_ROW + 1) * TILE, theme.tiles, 1).setOrigin(0);
    }
    const floor = this.add.zone(worldW / 2, FLOOR_ROW * TILE + TILE, worldW, TILE * 2);
    this.physics.add.existing(floor, true);
    this.solids.add(floor);
    for (const b of level.blocks)
      this.solids.create(b.col * TILE + TILE / 2, b.row * TILE + TILE / 2, theme.tiles, b.frame);

    // shelf planks: only solid from above, so you can jump up through them
    this.platforms = this.physics.add.staticGroup();
    for (const p of level.platforms) {
      const plank = this.platforms.create(p.col * TILE + TILE / 2, p.row * TILE + TILE / 2, theme.tiles, 4);
      plank.body.setSize(TILE, 5).setOffset(0, 0);
      plank.body.checkCollision.down = false;
      plank.body.checkCollision.left = false;
      plank.body.checkCollision.right = false;
    }

    // --- old newspaper stacks to smash ---
    this.kranten = level.stacks.map((n) =>
      this.add.sprite(n.col * TILE + 8, (n.row + 1) * TILE, 'props', 0).setOrigin(0.5, 1).setDepth(5));

    // --- LEGO bricks: step on one and your blood pressure goes up ---
    this.lego = this.physics.add.staticGroup();
    for (const l of level.lego) {
      const brick = this.lego.create(l.col * TILE + 8, (l.row + 1) * TILE - 10, 'props', theme.gevaar.frame).setDepth(5);
      brick.body.setSize(10, 5).setOffset(3, 15);
    }

    // --- power-ups ---
    this.speler = spelerVan(this.registry);
    this.voertuig = this.speler.voertuig ?? SCOOTMOBIEL;
    this.pickups = level.powerups.map((p) => new Pickup(this, p.col * TILE + 8, p.row * TILE + 8, p.type));
    this.hammerUntil = 0;
    this.koffieUntil = 0;
    this.eersteUntil = 0;
    this.scootUntil = 0;

    // --- the goal: Opa's computer, where he finally posts his comment ---
    //     (every character has their own: SNOR's workbench, OMA's picnic table, VEGAMUTS' tree;
    //      in the naturist forest it's the exit, where clothes are compulsory again)
    this.doel = this.speler.doel ?? { key: 'computer', bord: 'PLAATS REACTIE', tekst: 'REACTIE GEPLAATST!', anim: 'opa-rage', dx: -14, zak: 0 };
    const doelKey = theme.chase ? 'uitgang' : this.doel.key;
    this.computer = this.add.image(level.endCol * TILE + 8, FLOOR_ROW * TILE, doelKey).setOrigin(0.5, 1).setDepth(!theme.chase && this.doel.voor ? 12 : 4);
    const sign = makeLabel(this, theme.chase ? 'EINDE NATURISTENTERREIN. KLEDING VERPLICHT.' : this.doel.bord,
      { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, maxChars: 22 })
      .setPosition(this.computer.x, FLOOR_ROW * TILE - Math.max(62, this.computer.height + 16)).setDepth(13);
    this.tweens.add({ targets: sign, y: sign.y - 4, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // --- round 1: a little sign with the controls ---
    if (ronde === 1) {
      const touch = this.sys.game.device.input.touch;
      const help = touch ? 'KNOPPEN ONDERIN: LOPEN, SPRINGEN, MEPPEN' : 'PIJLTJES: LOPEN SPATIE: SPRINGEN X: MEPPEN';
      makeLabel(this, help, { bg: COLORS.black, fg: COLORS.white, border: COLORS.pink, font: 'font', maxChars: 16 })
        .setPosition(6 * TILE, FLOOR_ROW * TILE - 80).setDepth(6);
    }

    // --- Opa ---
    this.controls = new Controls(this);
    this.speler = spelerVan(this.registry);
    this.opa = new Opa(this, 48, FLOOR_ROW * TILE - 24, this.speler);
    this.opa.on('swing', () => this.handleSwing());
    this.opa.on('hatHit', (left) => {
      if (left > 0) {
        popText(this, this.opa.x, this.opa.y - 46, 'ZE KRIJGEN ME NIET!', 'black');
      } else {
        popText(this, this.opa.x, this.opa.y - 46, 'MIJN HOEDJE!', 'black');
        const flying = this.add.image(this.hat.x, this.hat.y, 'aluhoed').setDepth(11).setFlipX(this.hat.flipX);
        this.tweens.add({ targets: flying, x: flying.x - this.opa.facing * 40, y: flying.y - 50, angle: -this.opa.facing * 300, alpha: 0, duration: 700, onComplete: () => flying.destroy() });
      }
    });
    this.hat = this.add.image(0, 0, 'aluhoed').setDepth(11).setVisible(false);
    this.scooter = this.add.sprite(0, 0, 'scootmobiel', 0).setDepth(11).setVisible(false);
    this.physics.add.collider(this.opa, this.solids);
    this.physics.add.collider(this.opa, this.platforms);
    this.physics.add.overlap(this.opa, this.lego, (opa, lego) => {
      if (theme.gevaar.glad) {                           // wet leaves: off you go
        if (opa.onGround && !opa.scoot && !opa.dead && this.time.now > this.glijTot + 700) {
          this.glijTot = this.time.now + 650;
          this.glijDir = opa.facing;
          popText(this, opa.x, opa.y - 42, kies(theme.gevaar.teksten), 'black');
          geluid.sfx('zwiep');
          this.addWoede(WOEDE.perHurt);
        }
        return;
      }
      if (opa.body.velocity.y >= 0 && opa.hurt(15, lego.x)) {
        this.addWoede(WOEDE.perHurt);
        popText(this, opa.x, opa.y - 42, Phaser.Utils.Array.GetRandom(theme.gevaar.teksten), 'black');
        this.cameras.main.shake(120, 0.004);
      }
    });

    // --- enemies ---
    this.krantenkoppen = this.physics.add.group();
    for (const e of level.enemies)
      this.krantenkoppen.add(new Krantenkop(this, e.col * TILE + 8, (e.row + 1) * TILE));
    const SOORTEN = { clickbait: Clickbait, liveblog: Liveblog, opiniestuk: Opiniestuk, factchecker: Factchecker, wappie: Wappie, boa: Boa, conducteur: Conducteur, koffer: Koffer, toerist: Loper, gast: Loper, cameraman: Loper };
    for (const v of level.vijanden)
      this.krantenkoppen.add(new SOORTEN[v.type](this, v.col * TILE + 8, (v.row + 1) * TILE, v.type));
    for (const n of level.naturisten)
      this.krantenkoppen.add(new Naturist(this, n.col * TILE + 8, (n.row + 1) * TILE));
    // paywalls: solid walls that have to be smashed
    this.muren = this.physics.add.staticGroup();
    for (const m of level.muren) {
      const wall = this.muren.create(m.col * TILE + 8, (m.row + 1) * TILE - 32, theme.muur?.key ?? 'betaalmuur', 0).setDepth(6);
      wall.hp = VIJANDEN.betaalmuur.hp;
      wall.lastHit = 0;
      wall.label = makeLabel(this, theme.muur?.label ?? 'BETAALMUUR', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, font: 'font' })
        .setPosition(wall.x, wall.y - 40).setDepth(7);
    }
    this.physics.add.collider(this.opa, this.muren);
    this.physics.add.collider(this.krantenkoppen, this.muren);
    this.physics.add.collider(this.krantenkoppen, this.solids);
    this.physics.add.collider(this.krantenkoppen, this.platforms);
    this.physics.add.overlap(this.opa, this.krantenkoppen, (opa, k) => this.touchKrantenkop(opa, k));

    // the lockdown: 5G masts and a curfew
    this.masten = level.masten.map((m) => {
      const mast = this.add.sprite(m.col * TILE, FLOOR_ROW * TILE, 'zendmast', 0).setOrigin(0.5, 1).setDepth(4).play('zendmast');
      mast.hp = VIJANDEN.zendmast.hp;
      mast.lastHit = 0;
      return mast;
    });
    this.donker = null;
    this.glijTot = 0;                                    // sliding on wet leaves until...
    this.remTot = 0;                                     // the train is braking until...
    this.stilTot = 0;                                    // ...and stands still until
    this.rit = 0;                                        // how far the train has travelled
    this.ritSnelheid = theme.trein ?? 0;
    // conveyor belts (they're part of the floor: just a picture that pushes you along)
    this.banden = level.banden.map((b) => {
      const t = this.add.tileSprite(b.col * TILE, FLOOR_ROW * TILE, b.cols * TILE, 8, 'band').setOrigin(0).setDepth(1);
      if (b.dir < 0) t.setFlipX(true);
      t.dir = b.dir;
      return t;
    });
    if (theme.omroep) this.time.addEvent({ delay: 9000, loop: true, callback: () => this.omroep() });
    if (theme.lockdown) {
      this.time.addEvent({ delay: 1500, loop: true, callback: () => this.straling() });
      this.maakDonker();
      const klok = VIJANDEN.avondklok;
      this.time.delayedCall(klok.eersteMs, () => {
        this.avondklok();
        this.time.addEvent({ delay: klok.elkeMs, loop: true, callback: () => this.avondklok() });
      });
    }

    this.breakings = this.physics.add.group();
    this.physics.add.overlap(this.opa, this.breakings, (opa, b) => {
      if (b.dead || opa.dead) return;
      if (opa.scoot) { this.killEnemy(b, 'mep', this.voertuig.woorden); geluid.sfx(this.voertuig.geluid ?? 'toet'); return; }
      if (opa.hurt(b.damage, b.x)) {
        this.addWoede(WOEDE.perHurt);
        popText(this, opa.x, opa.y - 42, Phaser.Utils.Array.GetRandom(BREAKING_AU), 'black');
        this.cameras.main.shake(150, 0.005);
      }
    });
    if (!theme.chase) this.time.delayedCall(VIJANDEN.breaking.firstAfterMs, () => this.breakingNews());

    // the naturist forest: Opa walks the dog, and naturists keep coming from behind
    this.hond = null;
    if (theme.chase) {
      this.hond = this.add.sprite(this.opa.x + 26, FLOOR_ROW * TILE - 7, 'hond', 4).setDepth(10);
      this.lijn = this.add.graphics().setDepth(10);
      this.time.addEvent({ delay: VIJANDEN.naturist.spawnEveryMs / this.tempo / this.mod.enemySpeed, loop: true, callback: () => this.spawnNaturist() });
    }
    this.slagbomen = null;
    this.jets = [];

    // what the player says about this place
    const daar = this.speler.thema?.[theme.key];
    if (daar) this.time.delayedCall(900, () => {
      if (this.opa.dead || this.bossState !== 'none') return;
      this.bubble?.destroy();
      this.bubble = new SpeechBubble(this, this.opa, kies(daar), 2800);
    });

    // --- camera: follows Opa and looks ahead in the direction he walks ---
    const cam = this.cameras.main;
    cam.setBounds(0, 0, worldW, HEIGHT);
    cam.startFollow(this.opa, true, 0.12, 0.12);
    cam.setDeadzone(40, 60);
    this.lookAhead = 0;
    this.bubble = null;

    // particle emitters
    this.paperBurst = this.add.particles(0, 0, 'particles', {
      frame: [0, 0, 2],
      speed: { min: 60, max: 170 },
      angle: { min: 200, max: 340 },
      gravityY: 420,
      lifespan: 900,
      rotate: { min: 0, max: 360 },
      alpha: { start: 1, end: 0 },
      emitting: false,
    }).setDepth(20);

    // coffee steam while the coffee works
    this.steam = this.add.particles(0, 0, 'particles', {
      frame: 3, lifespan: 700, speedY: { min: -45, max: -25 }, speedX: { min: -12, max: 12 },
      alpha: { start: 0.9, end: 0 }, frequency: 140, emitting: false,
    }).setDepth(12);
    this.steam.startFollow(this.opa, 0, -26);

    // pink pulsing screen during CAPS LOCK MODE
    this.capsOverlay = this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.pink).setOrigin(0)
      .setScrollFactor(0).setDepth(40).setVisible(false);
  }

  handleSwing() {
    const area = this.opa.swingArea();
    if (this.physics.world.drawDebug) {
      const g = this.add.graphics().lineStyle(1, COLORS.pink).strokeRectShape(area).setDepth(99);
      this.time.delayedCall(150, () => g.destroy());
    }
    for (const k of this.kranten) {
      if (!k.active || !Phaser.Geom.Rectangle.Overlaps(area, k.getBounds())) continue;
      this.smashKrant(k);
    }
    const bodyRect = (e) => new Phaser.Geom.Rectangle(e.body.x, e.body.y, e.body.width, e.body.height);
    for (const k of this.krantenkoppen.getChildren().slice()) {
      if (k.dead || !Phaser.Geom.Rectangle.Overlaps(area, bodyRect(k))) continue;
      this.killEnemy(k, 'mep', this.opa.weapon === 'hammer' ? BAN_WOORDEN : this.speler.woorden ?? SCHELDWOORDEN, this.opa.weapon === 'hammer' ? 2 : 1);
    }
    for (const m of this.muren.getChildren().slice())
      if (Phaser.Geom.Rectangle.Overlaps(area, m.getBounds())) this.hitMuur(m, this.opa.weapon === 'hammer' ? 2 : 1);
    if (this.boss && !this.boss.dead && Phaser.Geom.Rectangle.Overlaps(area, bodyRect(this.boss)))
      this.hitBoss(this.opa.weapon === 'hammer' ? 2 : 1);
    for (const m of this.windmolens)
      if (m.active && !m.removing && Phaser.Geom.Rectangle.Overlaps(area, new Phaser.Geom.Rectangle(m.x - 6, m.y - 50, 12, 50))) this.removeWindmolen(m, true);
    for (const s of this.slagbomen?.getChildren().slice() ?? [])
      if (Phaser.Geom.Rectangle.Overlaps(area, s.getBounds())) this.breekSlagboom(s);
    for (const m of this.masten) if (Phaser.Geom.Rectangle.Overlaps(area, m.getBounds())) this.hitMast(m, this.opa.weapon === 'hammer' ? 2 : 1);
    for (const b of this.bossShots?.getChildren().slice() ?? []) {       // Arjen's pictures can be smashed
      if (b.texture.key !== 'beeld' || !Phaser.Geom.Rectangle.Overlaps(area, b.getBounds())) continue;
      this.paperBurst.explode(5, b.x, b.y);
      geluid.sfx('scheur');
      popText(this, b.x, b.y - 24, 'WEGZAPPEN!');
      b.destroy();
    }
    for (const b of this.breakings.getChildren().slice()) {
      if (b.dead || !Phaser.Geom.Rectangle.Overlaps(area, bodyRect(b))) continue;
      this.killEnemy(b, 'mep', this.opa.weapon === 'hammer' ? BAN_WOORDEN : BREAKING_MEP);
    }
  }

  // Opa touches a walking newspaper: stomp it from above, otherwise it hurts.
  touchKrantenkop(opa, k) {
    if (k.dead || opa.dead) return;
    if (opa.scoot) {
      this.killEnemy(k, 'plat', this.voertuig.woorden, 99);
      geluid.sfx(this.voertuig.geluid ?? 'toet');
      return;
    }
    const fromAbove = opa.body.velocity.y > 40 && opa.body.bottom <= k.body.top + 8;
    if (fromAbove) {
      this.killEnemy(k, 'plat', k.naturist ? null : ['PLAT!']);
      opa.setVelocityY(-VIJANDEN.stompBounce);
      opa.jumpCut = true;
      return;
    }
    if (opa.hurt(k.damage, k.x)) {
      this.addWoede(WOEDE.perHurt);
      popText(this, opa.x, opa.y - 42, k.naturist ? kies(this.speler.bos?.raak ?? NATURIST_AU) : Phaser.Utils.Array.GetRandom(GERAAKT), 'black');
      this.cameras.main.shake(120, 0.004);
    }
  }

  killEnemy(e, how, words, dmg = 1) {
    // tougher enemies decide for themselves: survive a hit, or block it
    if (e.raak) {
      const r = e.raak(how, dmg, this.opa);
      if (r !== true) {
        if (r === 'geblokt') geluid.sfx('tink');
        else {
          geluid.sfx(how === 'plat' ? 'plat' : this.wapenGeluid());
          this.paperBurst.explode(4, e.x, e.y - 14);
          this.cameras.main.shake(60, 0.002);
        }
        return;
      }
    }
    if (e.naturist && how !== 'caps') words = this.speler.bos?.weg ?? NATURIST_WEG;   // they don't die: they run off
    e.kill(how);
    geluid.sfx(how === 'plat' ? 'plat' : this.wapenGeluid());
    this.paperBurst.explode(how === 'plat' ? 6 : 10, e.x, e.y - 10);
    if (words) popText(this, e.x, e.y - 40, Phaser.Utils.Array.GetRandom(words));
    this.cameras.main.shake(80, 0.003);
    const x2 = this.time.now < this.eersteUntil ? 2 : 1;   // EERSTE!: everything counts double
    this.registry.inc('kranten', x2);
    this.addWoede((e instanceof Breaking ? WOEDE.perKill.breaking : WOEDE.perKill.krantenkop) * x2);
    if (e.wappie && Math.random() < VIJANDEN.wappie.hoedKans)      // he loses his tin-foil hat: yours now
      this.pickups.push(new Pickup(this, Math.round(e.x), Math.round(e.y - 14), 'aluhoedje'));
    else if (!(e instanceof Breaking) && Math.random() < POWERUPS.dropChance)
      this.pickups.push(new Pickup(this, Math.round(e.x), Math.round(e.y - 14), 'pil'));
  }

  wapenGeluid() {
    const w = this.opa.weapon;
    return w === 'hammer' ? 'ban' : w === 'klus' ? 'bonk' : w === 'bord' ? 'bord' : w === 'pollepel' ? 'tok' : 'scheur';
  }

  // A paywall takes a few hits before it breaks.
  hitMuur(m, dmg) {
    if (!m.active || this.time.now - m.lastHit < 250) return;
    m.lastHit = this.time.now;
    m.hp -= dmg;
    this.cameras.main.shake(70, 0.003);
    this.paperBurst.explode(4, m.x, m.y);
    if (m.hp > 0) {
      geluid.sfx('bonk');
      m.setFrame(Math.min(2, VIJANDEN.betaalmuur.hp - m.hp));
      popText(this, m.x, m.y - 30, Phaser.Utils.Array.GetRandom(this.theme.muur?.nee ?? BETAAL_NEE));
      return;
    }
    geluid.sfx('ban');
    popText(this, m.x, m.y - 30, this.theme.muur?.stuk ?? 'GRATIS!');
    m.label.destroy();
    this.registry.inc('kranten', 1);
    this.addWoede(WOEDE.perKill.krantenkop);
    this.tweens.add({ targets: m, scaleY: 0, y: m.y + 32, alpha: 0, duration: 260 });
    m.disableBody(true, false);
    this.time.delayedCall(270, () => m.destroy());
  }

  // ---------------------------------------------------------------------------
  // Power-ups
  // ---------------------------------------------------------------------------
  applyPowerup(type) {
    const opa = this.opa;
    const say = (t) => popText(this, opa.x, opa.y - 46, t);
    // this character's own line for this power-up, if any (one line or a list)
    const eigenTekst = (standaard) => kies(this.speler.pickups?.[type]?.tekst ?? standaard);
    geluid.sfx(type === 'pil' ? 'mmm' : 'powerup');
    if (type === 'banhammer') {
      opa.weapon = 'hammer';
      this.hammerUntil = this.time.now + POWERUPS.banhammer.ms;
      opa.play(opa.anim('opa-idle'), true);
      say(eigenTekst('BANHAMMER!'));
    } else if (type === 'aluhoedje') {
      opa.hats = POWERUPS.aluhoedje.hits;
      say(eigenTekst('ALUHOEDJE OP!'));
    } else if (type === 'koffie') {
      opa.speedMul = POWERUPS.koffie.speed;
      opa.jumpMul = POWERUPS.koffie.jump;
      this.koffieUntil = this.time.now + POWERUPS.koffie.ms;
      const eigen = this.speler.pickups?.koffie;
      if (!eigen?.frame) this.steam.start();   // steam only off real coffee (not wine, beer or kombucha)
      say(eigenTekst('BAKKIE LEUT!'));
    } else if (type === 'pil') {
      opa.setBloeddruk(opa.bloeddruk - POWERUPS.pil.minder);
      say(kies(this.speler.mmm ?? "MMM... OMA'S GEHAKTBALLETJE!"));
    } else if (type === 'eerste') {
      this.eersteUntil = this.time.now + POWERUPS.eerste.ms;
      say(eigenTekst('EERSTE!!1!'));
    } else if (type === 'scoot') {
      const v = this.voertuig;
      opa.scoot = true;
      this.scootUntil = this.time.now + POWERUPS.scoot.ms;
      this.scooter.setTexture(v.key).setVisible(true).play(v.anim);
      // stand IN the vehicle: draw the player a bit higher, keep the hitbox where it is
      opa.lift = v.lift;
      opa.scootLopen = !!v.lopen;   // pushing a trolley: keep walking
      opa.setOrigin(0.5, (24 + v.lift) / 48);
      opa.body.setOffset(18, 12 + v.lift);
      geluid.sfx(v.geluid ?? 'toet');
      say(kies(v.tekst));
    }
  }

  updatePowerups(time) {
    const opa = this.opa;
    for (const p of this.pickups) {
      if (p.active && !p.collected && !opa.dead && p.near(opa)) {
        p.collected = true;
        p.collect();
        this.applyPowerup(p.type);
      }
    }
    this.pickups = this.pickups.filter((p) => p.active);

    if (opa.weapon === 'hammer' && time > this.hammerUntil) {
      opa.weapon = opa.baseWeapon;
      popText(this, opa.x, opa.y - 46, 'HAMER KWIJT...', 'black');
    }
    if (opa.speedMul > 1 && time > this.koffieUntil) {
      opa.speedMul = 1;
      opa.jumpMul = 1;
      this.steam.stop();
    }
    if (opa.scoot && (time > this.scootUntil || opa.dead)) {
      opa.scoot = false;
      this.scooter.setVisible(false).stop();
      opa.lift = 0;
      opa.setOrigin(0.5, 0.5);
      opa.body.setOffset(18, 12);
      popText(this, opa.x, opa.y - 46, kies(this.voertuig.op), 'black');
    }
    // the scootmobiel (or SNOR's 4x4) rides along under the player
    if (this.scooter.visible) {
      const v = this.voertuig;
      this.scooter.setFlipX(opa.flipX);
      this.scooter.setPosition(Math.round(opa.x + (opa.flipX ? -v.dx : v.dx)), Math.round(opa.body.bottom + 1 - this.scooter.height / 2));
    }

    // tin-foil hat sits on Opa's head
    this.hat.setVisible(opa.hats > 0 && !opa.dead);
    if (this.hat.visible) {
      const dy = HEAD_DY[opa.frame.name] ?? 0;
      this.hat.setFlipX(opa.flipX);
      this.hat.setPosition(Math.round(opa.x + (opa.flipX ? 0 : -1)), Math.round(opa.y - 24 + 3 + dy - 3 + this.speler.hoedDy - (opa.lift ?? 0)));
    }

    // tell the HUD what is active
    const left = (until, ms) => Math.max(0, (until - time) / ms);
    this.registry.set('powers', {
      hammer: opa.weapon === 'hammer' ? left(this.hammerUntil, POWERUPS.banhammer.ms) : 0,
      koffie: opa.speedMul > 1 && !opa.scoot ? left(this.koffieUntil, POWERUPS.koffie.ms) : 0,
      eerste: left(this.eersteUntil, POWERUPS.eerste.ms),
      scoot: opa.scoot ? left(this.scootUntil, POWERUPS.scoot.ms) : 0,
      hoed: opa.hats,
    });
  }

  // Opa reached his computer: comment posted, round complete.
  finishLevel() {
    this.levelDone = true;
    geluid.stopMuziek();
    geluid.sfx(this.finale ? 'fanfare' : 'klaar');
    if (this.registry.get('caps')) this.endCaps();
    this.bubble?.destroy();
    const opa = this.opa;
    opa.levelDone = true;
    opa.facing = 1;
    opa.setFlipX(false);
    opa.body.setVelocityX(0);
    const bos = this.theme.chase;
    const d = this.doel;
    opa.setX(this.computer.x + (bos ? -14 : d.dx));
    if (opa.scoot) {   // step out of the vehicle first
      opa.scoot = false;
      opa.lift = 0;
      opa.setOrigin(0.5, 0.5);
      opa.body.setOffset(18, 12);
      this.scooter.setVisible(false).stop();
    }
    if (!bos && d.zak) {   // sitting down at the table: draw her lower, keep the hitbox where it is
      opa.setOrigin(0.5, (24 - d.zak) / 48);
      opa.body.setOffset(18, 12 - d.zak);
    }
    opa.play(opa.anim(bos ? 'opa-idle' : d.anim), true);
    popText(this, this.computer.x, this.computer.y - Math.max(70, this.computer.height + 20), bos ? 'ONTSNAPT!' : d.tekst);
    if (bos) this.bubble = new SpeechBubble(this, opa, kies(this.speler.bos?.klaar ?? 'NOOIT MEER ZONDER BRIL HET BOS IN.'), 3000);

    const secs = Math.round((this.time.now - this.startTime) / 1000);
    const kranten = this.registry.get('kranten');
    const duimpjes = kranten * 10 + Math.max(0, 200 - secs) + this.ronde * 25 + this.bossBonus;
    const totaal = this.registry.get('duimpjes') + duimpjes;
    this.registry.set('duimpjes', totaal);
    this.registry.set('nieuwRecord', nieuwRecord(totaal));
    this.time.delayedCall(1200, () => {
      if (bos || d.anim === 'opa-rage') opa.play(opa.anim('opa-idle'), true);   // the others keep drinking, eating, hugging
      this.registry.set('levelDone', { ronde: this.ronde, kranten, secs, duimpjes, totaal, finale: this.finale, titel: bos ? 'ONTSNAPT!' : d.tekst });
    });
  }

  // ---------------------------------------------------------------------------
  // Bosses (De Moderator, Frans de Klimaatpaus, ...). Each boss class provides:
  // naam, banner, auwTeksten, verslagenTekst, opaTekst, and emits 'quote',
  // 'defeated' plus its own attack events.
  // ---------------------------------------------------------------------------
  startBoss(def) {
    this.bossState = 'fighting';
    this.bossType = def.type;
    geluid.sfx('baas');
    geluid.muziek(BAAS_KLASSEN[def.type].MUZIEK ?? 'baas', { tempo: def.type === 'brussel' || def.type === 'kletsgpt' ? 1.15 : 1 });
    const left = def.startCol * TILE, right = left + def.cols * TILE;
    this.arena = { left, right };
    this.bubble?.destroy();

    // invisible walls so nobody leaves the arena
    this.arenaWalls = this.physics.add.staticGroup();
    for (const x of [left - 8, right + 8]) {
      const wall = this.add.zone(x, HEIGHT / 2 - 100, 16, HEIGHT + 200);
      this.physics.add.existing(wall, true);
      this.arenaWalls.add(wall);
    }
    // pink-and-black barrier tape at the edges
    this.tape = [left, right].map((x) => {
      const g = this.add.graphics().setDepth(6);
      for (let y = 40; y < FLOOR_ROW * TILE; y += 8) g.fillStyle(y % 16 ? COLORS.pink : COLORS.black).fillRect(x - 2, y, 4, 8);
      return g;
    });
    this.physics.add.collider(this.opa, this.arenaWalls);

    // camera glides to the arena and stays there
    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(left + WIDTH / 2, HEIGHT / 2, 600, 'Sine.easeInOut', false, (c, p) => {
      if (p === 1) cam.setBounds(left, 0, right - left, HEIGHT);
    });

    // the boss drops in from above
    const Klasse = BAAS_KLASSEN[def.type];
    const base = Klasse.HP ?? BOSS.hp;
    const hp = Math.max(4, Math.round((base + BOSS.hpPerRonde * (this.ronde - 1)) * this.mod.bossHp));
    const boss = this.boss = new Klasse(this, right - 90, -40, this.arena, hp);
    this.physics.add.collider(boss, this.solids);
    this.physics.add.collider(boss, this.arenaWalls);
    this.physics.add.overlap(this.opa, boss, () => this.touchBoss());
    boss.on('quote', (q) => { this.modBubble?.destroy(); this.modBubble = new SpeechBubble(this, boss, q, 2200, 38); });
    boss.on('slam', (x, text) => this.banWaves(x, text));
    boss.on('split', (x) => this.splitRegels(x));
    boss.on('regen', () => this.paperRain());
    boss.on('throw', (x, y, key) => this.throwAtOpa(x, y, key));
    boss.on('windmolen', (x, dir) => this.plantWindmolen(x, dir));
    boss.on('zones', (x) => this.stikstofZones(x));
    boss.on('drop', (x, y, key) => this.dropOnOpa(x, y, key));
    boss.on('slagbomen', (x) => this.zetSlagbomen(x));
    boss.on('jet', () => this.priveJet());
    boss.on('hallu', (x) => this.hallucineren(x));
    boss.on('deepfake', (x) => this.maakDeepfake(x));
    boss.on('captcha', () => this.captchaRegen());
    boss.on('bel', () => geluid.sfx('bel'));
    boss.on('kar', (dir, key) => this.kofferkar(dir, key));
    boss.on('beeld', (x, dir, hoog) => this.beeld(x, dir, hoog));
    boss.on('krekels', () => geluid.sfx('krekels'));
    boss.on('afpakken', () => this.afpakken());
    boss.on('genezen', () => {
      geluid.sfx('mmm');
      this.registry.set('boss', { naam: boss.naam, hp: boss.hp, max: boss.maxHp });
    });
    boss.on('glijd', () => {   // Teflon Mark: your hit slides right off
      geluid.sfx('tink');
      popText(this, boss.x, boss.y - 50, Phaser.Utils.Array.GetRandom(['GLIJDT ERAF!', 'TEFLON!', 'PLAKT NIET!']), 'black');
    });
    boss.on('defeated', () => this.bossDefeated());
    this.slagbomen = this.physics.add.staticGroup();
    this.physics.add.collider(this.opa, this.slagbomen);
    this.registry.set('boss', { naam: boss.naam, hp, max: hp });

    const banner = makeLabel(this, boss.banner, { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, scale: 2, maxChars: 30 })
      .setScrollFactor(0).setPosition(WIDTH / 2, 70).setDepth(80);
    this.tweens.add({ targets: banner, alpha: 0.3, duration: 150, yoyo: true, repeat: 6, onComplete: () => banner.destroy() });
    // a character can have something to say about this boss (VEGAMUTS adores them)
    const intro = this.speler.bossen?.[def.type]?.intro;
    if (intro) this.time.delayedCall(1300, () => {
      if (this.opa.dead || this.bossState !== 'fighting') return;
      this.bubble?.destroy();
      this.bubble = new SpeechBubble(this, this.opa, kies(intro), 3000);
    });

    this.bossShots = this.physics.add.group();
    this.physics.add.overlap(this.opa, this.bossShots, (opa, shot) => {
      if (opa.hurt(shot.damage, shot.x)) {
        this.addWoede(WOEDE.perHurt);
        popText(this, opa.x, opa.y - 42, this.boss?.schotTeksten?.[shot.texture.key] ?? SHOT_TEKSTEN[shot.texture.key] ?? 'AU!', 'black');
        this.cameras.main.shake(120, 0.004);
      }
      if (shot.texture.key !== 'banwave') shot.destroy();
    });
  }

  touchBoss() {
    const opa = this.opa, boss = this.boss;
    if (!boss || boss.dead || boss.state === 'intro' || opa.dead) return;
    const fromAbove = opa.body.velocity.y > 40 && opa.body.bottom <= boss.body.top + 10;
    if (fromAbove) {
      this.hitBoss(1);
      opa.setVelocityY(-300);
      opa.jumpCut = true;
      return;
    }
    if (opa.hurt(BOSS.contactDamage, boss.x)) {
      this.addWoede(WOEDE.perHurt);
      popText(this, opa.x, opa.y - 42, 'HEE! AFBLIJVEN!', 'black');
    }
  }

  hitBoss(dmg) {
    if (!this.boss.hit(dmg)) return;
    this.paperBurst.explode(6, this.boss.x, this.boss.y - 10);
    this.cameras.main.shake(90, 0.004);
    if (Math.random() < 0.35 && !this.boss.dead)
      popText(this, this.boss.x, this.boss.y - 50, Phaser.Utils.Array.GetRandom(this.boss.auwTeksten), 'black');
    else if (this.speler.bossRaak && Math.random() < 0.5 && !this.boss.dead)
      popText(this, this.opa.x, this.opa.y - 46, kies(this.speler.bossRaak));   // VEGAMUTS: "SORRY! IK HOU VAN JE!"
    this.registry.set('boss', this.boss.dead ? null : { naam: this.boss.naam, hp: this.boss.hp, max: this.boss.maxHp });
  }

  // BAN slam: two shockwaves race along the floor, one each way
  banWaves(x, text = 'BAN!') {
    this.cameras.main.shake(200, 0.008);
    geluid.sfx('boem');
    popText(this, x, this.boss.y - 50, text);
    for (const dir of [-1, 1]) {
      const w = this.bossShots.create(x + dir * 20, FLOOR_ROW * TILE - 6, 'banwave');
      w.body.setAllowGravity(false);
      w.body.setSize(14, 10).setOffset(5, 2);
      w.setVelocityX(dir * 170 * this.boss.anger).setFlipX(dir < 0).setDepth(9);
      w.play('banwave');
      w.damage = BOSS.waveDamage;
      w.age = 0;
    }
  }

  // something thrown in an arc at Opa (yellow card, climate agreement, ...)
  throwAtOpa(x, y, key = 'waarschuwing') {
    geluid.sfx('gooi');
    const c = this.bossShots.create(x, y, key);
    const t = 0.9 / Math.sqrt(this.tempo), g = this.physics.world.gravity.y;   // slower tempo: slower, higher throws
    const dx = this.opa.x - x, dy = (this.opa.y - 8) - y;
    c.setVelocity(dx / t, (dy - 0.5 * g * t * t) / t);
    c.setAngularVelocity(500).setDepth(9);
    c.damage = BOSS.cardDamage;
    c.age = 0;
  }

  // Frans plants a wind turbine; its wind pushes Opa away for a while
  plantWindmolen(x, dir) {
    x = Phaser.Math.Clamp(x, this.arena.left + 24, this.arena.right - 24);
    // only one turbine at a time: a new one replaces the old one
    for (const old of this.windmolens) this.removeWindmolen(old);
    const m = this.add.sprite(x, FLOOR_ROW * TILE, 'windmolen', 0).setOrigin(0.5, 1).setDepth(7).setFlipX(dir > 0);
    m.play('windmolen');
    m.dir = dir;
    m.until = this.time.now + BOSS.windMs;
    m.setScale(1, 0.1);
    this.tweens.add({ targets: m, scaleY: 1, duration: 300, ease: 'Back.easeOut' });
    this.windmolens.push(m);
    geluid.sfx('wind');
    popText(this, x, FLOOR_ROW * TILE - 64, 'WINDMOLEN!');
  }

  // Brussel: three little rules (§) split off and come after Opa
  splitRegels(x) {
    popText(this, x, this.boss.y - 56, 'NIEUWE REGELS!', 'black');
    for (const dir of [-1, -1, 1]) {
      const r = new Regeltje(this, x + dir * 20, this.boss.y - 10, dir * Phaser.Math.FloatBetween(0.6, 1.3));
      this.krantenkoppen.add(r);
      r.launch();
    }
  }

  // Brussel: directives flutter down all over the arena
  paperRain() {
    popText(this, this.boss.x, this.boss.y - 56, 'RICHTLIJNEN!', 'black');
    const { left, right } = this.arena;
    for (let i = 0; i < 6; i++) {
      const x = Phaser.Math.Between(left + 20, right - 20);
      this.time.delayedCall(i * 220, () => {
        if (this.bossState === 'fighting') this.dropOnOpa(x, 30, 'richtlijn');
      });
    }
  }

  // something dropped from above (Rob Jet-Set's blue envelopes)
  dropOnOpa(x, y, key) {
    const c = this.bossShots.create(x, y, key);
    c.setVelocity(Phaser.Math.Between(-15, 15), 40).setDepth(9);
    c.body.setGravityY(-this.physics.world.gravity.y * (1 - this.tempo));   // falls slower with a slower tempo
    c.setAngularVelocity(Phaser.Math.Between(-200, 200));
    c.damage = BOSS.cardDamage;
    c.age = 0;
  }

  // Stientje marks out red nitrogen zones: one under Opa, two more nearby
  stikstofZones(opaX) {
    const { left, right } = this.arena;
    const spots = [opaX, opaX + Phaser.Math.Between(70, 110), opaX - Phaser.Math.Between(70, 110)];
    for (let x of spots) {
      x = Phaser.Math.Clamp(Math.round(x), left + 30, right - 30);
      if (this.zones.some((z) => z.active && Math.abs(z.x - x) < 50)) continue;
      const z = this.add.sprite(x, FLOOR_ROW * TILE + 1, 'stikstofzone', 0).setOrigin(0.5, 1).setDepth(6);
      z.armAt = this.time.now + BOSS.zoneWarnMs / this.tempo;
      z.until = z.armAt + BOSS.zoneMs;
      z.blink = this.tweens.add({ targets: z, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
      this.zones.push(z);
    }
    popText(this, opaX, FLOOR_ROW * TILE - 60, 'STIKSTOFZONE!', 'black');
    geluid.sfx('alarm');
  }

  updateZones(time) {
    for (const z of this.zones) {
      if (!z.active) continue;
      if (time > z.until) { z.blink?.remove(); z.destroy(); continue; }
      if (!z.armed && time > z.armAt) { z.armed = true; z.blink.remove(); z.setAlpha(1).setFrame(1); }
      const opa = this.opa;
      if (z.armed && opa.onGround && Math.abs(opa.x - z.x) < 24 + 4 && opa.hurt(BOSS.zoneDamage, z.x)) {
        this.addWoede(WOEDE.perHurt);
        popText(this, opa.x, opa.y - 42, Phaser.Utils.Array.GetRandom(['VERBODEN TERREIN?!', 'MIJN VOETEN!', 'IK HEB HIER RECHT OP!']), 'black');
      }
    }
    this.zones = this.zones.filter((z) => z.active);
  }

  updateWind(time) {
    let wind = 0;
    for (const m of this.windmolens) {
      if (!m.active || m.removing) continue;
      if (time > m.until) { this.removeWindmolen(m); continue; }
      const dx = this.opa.x - m.x;
      // Opa is downwind (in front of the blades) and close enough?
      if (Math.sign(dx) === m.dir && Math.abs(dx) < BOSS.windRange && this.opa.y > FLOOR_ROW * TILE - 90) wind += m.dir * BOSS.windForce;
    }
    this.windmolens = this.windmolens.filter((m) => m.active);
    // never stronger than one turbine, so Opa can always walk against it
    this.opa.windX = this.opa.raging ? 0 : Phaser.Math.Clamp(wind, -BOSS.windForce, BOSS.windForce);
    for (const b of this.banden) {
      b.tilePositionX += b.flipX ? 0.6 : -0.6;
      if (this.opa.onGround && this.opa.body.bottom > FLOOR_ROW * TILE - 4 && this.opa.x > b.x && this.opa.x < b.x + b.width && !this.opa.raging)
        this.opa.windX += b.dir * VIJANDEN.band.duw;
    }
    if (time < this.glijTot) this.opa.windX += this.glijDir * 130;                    // sliding on leaves
    if (time < this.remTot && !this.opa.raging) this.opa.windX += 75;                 // the train brakes: everybody lurches forward
  }

  removeWindmolen(m, smashed = false) {
    if (!m.active || m.removing) return;
    m.removing = true;
    if (smashed) popText(this, m.x, m.y - 64, 'WEG MET DIE MOLEN!');
    this.tweens.add({ targets: m, scaleY: 0, alpha: 0, duration: 250, onComplete: () => m.destroy() });
  }

  bossDefeated() {
    const boss = this.boss;
    geluid.sfx('fanfare');
    this.time.delayedCall(1500, () => { if (!this.levelDone && !this.opa.dead) geluid.muziek(this.theme.muziek ?? 'level', { toonsoort: THEMA_TOONSOORT[this.theme.key] ?? 0 }); });
    this.bossState = 'none';
    this.nextBoss++;
    this.bossBonus += BOSS.bonus;
    this.registry.set('boss', null);
    this.modBubble?.destroy();
    this.bossShots.clear(true, true);
    for (const m of this.windmolens) this.removeWindmolen(m);
    for (const r of this.krantenkoppen.getChildren().slice()) if (r instanceof Regeltje || r instanceof Deepfake || r.hallu) r.kill('mep');
    for (const sb of this.slagbomen?.getChildren().slice() ?? []) this.breekSlagboom(sb, false);
    for (const j of this.jets) j.destroy();
    this.jets = [];
    this.bossBonus += boss.extraBonus ?? 0;
    if (boss.finale) { this.finale = true; this.bossBonus += 500; }
    for (const z of this.zones) { z.blink?.remove(); z.destroy(); }
    this.zones = [];
    popText(this, this.opa.x, this.opa.y - 46, boss.verslagenTekst);
    this.registry.inc('kranten', 1);
    this.registry.set('woede', Math.min(WOEDE.max, this.registry.get('woede') + 50));
    this.time.delayedCall(900, () => {
      if (this.opa.dead) return;
      this.bubble?.destroy();
      this.bubble = new SpeechBubble(this, this.opa, kies(this.speler.bossen?.[this.bossType]?.verslagen ?? boss.opaTekst), 2500);
      this.arenaWalls.clear(true, true);
      this.tape.forEach((g) => g.destroy());
      const cam = this.cameras.main;
      cam.setBounds(0, 0, this.level.cols * TILE, HEIGHT);
      cam.startFollow(this.opa, true, 0.12, 0.12);
      this.pickups.push(new Pickup(this, this.opa.x + 40, FLOOR_ROW * TILE - 14, 'pil'));
    });
  }

  // ---------------------------------------------------------------------------
  // Rage meter + CAPS LOCK MODE
  // ---------------------------------------------------------------------------
  addWoede(n) {
    if (this.registry.get('caps') || this.opa.dead) return;
    this.lastWoede = this.time.now;
    const before = this.registry.get('woede');
    const now = Math.min(WOEDE.max, before + n * this.mod.rage);
    this.registry.set('woede', now);
    if (before < WOEDE.max && now >= WOEDE.max) {
      popText(this, this.opa.x, this.opa.y - 42, 'WOEDE VOL!', 'black');
    }
  }

  startCaps() {
    this.registry.set('caps', true);
    this.capsUntil = this.time.now + WOEDE.capsMs;
    this.opa.startRage();
    this.bubble?.destroy();
    popText(this, this.opa.x, this.opa.y - 42, this.speler.rage?.start ?? 'CAPS LOCK!!!');
    this.cameras.main.shake(250, 0.008);
    this.capsOverlay.setVisible(true).setAlpha(0.14);
    this.capsPulse = this.tweens.add({ targets: this.capsOverlay, alpha: 0.3, duration: 160, yoyo: true, repeat: -1 });
    geluid.sfx('caps');
    this.controls.takeTaps();      // the tap that started it doesn't count
    this.lastFire = this.time.now;
    this.tapTimes = [];
  }

  endCaps() {
    this.registry.set('caps', false);
    this.registry.set('woede', 0);
    this.opa.anims.timeScale = 1;
    this.capsPulse?.remove();
    this.capsOverlay.setVisible(false);
    if (this.opa.dead) return;
    this.opa.stopRage();
    this.opa.setBloeddruk(this.opa.bloeddruk - WOEDE.relief);
    popText(this, this.opa.x, this.opa.y - 42, 'DAT LUCHT OP!');
  }

  // Button mashing: every tap on Z or X is one comment. The character speeds up with you.
  mashing(time) {
    const taps = Math.min(3, this.controls.takeTaps());
    for (let i = 0; i < taps; i++) { this.fireComment(); this.tapTimes.push(time); this.lastFire = time; }
    if (time - this.lastFire > WOEDE.idleFireMs) { this.fireComment(); this.lastFire = time; }
    this.tapTimes = this.tapTimes.filter((t) => time - t < 1000);      // taps in the last second
    this.opa.anims.timeScale = Math.min(2, 0.35 + this.tapTimes.length * 0.16);
  }

  // One furious comment flies out of the keyboard.
  fireComment() {
    const opa = this.opa;
    if (this.time.now - (this.lastRageSfx ?? 0) > 80) {   // not a wall of noise when tapping very fast
      geluid.sfx(this.speler.rage?.geluid ?? 'tik');
      this.lastRageSfx = this.time.now;
    }
    const word = Phaser.Utils.Array.GetRandom(this.speler.caps ?? CAPS_WOORDEN);
    const color = Phaser.Utils.Array.GetRandom([COLORS.pink, COLORS.white, COLORS.white, COLORS.pinkLight]);
    // five heights in random order (never the same twice in a row): some overlap, still readable
    let lane;
    // tapping fast: three extra heights above those, and they fly faster, so it stays (a bit) readable
    const druk = Math.min(1, (this.tapTimes?.length ?? 0) / 10);
    do lane = Phaser.Math.Between(0, druk > 0.4 ? 7 : 4); while (lane === this.commentLane);
    this.commentLane = lane;
    const laneY = [-20, -11, -2, 7, 16, -29, -38, -47][lane] + Phaser.Math.Between(-2, 2);
    const c = this.add.container(Math.round(opa.x + opa.facing * 18), Math.round(opa.y + laneY));
    const shadow = this.add.bitmapText(1, 1, 'font_bold', word).setTint(COLORS.black);
    const t = this.add.bitmapText(0, 0, 'font_bold', word).setTint(color);
    for (const p of [shadow, t]) p.setOrigin(opa.facing > 0 ? 0 : 1, 0.5);
    c.add([shadow, t]).setDepth(55);
    c.vx = opa.facing * WOEDE.commentSpeed * (1 + 0.7 * druk) * Phaser.Math.FloatBetween(0.9, 1.15);
    c.vy = Phaser.Math.Between(-10, 10);
    c.w = t.width;
    c.dir = opa.facing;
    c.age = 0;
    this.comments.push(c);
  }

  updateComments(delta) {
    const dt = delta / 1000;
    const cam = this.cameras.main;
    const bodyRect = (e) => new Phaser.Geom.Rectangle(e.body.x, e.body.y, e.body.width, e.body.height);
    for (const c of this.comments) {
      c.age += delta;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const left = c.dir > 0 ? c.x : c.x - c.w;
      const hit = new Phaser.Geom.Rectangle(left, c.y - 5, c.w, 10);
      for (const k of this.krantenkoppen.getChildren().slice())
        if (!k.dead && Phaser.Geom.Rectangle.Overlaps(hit, bodyRect(k))) this.killEnemy(k, 'caps', null);
      for (const m of this.muren.getChildren().slice())
        if (Phaser.Geom.Rectangle.Overlaps(hit, m.getBounds())) this.hitMuur(m, 1);
      for (const b of this.breakings.getChildren().slice())
        if (!b.dead && Phaser.Geom.Rectangle.Overlaps(hit, bodyRect(b))) this.killEnemy(b, 'mep', null);
      for (const sb of this.slagbomen?.getChildren().slice() ?? [])
        if (Phaser.Geom.Rectangle.Overlaps(hit, sb.getBounds())) this.breekSlagboom(sb);
      for (const m of this.masten) if (Phaser.Geom.Rectangle.Overlaps(hit, m.getBounds())) this.hitMast(m, 1);
      for (const k of this.kranten)
        if (k.active && Phaser.Geom.Rectangle.Overlaps(hit, k.getBounds())) this.smashKrant(k, false);
      if (this.boss && !this.boss.dead && Phaser.Geom.Rectangle.Overlaps(hit, bodyRect(this.boss))) this.hitBoss(1);
      if (c.age > WOEDE.commentLifeMs || left > cam.scrollX + cam.width + 20 || left + c.w < cam.scrollX - 20) c.destroy();
    }
    this.comments = this.comments.filter((c) => c.active);
  }

  // BREAKING news: warning at the screen edge, then a banner races in at knee height.
  breakingNews() {
    const cfg = VIJANDEN.breaking;
    const often = Math.max(0.55, 1 - 0.1 * (this.ronde - 1)) * this.mod.breakingInterval / this.tempo; // more BREAKING news in later rounds
    const next = () => this.time.delayedCall(Phaser.Math.Between(cfg.everyMinMs * often, cfg.everyMaxMs * often), () => this.breakingNews());
    if (this.opa.dead || this.levelDone || this.registry.get('gameOver')) return;
    if (this.bossState === 'fighting') { next(); return; } // no BREAKING news during the boss fight

    const dir = -this.opa.facing; // comes at Opa from the direction he walks to
    const y = FLOOR_ROW * TILE - 9;
    const warn = makeLabel(this, 'BREAKING!', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black })
      .setScrollFactor(0).setDepth(70);
    warn.setPosition(dir < 0 ? WIDTH - warn.w / 2 - 6 : warn.w / 2 + 6, y);
    this.tweens.add({ targets: warn, alpha: 0.2, duration: 120, yoyo: true, repeat: -1 });
    geluid.sfx('breaking');

    this.time.delayedCall(cfg.warnMs, () => {
      warn.destroy();
      if (this.opa.dead || this.levelDone) return;
      const cam = this.cameras.main;
      const x = dir < 0 ? cam.scrollX + WIDTH + 40 : cam.scrollX - 40;
      const b = new Breaking(this, x, y, dir);
      this.breakings.add(b);
      b.launch();
      next();
    });
  }

  // ---------------------------------------------------------------------------
  // The naturist forest
  // ---------------------------------------------------------------------------
  // a naturist comes running from behind (just off the left of the screen)
  spawnNaturist() {
    if (this.opa.dead || this.levelDone || this.registry.get('caps')) return;
    const cam = this.cameras.main;
    const x = cam.scrollX - 20;
    if (x < 60 || this.opa.x > this.computer.x - 200) return;
    const chasers = this.krantenkoppen.getChildren().filter((k) => k.chaser && !k.dead);
    for (const k of chasers) if (k.x < cam.scrollX - 300) k.destroy();   // left far behind
    if (chasers.length >= VIJANDEN.naturist.max) return;
    this.krantenkoppen.add(new Naturist(this, x, 150, true));
  }

  // the dog trots ahead of the player on its lead
  updateHond(delta) {
    const opa = this.opa, h = this.hond;
    if (!h) return;
    const doel = opa.x + opa.facing * 26;
    h.x = Phaser.Math.Linear(h.x, doel, 1 - Math.pow(0.85, delta / 16.67));
    h.y = Math.round(opa.body.bottom - 7);
    h.setFlipX(opa.facing < 0);
    if (Math.abs(opa.body.velocity.x) > 10 && !opa.dead) h.play('hond-walk', true);
    else { h.anims.stop(); h.setFrame(4); }
    this.lijn.clear();
    if (!opa.dead) this.lijn.lineStyle(1, COLORS.pink).lineBetween(opa.x + opa.facing * 7, opa.y + 4, h.x + (h.flipX ? 4 : -4), h.y - 1);
  }

  // ---------------------------------------------------------------------------
  // De NS: the roof of a moving train
  // ---------------------------------------------------------------------------
  updateTrein(time, delta) {
    if (!this.theme.trein) return;
    const doel = time < this.stilTot ? 0 : this.theme.trein;
    const k = 1 - Math.pow(doel ? 0.99 : 0.95, delta / 16.67);                        // brakes hard, speeds up slowly
    this.ritSnelheid = Phaser.Math.Linear(this.ritSnelheid, doel, k);
    this.rit += this.ritSnelheid * delta / 1000;
  }

  // the announcer. Every second time the train slams on the brakes as well.
  omroep() {
    if (this.opa.dead || this.levelDone || this.bossState === 'fighting') return;
    this.omroepNr = (this.omroepNr ?? 0) + 1;
    const rem = !!this.theme.trein && this.omroepNr % 2 === 0;
    const tekst = rem ? 'NOODREM! HOU U VAST!' : kies(this.theme.omroep);
    geluid.sfx(rem ? 'slijp' : 'bel');
    const bord = makeLabel(this, tekst, { bg: rem ? COLORS.pink : COLORS.white, fg: rem ? COLORS.white : COLORS.black, border: COLORS.black, maxChars: 34 })
      .setScrollFactor(0).setPosition(WIDTH / 2, 48).setDepth(60);
    this.tweens.add({ targets: bord, alpha: 0, delay: rem ? 1500 : 3200, duration: 300, onComplete: () => bord.destroy() });
    if (!rem) return;
    this.time.delayedCall(900, () => {
      this.remTot = this.time.now + 900;
      this.stilTot = this.time.now + 3200;
      this.cameras.main.shake(500, 0.006);
    });
    this.time.delayedCall(2900, () => {
      if (this.opa.dead || this.levelDone || this.bossState === 'fighting') return;
      const b2 = makeLabel(this, 'WIJ STAAN EVEN STIL. REDEN: ONBEKEND.', { bg: COLORS.white, fg: COLORS.black, border: COLORS.black, maxChars: 40 })
        .setScrollFactor(0).setPosition(WIDTH / 2, 48).setDepth(60);
      this.tweens.add({ targets: b2, alpha: 0, delay: 2200, duration: 300, onComplete: () => b2.destroy() });
    });
  }

  // Wouter whistles: a luggage cart races through the arena (jump over it)
  kofferkar(dir, key = 'kofferkar') {
    const { left, right } = this.arena;
    geluid.sfx('breaking');
    const x = dir > 0 ? left + 24 : right - 24;
    popText(this, x, FLOOR_ROW * TILE - 40, 'OPZIJ!', 'black');
    this.time.delayedCall(600 / this.tempo, () => {
      if (this.bossState !== 'fighting') return;
      const kar = this.bossShots.create(dir > 0 ? left - 14 : right + 14, FLOOR_ROW * TILE - (key === 'bak' ? 8 : 13), key);
      kar.body.setAllowGravity(false);
      if (key === 'bak') kar.body.setSize(28, 12).setOffset(2, 4);
      else kar.body.setSize(32, 18).setOffset(4, 7);
      kar.setVelocityX(dir * 185 * this.tempo).setFlipX(dir > 0).setDepth(9);
      if (key === 'kofferkar') kar.play('kofferkar');
      kar.damage = BOSS.waveDamage;
      kar.age = 0;
    });
  }

  // ---------------------------------------------------------------------------
  // Schiphol and Hilversum
  // ---------------------------------------------------------------------------
  // Dirk confiscates your power-ups, but only if you're close enough
  afpakken() {
    const opa = this.opa, boss = this.boss;
    if (Math.abs(opa.x - boss.x) > 80) { popText(this, boss.x, boss.y - 50, 'KOM EENS TERUG!', 'black'); return; }
    const had = opa.weapon === 'hammer' || opa.hats > 0 || opa.speedMul > 1 || this.time.now < this.eersteUntil || opa.scoot;
    if (!had) {
      if (opa.hurt(BOSS.cardDamage, boss.x)) popText(this, opa.x, opa.y - 42, 'MIJN RIEM AF?!', 'black');
      return;
    }
    this.hammerUntil = this.koffieUntil = this.eersteUntil = this.scootUntil = 0;   // they end by themselves now
    opa.hats = 0;
    geluid.sfx('tink');
    popText(this, boss.x, boss.y - 50, 'DAT MAG NIET MEE!', 'black');
  }

  // a picture flies off Arjen's screen: low (jump) or high (stay on the ground)
  beeld(x, dir, hoog) {
    geluid.sfx('gooi');
    const b = this.bossShots.create(x, FLOOR_ROW * TILE - (hoog ? 58 : 13), 'beeld', Phaser.Math.Between(0, 2));
    b.body.setAllowGravity(false);
    b.body.setSize(18, 14);
    b.setVelocityX(dir * 150 * this.boss.anger).setDepth(9);
    b.damage = BOSS.waveDamage;
    b.age = 0;
  }

  // always the same talk show guests: an identical one walks on
  volgendeGast(x, y, soort) {
    this.time.delayedCall(700, () => {
      if (this.opa.dead || this.levelDone) return;
      const g = new Loper(this, x, y - 2, soort);
      g.isDubbel = true;
      this.krantenkoppen.add(g);
      g.body.setCollideWorldBounds(false);
      g.wake();
      g.kijk(-1);
      popText(this, x, y - 44, 'DE VOLGENDE GAST!', 'black');
    });
  }

  // ---------------------------------------------------------------------------
  // The lockdown
  // ---------------------------------------------------------------------------
  // is there a working 5G mast near this spot? (drives the wappies wild)
  bijZendmast(x) {
    return this.masten.some((m) => !m.kapot && Math.abs(m.x - x) < VIJANDEN.zendmast.bereik);
  }

  // pink rings around the masts. Completely harmless, whatever the wappies say.
  straling() {
    const cam = this.cameras.main;
    for (const m of this.masten) {
      if (m.kapot || m.x < cam.scrollX - 60 || m.x > cam.scrollX + WIDTH + 60) continue;
      const ring = this.add.circle(m.x, m.y - 74, 14).setStrokeStyle(1, COLORS.pink).setDepth(4);
      this.tweens.add({ targets: ring, scale: 6, alpha: 0, duration: 1400, onComplete: () => ring.destroy() });
    }
  }

  hitMast(m, dmg) {
    if (m.kapot || this.time.now - m.lastHit < 250) return;
    m.lastHit = this.time.now;
    m.hp -= dmg;
    geluid.sfx('klang');
    this.cameras.main.shake(70, 0.003);
    if (m.hp > 0) {
      popText(this, m.x, m.y - 60, Phaser.Utils.Array.GetRandom(['KLANG!', 'BZZZT!', 'PIEP!']), 'black');
      this.tweens.add({ targets: m, angle: 3, duration: 50, yoyo: true, repeat: 1, onComplete: () => m.setAngle(0) });
      return;
    }
    m.kapot = true;
    m.stop();
    m.setFrame(2);
    geluid.sfx('boem');
    this.paperBurst.explode(8, m.x, m.y - 40);
    popText(this, m.x, m.y - 50, kies(this.speler.mast?.weg ?? 'NU HEB IK GEEN BEREIK MEER!'));
    this.registry.inc('kranten', 1);
    this.addWoede(WOEDE.perKill.krantenkop);
  }

  // one big dark sheet with a hole in it, centred on the player
  maakDonker() {
    const w = 1200, h = 760;
    if (!this.textures.exists('donker')) {
      const tex = this.textures.createCanvas('donker', w, h), c = tex.context;
      c.fillStyle = 'rgba(0,0,10,0.9)';
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-out';
      for (const [r, a] of [[104, 0.35], [92, 0.5], [78, 1]]) {   // stepped edge, pixel-art style
        c.fillStyle = `rgba(0,0,0,${a})`;
        for (let y = -r; y < r; y += 4) { const b = Math.floor(Math.sqrt(r * r - y * y) / 4) * 4; c.fillRect(w / 2 - b, h / 2 + y, 2 * b, 4); }
      }
      tex.refresh();
    }
    this.donker = this.add.image(0, 0, 'donker').setDepth(35).setVisible(false).setScale(this.registry.get('opaModus') ? 1.5 : 1);
  }

  // curfew: siren, warning, and then the lights go out for a while
  avondklok() {
    if (this.opa.dead || this.levelDone || this.bossState === 'fighting') return;
    geluid.sfx('alarm');
    const bord = makeLabel(this, 'NEGEN UUR! AVONDKLOK! BINNEN BLIJVEN!', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, maxChars: 40 })
      .setScrollFactor(0).setPosition(WIDTH / 2, 84).setDepth(80);
    this.tweens.add({ targets: bord, alpha: 0.3, duration: 180, yoyo: true, repeat: 5, onComplete: () => bord.destroy() });
    this.time.delayedCall(1300, () => {
      if (this.opa.dead || this.levelDone || this.bossState === 'fighting') return;
      this.donkerTot = this.time.now + VIJANDEN.avondklok.duurMs;
      this.donker.setAlpha(0).setVisible(true);
      this.tweens.add({ targets: this.donker, alpha: 1, duration: 400 });
    });
  }

  updateLockdown() {
    if (!this.donker) return;
    const opa = this.opa;
    if (this.donker.visible) {
      this.donker.setPosition(Math.round(opa.x), Math.round(opa.y));
      if (this.time.now > this.donkerTot || opa.dead || this.levelDone || this.bossState === 'fighting') this.donker.setVisible(false);
    }
    // the first time you stand next to a mast
    for (const m of this.masten) {
      if (m.gezien || m.kapot || opa.dead || Math.abs(m.x - opa.x) > 40) continue;
      m.gezien = true;
      popText(this, opa.x, opa.y - 46, opa.hats > 0 ? 'MIJN HOEDJE WERKT!' : kies(this.speler.mast?.voelt ?? 'IK VOEL NIKS.'), 'black');
    }
  }

  // ---------------------------------------------------------------------------
  // Klaus van Davos
  // ---------------------------------------------------------------------------
  // boom barriers come down left and right of Opa ("ALLEEN MET QR-CODE")
  zetSlagbomen(opaX) {
    const { left, right } = this.arena;
    geluid.sfx('boem');
    popText(this, opaX, FLOOR_ROW * TILE - 66, 'ZONE B: ALLEEN MET QR-CODE!', 'black');
    for (const dir of [-1, 1]) {
      const x = Phaser.Math.Clamp(Math.round(opaX + dir * 62), left + 24, right - 24);
      if (Math.abs(x - opaX) < 34) continue;
      const sb = this.slagbomen.create(x, FLOOR_ROW * TILE - 11, 'slagboom').setDepth(7).setFlipX(dir > 0);
      sb.body.setSize(34, 16).setOffset(3, 6);
      sb.until = this.time.now + BOSS.slagboomMs / this.tempo;
      sb.setAlpha(0);
      this.tweens.add({ targets: sb, alpha: 1, duration: 120 });
    }
  }

  breekSlagboom(sb, metTekst = true) {
    if (!sb.active || sb.weg) return;
    sb.weg = true;
    if (metTekst) { popText(this, sb.x, sb.y - 24, 'KAPOT!'); geluid.sfx('bonk'); }
    sb.disableBody(true, false);
    this.tweens.add({ targets: sb, alpha: 0, angle: sb.flipX ? 40 : -40, duration: 250, onComplete: () => sb.destroy() });
  }

  // his private jet flies over the arena and drops flyers
  priveJet() {
    const { left, right } = this.arena;
    const jet = this.add.image(right + 50, 40, 'jet').setDepth(30);
    this.jets.push(jet);
    geluid.sfx('wind');
    popText(this, this.boss.x, this.boss.y - 50, 'PRIVEJET!', 'black');
    const ms = 2600 / this.tempo;
    this.tweens.add({ targets: jet, x: left - 70, duration: ms, onComplete: () => { jet.destroy(); this.jets = this.jets.filter((j) => j !== jet); } });
    for (let i = 1; i <= 5; i++) this.time.delayedCall((ms / 6) * i, () => {
      if (this.bossState === 'fighting' && jet.active) this.dropOnOpa(jet.x, 52, 'flyer');
    });
  }

  // ---------------------------------------------------------------------------
  // KLETS-GPT
  // ---------------------------------------------------------------------------
  hallucineren(x) {
    popText(this, x, this.boss.y - 50, 'HALLUCINATIE!', 'black');
    for (const dir of [-1, 1]) {
      const k = new Krantenkop(this, x + dir * 24, this.boss.y + 10, Phaser.Utils.Array.GetRandom(HALLUCINATIES));
      k.hallu = true;
      this.krantenkoppen.add(k);
      k.wake();
    }
  }

  maakDeepfake(x) {
    popText(this, x, this.boss.y - 50, 'DEEPFAKE!', 'black');
    geluid.sfx('powerup');
    this.krantenkoppen.add(new Deepfake(this, x, this.boss.y, this.speler));
  }

  captchaRegen() {
    popText(this, this.boss.x, this.boss.y - 50, 'BENT U EEN ROBOT?', 'black');
    const { left, right } = this.arena;
    for (let i = 0; i < 6; i++) {
      const x = Phaser.Math.Between(left + 20, right - 20);
      this.time.delayedCall(i * 220, () => { if (this.bossState === 'fighting') this.dropOnOpa(x, 30, 'captcha'); });
    }
  }

  smashKrant(k, withWord = true) {
    k.active = false;
    k.setFrame(1);
    this.paperBurst.explode(10, k.x, k.y - 10);
    geluid.sfx('scheur');
    this.addWoede(WOEDE.perKill.stapel);
    // the same shouts as for the newspapers: each character their own (VEGAMUTS is happy)
    const woorden = this.opa.weapon === 'hammer' ? BAN_WOORDEN : this.speler.woorden ?? SCHELDWOORDEN;
    if (withWord) popText(this, k.x, k.y - 40, Phaser.Utils.Array.GetRandom(woorden));
    this.cameras.main.shake(80, 0.003);
    this.registry.inc('kranten', 1);
    this.tweens.add({
      targets: k, scaleY: 0.2, alpha: 0, duration: 220, delay: 60,
      onComplete: () => k.destroy(),
    });
  }

  update(time, delta) {
    this.controls.update();
    this.updateWind(time);
    this.updateZones(time);
    this.opa.update(this.controls, delta);
    for (const k of this.krantenkoppen.getChildren()) k.update(this.opa);
    for (const b of this.breakings.getChildren().slice()) b.update();

    // rage meter: drain when idle (never when full), start / run / end CAPS LOCK MODE
    const caps = this.registry.get('caps');
    const woede = this.registry.get('woede');
    if (!caps && woede > 0 && woede < WOEDE.max && time - this.lastWoede > WOEDE.drainAfterMs)
      this.registry.set('woede', Math.max(0, woede - WOEDE.drainPerSecond * delta / 1000));
    if (!caps && woede >= WOEDE.max && this.controls.ragePressed && !this.opa.dead) this.startCaps();
    if (caps) {
      const left = this.capsUntil - time;
      this.registry.set('woede', Math.max(0, WOEDE.max * left / WOEDE.capsMs));
      if (left <= 0 || this.opa.dead) this.endCaps();
      else this.mashing(time);
    }
    this.updateComments(delta);
    this.updatePowerups(time);
    this.updateHond(delta);
    this.updateLockdown();
    this.updateTrein(time, delta);
    for (const sb of this.slagbomen?.getChildren().slice() ?? []) if (time > sb.until) this.breekSlagboom(sb, false);

    // walked into the moderator's arena?
    const nb = this.level.bosses[this.nextBoss];
    if (nb && this.bossState === 'none' && this.opa.x > (nb.startCol + 5) * TILE) this.startBoss(nb);
    if (this.boss?.active) this.boss.update(time, delta, this.opa);
    this.modBubble?.update();
    for (const w of this.bossShots?.getChildren().slice() ?? []) {
      if (w.x < this.arena.left - 20 || w.x > this.arena.right + 20 || w.y > HEIGHT + 20 || w.age++ > 400) w.destroy();
    }

    // reached the computer?
    if (!this.levelDone && !this.opa.dead && this.opa.onGround && Math.abs(this.opa.x - this.computer.x) < 16)
      this.finishLevel();

    const lijn = () => kies(this.speler.bukken);   // a list = a random line each time
    if (this.controls.downPressed && !this.opa.dead && !this.opa.raging) {
      this.bubble?.destroy();
      this.bubble = new SpeechBubble(this, this.opa, lijn());
      geluid.sfx('mopper');
      this.nextProtest = time + 3500;
    }
    // still lying there in protest: another slogan every few seconds
    if (this.opa.lying && time > this.nextProtest) {
      this.bubble?.destroy();
      this.bubble = new SpeechBubble(this, this.opa, lijn());
      this.nextProtest = time + 3500;
    }
    this.bubble?.update();

    // look-ahead: shift the camera a bit towards where Opa is facing
    const target = this.opa.dead ? 0 : this.opa.facing * 40;
    this.lookAhead = Phaser.Math.Linear(this.lookAhead, target, 1 - Math.pow(0.97, delta / 16.67));
    this.cameras.main.setFollowOffset(-this.lookAhead, 20);

    const sx = this.cameras.main.scrollX;
    this.bgFar.tilePositionX = Math.round(sx * 0.2 + this.rit * 0.12);
    this.bgMid.tilePositionX = Math.round(sx * 0.5 + this.rit);
  }
}
