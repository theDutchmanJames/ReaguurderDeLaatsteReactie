// The playable characters. Pick one in the start menu (SPELER).
//
//   sprite / spriteHamer   sprite sheets (same frame layout for everyone)
//   hudNaam                name at the top of the screen
//   icoon                  the stencil icon in the pink block
//   bukken                 what he says when you press down
//   zitten                 game over line
//   gelijk                 title of the finale screen
//   hoedDy                 how much higher the tin-foil hat sits on his head
//   mmm                    what they say when eating oma's gehaktballetje (optional)
//   pickups                their own look for a power-up: { koffie: { frame, tekst } } (optional)

export const SPELERS = {
  opa: {
    key: 'opa',
    naam: 'OPA',
    sprite: 'opa',
    spriteHamer: 'opa_h',
    hudNaam: 'CENSUUR!',
    icoon: 'hud_icon',
    bukken: 'DAT GAAT IK LEKKER FF NIET LOPEN TE PROBEREN', // "gaat" on purpose: inside joke
    zitten: 'OPA MOET EVEN GAAN ZITTEN.',
    gelijk: 'OPA HEEFT GELIJK!',
    hoedDy: 0,
    wapen: 'keyboard',
    woorden: null,           // null = the normal shouts
  },
  snor: {
    key: 'snor',
    naam: 'SNOR',
    sprite: 'snor',
    spriteHamer: 'snor_h',
    hudNaam: 'SNOR',
    icoon: 'hud_icon_snor',
    bukken: 'EEN COWBOY BUKT VOOR NIEMAND.',
    zitten: 'SNOR MOET EVEN ZITTEN.',
    gelijk: 'SNOR HEEFT GELIJK!',
    hoedDy: -4,
    wapen: 'klus',           // the klustoetsenbord: sledgehammer with a keyboard taped on
    woorden: ['BONK!', 'TIK TIK BONK!', 'KLUSJE GEKLAARD!', 'VASTGETAPET!', 'YEEHAW!', 'OPHEF!'],
    pickups: { koffie: { frame: 8, tekst: 'YEEHAW, EEN PILSJE!' } },   // beer instead of coffee
  },
  amazone: {
    key: 'amazone',
    naam: 'AMAJOANNE',
    sprite: 'amazone',
    spriteHamer: 'amazone_h',
    hudNaam: 'AMAJOANNE',
    icoon: 'hud_icon_amazone',
    bukken: 'BUKKEN? AMAJOANNE BUIGT VOOR NIEMAND.',
    zitten: 'AMAJOANNE MOET EVEN ZITTEN.',
    gelijk: 'ZIJ HEEFT ALTIJD GELIJK!',
    hoedDy: -1,
    wapen: 'gitaar',         // an acoustic guitar, swung like an axe
    woorden: ['TJOENG!', 'ROCK ON!', 'POWERAKKOORD!', 'AAAIIIII!', 'NEE DUS!', 'DAT DACHT IK NIET!'],
    mmm: 'NOU LEKKER HOOR, PLANT.',
    pickups: { pil: { frame: 7 } },   // tofu instead of oma's meatball
  },
  oma: {
    key: 'oma',
    naam: 'OMA',
    sprite: 'oma',
    spriteHamer: 'oma_h',
    hudNaam: 'OMA',
    icoon: 'hud_icon_oma',
    bukken: 'BUIG ZELF, TRUT!',
    zitten: 'OMA GAAT EVEN ZITTEN. MET EEN DROOG WITJE.',
    gelijk: 'OMA HEEFT GELIJK. ZOALS ALTIJD.',
    hoedDy: 0,
    wapen: 'pollepel',       // a wooden cooking spoon
    mmm: 'MMM... MIJN EIGEN GEHAKTBALLETJE!',
    pickups: { koffie: { frame: 6, tekst: 'EEN DROOG WITJE!' } },   // dry white wine instead of coffee
    // a posh lady: she only complains about Opa, and about manners
    woorden: ['FOEI!', 'NET ALS OPA!', 'DAT DOET MEN NIET!', 'HOE ONBESCHOFT!', 'OPA, KIJK NOU!', 'NOU NOU!', 'EERST JE BORD LEEG!', 'TOK!', 'IN JE MANDIEBAK!'],
  },
};

export const spelerVan = (registry) => SPELERS[registry.get('speler')] ?? SPELERS.opa;
