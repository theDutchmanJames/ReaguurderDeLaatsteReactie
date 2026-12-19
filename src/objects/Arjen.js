import { Baas } from './Baas.js';

const QUOTES = [
  'EN DAT IS DUS RAAR.', 'LATEN WE DAT EENS UITLEGGEN.', 'WANT WAT BLIJKT?', 'DIT KUN JE NIET VERZINNEN!',
  'IK HEB HIER EEN GRAFIEKJE.', 'EN TOEN DACHT IK: PETITIE!', 'MAAR ER IS GOED NIEUWS. NEE, GRAPJE.',
];

// Boss of Hilversum: Arjen Luibach, satirist behind a desk (a parody, not a real person).
// Attacks: pictures flying off his screen (low: jump, high: stay down; you can also smash them),
// canned laughter rolling over the floor, and petitions. Every third turn a joke falls flat:
// hits count double. Afterwards he escapes to the other side during the commercials.
// Emits: 'quote', 'beeld' (x, dir, hoog), 'slam', 'throw', 'krekels', 'defeated'.
export class Arjen extends Baas {
  static MUZIEK = 'anthem';   // his own song (see muziek.js)
  static HP = 12;

  constructor(scene, x, y, arena, hp) {
    super(scene, x, y, arena, hp, 'arjen', [24, 52], [22, 9]);
    this.zwak = ['flop'];
    this.frameAu = 8;
    this.naam = 'ARJEN LUIBACH';
    this.banner = 'ARJEN LUIBACH LEGT HET UIT!';
    this.auwTeksten = ['AU! DAT IS GEEN SATIRE!', 'DAT KNIPPEN WE ERUIT!', 'MIJN GRAFIEKJE!', 'HIER KOMT EEN ITEM OVER!'];
    this.schotTeksten = { banwave: 'ZO GRAPPIG WAS HET NIET!' };
    this.verslagenTekst = 'UITZENDING GESTAAKT!';
    this.laatsteWoorden = 'DIT WAS DE LAATSTE AFLEVERING!';
    this.opaTekst = 'KOMT ER NU EINDELIJK EEN WESTERN?';
  }

  update(time, delta, opa) {
    if (this.dead) return;
    this.timer -= delta;
    this.body.setVelocityX(0);
    const toOpa = Math.sign(opa.x - this.x) || -1;

    switch (this.state) {
      case 'intro': this.intro('GOEDENAVOND! EN WELKOM BIJ HET ENIGE JUISTE STANDPUNT!'); break;

      case 'idle':
        this.face(toOpa);
        this.play('arjen-praat', true);
        if (this.timer <= 0) this.nextAttack();
        break;

      case 'uitleg': // four pictures, high and low
        this.face(toOpa);
        this.play('arjen-uitleg', true);
        if (this.timer <= 0) {
          this.emit('beeld', this.x + this.dir * 30, this.dir, this.count % 2 === 1);
          this.timer = 850 / this.anger;
          if (++this.count >= 4) this.setState('idle', 1100 / this.anger);
        }
        break;

      case 'grap': // waits for the laugh... and there it comes
        this.pose(4);
        if (this.timer <= 0) { this.emit('slam', this.x, 'HA. HA. HA.'); this.setState('idle', 1300 / this.anger); }
        break;

      case 'petitie':
        this.pose(5);
        this.face(toOpa);
        if (this.timer <= 0) {
          this.emit('throw', this.x + this.dir * 24, this.y - 16, 'petitie');
          this.timer = 420 / this.anger;
          if (++this.count >= 4) this.setState('idle', 1000 / this.anger);
        }
        break;

      case 'flop': // silence. crickets. now!
        this.play('arjen-flop', true);
        if (this.timer <= 0) { this.emit('quote', 'WE ZIJN ZO TERUG, NA DE RECLAME!'); this.setState('reclame', 900); }
        break;

      case 'reclame': // and he's on the other side of the studio
        this.setAlpha(Math.max(0, this.timer / 900));
        if (this.timer <= 0) {
          const { left, right } = this.arena;
          this.setPosition(this.x > (left + right) / 2 ? left + 70 : right - 70, this.y);
          this.setAlpha(1);
          this.setState('idle', 800 / this.anger);
        }
        break;
    }
  }

  nextAttack() {
    this.beurt++;
    this.count = 0;
    if (this.beurt % 3 === 0) {
      this.emit('krekels');
      this.emit('quote', this.kies(['EH... SNAPT U HEM?', 'DAT WAS DE GRAP.', 'NORMAAL LACHEN ZE HIER.']));
      this.setState('flop', 2800);
      return;
    }
    const attack = this.kies(['uitleg', 'grap', 'petitie'].filter((a) => a !== this.lastAttack));
    this.lastAttack = attack;
    this.emit('quote', attack === 'petitie' ? 'AL 40.000 HANDTEKENINGEN!' : this.kies(QUOTES));
    this.setState(attack, 700 / this.anger);
  }
}
