import { WIDTH, HEIGHT, COLORS } from '../config.js';
import { pixelText, makeLabel } from '../text.js';
import { Menu } from '../menu.js';
import { lees, bewaar } from '../opslag.js';
import { geluid } from '../geluid.js';
import { SPELERS, spelerVan } from '../spelers.js';
import { TEMPOS } from '../config.js';
import { themeVoorRonde } from '../themes.js';

// Start screen: title, menu, record, and Opa shaking his fist at the news.
export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    const reg = this.registry;
    if (!reg.has('opaModus')) reg.set('opaModus', lees('opaModus', false));
    if (!reg.has('speler')) reg.set('speler', lees('speler', 'opa'));
    if (!reg.has('tempo')) reg.set('tempo', lees('tempo', 1));
    const tempoNaam = () => (TEMPOS.find((t) => t.factor === reg.get('tempo')) ?? TEMPOS[0]).naam;
    const touch = this.sys.game.device.input.touch;

    // background: the attic, slowly scrolling, dimmed
    this.bgFar = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'zolder_ver').setOrigin(0);
    this.bgMid = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'zolder_midden').setOrigin(0);
    for (let x = 0; x < WIDTH; x += 16) {
      this.add.image(x, 240, 'tiles_zolder', 0).setOrigin(0);
      this.add.image(x, 256, 'tiles_zolder', 1).setOrigin(0);
    }
    this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.black, 0.45).setOrigin(0);

    // title block, in the style of the site header
    const titleY = 22;
    this.add.rectangle(WIDTH / 2, titleY + 22, 330, 46, COLORS.black).setStrokeStyle(1, COLORS.white);
    this.add.rectangle(WIDTH / 2 - 165, titleY - 1, 46, 46, COLORS.pink).setOrigin(0);
    this.titleIcon = this.add.image(WIDTH / 2 - 142, titleY + 22, spelerVan(reg).icoon).setScale(2);
    pixelText(this, WIDTH / 2 + 22, titleY + 6, 'REAGUURDER', { color: COLORS.white, scale: 3, origin: 0.5 });
    pixelText(this, WIDTH / 2 + 22, titleY + 32, 'DE LAATSTE REACTIE', { color: COLORS.pink, origin: 0.5 });

    // Opa (big) in CAPS LOCK MODE on the right, walking newspapers on the floor
    this.held = this.add.sprite(WIDTH - 70, 240, spelerVan(reg).sprite, 12).setOrigin(0.5, 1).setScale(2).setFlipX(true);
    this.held.play(`${spelerVan(reg).key}-rage`);
    this.time.addEvent({ delay: 1800, loop: true, callback: () => this.paradeKrant() });
    this.paradeKrant();

    // menu, on a dark panel so it stands out from the busy attic
    this.add.rectangle(WIDTH / 2 - 40, 158, 236, 146, COLORS.black, 0.8).setStrokeStyle(1, COLORS.pink);
    const verder = lees('verder', 1);
    const items = [
      { text: () => (verder > 1 ? 'SPELEN VANAF HET BEGIN' : 'SPELEN'), action: () => this.startGame() },
      // carry on at the last level you reached (the score starts at 0)
      ...(verder > 1 ? [{ text: () => `VERDER SPELEN: ${themeVoorRonde(verder).naam} (RONDE ${verder})`, action: () => this.startGame(verder) }] : []),
      {
        text: () => `SPELER: ${spelerVan(reg).naam}`,
        toggle: () => {
          const keys = Object.keys(SPELERS);
          reg.set('speler', keys[(keys.indexOf(spelerVan(reg).key) + 1) % keys.length]);
          bewaar('speler', reg.get('speler'));
          const sp = spelerVan(reg);
          this.held.setTexture(sp.sprite, 12).play(`${sp.key}-rage`);
          this.titleIcon.setTexture(sp.icoon);
        },
      },
      {
        text: () => `OPA-MODUS: ${reg.get('opaModus') ? 'AAN (MAKKELIJK)' : 'UIT'}`,
        toggle: () => { reg.set('opaModus', !reg.get('opaModus')); bewaar('opaModus', reg.get('opaModus')); },
      },
      {
        text: () => `TEMPO: ${tempoNaam()}`,
        toggle: () => {
          const i = TEMPOS.findIndex((t) => t.factor === reg.get('tempo'));
          reg.set('tempo', TEMPOS[(i + 1) % TEMPOS.length].factor);
          bewaar('tempo', reg.get('tempo'));
        },
      },
      { text: () => `GELUID: ${geluid.aan ? 'AAN' : 'UIT'}`, toggle: () => geluid.setAan(!geluid.aan) },
      { text: () => 'BESTURING', action: () => this.showControls(true) },
      { text: () => 'VOOR OPA', action: () => this.showControls(true, this.voorOpaPanel) },
    ];
    this.menu = new Menu(this, WIDTH / 2 - 40, verder > 1 ? 90 : 92, items, { spacing: verder > 1 ? 14 : 15 });
    geluid.muziek('titel');
    this.events.once('shutdown', () => geluid.stopMuziek());

    const record = lees('record', 0);
    pixelText(this, WIDTH / 2 - 40, 200, record ? `RECORD: ${record} DUIMPJES` : 'NOG GEEN RECORD', { color: COLORS.white, origin: 0.5 });
    pixelText(this, WIDTH / 2 - 40, 212, touch ? 'TIK OP EEN KNOP' : 'PIJLTJES + SPATIE', { color: COLORS.greyLight, origin: 0.5 });

    this.createControls(touch);
  }

  paradeKrant() {
    const k = this.add.sprite(-20, 240, 'krantenkop', 0).setOrigin(0.5, 1).setFlipX(true).play('kk-walk');
    this.tweens.add({ targets: k, x: WIDTH - 130, duration: 9000, onComplete: () => k.destroy() });
  }

  createControls(touch) {
    const c = this.add.container(0, 0).setDepth(200).setVisible(false);
    const dim = this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.black, 0.85).setOrigin(0).setInteractive();
    const panel = makeLabel(this, 'BESTURING', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, scale: 2 })
      .setPosition(WIDTH / 2, 30);
    const lines = touch ? [
      'KNOPPEN ONDERIN:',
      'LINKS EN RECHTS: LOPEN',
      'PIJL OMHOOG: SPRINGEN',
      'TOETSENBORD: MEPPEN',
      'ROZE CAPS-KNOP: CAPS LOCK MODE (BLIJF TIKKEN!)',
      '(ALS DE WOEDE-METER VOL IS)',
      'II BOVENIN: PAUZE',
    ] : [
      'PIJLTJES LINKS/RECHTS: LOPEN',
      'SPATIE (OF PIJL OMHOOG): SPRINGEN',
      'X: MEPPEN',
      'PIJL OMLAAG: BUKKEN (NOU, NEE)',
      'Z: CAPS LOCK MODE (DAN RAMMEN OP Z EN X!)',
      '(ALS DE WOEDE-METER VOL IS)',
      'P OF ESC: PAUZE    M: GELUID AAN/UIT',
    ];
    const texts = lines.map((l, i) => pixelText(this, WIDTH / 2, 62 + i * 16, l, { origin: 0.5 }));
    const tips = [
      'SPRING OP EEN KRANT: PLAT!',
      'FACTCHECKER? MEP HEM IN ZIJN RUG.',
      'LOOP NAAR DE COMPUTER OM JE REACTIE TE PLAATSEN',
    ].map((l, i) => pixelText(this, WIDTH / 2, 182 + i * 12, l, { color: COLORS.pink, origin: 0.5 }));
    const back = pixelText(this, WIDTH / 2, 236, touch ? 'TIK OM TERUG TE GAAN' : 'DRUK OP SPATIE OM TERUG TE GAAN', { color: COLORS.greyLight, origin: 0.5 });
    c.add([dim, panel, ...texts, ...tips, back]);
    dim.on('pointerdown', () => this.showControls(false));
    this.input.keyboard.on('keydown', (e) => {
      if (this.openPanel?.visible && !this.justOpened && ['Space', 'Enter', 'Escape'].includes(e.code)) this.showControls(false);
    });
    this.controlsPanel = c;
    this.createVoorOpa(touch);
  }

  // A small dedication screen.
  createVoorOpa(touch) {
    const c = this.add.container(0, 0).setDepth(200).setVisible(false);
    const dim = this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.black, 1).setOrigin(0).setInteractive();
    const panel = makeLabel(this, 'VOOR OPA', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, scale: 2 })
      .setPosition(WIDTH / 2, 30);
    const opa = this.add.sprite(WIDTH / 2, 136, 'opa', 0).setOrigin(0.5, 1).setScale(2).play('opa-idle');
    const lines = [
      ['DIT SPEL IS GEMAAKT VOOR OPA,', COLORS.white],
      ['DE ALLERECHTSTE REAGUURDER.', COLORS.white],
      ['OMDAT HIJ ALTIJD GELIJK HEEFT.', COLORS.pink],
      ['NOU JA... MEESTAL.', COLORS.greyLight],
      ['MET LIEFDE GEMAAKT DOOR DE FAMILIE.', COLORS.white],
    ].map(([l, color], i) => pixelText(this, WIDTH / 2, 150 + i * 14 + (i > 1 ? 6 : 0) + (i > 3 ? 6 : 0), l, { color, origin: 0.5 }));
    const back = pixelText(this, WIDTH / 2, 248, touch ? 'TIK OM TERUG TE GAAN' : 'DRUK OP SPATIE OM TERUG TE GAAN', { color: COLORS.greyLight, origin: 0.5 });
    c.add([dim, panel, opa, ...lines, back]);
    dim.on('pointerdown', () => this.showControls(false));
    this.voorOpaPanel = c;
  }

  showControls(on, panel = this.controlsPanel) {
    if (on) this.openPanel = panel;
    else panel = this.openPanel ?? panel;
    panel.setVisible(on);
    // the key press that opened the panel must not close it straight away
    this.justOpened = on;
    if (on) this.time.delayedCall(50, () => (this.justOpened = false));
    else this.time.delayedCall(50, () => (this.menu.active = true));
    if (on) this.menu.active = false;
  }

  startGame(ronde = 1) {
    if (!this.menu.active) return;
    this.registry.set('ronde', ronde);
    this.registry.set('duimpjes', 0);
    this.registry.set('nieuwRecord', false);
    this.scene.start('Game');
    this.scene.launch('UI');
  }

  update(time, delta) {
    this.bgFar.tilePositionX += delta * 0.006;
    this.bgMid.tilePositionX += delta * 0.015;
  }
}
