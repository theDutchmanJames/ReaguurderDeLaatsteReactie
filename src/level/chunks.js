// Hand-made level pieces. The generator strings random pieces together.
//
// Each piece is 6 rows high; the bottom row sits directly on the floor.
// Opa can jump about 3 tiles high, so a box tower of 3 is the most he can climb
// in one go, and '=' platforms should be on row 4 (from the top: the 4th row)
// or reachable from something lower.
//
//   .  empty            B  cardboard box (solid)     S  suitcase (solid)
//   =  shelf plank: you can jump up through it from below and stand on it
//      k  walking newspaper     n  old newspaper stack
//   l  LEGO brick (on the floor or on top of something solid)
//   p  power-up spot (floats; often a reward on top of something)
//   c  clickbait            b  liveblog (laptop)      o  opiniestuk (fat column)
//   f  factchecker          w  betaalmuur: paywall, 4 tiles high, must be broken
//      (put 'w' in the bottom row and keep the 3 rows above it empty)
//
// Avoid pits that are only 1 tile wide between walls: Opa gets stuck in them.
//
// moeilijk (difficulty): 1 = easy, 2 = medium, 3 = hard.
// Round 1 only uses 1, round 2 uses 1-2, from round 3 everything.

export const CHUNKS = [
  {
    naam: 'rustig begin', moeilijk: 1, rows: [
      '............',
      '............',
      '............',
      '............',
      '......p.....',
      '...n....l...',
    ],
  },
  {
    naam: 'dozentrap', moeilijk: 1, rows: [
      '..............',
      '..............',
      '......p.......',
      '......B.......',
      '....BBB.......',
      '..BBBBB....k..',
    ],
  },
  {
    naam: 'koffers', moeilijk: 1, rows: [
      '............',
      '............',
      '............',
      '............',
      '...S....S...',
      '...S..k.S...',
    ],
  },
  {
    naam: 'plankje', moeilijk: 1, rows: [
      '..............',
      '..............',
      '.....p........',
      '....====......',
      '..............',
      '..k.......n...',
    ],
  },
  {
    naam: 'oude kranten', moeilijk: 1, rows: [
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..n...n...',
    ],
  },
  {
    naam: 'lego-mijnenveld', moeilijk: 2, rows: [
      '..............',
      '..............',
      '..............',
      '..............',
      '..............',
      '..l..l..l..k..',
    ],
  },
  {
    naam: 'op en af', moeilijk: 2, rows: [
      '................',
      '.......p........',
      '......===.......',
      '....B.....B.....',
      '..BBB.....BBB...',
      'BBBBB..k..BBBBB.',
    ],
  },
  {
    naam: 'krantenhinderlaag', moeilijk: 2, rows: [
      '..............',
      '..............',
      '..............',
      '..............',
      '.......B......',
      '..k...BB...c..',
    ],
  },
  {
    naam: 'toren', moeilijk: 2, rows: [
      '............',
      '.....p......',
      '......k.....',
      '.....BB.....',
      '....BBB.....',
      '..BBBBBB....',
    ],
  },
  {
    naam: 'balkonnetjes', moeilijk: 2, rows: [
      '................',
      '................',
      '................',
      '...====...====..',
      '................',
      '....l..k....l...',
    ],
  },
  {
    naam: 'redactievergadering', moeilijk: 3, rows: [
      '................',
      '................',
      '................',
      '................',
      '......SS........',
      '..k...SS..f..k..',
    ],
  },
  {
    naam: 'zigzag', moeilijk: 3, rows: [
      '...........p......',
      '..........===.....',
      '..................',
      '....===......===..',
      '..................',
      '..l....k..l....k..',
    ],
  },
  {
    naam: 'verhuisdozen', moeilijk: 3, rows: [
      '..................',
      '........p.........',
      '........BB........',
      '......BBBB...k....',
      '....BBBBBB..BB....',
      '..k.BBBBBB.lBB..k.',
    ],
  },
  {
    naam: 'kofferberg', moeilijk: 3, rows: [
      '................',
      '.....p..........',
      '.....S..........',
      '....SS....b.....',
      '...SSS...SSS....',
      '..SSSS.l.SSS.k..',
    ],
  },
  {
    naam: 'klikaas', moeilijk: 1, rows: [
      '............',
      '............',
      '............',
      '............',
      '.......p....',
      '...c......n.',
    ],
  },
  {
    naam: 'betaalmuur', moeilijk: 1, rows: [
      '..............',
      '..............',
      '..............',
      '..............',
      '..........p...',
      '..n...w.....n.',
    ],
  },
  {
    naam: 'liveblog op de kast', moeilijk: 2, rows: [
      '..............',
      '..............',
      '..............',
      '......b.......',
      '.....BBB......',
      '..k..BBB...l..',
    ],
  },
  {
    naam: 'factcheck', moeilijk: 2, rows: [
      '..............',
      '..............',
      '.......p......',
      '......===.....',
      '..............',
      '..f.......f...',
    ],
  },
  {
    naam: 'opinierubriek', moeilijk: 3, rows: [
      '................',
      '................',
      '................',
      '................',
      '..........p.....',
      '..o....c.....w..',
    ],
  },
  {
    naam: 'betaalde redactie', moeilijk: 3, rows: [
      '..................',
      '..................',
      '..............p...',
      '.......b.....===..',
      '......BBB.........',
      '..f...BBB..w...o..',
    ],
  },
];
