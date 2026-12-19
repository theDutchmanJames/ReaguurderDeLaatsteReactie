import { WIDTH, HEIGHT, COLORS, BLOEDDRUK, WOEDE } from '../config.js';
import { pixelText, makeLabel } from '../text.js';
import { touchState } from '../controls.js';
import { Menu } from '../menu.js';
import { lees, nieuwRecord } from '../opslag.js';
import { geluid } from '../geluid.js';
import { spelerVan, kies } from '../spelers.js';

// HUD on top of the game, styled after the site's black header bar.
export class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    // --- top bar ---
    this.add.rectangle(0, 0, WIDTH, 20, COLORS.black).setOrigin(0);
    const speler = this.speler = spelerVan(this.registry);
    this.add.image(0, 0, speler.icoon).setOrigin(0);
    pixelText(this, 26, 2, speler.hudNaam, { color: COLORS.white });
    pixelText(this, 26, 11, 'BLOEDDRUK', { color: COLORS.pink });

    // blood pressure bar
    this.barX = 86; this.barY = 11; this.barW = 90;
    this.add.rectangle(this.barX - 1, this.barY - 1, this.barW + 2, 9, COLORS.white).setOrigin(0);
    this.add.rectangle(this.barX, this.barY, this.barW, 7, COLORS.grey).setOrigin(0);
    this.bar = this.add.rectangle(this.barX, this.barY, 0, 7, COLORS.pink).setOrigin(0);
    this.bpText = pixelText(this, this.barX + this.barW + 6, 11, '', { color: COLORS.white });

    // rage meter
    pixelText(this, 232, 11, 'WOEDE', { color: COLORS.pink });
    this.wX = 266; this.wW = 64;
    this.add.rectangle(this.wX - 1, 10, this.wW + 2, 9, COLORS.white).setOrigin(0);
    this.add.rectangle(this.wX, 11, this.wW, 7, COLORS.grey).setOrigin(0);
    this.woedeBar = this.add.rectangle(this.wX, 11, 0, 7, COLORS.red).setOrigin(0);
    const touch = this.sys.game.device.input.touch;
    this.woedePrompt = pixelText(this, this.wX + this.wW / 2, 2, touch ? 'TIK CAPS!' : 'DRUK Z!', { color: COLORS.pink, origin: 0.5 })
      .setVisible(false);
    this.tweens.add({ targets: this.woedePrompt, alpha: 0.2, duration: 220, yoyo: true, repeat: -1 });

    // CAPS LOCK MODE banner just under the top bar
    this.capsBanner = makeLabel(this, touch ? 'CAPS LOCK: TIK ZO SNEL JE KAN!' : 'CAPS LOCK: RAM OP Z EN X!', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, maxChars: 40 })
      .setPosition(WIDTH / 2, 54).setVisible(false);
    this.capsTimer = this.add.rectangle(WIDTH / 2 - this.capsBanner.w / 2, 54 + this.capsBanner.h / 2 + 2, this.capsBanner.w, 2, COLORS.white)
      .setOrigin(0).setVisible(false);

    // active power-ups, just under the top bar
    this.powerSlots = ['hammer', 'koffie', 'eerste', 'scoot', 'hoed'].map((key, i) => {
      const frame = speler.pickups?.[key]?.frame ?? [0, 2, 4, 5, 1][i];   // a character's own version (beer, wine, 4x4)
      const icon = this.add.image(0, 0, 'powerups', frame).setOrigin(0);
      const barBg = this.add.rectangle(0, 17, 16, 3, COLORS.black).setOrigin(0);
      const bar = this.add.rectangle(0, 18, 16, 1, COLORS.pink).setOrigin(0);
      const count = pixelText(this, 17, 9, '', { color: COLORS.white });
      const c = this.add.container(0, 23, [icon, barBg, bar, count]).setVisible(false);
      return { key, c, bar, barBg, count };
    });

    // boss health bar, centred under the top bar
    this.bossName = pixelText(this, WIDTH / 2, 24, '', { color: COLORS.pink, origin: 0.5 });
    this.bossBarBg = this.add.rectangle(WIDTH / 2 - 61, 34, 122, 7, COLORS.white).setOrigin(0);
    this.bossBarBack = this.add.rectangle(WIDTH / 2 - 60, 35, 120, 5, COLORS.black).setOrigin(0);
    this.bossBar = this.add.rectangle(WIDTH / 2 - 60, 35, 120, 5, COLORS.pink).setOrigin(0);
    this.bossUi = [this.bossName, this.bossBarBg, this.bossBarBack, this.bossBar];

    this.krantText = pixelText(this, WIDTH - 6, 2, '', { color: COLORS.white, origin: 1 });
    this.levelName = pixelText(this, WIDTH - 6, 11, '', { color: COLORS.pink, origin: 1 });

    // --- registry listeners ---
    const reg = this.registry;
    this.onData = (parent, key, value) => {
      if (key === 'bloeddruk') this.updateBloeddruk(value);
      if (key === 'kranten') this.krantText.setText(`KRANTEN VERSCHEURD: ${value}`);
      if (key === 'gameOver') this.toggleGameOver(value);
      if (key === 'woede' || key === 'caps') this.updateWoede();
      if (key === 'powers') this.updatePowers(value);
      if (key === 'boss') this.updateBoss(value);
      if (key === 'ronde' || key === 'thema') this.levelName.setText(`${reg.get('thema') ?? 'DE ZOLDER'} - RONDE ${reg.get('ronde') ?? 1}`);
      if (key === 'levelDone') this.toggleLevelDone(value);
    };
    reg.events.on('changedata', this.onData);
    reg.events.on('setdata', this.onData);
    // this scene is stopped when going back to the menu: stop listening then
    this.events.once('shutdown', () => {
      reg.events.off('changedata', this.onData);
      reg.events.off('setdata', this.onData);
      for (const k of Object.keys(touchState)) touchState[k] = false;
    });
    this.updateBloeddruk(reg.get('bloeddruk') ?? BLOEDDRUK.start);
    this.krantText.setText(`KRANTEN VERSCHEURD: ${reg.get('kranten') ?? 0}`);

    this.updateWoede();
    this.updateBoss(reg.get('boss'));
    this.levelName.setText(`${reg.get('thema') ?? 'DE ZOLDER'} - RONDE ${reg.get('ronde') ?? 1}`);
    this.createGameOver();
    this.createLevelDone();
    this.createPause();
    this.createTouchButtons();

    this.input.keyboard.on('keydown-SPACE', () => this.nextRound());
    this.input.keyboard.on('keydown-ENTER', () => this.nextRound());
    this.input.keyboard.on('keydown-P', () => this.togglePause());
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard.on('keydown-M', () => {
      geluid.setAan(!geluid.aan);
      const t = makeLabel(this, geluid.aan ? 'GELUID AAN' : 'GELUID UIT', { bg: COLORS.black, fg: COLORS.white, border: COLORS.pink })
        .setPosition(WIDTH / 2, HEIGHT - 40).setDepth(200);
      this.tweens.add({ targets: t, alpha: 0, delay: 900, duration: 300, onComplete: () => t.destroy() });
    });
  }

  // ---------------------------------------------------------------------------
  // Pause menu
  // ---------------------------------------------------------------------------
  createPause() {
    const c = this.add.container(0, 0).setVisible(false).setDepth(150);
    const dim = this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.black, 0.75).setOrigin(0).setInteractive();
    const head = makeLabel(this, 'PAUZE', { bg: COLORS.pink, fg: COLORS.white, border: COLORS.black, scale: 2 })
      .setPosition(WIDTH / 2, 62);
    this.pauseInfo = pixelText(this, WIDTH / 2, 186, '', { color: COLORS.greyLight, origin: 0.5 });
    c.add([dim, head, this.pauseInfo]);
    this.pausePanel = c;
    this.pauseMenu = new Menu(this, WIDTH / 2, 104, [
      { text: () => 'DOORGAAN', action: () => this.togglePause(false) },
      { text: () => 'OPNIEUW BEGINNEN', action: () => this.restartFromScratch() },
      { text: () => 'NAAR HET MENU', action: () => this.goToMenu() },
    ], { depth: 151 }).setVisible(false);
  }

  get paused() { return this.pausePanel.visible; }

  togglePause(on = !this.paused) {
    if (on && (this.registry.get('gameOver') || this.registry.get('levelDone'))) return;
    this.pausePanel.setVisible(on);
    this.pauseMenu.setVisible(on);
    if (on) {
      this.pauseMenu.index = 0; this.pauseMenu.draw();
      const tempo = this.registry.get('tempo') ?? 1;
      this.pauseInfo.setText(`RONDE ${this.registry.get('ronde')} - OPA-MODUS ${this.registry.get('opaModus') ? 'AAN' : 'UIT'} - TEMPO ${tempo === 1 ? 'NORMAAL' : tempo >= 0.7 ? 'RUSTIG' : 'SLAKKENGANG'}`);
      for (const k of Object.keys(touchState)) touchState[k] = false;
      this.scene.pause('Game');
      geluid.pauzeer(true);
    } else {
      geluid.pauzeer(false);
      // small delay so the key that closed the menu doesn't make Opa jump
      this.time.delayedCall(120, () => this.scene.resume('Game'));
    }
  }

  restartFromScratch() {
    this.registry.set('ronde', 1);
    this.registry.set('duimpjes', 0);
    this.pausePanel.setVisible(false);
    this.pauseMenu.setVisible(false);
    this.gameOverPanel.setVisible(false);
    this.gameOverMenu.setVisible(false);
    const game = this.scene.get('Game');
    this.time.delayedCall(120, () => { game.scene.restart(); });
  }

  goToMenu() {
    this.scene.stop('Game');
    this.scene.start('Title');
  }

  updateBloeddruk(v) {
    const t = (v - BLOEDDRUK.min) / (BLOEDDRUK.max - BLOEDDRUK.min);
    const dia = Math.round(v * 0.62);
    this.bpText.setText(`${Math.round(v)}/${dia}`);
    this.bpText.setColor(v >= 170 ? COLORS.red : COLORS.white);
    this.bar.width = Math.round(this.barW * t);
    this.bar.fillColor = v >= 170 ? COLORS.red : COLORS.pink;
  }

  updateBoss(b) {
    for (const o of this.bossUi) o.setVisible(!!b);
    if (!b) return;
    this.bossName.setText(b.naam);
    this.bossBar.width = Math.max(0, Math.round(120 * b.hp / b.max));
  }

  updatePowers(p) {
    let x = 4;
    for (const s of this.powerSlots) {
      const v = p?.[s.key] ?? 0;
      const on = v > 0;
      s.c.setVisible(on);
      if (!on) continue;
      s.c.x = x;
      if (s.key === 'hoed') {
        s.count.setText(`X${v}`);
        s.bar.setVisible(false); s.barBg.setVisible(false);
        x += 34;
      } else {
        s.count.setText('');
        s.bar.width = Math.max(1, Math.round(16 * v));
        x += 22;
      }
    }
  }

  updateWoede() {
    const v = this.registry.get('woede') ?? 0;
    const caps = !!this.registry.get('caps');
    const full = !caps && v >= WOEDE.max;
    this.woedeBar.width = Math.round(this.wW * v / WOEDE.max);
    this.woedeBar.fillColor = caps || full ? COLORS.pink : COLORS.red;
    this.woedePrompt.setVisible(full);
    this.capsBanner.setVisible(caps);
    this.capsTimer.setVisible(caps);
    if (caps) this.capsTimer.width = Math.round(this.capsBanner.w * v / WOEDE.max);
    this.rageButton?.setVisible(full || caps);   // during CAPS LOCK MODE you tap it as fast as you can
    if (!full) touchState.rage = false;
  }

  createGameOver() {
    const c = this.add.container(0, 0).setVisible(false).setDepth(100);
    const dim = this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.black, 0.7).setOrigin(0);
    const pw = 280, ph = 136, px = (WIDTH - pw) / 2, py = (HEIGHT - ph) / 2;
    const panel = this.add.rectangle(px, py, pw, ph, COLORS.black).setOrigin(0).setStrokeStyle(1, COLORS.white);
    const head = this.add.rectangle(px, py, pw, 22, COLORS.pink).setOrigin(0);
    const title = pixelText(this, WIDTH / 2, py + 4, 'HARTVERZAKKING!', { scale: 2, origin: 0.5 });
    const l1 = this.goZitten = pixelText(this, WIDTH / 2, py + 30, kies(this.speler.zitten), { origin: 0.5 });
    this.goKranten = pixelText(this, WIDTH / 2, py + 43, '', { color: COLORS.pink, origin: 0.5 });
    this.goRecord = pixelText(this, WIDTH / 2, py + 55, '', { color: COLORS.white, origin: 0.5 });
    c.add([dim, panel, head, title, l1, this.goKranten, this.goRecord]);
    dim.setInteractive();
    this.gameOverPanel = c;
    this.gameOverMenu = new Menu(this, WIDTH / 2, py + 84, [
      { text: () => 'OPNIEUW BEGINNEN', action: () => this.restartIfOver() },
      { text: () => 'NAAR HET MENU', action: () => this.goToMenu() },
    ], { depth: 101 }).setVisible(false);
  }

  toggleGameOver(on) {
    this.gameOverPanel.setVisible(!!on);
    this.gameOverMenu.setVisible(!!on);
    if (!on) return;
    this.goZitten.setText(kies(this.speler.zitten));   // a new line every game over (if it is a list)
    this.togglePause(false);
    const totaal = this.registry.get('duimpjes');
    this.goKranten.setText(`RONDE ${this.registry.get('ronde')} - ${this.registry.get('kranten')} KRANTEN - ${totaal} DUIMPJES`);
    const record = this.registry.get('nieuwRecord') || nieuwRecord(totaal);
    this.goRecord.setText(record && totaal > 0 ? 'NIEUW RECORD!' : `RECORD: ${lees('record', 0)} DUIMPJES`);
    this.gameOverMenu.index = 0;
    this.gameOverMenu.draw();
  }

  restartIfOver() {
    if (!this.registry.get('gameOver')) return;
    this.restartFromScratch();
  }

  createLevelDone() {
    const c = this.add.container(0, 0).setVisible(false).setDepth(100);
    const dim = this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.black, 0.6).setOrigin(0);
    const pw = 280, ph = 118, px = (WIDTH - pw) / 2, py = (HEIGHT - ph) / 2;
    const panel = this.add.rectangle(px, py, pw, ph, COLORS.black).setOrigin(0).setStrokeStyle(1, COLORS.white);
    const head = this.add.rectangle(px, py, pw, 22, COLORS.pink).setOrigin(0);
    const title = this.ldTitle = pixelText(this, WIDTH / 2, py + 4, 'REACTIE GEPLAATST!', { scale: 2, origin: 0.5 });
    this.ldLines = [0, 1, 2].map((i) => pixelText(this, WIDTH / 2, py + 32 + i * 11, '', { origin: 0.5 }));
    this.ldScore = pixelText(this, WIDTH / 2, py + 68, '', { color: COLORS.pink, scale: 2, origin: 0.5 });
    const touch = this.sys.game.device.input.touch;
    const hint = pixelText(this, WIDTH / 2, py + 98,
      touch ? 'TIK HIER VOOR DE VOLGENDE RONDE' : 'DRUK OP SPATIE VOOR DE VOLGENDE RONDE',
      { color: COLORS.greyLight, origin: 0.5 });
    c.add([dim, panel, head, title, ...this.ldLines, this.ldScore, hint]);
    dim.setInteractive().on('pointerdown', () => this.nextRound());
    this.levelDonePanel = c;
  }

  toggleLevelDone(d) {
    this.levelDonePanel.setVisible(!!d);
    if (!d) return;
    const tijd = `${Math.floor(d.secs / 60)}:${String(d.secs % 60).padStart(2, '0')}`;
    this.ldTitle.setText(d.finale ? kies(this.speler.gelijk) : d.titel ?? 'REACTIE GEPLAATST!');
    this.ldLines[0].setText(d.finale ? `KLETS-GPT VERSLAGEN IN ${tijd}! NOG EEN RONDJE?` : `RONDE ${d.ronde} UITGESPEELD IN ${tijd}`);
    this.ldLines[1].setText(`KRANTEN VERSCHEURD: ${d.kranten}`);
    this.ldLines[2].setText(this.registry.get('nieuwRecord') ? `TOTAAL: ${d.totaal} - NIEUW RECORD!` : `TOTAAL: ${d.totaal} DUIMPJES`);
    this.ldScore.setText(`+${d.duimpjes} DUIMPJES`);
  }

  nextRound() {
    if (!this.registry.get('levelDone') || this.paused) return;
    this.registry.set('ronde', this.registry.get('ronde') + 1);
    this.scene.get('Game').scene.restart();
  }

  createTouchButtons() {
    if (!this.sys.game.device.input.touch) return;
    const mk = (x, y, frame, key) => {
      const b = this.add.image(x, y, 'touch', frame).setScale(2).setAlpha(0.55).setDepth(90);
      b.setInteractive({ useHandCursor: false });
      const on = () => { touchState[key] = true; b.setAlpha(0.9); };
      if (key === 'rage' || key === 'attack') b.on('pointerdown', () => touchState.taps++);   // CAPS LOCK MODE counts taps
      const off = () => { touchState[key] = false; b.setAlpha(0.55); };
      b.on('pointerdown', on).on('pointerover', (p) => p.isDown && on());
      b.on('pointerup', off).on('pointerout', off);
      return b;
    };
    const y = HEIGHT - 30;
    mk(32, y, 0, 'left');
    mk(84, y, 1, 'right');
    mk(WIDTH - 84, y, 3, 'attack');
    mk(WIDTH - 32, y - 18, 2, 'jump');
    this.rageButton = mk(WIDTH - 58, y - 62, 4, 'rage').setAlpha(0.9).setVisible(false);
    // pause button, bottom centre
    const pb = makeLabel(this, 'II', { bg: COLORS.black, fg: COLORS.white, border: COLORS.pink, scale: 2 })
      .setPosition(WIDTH / 2, HEIGHT - 16).setDepth(90).setAlpha(0.7);
    const hit = this.add.zone(0, 0, 36, 28).setInteractive();
    hit.on('pointerdown', () => this.togglePause(true));
    pb.add(hit);
  }
}
