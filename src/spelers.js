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
//   pickups                their own look for a power-up: { koffie: { frame, tekst } } (optional;
//                          tekst can be a list: then a random line each time)
//   caps                   their own CAPS LOCK MODE comments (optional; default: src/woorden.js)
//   voertuig               their own vehicle for the scootmobiel power-up (optional)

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
  // SNOR: a rugged, stoic handyman who likes cowboys (hence the hat and the
  // moustache), big 4x4 diesel off-roaders, campfires, and does not like
  // the government. He says little. Full stops, not exclamation marks.
  snor: {
    key: 'snor',
    naam: 'SNOR',
    sprite: 'snor',
    spriteHamer: 'snor_h',
    hudNaam: 'SNOR',
    icoon: 'hud_icon_snor',
    bukken: 'EEN COWBOY BUKT VOOR NIEMAND.',
    zitten: 'SNOR GAAT EVEN BIJ HET KAMPVUUR ZITTEN.',
    gelijk: 'SNOR HEEFT GELIJK. ZONDER VERGUNNING.',
    hoedDy: -4,
    wapen: 'klus',           // the klustoetsenbord: sledgehammer with a keyboard taped on
    woorden: ['BONK.', 'GEREGELD.', 'KLUSJE.', 'YEP.', 'DAT IS DAT.', 'ZELF GEFIKST.', 'VASTGETAPET.', 'YEEHAW.'],
    mmm: 'WORST VAN HET KAMPVUUR. GOED.',
    pickups: {
      koffie: { frame: 8, tekst: 'YEEHAW, EEN PILSJE!' },   // beer instead of coffee
      pil: { frame: 10 },                                    // a campfire sausage instead of the meatball
      scoot: { frame: 9 },                                   // his 4x4 instead of the scootmobiel
    },
    // the scootmobiel power-up becomes his lifted diesel 4x4; he stands in the back
    voertuig: {
      key: 'terreinwagen', anim: '4x4', lift: 12, dx: 13,
      tekst: 'DIESEL.', op: 'TANK LEEG.', woorden: ['PLATGEREDEN.', 'OFFROAD.', 'VROEM.', 'UIT DE WEG.'],
    },
    caps: [
      'BLIJF VAN MIJN DIESEL AF!!',
      'DEN HAAG KAN DE BOOM IN!!',
      'IK STOOK WAT IK WIL!!',
      'KAMPVUUR IS GEEN MISDAAD!!',
      'MILIEUZONE? NOOIT VAN GEHOORD!!',
      'ROETFILTER ERUIT!!',
      'GEEN VERGUNNING NODIG!!',
      'MIJN ERF, MIJN REGELS!!',
      'IK REGEL HET ZELF WEL!!',
      'V8 VOOR ALTIJD!!',
      'NOG EEN HOUTBLOK EROP!!',
      'OVERHEID? NEE DANK JE!!',
      'BELASTING OP DIESEL?! NEE!!',
      'OFFROAD IS EEN LEVENSSTIJL!!',
      'YEEHAW!!!',
    ],
  },
  amazone: {
    key: 'amazone',
    naam: 'VEGAMUTS',
    sprite: 'amazone',
    spriteHamer: 'amazone_h',
    hudNaam: 'VEGAMUTS',
    icoon: 'hud_icon_amazone',
    bukken: 'BUKKEN? IK KNUFFEL LIEVER EEN BOOM.',
    zitten: 'VEGAMUTS GAAT EVEN EEN BOOM KNUFFELEN.',
    gelijk: 'ZIJ HEEFT ALTIJD GELIJK!',
    hoedDy: -1,
    wapen: 'bord',           // a cardboard protest sign on a stick
    // VEGAMUTS: a vegan hippie who hugs trees. She will tell you she is vegan. Again.
    woorden: ['VLEES IS MOORD!', 'DEMONSTRATIE!', 'WIJ ZIJN HIER!', 'GA EENS LINZEN ETEN!', 'IK BEN VEGAN, HOOR!', 'NEE DUS!', 'ACTIE!'],
    caps: [
      'VLEES IS MOORD!!',
      'HAVERMELK!!1!',
      'IK BEN VEGAN, HEB IK DAT AL GEZEGD?!',
      'KOEIEN ZIJN OOK MENSEN!!',
      'WAT DACHT JE VAN LINZEN?!',
      'IS DAT LEER?!',
      'OPA, EET EENS EEN BIETJE!!',
      'KLIMAATNOODTOESTAND!!',
      'MINDER VLIEGEN!!1!',
      'BAMBOE RIETJES!!',
      'QUINOA!!!',
      'TOFU IS OOK LEKKER!!',
      'PLANTAARDIG!!',
      'DE AARDE HUILT!!',
      'BIOLOGISCH AFBREEKBAAR!!',
      'FIETS GEWOON!!',
      'NOU LEKKER HOOR, PLANT!!',
    ],
    mmm: 'NOU LEKKER HOOR, PLANT.',
    pickups: {
      koffie: {                                                           // home-brewed kombucha instead of coffee
        frame: 13,
        tekst: ['KOMBUCHA! MIJN DARMFLORA ZINGT!', 'ZELF GEBROUWEN IN DE BADKUIP!', 'SMAAKT NAAR AZIJN, MAAR HEEL GEZOND!', 'DE SCOBY HEET GERARD.'],
      },
      pil: { frame: 7 },                                                  // tofu instead of oma's meatball
      scoot: { frame: 11 },                                               // her bakfiets
    },
    // the scootmobiel power-up becomes a bakfiets full of vegetables
    voertuig: {
      key: 'bakfiets', anim: 'bakfiets', lift: 6, dx: 7, geluid: 'bel',
      tekst: 'BAKFIETS! UITSTOOTVRIJ!', op: 'KETTING ERAF...', woorden: ['RING RING!', 'OPZIJ, IK FIETS!', 'GROENE GOLF!', 'UITSTOOTVRIJ!'],
    },
  },
  // OMA: complains about Opa first and foremost, loves good food, and is posh
  // in how she carries herself ("ordinair!"). Dutch only.
  oma: {
    key: 'oma',
    naam: 'OMA',
    sprite: 'oma',
    spriteHamer: 'oma_h',
    hudNaam: 'OMA',
    icoon: 'hud_icon_oma',
    bukken: 'BUIG ZELF, TRUT!',
    zitten: 'OMA GAAT EVEN ZITTEN. MET EEN DROOG WITJE.',
    gelijk: 'OMA HEEFT GELIJK. OPA, AFWASSEN.',
    hoedDy: 0,
    wapen: 'pollepel',       // a wooden cooking spoon
    mmm: 'MMM... MIJN EIGEN GEHAKTBALLETJE!',
    woorden: [
      'FOEI!', 'NET ALS OPA!', 'ORDINAIR!', 'DAT DOET MEN NIET!', 'HOE ONBESCHOFT!',
      'OPA, KIJK NOU!', 'EERST JE BORD LEEG!', 'HEB JIJ WEL GEGETEN?', 'IN JE MANDIEBAK!', 'TOK!',
    ],
    pickups: {
      koffie: { frame: 6, tekst: 'EEN DROOG WITJE!' },   // dry white wine instead of coffee
      scoot: { frame: 12 },                              // her shopping trolley
    },
    // the scootmobiel power-up becomes her shopping trolley; she pushes it ahead
    voertuig: {
      key: 'karretje', anim: 'karretje', lift: 0, dx: 22, lopen: true, geluid: 'rammel',
      tekst: 'OPZIJ, IK DOE BOODSCHAPPEN!', op: 'KARRETJE VOL.',
      woorden: ['OPZIJ!', 'AANSLUITEN, HOOR!', 'MIJN KARRETJE!', 'ORDINAIR!', 'ER KOMT EEN DAME AAN!'],
    },
    caps: [
      'OPA, JE SOKKEN!!',
      'ZET DIE TV ZACHTER!!',
      'WIE HEEFT DE KAAS OPGEGETEN?!',
      'MET JE MOND DICHT ETEN!!',
      'NIET MET JE SCHOENEN OP DE BANK!!',
      'ETEN IS KLAAR!! OPA?! OPA!!',
      'IK ZEG HET AL 50 JAAR!!',
      'DIT IS GEEN DROOG WITJE!!',
      'WAAR IS MIJN LEESBRIL?!',
      'DAT NOEMEN ZE EEN KROKET?!',
      'ORDINAIR!!!',
      'OPA, JAS UIT!!',
      'WIE LAAT DE WC-BRIL OMHOOG?!',
      'EERST JE GROENTE!!',
      'IN JE MANDIEBAK!!',
    ],
  },
};

export const spelerVan = (registry) => SPELERS[registry.get('speler')] ?? SPELERS.opa;
