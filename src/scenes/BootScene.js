import { COLORS, FONT_CHARS, WIDTH, HEIGHT } from '../config.js';
import { geluid } from '../geluid.js';
import { SPELERS } from '../spelers.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // simple pink loading bar
    const bar = this.add.rectangle(WIDTH / 2 - 80, HEIGHT / 2, 0, 6, COLORS.pink).setOrigin(0, 0.5);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, 164, 10).setStrokeStyle(1, COLORS.white);
    this.load.on('progress', (p) => (bar.width = 160 * p));

    this.load.spritesheet('opa', 'assets/sprites/opa.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('krantenkop', 'assets/sprites/krantenkop.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('clickbait', 'assets/sprites/clickbait.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('betaalmuur', 'assets/sprites/betaalmuur.png', { frameWidth: 16, frameHeight: 64 });
    this.load.spritesheet('liveblog', 'assets/sprites/liveblog.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('updateje', 'assets/sprites/updateje.png', { frameWidth: 12, frameHeight: 12 });
    this.load.spritesheet('opiniestuk', 'assets/sprites/opiniestuk.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('factchecker', 'assets/sprites/factchecker.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('scootmobiel', 'assets/sprites/scootmobiel.png', { frameWidth: 40, frameHeight: 24 });
    this.load.spritesheet('terreinwagen', 'assets/sprites/terreinwagen.png', { frameWidth: 56, frameHeight: 30 });
    this.load.spritesheet('bakfiets', 'assets/sprites/bakfiets.png', { frameWidth: 48, frameHeight: 28 });
    this.load.spritesheet('karretje', 'assets/sprites/karretje.png', { frameWidth: 38, frameHeight: 26 });
    this.load.spritesheet('breaking', 'assets/sprites/breaking.png', { frameWidth: 64, frameHeight: 16 });
    this.load.image('computer', 'assets/sprites/computer.png');
    this.load.image('werkbank', 'assets/sprites/werkbank.png');
    this.load.image('picknick', 'assets/sprites/picknick.png');
    this.load.image('knuffelboom', 'assets/sprites/knuffelboom.png');
    this.load.spritesheet('opa_h', 'assets/sprites/opa_banhammer.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('snor', 'assets/sprites/snor.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('snor_h', 'assets/sprites/snor_banhammer.png', { frameWidth: 48, frameHeight: 48 });
    this.load.image('hud_icon_snor', 'assets/ui/hud_icon_snor.png');
    this.load.spritesheet('amazone', 'assets/sprites/amazone.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('amazone_h', 'assets/sprites/amazone_banhammer.png', { frameWidth: 48, frameHeight: 48 });
    this.load.image('hud_icon_amazone', 'assets/ui/hud_icon_amazone.png');
    this.load.spritesheet('oma', 'assets/sprites/oma.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('oma_h', 'assets/sprites/oma_banhammer.png', { frameWidth: 48, frameHeight: 48 });
    this.load.image('hud_icon_oma', 'assets/ui/hud_icon_oma.png');
    this.load.spritesheet('powerups', 'assets/sprites/powerups.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('aluhoed', 'assets/sprites/aluhoed.png');
    this.load.spritesheet('moderator', 'assets/sprites/moderator.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('banwave', 'assets/sprites/banwave.png', { frameWidth: 24, frameHeight: 12 });
    this.load.image('waarschuwing', 'assets/sprites/waarschuwing.png');
    this.load.spritesheet('tiles_dorp', 'assets/tiles/dorp.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('dorp_ver', 'assets/backgrounds/dorp_ver.png');
    this.load.image('dorp_midden', 'assets/backgrounds/dorp_midden.png');
    this.load.spritesheet('klimaatpaus', 'assets/sprites/klimaatpaus.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('windmolen', 'assets/sprites/windmolen.png', { frameWidth: 32, frameHeight: 56 });
    this.load.image('akkoord', 'assets/sprites/akkoord.png');
    this.load.spritesheet('tiles_weiland', 'assets/tiles/weiland.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('weiland_ver', 'assets/backgrounds/weiland_ver.png');
    this.load.image('weiland_midden', 'assets/backgrounds/weiland_midden.png');
    this.load.spritesheet('stientje', 'assets/sprites/stientje.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('stikstofzone', 'assets/sprites/stikstofzone.png', { frameWidth: 48, frameHeight: 10 });
    this.load.image('formulier', 'assets/sprites/formulier.png');
    this.load.spritesheet('tiles_binnenhof', 'assets/tiles/binnenhof.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('binnenhof_ver', 'assets/backgrounds/binnenhof_ver.png');
    this.load.image('binnenhof_midden', 'assets/backgrounds/binnenhof_midden.png');
    this.load.spritesheet('jetset', 'assets/sprites/jetset.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('boek', 'assets/sprites/boek.png');
    this.load.image('envelop', 'assets/sprites/envelop.png');
    this.load.spritesheet('tiles_brussel', 'assets/tiles/brussel.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('brussel_ver', 'assets/backgrounds/brussel_ver.png');
    this.load.image('brussel_midden', 'assets/backgrounds/brussel_midden.png');
    this.load.spritesheet('brussel', 'assets/sprites/brussel.png', { frameWidth: 80, frameHeight: 80 });
    this.load.spritesheet('regeltje', 'assets/sprites/regeltje.png', { frameWidth: 16, frameHeight: 18 });
    this.load.image('richtlijn', 'assets/sprites/richtlijn.png');
    this.load.spritesheet('tiles_bos', 'assets/tiles/bos.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('bos_ver', 'assets/backgrounds/bos_ver.png');
    this.load.image('bos_midden', 'assets/backgrounds/bos_midden.png');
    this.load.spritesheet('naturist', 'assets/sprites/naturist.png', { frameWidth: 24, frameHeight: 32 });
    this.load.spritesheet('hond', 'assets/sprites/hond.png', { frameWidth: 24, frameHeight: 14 });
    this.load.image('uitgang', 'assets/sprites/uitgang.png');
    this.load.spritesheet('tiles_davos', 'assets/tiles/davos.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('davos_ver', 'assets/backgrounds/davos_ver.png');
    this.load.image('davos_midden', 'assets/backgrounds/davos_midden.png');
    this.load.spritesheet('klaus', 'assets/sprites/klaus.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('krekelburger', 'assets/sprites/krekelburger.png');
    this.load.image('flyer', 'assets/sprites/flyer.png');
    this.load.image('slagboom', 'assets/sprites/slagboom.png');
    this.load.image('jet', 'assets/sprites/jet.png');
    this.load.spritesheet('tiles_ai', 'assets/tiles/ai.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('ai_ver', 'assets/backgrounds/ai_ver.png');
    this.load.image('ai_midden', 'assets/backgrounds/ai_midden.png');
    this.load.spritesheet('kletsgpt', 'assets/sprites/kletsgpt.png', { frameWidth: 80, frameHeight: 72 });
    this.load.image('captcha', 'assets/sprites/captcha.png');
    this.load.spritesheet('tiles_navo', 'assets/tiles/navo.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('navo_ver', 'assets/backgrounds/navo_ver.png');
    this.load.image('navo_midden', 'assets/backgrounds/navo_midden.png');
    this.load.spritesheet('mark', 'assets/sprites/mark.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('nokia', 'assets/sprites/nokia.png');
    this.load.image('rekening', 'assets/sprites/rekening.png');
    this.load.spritesheet('tiles_lockdown', 'assets/tiles/lockdown.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('lockdown_ver', 'assets/backgrounds/lockdown_ver.png');
    this.load.image('lockdown_midden', 'assets/backgrounds/lockdown_midden.png');
    this.load.spritesheet('wappie', 'assets/sprites/wappie.png', { frameWidth: 24, frameHeight: 30 });
    this.load.spritesheet('boa', 'assets/sprites/boa.png', { frameWidth: 40, frameHeight: 32 });
    this.load.spritesheet('zendmast', 'assets/sprites/zendmast.png', { frameWidth: 32, frameHeight: 88 });
    this.load.spritesheet('wcmuur', 'assets/sprites/wcmuur.png', { frameWidth: 16, frameHeight: 64 });
    this.load.spritesheet('hugo', 'assets/sprites/hugo.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('mondkapje', 'assets/sprites/mondkapje.png');
    this.load.spritesheet('tiles_ns', 'assets/tiles/ns.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('ns_ver', 'assets/backgrounds/ns_ver.png');
    this.load.image('ns_midden', 'assets/backgrounds/ns_midden.png');
    this.load.spritesheet('conducteur', 'assets/sprites/conducteur.png', { frameWidth: 24, frameHeight: 32 });
    this.load.spritesheet('koffer', 'assets/sprites/koffer.png', { frameWidth: 20, frameHeight: 24 });
    this.load.spritesheet('poortje', 'assets/sprites/poortje.png', { frameWidth: 16, frameHeight: 64 });
    this.load.spritesheet('wouter', 'assets/sprites/wouter.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('kofferkar', 'assets/sprites/kofferkar.png', { frameWidth: 40, frameHeight: 26 });
    this.load.image('boete', 'assets/sprites/boete.png');
    this.load.image('blad', 'assets/sprites/blad.png');
    this.load.spritesheet('tiles_schiphol', 'assets/tiles/schiphol.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('band', 'assets/tiles/band.png');
    this.load.image('schiphol_ver', 'assets/backgrounds/schiphol_ver.png');
    this.load.image('schiphol_midden', 'assets/backgrounds/schiphol_midden.png');
    this.load.spritesheet('toerist', 'assets/sprites/toerist.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('scanpoort', 'assets/sprites/scanpoort.png', { frameWidth: 16, frameHeight: 64 });
    this.load.spritesheet('dirk', 'assets/sprites/dirk.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('bak', 'assets/sprites/bak.png');
    this.load.image('paspoort', 'assets/sprites/paspoort.png');
    this.load.spritesheet('tiles_npo', 'assets/tiles/npo.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('npo_ver', 'assets/backgrounds/npo_ver.png');
    this.load.image('npo_midden', 'assets/backgrounds/npo_midden.png');
    this.load.spritesheet('gast', 'assets/sprites/gast.png', { frameWidth: 24, frameHeight: 32 });
    this.load.spritesheet('cameraman', 'assets/sprites/cameraman.png', { frameWidth: 40, frameHeight: 32 });
    this.load.spritesheet('decorstuk', 'assets/sprites/decorstuk.png', { frameWidth: 16, frameHeight: 64 });
    this.load.spritesheet('arjen', 'assets/sprites/arjen.png', { frameWidth: 80, frameHeight: 64 });
    this.load.spritesheet('beeld', 'assets/sprites/beeld.png', { frameWidth: 22, frameHeight: 18 });
    this.load.image('petitie', 'assets/sprites/petitie.png');
    this.load.spritesheet('props', 'assets/sprites/props.png', { frameWidth: 16, frameHeight: 20 });
    this.load.spritesheet('particles', 'assets/sprites/particles.png', { frameWidth: 6, frameHeight: 6 });
    this.load.spritesheet('tiles_zolder', 'assets/tiles/zolder.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('touch', 'assets/ui/touch_buttons.png', { frameWidth: 24, frameHeight: 24 });
    this.load.image('zolder_ver', 'assets/backgrounds/zolder_ver.png');
    this.load.image('zolder_midden', 'assets/backgrounds/zolder_midden.png');
    this.load.image('hud_icon', 'assets/ui/hud_icon.png');
    this.load.image('font', 'assets/ui/font.png');
    this.load.image('font_bold', 'assets/ui/font_bold.png');
  }

  create() {
    document.getElementById('laden')?.remove();
    geluid.init(this.game);
    geluid.laad('rock');   // the first level's song: ready by the time you press SPELEN

    // Pixel font from assets/ui/font.png
    const fontData = Phaser.GameObjects.RetroFont.Parse(this, {
      image: 'font',
      width: 6,
      height: 8,
      chars: FONT_CHARS,
      charsPerRow: 16,
      spacing: { x: 0, y: 0 },
      offset: { x: 0, y: 0 },
      lineSpacing: 2,
    });
    this.cache.bitmapFont.add('font', fontData);
    this.cache.bitmapFont.add('font_bold', Phaser.GameObjects.RetroFont.Parse(this, {
      image: 'font_bold',
      width: 7,
      height: 8,
      chars: FONT_CHARS,
      charsPerRow: 16,
      spacing: { x: 0, y: 0 },
      offset: { x: 0, y: 0 },
      lineSpacing: 2,
    }));

    // Player animations, for every character (frame numbers match tools/make-art.mjs):
    // 'opa-walk', 'snor-walk', ... and with the banhammer 'opa-walk-h', 'snor-walk-h', ...
    for (const sp of Object.values(SPELERS)) {
      const a = (name, frames, frameRate, repeat = -1) =>
        this.anims.create({ key: `${sp.key}-${name}`, frames: this.anims.generateFrameNumbers(sp.sprite, { frames }), frameRate, repeat });
      a('idle', [0, 1], 2);
      a('walk', [2, 3, 4, 5], 9);
      a('jump', [6], 1);
      a('fall', [7], 1);
      a('attack', [8, 9, 10], sp.wapen === 'klus' || sp.wapen === 'bord' ? 14 : 16, 0);
      a('hurt', [11], 1);
      if (sp.liggen) a('lie', [16, 17], 2);   // VEGAMUTS: lying down in protest
      if (sp.key !== 'opa') a('klaar', [18, 19], 2);   // end of the level: beer, picnic, tree hug
      a('rage', [12, 13, 14, 15], 14);
      const h = (name, frames, frameRate, repeat = -1) =>
        this.anims.create({ key: `${sp.key}-${name}-h`, frames: this.anims.generateFrameNumbers(sp.spriteHamer, { frames }), frameRate, repeat });
      h('idle', [0, 1], 2);
      h('walk', [2, 3, 4, 5], 9);
      h('jump', [6], 1);
      h('fall', [7], 1);
      h('attack', [8, 9, 10], 13, 0);
      h('hurt', [11], 1);
    }

    this.anims.create({ key: 'kk-walk', frames: this.anims.generateFrameNumbers('krantenkop', { frames: [0, 1, 2, 3] }), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'lb-live', frames: this.anims.generateFrameNumbers('liveblog', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'upd-walk', frames: this.anims.generateFrameNumbers('updateje', { frames: [0, 1] }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'op-walk', frames: this.anims.generateFrameNumbers('opiniestuk', { frames: [0, 1, 2, 3] }), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'fc-walk', frames: this.anims.generateFrameNumbers('factchecker', { frames: [0, 1, 2, 3] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'scoot', frames: this.anims.generateFrameNumbers('scootmobiel', { frames: [0, 1] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'bakfiets', frames: this.anims.generateFrameNumbers('bakfiets', { frames: [0, 1] }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'karretje', frames: this.anims.generateFrameNumbers('karretje', { frames: [0, 1] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: '4x4', frames: this.anims.generateFrameNumbers('terreinwagen', { frames: [0, 1] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'mod-idle', frames: this.anims.generateFrameNumbers('moderator', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'mod-roll', frames: this.anims.generateFrameNumbers('moderator', { frames: [2, 3] }), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'paus-idle', frames: this.anims.generateFrameNumbers('klimaatpaus', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'paus-walk', frames: this.anims.generateFrameNumbers('klimaatpaus', { frames: [2, 3] }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'stien-idle', frames: this.anims.generateFrameNumbers('stientje', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'stien-walk', frames: this.anims.generateFrameNumbers('stientje', { frames: [2, 3] }), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'jet-idle', frames: this.anims.generateFrameNumbers('jetset', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'jet-spin', frames: this.anims.generateFrameNumbers('jetset', { frames: [2, 3] }), frameRate: 14, repeat: -1 });
    this.anims.create({ key: 'brussel-idle', frames: this.anims.generateFrameNumbers('brussel', { frames: [0, 1] }), frameRate: 2, repeat: -1 });
    this.anims.create({ key: 'brussel-crawl', frames: this.anims.generateFrameNumbers('brussel', { frames: [2, 3] }), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'nat-walk-a', frames: this.anims.generateFrameNumbers('naturist', { frames: [0, 1, 2, 3] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'nat-walk-b', frames: this.anims.generateFrameNumbers('naturist', { frames: [4, 5, 6, 7] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'hond-walk', frames: this.anims.generateFrameNumbers('hond', { frames: [0, 1, 2, 3] }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'klaus-idle', frames: this.anims.generateFrameNumbers('klaus', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'klaus-walk', frames: this.anims.generateFrameNumbers('klaus', { frames: [2, 3] }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'wappie-walk', frames: this.anims.generateFrameNumbers('wappie', { frames: [0, 1, 2, 3] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'boa-walk', frames: this.anims.generateFrameNumbers('boa', { frames: [0, 1, 2, 3] }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'zendmast', frames: this.anims.generateFrameNumbers('zendmast', { frames: [0, 1] }), frameRate: 2, repeat: -1 });
    this.anims.create({ key: 'hugo-praat', frames: this.anims.generateFrameNumbers('hugo', { frames: [0, 1] }), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'hugo-dans', frames: this.anims.generateFrameNumbers('hugo', { frames: [4, 5, 6, 5] }), frameRate: 7, repeat: -1 });
    for (const [key, sheet, frames, frameRate] of [
      ['conducteur-walk', 'conducteur', [0, 1, 2, 3], 7], ['koffer-rol', 'koffer', [0, 1], 10], ['kofferkar', 'kofferkar', [0, 1], 12],
      ['wouter-idle', 'wouter', [0, 1], 3], ['wouter-walk', 'wouter', [2, 3], 6], ['wouter-wacht', 'wouter', [6, 7], 2],
      ['toerist-walk', 'toerist', [0, 1, 2, 3], 7], ['gast-walk', 'gast', [0, 1, 2, 3], 8], ['cameraman-walk', 'cameraman', [0, 1, 2, 3], 6],
      ['dirk-idle', 'dirk', [0, 1], 2], ['dirk-walk', 'dirk', [2, 3], 4], ['dirk-eet', 'dirk', [7, 8], 3],
      ['arjen-praat', 'arjen', [0, 1], 5], ['arjen-uitleg', 'arjen', [2, 3], 5], ['arjen-flop', 'arjen', [6, 7], 3],
    ]) this.anims.create({ key, frames: this.anims.generateFrameNumbers(sheet, { frames }), frameRate, repeat: -1 });
    this.anims.create({ key: 'mark-idle', frames: this.anims.generateFrameNumbers('mark', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'mark-fiets', frames: this.anims.generateFrameNumbers('mark', { frames: [2, 3] }), frameRate: 9, repeat: -1 });
    this.anims.create({ key: 'mark-eten', frames: this.anims.generateFrameNumbers('mark', { frames: [4, 5] }), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'gpt-idle', frames: this.anims.generateFrameNumbers('kletsgpt', { frames: [0, 1] }), frameRate: 2, repeat: -1 });
    this.anims.create({ key: 'regeltje', frames: this.anims.generateFrameNumbers('regeltje', { frames: [0, 1] }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'windmolen', frames: this.anims.generateFrameNumbers('windmolen', { frames: [0, 1, 2] }), frameRate: 14, repeat: -1 });
    this.anims.create({ key: 'banwave', frames: this.anims.generateFrameNumbers('banwave', { frames: [0, 1] }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'breaking-fly', frames: this.anims.generateFrameNumbers('breaking', { frames: [0, 1] }), frameRate: 12, repeat: -1 });

    // ?spelen in the address skips the start screen (handy for testing)
    if (new URLSearchParams(location.search).has('spelen')) {
      this.registry.set('ronde', Number(new URLSearchParams(location.search).get('ronde')) || 1);
      this.registry.set('duimpjes', 0);
      this.registry.set('opaModus', new URLSearchParams(location.search).get('opamodus') === '1');
      this.registry.set('speler', new URLSearchParams(location.search).get('speler') || 'opa');
      this.registry.set('tempo', Number(new URLSearchParams(location.search).get('tempo')) || 1);
      this.scene.start('Game');
      this.scene.launch('UI');
    } else {
      this.scene.start('Title');
    }
  }
}
