// The playable characters. Pick one in the start menu (SPELER).
//
// ANY text below can be a single line 'LIKE THIS' or a list of lines
// ['LIKE THIS', 'OR THIS']: with a list the game picks a random line each time.
//
//   sprite / spriteHamer   sprite sheets (same frame layout for everyone)
//   hudNaam                name at the top of the screen
//   icoon                  the stencil icon in the pink block
//   bukken                 what he says when you press down (a list = random line)
//   liggen                 true: down lies down in protest instead (frames 16-17)
//   bossen                 per boss: { intro, verslagen } lines when it appears / is beaten (optional)
//   bossRaak               what they say when they hit a boss (optional)
//   zitten                 game over line
//   gelijk                 title of the finale screen
//   hoedDy                 how much higher the tin-foil hat sits on his head
//   mmm                    what they say when eating oma's gehaktballetje (optional)
//   pickups                their own version of a power-up: { koffie: { frame, tekst } } (optional).
//                          Works for banhammer, aluhoedje, koffie, pil, eerste and scoot.
//                          For pil the tekst is mmm.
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
    bukken: [
      'DAT GAAT IK LEKKER FF NIET LOPEN TE PROBEREN', // "gaat" on purpose: inside joke
      'MIJN RUG, JOH.',
      "DAT DEED IK IN '72 VOOR HET LAATST.",
    ],
    zitten: ['OPA MOET EVEN GAAN ZITTEN.', 'OPA GAAT EEN BOZE BRIEF SCHRIJVEN.'],
    gelijk: 'OPA HEEFT GELIJK!',
    hoedDy: 0,
    wapen: 'keyboard',
    woorden: null,           // null = the normal shouts
    mmm: ["MMM... OMA'S GEHAKTBALLETJE!", 'DAAR KAN GEEN SNACKBAR TEGENOP.'],
    pickups: {
      koffie: { tekst: ['BAKKIE LEUT!', 'ZWART. ZONDER FRATSEN.', 'EINDELIJK, EEN NORMALE KOFFIE.'] },
      aluhoedje: { tekst: ['ALUHOEDJE OP!', 'ZE LUISTEREN MEE, IK ZEG HET JE.'] },
    },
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
    bukken: ['NEE.', 'ALLEEN VOOR EEN LEKKE BAND.', 'STAAN IS OOK EEN MENING.'],
    zitten: ['SNOR GAAT EVEN BIJ HET KAMPVUUR ZITTEN.', 'SNOR ZEGT NIKS. SNOR DENKT.'],
    gelijk: 'SNOR HEEFT GELIJK. ZONDER VERGUNNING.',
    hoedDy: -4,
    wapen: 'klus',           // the klustoetsenbord: sledgehammer with a keyboard taped on
    woorden: ['BONK.', 'GEREGELD.', 'KLUSJE.', 'YEP.', 'DAT IS DAT.', 'ZELF GEFIKST.', 'VASTGETAPET.', 'YEEHAW.'],
    mmm: ['WORST VAN HET KAMPVUUR. GOED.', 'ZWART AAN DE BUITENKANT. PERFECT.'],
    pickups: {
      koffie: { frame: 8, tekst: ['YEEHAW, EEN PILSJE!', 'KOUD. GOED.'] },   // beer instead of coffee
      banhammer: { tekst: 'GEREEDSCHAP.' },
      aluhoedje: { tekst: 'ZE WETEN WAAR IK WOON.' },
      pil: { frame: 10 },                                    // a campfire sausage instead of the meatball
      scoot: { frame: 9 },                                   // his 4x4 instead of the scootmobiel
    },
    // the scootmobiel power-up becomes his lifted diesel 4x4; he stands in the back
    voertuig: {
      key: 'terreinwagen', anim: '4x4', lift: 12, dx: 13,
      tekst: ['DIESEL.', 'INSTAPPEN.', 'DE V8 ROEPT.'], op: ['TANK LEEG.', 'DIESEL OP. TYPISCH.'],
      woorden: ['PLATGEREDEN.', 'OFFROAD.', 'VROEM.', 'UIT DE WEG.'],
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
    liggen: true,            // down = lie down on the road in protest (needs frames 16-17)
    bukken: [
      'IK GA HIER LIGGEN. VOOR HET KLIMAAT.',
      'WIJ GAAN HIER NIET WEG!',
      'BLOKKADE! DEZE WEG IS VAN ONS!',
      'MIJN HAND ZIT VASTGELIJMD!',
      'TOETER MAAR, IK LIG HIER PRIMA.',
      'IK HEB HIER WEL GEWOON VRIJ VOOR GENOMEN.',
      'HEEFT IEMAND NOG HAVERMELK?',
      'DAT WATERKANON IS EIGENLIJK WEL LEKKER.',
      'OM VIJF UUR MOET IK WEG, YOGA.',
    ],
    zitten: ['VEGAMUTS GAAT EVEN EEN BOOM KNUFFELEN.', 'VEGAMUTS GAAT MEDITEREN.'],
    gelijk: 'ZIJ HEEFT ALTIJD GELIJK!',
    hoedDy: -1,
    wapen: 'bord',           // a cardboard protest sign on a stick
    // VEGAMUTS: a vegan hippie who hugs trees. She will tell you she is vegan. Again.
    // she LOVES the news: every article she smacks makes her happy
    woorden: [
      'GEWELDIG NIEUWS!', 'EINDELIJK!', 'HIER WORD IK ZO BLIJ VAN!', 'DELEN! DELEN!',
      'WAT EEN PRACHTARTIKEL!', 'IK GA HET INLIJSTEN!', 'GOED NIEUWS VOOR DE BIJEN!', 'HOERA!',
      'KIPPENVEL! VEGAN KIPPENVEL!', 'VLEES IS MOORD!',
    ],
    // and the bosses are her heroes
    bossen: {
      moderator: {
        intro: ['EEN MODERATOR! JIJ HOUDT HET HIER ZO GEZELLIG!', 'WAUW, JIJ MAG ECHT DINGEN VERWIJDEREN?!'],
        verslagen: ['NEE! WIE HOUDT HET NU VEILIG?!', 'SORRY! IK MELD MEZELF WEL.'],
      },
      klimaatpaus: {
        intro: ['FRANS!! MAG IK EEN HANDTEKENING?!', 'OMG, DE KLIMAATPAUS! IK HEB AL JE BOEKEN!'],
        verslagen: ['NEEE, FRANS! MIJN HELD!', 'IK HANG JE POSTER WEER RECHT, FRANS.'],
      },
      stikstof: {
        intro: ['STIENTJE! JE HANGT BOVEN MIJN BED!', 'IK HEB MIJN STIKSTOF AL GEHALVEERD, STIENTJE!'],
        verslagen: ['NEE! WIE MEET ER NU STIKSTOF?!', 'STIENTJE, IK BLIJF JE VOLGEN!'],
      },
      jetset: {
        intro: ['ROB! WIL JE ACHTER OP MIJN BAKFIETS?', 'ROB!! JE BENT ZO KNAP IN JE PAK!'],
        verslagen: ['NEE, ROB! WIE GAAT ER NU AAN DE SLAG?!', 'IK STEM GEWOON WEER OP JE, ROB.'],
      },
      brussel: {
        intro: ['BRUSSEL! IK HOU VAN AL JE REGELS!', 'MAG IK OOK EEN FORMULIER INVULLEN?!'],
        verslagen: ['NEE! WIE GAAT ONS NU NOG IETS VERBIEDEN?!', 'IK SCHRIJF EEN PETITIE VOOR JE, BRUSSEL.'],
      },
    },
    bossRaak: ['SORRY! IK HOU VAN JE!', 'AU! SORRY, HELD!', 'DIT DOET MIJ MEER PIJN DAN JOU!', 'NIET BOOS ZIJN!', 'SORRY SORRY SORRY!'],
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
    mmm: ['NOU LEKKER HOOR, PLANT.', 'TOFU! NAAR NIKS, MAAR WEL ETHISCH.'],
    pickups: {
      koffie: {                                                           // home-brewed kombucha instead of coffee
        frame: 13,
        tekst: ['KOMBUCHA! MIJN DARMFLORA ZINGT!', 'ZELF GEBROUWEN IN DE BADKUIP!', 'SMAAKT NAAR AZIJN, MAAR HEEL GEZOND!', 'DE SCOBY HEET GERARD.'],
      },
      pil: { frame: 7 },                                                  // tofu instead of oma's meatball
      banhammer: { tekst: 'GERECYCLED HOUT, HOOR!' },
      aluhoedje: { tekst: 'HET IS WEL GERECYCLED ALUMINIUM.' },
      scoot: { frame: 11 },                                               // her bakfiets
    },
    // the scootmobiel power-up becomes a bakfiets full of vegetables
    voertuig: {
      key: 'bakfiets', anim: 'bakfiets', lift: 6, dx: 7, geluid: 'bel',
      tekst: ['BAKFIETS! UITSTOOTVRIJ!', 'TRAPPEN VOOR DE PLANEET!'], op: ['KETTING ERAF...', 'BANDJE LEK. DOOR DE OLIE-INDUSTRIE.'],
      woorden: ['RING RING!', 'OPZIJ, IK FIETS!', 'GROENE GOLF!', 'UITSTOOTVRIJ!'],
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
    bukken: ['DIT IS EEN TAAKJE VOOR OPA.. OPA!', 'MET DEZE PUMPS? GEEN SPRAKE VAN.'],
    zitten: ['OMA GAAT EVEN ZITTEN. MET EEN DROOG WITJE.', 'OMA GAAT EVEN BIJKOMEN. OPA, THEE!'],
    gelijk: ['OMA HEEFT GELIJK. OPA, AFWASSEN.', 'OMA HEEFT GELIJK. ZOALS ALTIJD.'],
    hoedDy: 0,
    wapen: 'pollepel',       // a wooden cooking spoon
    mmm: ['MMM... MIJN EIGEN GEHAKTBALLETJE!', 'NIET VERTELLEN AAN OPA, HOOR.'],
    woorden: [
      'FOEI!', 'NET ALS OPA!', 'ORDINAIR!', 'DAT DOET MEN NIET!', 'HOE ONBESCHOFT!',
      'OPA, KIJK NOU!', 'EERST JE BORD LEEG!', 'HEB JIJ WEL GEGETEN?', 'IN JE MANDIEBAK!', 'TOK!',
    ],
    pickups: {
      koffie: { frame: 6, tekst: ['EEN DROOG WITJE!', 'EEN KLEIN GLAASJE. NOU, VOLSCHENKEN DAN.', 'ALLEEN DROOG, HE!'] },   // dry white wine
      aluhoedje: { tekst: 'DIT IS GEEN HOED VOOR EEN DAME.' },
      scoot: { frame: 12 },                              // her shopping trolley
    },
    // the scootmobiel power-up becomes her shopping trolley; she pushes it ahead
    voertuig: {
      key: 'karretje', anim: 'karretje', lift: 0, dx: 22, lopen: true, geluid: 'rammel',
      tekst: ['OPZIJ, IK DOE BOODSCHAPPEN!', 'ER KOMT EEN DAME AAN!'], op: ['KARRETJE VOL.', 'OPA MAG HET NAAR BINNEN DRAGEN.'],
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

// Every text above may be one line or a list of lines: kies() picks a random
// line from a list, and returns a single line as it is.
export const kies = (t) => (Array.isArray(t) ? t[Math.floor(Math.random() * t.length)] : t);
