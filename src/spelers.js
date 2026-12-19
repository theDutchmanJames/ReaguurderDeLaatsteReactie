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

// ---------------------------------------------------------------------------
// Lines for every level and every boss, per character:
//   thema   what they say when a level starts (per theme)
//   bos     the naturist forest: raak = a naturist gets too close, weg = shooing one off,
//           klaar = escaped the forest
//   bossen  intro = when the boss appears, verslagen = after beating it
// VEGAMUTS keeps her own adoring boss lines from above (those win over these).
// ---------------------------------------------------------------------------
const LEVELTEKSTEN = {
  opa: {
    thema: {
      zolder: ['MIJN ZOLDER. MIJN REGELS.', 'WAAR HEB IK MIJN LEESBRIL GELATEN?'],
      dorpsplein: ['VROEGER ZAT HIER NOG EEN SLAGER.', 'HET DORP IS OOK NIET MEER WAT HET WAS.'],
      weiland: ['HIER RUIK JE NOG ECHT NEDERLAND.', 'BLIJF VAN DIE KOEIEN AF!'],
      ns: ['DE TREIN. HIJ RIJDT. DAT IS AL HEEL WAT.', 'WAAROM ZIT IK OP HET DAK? BINNEN WAS GEEN PLEK.'],
      binnenhof: ['DAAR ZITTEN ZE DAN, DIE ZAKKENVULLERS.', 'IK KOM EVEN MIJN MENING GEVEN.'],
      npo: ['DUS HIER GAAT MIJN BELASTINGGELD HEEN.', 'DERTIEN OMROEPEN EN NIKS OP TV.'],
      lockdown: ['ANDERHALVE METER AFSTAND? DAT DOE IK AL JAREN.', 'ZELFS DE SNACKBAR DICHT?! NU IS HET OORLOG!'],
      brussel: ['HIER WORDT MIJN GELD VERBRAST!', 'BRUSSEL. VER WEG VAN MIJN STAMPOT.'],
      bos: ['KOM, HOND. EVEN EEN RONDJE BOS.', 'WAT STAAT OP DAT BORD? IK HEB MIJN BRIL NIET OP.'],
      schiphol: ['VIER UUR TE VROEG. EN NOG TE LAAT.', 'IK HAD OOK MET DE CARAVAN KUNNEN GAAN.'],
      davos: ['DAAR STAAT EEN PRIVEJET. VAN MIJN BELASTINGGELD.', 'ZWITSERLAND. DUUR KOFFIE DRINKEN.'],
      navo: ['EEN TOP. EN WIE BETAALT DE HAPJES?', 'AL DIE TANKS. EN MIJN FIETSPAD LIGT OPEN.'],
      ai: ['WAT IS DIT? ALLEMAAL KNIPPERLICHTJES.', 'IK PRAAT NIET MET EEN COMPUTER.'],
    },
    bos: {
      raak: ['DOE IN GODSNAAM EEN BROEK AAN!', 'IK HEB DIT NOOIT GEZIEN!', 'NIET KNUFFELEN!', 'MIJN OGEN!'],
      weg: ['WEG JIJ!', 'KLEED JE AAN!', 'OPGEHOEPELD!', 'SCHAAM JE!'],
      klaar: ['NOOIT MEER ZONDER BRIL HET BOS IN.', 'DE HOND HEEFT ER OOK GENOEG VAN.'],
    },
    mast: { voelt: ['IK VOEL NIKS.', '5G? IK HEB NIET EENS 1G.', 'DAT DING DOET NIKS, MAN.'], weg: ['NU HEB IK GEEN BEREIK MEER!', 'OEPS. MIJN TELETEKST.'] },
    bossen: {
      moderator: { intro: ['JIJ HEBT MIJN REACTIE VERWIJDERD!', 'DAAR HEB JE DIE CENSUURBOEF!'], verslagen: ['VRIJHEID VAN MENINGSUITING!', 'EN NU PLAATS IK MIJN REACTIE!'] },
      klimaatpaus: { intro: ['DAAR HEB JE DE PAUS VAN DE WINDMOLENS.', 'MIJN GASKACHEL KRIJG JE NOOIT!'], verslagen: ['IK HOU MIJN GASKACHEL!', 'EN NU LEKKER DE KACHEL AAN.'] },
      stikstof: { intro: ['BLIJF VAN DE BOEREN AF!', 'NOG EEN FORMULIER EN IK ONTPLOF.'], verslagen: ['DE KOEIEN BLIJVEN!', 'DE BOER HEEFT GEWONNEN!'] },
      jetset: { intro: ['DAAR HEB JE ROB, MET ZIJN GROTE MOND.', 'GEEN ACTIEVE HERINNERING? IK WEL!'], verslagen: ['NIEUWE VERKIEZINGEN!', 'EN NU HET HELE KABINET NAAR HUIS!'] },
      brussel: { intro: ['ZO, BRUSSEL. WIJ MOETEN EENS PRATEN.', 'IK WIL MIJN GULDEN TERUG!'], verslagen: ['EINDELIJK! DE DOP KAN ERAF!', 'NEXIT! NEXIT!'] },
      klaus: { intro: ['DAAR HEB JE HEM. MET ZIJN KAT.', 'IK EET GEEN KREKELS, MENEER!'], verslagen: ['IK HOU MIJN EIGEN HUIS!', 'EN NU EEN ECHTE KROKET.'] },
      mark: { intro: ['DAAR HEB JE MARK. MET ZIJN APPEL.', 'EN MIJN DUIZEND EURO, MARK?!'], verslagen: ['EN IK WEET ALLES NOG, MARK!', 'DUIZEND EURO! IK WACHT NOG STEEDS!'] },
      hugo: { intro: ['DAAR HEB JE HUGO. MET DIE SCHOENEN.', 'IK HEB AL EEN PERSCONFERENTIE. THUIS. VAN OMA.'], verslagen: ['EN NU GEEF IK IEDEREEN EEN HAND!', 'DE SNACKBAR MAG WEER OPEN!'] },
      wouter: { intro: ['DAAR HEB JE DE BAAS VAN DE VERTRAGINGEN!', 'IK WACHT AL SINDS 1987 OP MIJN AANSLUITING!'], verslagen: ['IK GA WEL MET DE AUTO.', 'EN NOU WIL IK MIJN GELD TERUG!'] },
      arjen: { intro: ['DAAR HEB JE DIE JONGEN DIE ALLES WEET.', 'JIJ HEBT MIJN WESTERN VERDRONGEN!'], verslagen: ['KOMT ER NU EINDELIJK EEN WESTERN?', 'EN NU HET TESTBEELD. PRACHTIG.'] },
      dirk: { intro: ['DAAR STAAT ER EEN. DIE DOET NIKS.', 'IK BETAAL JOUW BROODJE, VRIEND!'], verslagen: ['EN WIE BETAALT DAT BROODJE? IK!', 'ZO. EN NU MIJN KOFFER TERUG.'] },
      kletsgpt: { intro: ['EEN PRATENDE COMPUTER. DAT GAAT NOOIT GOED.', 'IK VRAAG JOU NIKS, BLIKKEN DOOS!'], verslagen: ['ZET HEM UIT EN WEER AAN!', 'ZIE JE WEL! OPA HEEFT GELIJK!'] },
    },
  },
  snor: {
    thema: {
      zolder: ['ZOLDER. VEEL KLUSWERK.', 'GOEDE BALKEN.'],
      dorpsplein: ['DORP. PARKEREN KAN NIET MEER.', 'TE VEEL DREMPELS.'],
      weiland: ['GRAS. KOEIEN. PRIMA.', 'GOEDE PLEK VOOR EEN KAMPVUUR.'],
      ns: ['TREIN. DIESEL WAS BETER.', 'DAK. FRISSE LUCHT. GOED.'],
      binnenhof: ['DEN HAAG. HIER WORDT NIKS GEFIKST.', 'IK PARKEER OP DE STOEP.'],
      npo: ['GEEN TV THUIS. WEL EEN KAMPVUUR.', 'VEEL LAMPEN. WEINIG WERK.'],
      lockdown: ['THUISBLIJVEN. PRIMA.', 'NIEMAND OP DE WEG. MOOI.'],
      brussel: ['BRUSSEL. GEEN PLEK VOOR MIJN 4X4.', 'TE VEEL REGELS. TE WEINIG DIESEL.'],
      bos: ['BOS. HOND MEE. RUSTIG AAN.', 'MOOIE AVOND VOOR EEN KAMPVUUR.'],
      schiphol: ['VLIEGEN. IK RIJ LIEVER.', 'MIJN GEREEDSCHAP MOCHT NIET MEE.'],
      davos: ['SNEEUW. EINDELIJK WERK VOOR DE 4X4.', 'PRIVEJETS. IK HEB EEN PICK-UP.'],
      navo: ['TANK. DIESEL. MOOI.', 'TE VEEL STROPDASSEN.'],
      ai: ['KABELS. SLORDIG WERK.', 'WIE HEEFT DIT AANGELEGD?'],
    },
    bos: {
      raak: ['NEE.', 'DOE IETS AAN.', 'GEEN KNUFFELS.', 'AFSTAND.'],
      weg: ['WEG.', 'KLEREN AAN.', 'OPZOUTEN.', 'YEP.'],
      klaar: ['GENOEG BOS VOOR VANDAAG.', 'TERUG NAAR HET KAMPVUUR. MET BROEK.'],
    },
    mast: { voelt: ['MAST. DOET NIKS.', 'GOED LASWERK.'], weg: ['OUD IJZER.', 'GEEN BEREIK. HEERLIJK.'] },
    bossen: {
      moderator: { intro: ['MODERATOR. HMM.', 'IK ZEG WAT IK WIL.'], verslagen: ['VRIJE MENING. GEREGELD.', 'KLUSJE.'] },
      klimaatpaus: { intro: ['IK STOOK HOUT. GA WEG.', 'GEEN WINDMOLEN OP MIJN ERF.'], verslagen: ['MIJN KACHEL BLIJFT.', 'DAT IS DAT.'] },
      stikstof: { intro: ['GEEN VERGUNNING NODIG.', 'FORMULIER? NEE.'], verslagen: ['BOER WINT.', 'GEREGELD.'] },
      jetset: { intro: ['ROB. NIET MIJN VRIEND.', 'JETPACK. BENZINE ZEKER?'], verslagen: ['KABINET KAPOT. MOOI.', 'YEP.'] },
      brussel: { intro: ['BRUSSEL. ZONDER MIJ.', 'MIJN 4X4 IS NIET VOLGENS DE NORM. MOOI.'], verslagen: ['WEG MET DE REGELS.', 'DOP ERAF. GOED.'] },
      klaus: { intro: ['KLAUS. MIJN PICK-UP IS VAN MIJ.', 'NIETS BEZITTEN? PROBEER HET MAAR.'], verslagen: ['MIJN DIESEL BLIJFT VAN MIJ.', 'KAT MAG BLIJVEN. KLAUS NIET.'] },
      mark: { intro: ['MARK. LACHT TE VEEL.', 'TEFLON. DAAR HEB IK SCHUURPAPIER VOOR.'], verslagen: ['GESCHUURD. KLAAR.', 'LACHEN KAN HIJ NOG.'] },
      hugo: { intro: ['HUGO. DIE SCHOENEN ZIJN GEEN WERKSCHOENEN.', 'HAMER? IK HEB EEN BETERE.'], verslagen: ['HAMER GEWONNEN.', 'MOUW OPSTROPEN. KLAAR.'] },
      wouter: { intro: ['WISSELSTORING? GEEF MIJ EEN HAMER.', 'BLAADJES. SERIEUS.'], verslagen: ['WISSEL GEMAAKT.', 'VOLGENDE KEER DE PICK-UP.'] },
      arjen: { intro: ['ARJEN. IK LACH NIET.', 'EEN GRAFIEKJE. KNAP.'], verslagen: ['NIET GELACHEN.', 'STEKKER ERUIT.'] },
      dirk: { intro: ['DIRK. JE ZIT AL.', 'WERKEN. MOET JE OOK EENS PROBEREN.'], verslagen: ['LOKET GESLOTEN. VOORGOED.', 'BROODJE WAS GOED.'] },
      kletsgpt: { intro: ['COMPUTER. GEEN VERTROUWEN.', 'IK VRAAG HET LIEVER AAN DE BUURMAN.'], verslagen: ['STEKKER ERUIT. KLAAR.', 'GEFIKST. MET EEN HAMER.'] },
    },
  },
  amazone: {
    thema: {
      zolder: ['WAT EEN STOFFIGE ZOLDER. GOED VOOR DE SPINNEN!', 'TWEEDEHANDS! WAT DUURZAAM!'],
      dorpsplein: ['EEN DORPSPLEIN! WAAR IS DE BIOWINKEL?', 'ZOVEEL AUTOS. IK KRIJG HET BENAUWD.'],
      weiland: ['ARME KOEIEN! IK BEVRIJD JULLIE!', 'HALLO BLOEMPJES! HALLO BIJTJES!'],
      ns: ['DE TREIN! HET GROENSTE VERVOER VAN NEDERLAND!', 'IK HEB EEN KAARTJE VOOR MIJN PLANT GEKOCHT.'],
      binnenhof: ['HET BINNENHOF! HIER WONEN MIJN HELDEN!', 'HIER GA IK STRAKS LIGGEN.'],
      npo: ['DE NPO! EINDELIJK MENSEN DIE HET MET ME EENS ZIJN!', 'MAG IK OOK AAN TAFEL? IK HEB ZOVEEL TE DELEN!'],
      lockdown: ['IK HEB VIER MONDKAPJES OP! VAN HENNEP!', 'KLAPPEN! IEDEREEN KLAPPEN!'],
      brussel: ['BRUSSEL! DE HOOFDSTAD VAN DE REGELS!', 'ZOVEEL MOOIE RICHTLIJNEN!'],
      bos: ['HET BOS! IK GA ALLE BOMEN KNUFFELEN!', 'NATURISTEN? WAT VRIJ! WAT PUUR!'],
      schiphol: ['IK VLIEG NIET! IK SCHAAM ME HIER ALLEEN EVEN.', 'TRAAG REIZEN! DAT LUKT HIER HEEL GOED.'],
      davos: ['DAVOS! HIER WORDT DE WERELD GERED!', 'PRIVEJETS? DAT ZIJN VAST ELEKTRISCHE.'],
      navo: ['TANKS? WAAR ZIJN DE BLOEMEN? OH, DAAR!', 'MAAK LIEFDE, GEEN NAVO!'],
      ai: ['ZOVEEL SERVERS... EN ZOVEEL STROOM. OEI.', 'ALS HET MAAR OP ZONNE-ENERGIE DRAAIT.'],
    },
    bos: {
      raak: ['OH, HOI! LEUK!', 'WAT VRIJ, WAT PUUR!', 'MAG IK OOK EEN BLAADJE?', 'IK OVERWEEG HET OOK!'],
      weg: ['SORRY, IK MOET DOOR!', 'NAMASTE!', 'TOT LATER, VRIJE GEEST!', 'DOEI, LIEFJE!'],
      klaar: ['VOLGEND JAAR GA IK MEE!', 'WAT EEN FIJNE MENSEN WAREN DAT.'],
    },
    mast: { voelt: ['SORRY BOMEN, VOOR DIE LELIJKE BUURMAN!', 'IK VOEL WEL IETS. O NEE, HONGER.'], weg: ['NU KUNNEN DE BIJTJES WEER BELLEN!', 'DAG MAST! HALLO NATUUR!'] },
    bossen: {
      klaus: { intro: ['KLAUS! IK EET AL JAREN KREKELS!', 'MAG IK JE KAT AAIEN, KLAUS?'], verslagen: ['NEE KLAUS! WIE GAAT ONS NU REDDEN?', 'IK BEZIT NIETS EN IK BEN VERDRIETIG.'] },
      mark: { intro: ['MARK! JE KOMT OP DE FIETS! MIJN HELD!', 'EEN APPEL! IS DIE BIOLOGISCH?'], verslagen: ['MARK, NEEM JE KLOKHUIS MEE VOOR DE COMPOST!', 'NEE! EN HIJ LACHTE ZO LIEF!'] },
      hugo: { intro: ['HUGO! WAT EEN SCHOENEN! ZIJN ZE VEGAN?', 'IK HEB ALLE PERSCONFERENTIES OPGENOMEN!'], verslagen: ['WIE VERTELT ONS NU WAT WE MOETEN DOEN?!', 'IK BLIJF GEWOON THUIS HOOR, HUGO!'] },
      wouter: { intro: ['WOUTER! IK VERGEEF JE ELKE VERTRAGING!', 'BLAADJES OP HET SPOOR ZIJN OOK NATUUR!'], verslagen: ['IK WACHT WEL OP DE VOLGENDE. DRIE UUR MAAR!', 'SORRY WOUTER! EN BEDANKT, BOMEN!'] },
      arjen: { intro: ['ARJEN! IK HEB AL JE PETITIES GETEKEND! TWEE KEER!', 'JIJ HEBT MIJN OOM OVERTUIGD! BIJNA!'], verslagen: ['NEE! WIE LEGT HET MIJ NU UIT?', 'IK KIJK GEWOON ALLES TERUG, ARJEN!'] },
      dirk: { intro: ['IS DAT BROODJE VEGAN, DIRK?', 'JIJ NEEMT GOED JE RUST! HEEL GEZOND!'], verslagen: ['SORRY DIRK! RUST LEKKER UIT!', 'HIJ VERVUILDE TENMINSTE NIKS. HIJ DEED NIKS.'] },
      kletsgpt: { intro: ['KLETS-GPT! JIJ SCHRIJFT AL MIJN GEDICHTEN!', 'ZO SLIM, ZO BEHULPZAAM, ZO MOOI!'], verslagen: ['NEE! WIE SCHRIJFT NU MIJN MAILS?', 'IK BLIJF JE PROMPTEN, KLETS-GPT.'] },
    },
  },
  oma: {
    thema: {
      zolder: ['WAT EEN ROMMEL, OPA! RUIM DIT OP!', 'HIER HEEFT OPA AL MIJN SPULLEN VERSTOPT.'],
      dorpsplein: ['DE MARKT WAS VROEGER BETER.', 'IK MOET NOG KAAS HALEN.'],
      weiland: ['BAH, HET RUIKT HIER NAAR KOE.', 'MIJN PUMPS! IN DE MODDER!'],
      ns: ['EERSTE KLAS, HAD IK GEZEGD. NIET HET DAK!', 'OPA, HEB JE DE BROODJES?'],
      binnenhof: ['DAT ZIJN NOU DE HEREN DIE DE BOEL VERPESTEN.', 'HEBBEN ZE HIER WEL EEN NETTE LUNCH?'],
      npo: ['HIER MAKEN ZE DAT DUS. NOU, IK VIND HET WAT.', 'OPA, TREK JE BUIK IN. WE ZIJN OP TV.'],
      lockdown: ['IEDEREEN HAMSTERT WC-PAPIER. IK HAMSTER DROOG WITJE.', 'EINDELIJK GEEN VISITE.'],
      brussel: ['BRUSSEL. DE WAFELS ZIJN TENMINSTE LEKKER.', 'IK HEB HIER EEN KLACHT.'],
      bos: ['KOM, HOND. OPA WILDE WEER NIET MEE.', 'IN HET DONKER HET BOS IN. OPA, BEDANKT!'],
      schiphol: ['OPA HEEFT DE PASPOORTEN. DUS WE GAAN NERGENS HEEN.', 'ZES EURO VOOR EEN DROOG WITJE?! DOE ER TWEE.'],
      davos: ['EEN CHALET! DIT IS MIJN NIVEAU.', 'ZOU HIER EEN GOED RESTAURANT ZIJN?'],
      navo: ['EEN RODE LOPER. VOOR MIJ? DAT HAD NIET GEHOEVEN.', "IS ER OOK EEN DROOG WITJE OP ZO'N TOP?"],
      ai: ['OPA SNAPT DE AFSTANDSBEDIENING AL NIET.', 'WAT EEN HERRIE MAKEN DIE KASTEN.'],
    },
    bos: {
      raak: ['FOEI! DOE IETS AAN!', 'DAT DOET MEN NIET!', 'ORDINAIR!', 'OPA! NIET KIJKEN!'],
      weg: ['IN JE MANDIEBAK!', 'AANKLEDEN, ALLEMAAL!', 'HOE ONBESCHOFT!', 'FOEI!'],
      klaar: ['DIT VERTEL IK NIET AAN DE BRIDGECLUB.', 'IK HEB WEL EEN DROOG WITJE NODIG.'],
    },
    mast: { voelt: ['NET ALS OPA: STAAT MAAR WAT TE STAAN.', 'IK VOEL NIKS, LIEVERD.'], weg: ['ZO. DAT ONTSIERDE HET UITZICHT.', "NU BELT OPA'S ZUS TENMINSTE NIET MEER."] },
    bossen: {
      moderator: { intro: ['JONGEMAN, DIT IS GEEN MANIER VAN DOEN.', 'EERST JE HANDEN WASSEN.'], verslagen: ['ZO. EN NU NETJES OPRUIMEN.', 'FOEI. NET ALS OPA.'] },
      klimaatpaus: { intro: ['MENEER, MIJN OVEN BLIJFT OP GAS.', 'BONEN? IK MAAK GEHAKTBALLEN.'], verslagen: ['ZO, EN NU GA IK BAKKEN.', 'OMA HEEFT GELIJK.'] },
      stikstof: { intro: ['MEVROUW, HEEFT U WEL GEGETEN?', 'NOG EEN FORMULIER? BOUILLON IS BETER.'], verslagen: ['DE BOER LEVERT MIJN MELK.', 'ZO. EN NU EEN BORD SOEP.'] },
      jetset: { intro: ['ROB, JE STROPDAS ZIT SCHEEF.', 'JONGEMAN, WAAR ZIJN JE MANIEREN?'], verslagen: ['NET ALS OPA: VEEL PRATEN, WEINIG DOEN.', 'EN NU NAAR JE KAMER.'] },
      brussel: { intro: ['MET DIE PAPIERTJES VEEG IK DE VLOER.', 'FORMULIER 27B? IN JE MANDIEBAK!'], verslagen: ['ZO. DE DOP KAN ERAF.', 'EN NU EEN WAFEL.'] },
      klaus: { intro: ['KREKELS? IK MAAK GEHAKTBALLETJES!', 'EN DIE ARME KAT KRIJGT OOK NOOIT WAT.'], verslagen: ['MIJN GEHAKT BLIJFT GEHAKT.', 'DIE KAT GAAT MET MIJ MEE.'] },
      mark: { intro: ['MARK! NIET PRATEN MET JE MOND VOL!', 'TEFLON? DAAR BAK IK MIJN GEHAKTBALLETJES IN!'], verslagen: ['ZO. EN NU ECHT NORMAAL DOEN.', 'DIE PAN IS AAN VERVANGING TOE.'] },
      hugo: { intro: ['JONGEMAN, WAT HEB JIJ AAN JE VOETEN?!', 'TIEN WEKEN MET OPA BINNEN. WEET JE WEL WAT DAT IS?!'], verslagen: ['ZO. EN NU DE KAPPER OPEN!', 'OPA, JE MAG WEER NAAR BUITEN. LANG.'] },
      wouter: { intro: ['JONGEMAN, IK STA HIER AL EEN UUR!', 'EN DIE PET STAAT JE OOK NIET.'], verslagen: ['ZO. EN NU EEN STOEL EN EEN DROOG WITJE.', 'OPA, BEL DE TAXI.'] },
      arjen: { intro: ['LEUKE JONGEN. MAAR WAT PRAAT HIJ VEEL.', 'ZIT RECHTOP, JONGEMAN. JE BENT OP TELEVISIE.'], verslagen: ['ZO. EN NU EEN MOOIE FILM.', 'NET ALS OPA: WEET ALLES, MAAR NIET WAAR DE STOFZUIGER STAAT.'] },
      dirk: { intro: ['JONGEMAN, EET JE NU ONDER WERKTIJD?', 'DAT BROODJE IS NIET EENS BELEGD.'], verslagen: ['KOM JIJ MAAR EENS BIJ MIJ ETEN. DAARNA WERKEN.', 'FOEI. EN VEEG DIE KRUIMELS OP.'] },
      kletsgpt: { intro: ['OPA PRAAT AL GENOEG. EN NU JIJ OOK NOG?', 'LIEVERD, WEET JIJ HOE JE AARDAPPELS SCHILT?'], verslagen: ['ZO. OPA, ZET HEM UIT.', 'OMA HEEFT GELIJK. ZOALS ALTIJD.'] },
    },
  },
};
// Where each character goes at the end of a level (the naturist forest always ends at its exit):
//   key = the prop, bord = the sign above it, tekst = when you get there,
//   dx = where the character stands next to the prop, zak = how far down (sitting),
//   voor = the prop is drawn in front of the character (hides the legs)
const DOELEN = {
  opa: { key: 'computer', bord: 'PLAATS REACTIE', tekst: 'REACTIE GEPLAATST!', anim: 'opa-rage', dx: -14, zak: 0, voor: false },
  snor: { key: 'werkbank', bord: 'BIERTJE', tekst: 'PROOST.', anim: 'opa-klaar', dx: -8, zak: 0, voor: true },
  amazone: { key: 'knuffelboom', bord: 'BOOM KNUFFELEN', tekst: 'BOOMKNUFFEL!', anim: 'opa-klaar', dx: -17, zak: 0, voor: false },
  oma: { key: 'picknick', bord: 'AAN TAFEL!', tekst: 'EET SMAKELIJK!', anim: 'opa-klaar', dx: 0, zak: 4, voor: true },
};
for (const [key, d] of Object.entries(DOELEN)) SPELERS[key].doel = d;

// Each character's own CAPS LOCK MODE: what they shout when it starts, and the sound per comment
// (OPA types on his keyboard, the others: see frames 12-15 in tools/make-art.mjs)
const RAGE = {
  snor: { start: 'FLEX AAN!!!', geluid: 'slijp' },           // angle grinder, sparks everywhere
  amazone: { start: 'SOEP ERTEGENAAN!!!', geluid: 'soep' },   // tomato soup, like activists in a museum
  oma: { start: 'PANNENPROTEST!!!', geluid: 'klang' },       // pollepel on a frying pan
};
for (const [key, r] of Object.entries(RAGE)) SPELERS[key].rage = r;

for (const [key, t] of Object.entries(LEVELTEKSTEN)) {
  const sp = SPELERS[key];
  sp.thema = t.thema;
  sp.bos = t.bos;
  sp.mast = t.mast;   // 5G masts in the lockdown: standing next to one / smashing it
  sp.bossen = { ...t.bossen, ...(sp.bossen ?? {}) };
}
