import { Baas } from './Baas.js';

const QUOTES = [
  'VOLGENDE. NEE, NIET U.', 'WAT IS HET DOEL VAN UW BEZOEK? MAAKT MIJ OOK NIET UIT.', 'DAAR IS EEN ANDER LOKET VOOR.',
  'IK BEN HIER OOK NIET VOOR MIJN LOL.', 'ZUCHT...', 'DAT STAAT NIET IN MIJN CAO.', 'TREKT U EERST EVEN EEN NUMMERTJE.',
];

// Boss of Schiphol: Douanier Dirk, a customs officer who'd rather not work.
// Attacks: stamping (shockwaves), sliding trays over the floor, throwing passports, and
// confiscating your power-ups if you're close. Every third turn it's five o'clock: he sits
// down with his free, government-paid sandwich. Hits count double then, and three hits knock
// it out of his hands. If he gets to finish it, he recovers.
// Emits: 'quote', 'slam', 'kar' (dir, key), 'throw', 'afpakken', 'genezen', 'defeated'.
export class Dirk extends Baas {
  static MUZIEK = 'wachtrij';   // his own song (see muziek.js)
  static HP = 12;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, arena, hp, 'dirk', [26, 52], [18, 9]);
    this.zwak = ['pauze'];
    this.frameAu = 9;
    this.naam = 'DOUANIER DIRK';
    this.banner = 'DOUANIER DIRK KOMT ERAAN. ZODRA HIJ ZIN HEEFT.';
    this.auwTeksten = ['AU! DAT IS EEN ARBO-KWESTIE!', 'IK BEL DE VAKBOND!', 'HE! NIET ONDER WERKTIJD!', 'MIJN RUG!'];
    this.schotTeksten = { banwave: 'GESTEMPELD?!' };
    this.verslagenTekst = 'LOKET GESLOTEN!';
    this.laatsteWoorden = 'IK MELD ME ZIEK!';
    this.opaTekst = 'EN WIE BETAALT DAT BROODJE? IK!';
  }

  update(time, delta, opa) {
    if (this.dead) return;
    this.timer -= delta;
    const toOpa = Math.sign(opa.x - this.x) || -1;

    switch (this.state) {
      case 'intro': this.intro('NOU, VOORUIT DAN MAAR WEER...'); break;

      case 'idle':
        this.body.setVelocityX(0);
        this.face(toOpa);
        this.play('dirk-idle', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'sjokken': // shuffles over to confiscate your things
        this.face(toOpa);
        this.play('dirk-walk', true);
        this.body.setVelocityX(this.dir * 70 * this.anger);
        if (this.timer <= 0 || Math.abs(opa.x - this.x) < 55) { this.emit('quote', 'WAT HEBT U DAAR?'); this.setState('pakken', 650 / this.anger); }
        break;

      case 'pakken':
        this.pose(6);
        if (this.timer <= 0) { this.emit('afpakken'); this.setState('idle', 1200 / this.anger); }
        break;

      case 'stempel':
        this.pose(4);
        if (this.timer <= 0) {
          this.setFrame(5);
          this.emit('slam', this.x, this.kies(['AFGEWEZEN!', 'GESTEMPELD!', 'VOLGENDE!']));
          this.setState('na', 900 / this.anger);
        }
        break;
      case 'na': if (this.timer <= 0) this.setState('idle', 500 / this.anger); break;

      case 'bakken': // two trays over the floor
        this.pose(6);
        if (this.timer <= 0) {
          this.emit('kar', this.count % 2 ? -toOpa : toOpa, 'bak');
          this.timer = 1200 / this.anger;
          if (++this.count >= 2) this.setState('idle', 1400 / this.anger);
        }
        break;

      case 'paspoorten':
        this.pose(6);
        this.face(toOpa);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 22, this.y - 8, 'paspoort');
          this.timer = 430 / this.anger;
          if (++this.count >= 3) this.setState('idle', 1000 / this.anger);
        }
        break;

      case 'pauze': // five o'clock
        this.body.setVelocityX(0);
        this.play('dirk-eet', true);
        if (this.timer <= 0) {
          const erbij = Math.max(1, Math.round(this.maxHp * 0.12));
          this.hp = Math.min(this.maxHp, this.hp + erbij);
          this.emit('genezen');
          this.emit('quote', 'ZO. GRATIS SMAAKT TOCH HET LEKKERST.');
          this.setState('idle', 1200);
        }
        break;
    }
  }

  nextAttack() {
    this.beurt++;
    this.count = 0;
    if (this.beurt % 3 === 0) {
      this.emit('quote', this.kies(['VIJF UUR. IK WERK NIET OVER.', 'PAUZE! BROODJE VAN DE ZAAK.', 'VIJF UUR! HET LAND BETAALT, IK EET.']));
      this.setState('pauze', 4200);
      return;
    }
    const attack = this.kies(['sjokken', 'stempel', 'bakken', 'paspoorten'].filter((a) => a !== this.lastAttack));
    this.lastAttack = attack;
    if (Math.random() < 0.7) this.emit('quote', this.kies(QUOTES));
    this.setState(attack, attack === 'sjokken' ? 2200 : 650 / this.anger);
  }

  // three hits during his break and the sandwich is on the floor
  geraakt() {
    if (this.state !== 'pauze' || ++this.count < 3) return;
    this.emit('quote', 'MIJN BROODJE!!');
    this.setState('idle', 900);
  }
}
