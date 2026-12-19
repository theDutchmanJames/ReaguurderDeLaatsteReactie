// The level themes, in the order the rounds go through them.
// After the last theme it starts over at the first (but harder).
//
//   naam      shown in the HUD
//   tiles     tileset: 0 floor top, 1 floor fill, 2 'B' block, 3 'S' block, 4 '=' platform
//   ver/midden  parallax background layers
//   gevaar    the floor hazard (frame in props.png) and what Opa shouts when he steps on it
//   baas      the boss at the end of the level (null = none, only the random moderator)
//   muziek    the tune from muziek.js (default: 'level')
//   lockdown  true = 5G masts and the avondklok
//   trein     speed of the landscape: the level is the roof of a moving train
//   omroep    announcements at the top of the screen
//   banden    true = conveyor belts in the floor
//   soorten   which enemy stands at each enemy letter of chunks.js ('k' only half of the time)
//   muur      its own version of the paywall
//   chase     true = the naturist forest: no newspapers, escape the forest with the dog

export const THEMES = [
  {
    key: 'zolder',
    naam: 'DE ZOLDER',
    tiles: 'tiles_zolder',
    ver: 'zolder_ver',
    midden: 'zolder_midden',
    gevaar: { frame: 2, teksten: ['AUW! LEGO!', '#@%&!', 'WIE LAAT DIT LIGGEN?!'] },
    baas: null,
    muziek: 'rock',
  },
  {
    key: 'dorpsplein',
    naam: 'DORPSPLEIN',
    tiles: 'tiles_dorp',
    ver: 'dorp_ver',
    midden: 'dorp_midden',
    gevaar: { frame: 3, teksten: ['BAH! HONDENPOEP!', 'WIE LAAT ZIJN HOND HIER POEPEN?!', '#@%&!'] },
    baas: 'klimaatpaus',
  },
  {
    key: 'weiland',
    naam: 'HET WEILAND',
    tiles: 'tiles_weiland',
    ver: 'weiland_ver',
    midden: 'weiland_midden',
    gevaar: { frame: 4, teksten: ['BAH! KOEIENVLAAI!', 'MIJN NETTE SCHOENEN!', '#@%&!'] },
    baas: 'stikstof',
  },
  {
    key: 'ns',
    naam: 'DE NS',
    tiles: 'tiles_ns',
    ver: 'ns_ver',
    midden: 'ns_midden',
    // glad = you slide on it instead of getting hurt
    gevaar: { frame: 12, glad: true, teksten: ['BLAADJES!', 'WOOOOH!', 'GLADJANUS!'] },
    baas: 'wouter',
    muziek: 'spoorRustig',    // calm version of the boss song
    trein: 130,               // you're on the roof of a moving train: speed of the landscape
    omroep: ['DEZE TREIN STOPT OP ALLE STATIONS, BEHALVE HET UWE.', 'WEGENS BLAADJES RIJDEN WIJ VANDAAG OP GEVOEL.', 'DE STILTECOUPE IS VANDAAG EXTRA GEZELLIG.',
      'UW AANSLUITING IS NET VERTROKKEN.', 'DE WC IS BUITEN GEBRUIK. STERKTE.', 'WIJ ZIJN EEN KWARTIER TE LAAT. DAT IS BIJNA OP TIJD.'],
    soorten: { c: 'koffer', b: 'koffer', o: 'conducteur', f: 'conducteur', k: 'koffer' },
    muur: { key: 'poortje', label: 'INCHECKEN A.U.B.', nee: ['PIEP!', 'SALDO TE LAAG!', 'PAS ONLEESBAAR!'], stuk: 'VRIJE DOORGANG!' },
  },
  {
    key: 'binnenhof',
    naam: 'BINNENHOF',
    tiles: 'tiles_binnenhof',
    ver: 'binnenhof_ver',
    midden: 'binnenhof_midden',
    gevaar: { frame: 5, teksten: ['BANANENREPUBLIEK!', 'WIE HEEFT DIT HIER GELEGD?!', '#@%&!'] },
    baas: 'jetset',
    muziek: 'funkRustig',   // calm version of the boss song
  },
  {
    key: 'npo',
    naam: 'HILVERSUM',
    tiles: 'tiles_npo',
    ver: 'npo_ver',
    midden: 'npo_midden',
    gevaar: { frame: 14, teksten: ['KABELSALADE!', 'WIE LEGT DIE DRAAD DAAR?!', '#@%&!'] },
    baas: 'arjen',
    muziek: 'anthemRustig',   // calm version of the boss song
    soorten: { c: 'gast', b: 'gast', o: 'cameraman', f: 'cameraman', k: 'gast' },
    muur: { key: 'decorstuk', label: 'VERGADERING', nee: ['NOG EEN COMMISSIE!', 'EERST EVEN POLDEREN!', 'GEEN BUDGET! O JAWEL!'], stuk: 'UITGEPOLDERD!' },
    omroep: ['VANAVOND: EEN HERHALING VAN DE HERHALING.', 'WELKOM BIJ OMROEP VEERTIEN!', 'STRAKS: VIER MENSEN DIE HET EENS ZIJN.',
      'DEZE UITZENDING KOSTTE 2 MILJOEN. GRAAG GEDAAN.', 'NU EERST: DRIE KWARTIER RECLAME.'],
  },
  {
    key: 'lockdown',
    naam: 'LOCKDOWN',
    tiles: 'tiles_lockdown',
    ver: 'lockdown_ver',
    midden: 'lockdown_midden',
    gevaar: { frame: 11, teksten: ['HANDGEL! GLAD!', 'BAH, DAT PRIKT!', '#@%&!'] },
    baas: 'hugo',
    muziek: 'stilteRustig',   // calm version of the boss song
    lockdown: true,           // 5G masts and a curfew
    soorten: { c: 'wappie', b: 'wappie', o: 'boa', f: 'boa', k: 'wappie' },
    muur: { key: 'wcmuur', label: 'HAMSTERMUUR', nee: ['ALLES OP!', 'HAMSTERAARS!', 'ZOVEEL BILLEN HEB JE NIET!'], stuk: 'EINDELIJK WC-PAPIER!' },
  },
  {
    key: 'brussel',
    naam: 'BRUSSEL',
    tiles: 'tiles_brussel',
    ver: 'brussel_ver',
    midden: 'brussel_midden',
    gevaar: { frame: 6, teksten: ['VERSTRIKT IN DE REGELS!', 'RODE TAPE!', '#@%&!'] },
    baas: 'brussel',
    muziek: 'orgelRustig',   // calm version of the boss song
  },
  {
    key: 'bos',
    naam: 'NATURISTENBOS',
    tiles: 'tiles_bos',
    ver: 'bos_ver',
    midden: 'bos_midden',
    gevaar: { frame: 7, teksten: ['AU! BRANDNETELS!', 'DAT PRIKT!', '#@%&!'] },
    baas: null,
    chase: true,
    muziek: 'droom',
  },
  {
    key: 'schiphol',
    naam: 'SCHIPHOL',
    tiles: 'tiles_schiphol',
    ver: 'schiphol_ver',
    midden: 'schiphol_midden',
    gevaar: { frame: 13, glad: true, teksten: ['SHAMPOO!', 'WOOOOH!', 'MEER DAN 100 MILLILITER!'] },
    baas: 'dirk',
    muziek: 'wachtrijRustig', // calm version of the boss song
    banden: true,             // conveyor belts in the floor
    soorten: { c: 'koffer', b: 'toerist', o: 'toerist', f: 'toerist', k: 'koffer' },
    muur: { key: 'scanpoort', label: 'SECURITY', nee: ['PIEP! RIEM AF!', 'PIEP! SCHOENEN UIT!', 'VLOEISTOF? WEGGOOIEN!'], stuk: 'LOOPT U MAAR DOOR!' },
    omroep: ['DE RIJ BEGINT VANDAAG IN UTRECHT.', 'UW KOFFER IS WEL AANGEKOMEN. IN LIMA.', 'WATER KOST 6 EURO. LEEGGOOIEN IS GRATIS.',
      'LAATSTE OPROEP VOOR DE HEER DE VRIES. HIJ STAAT IN DE RIJ.', 'UW GATE IS GEWIJZIGD. U WAS ER NET.'],
  },
  {
    key: 'davos',
    naam: 'DAVOS',
    tiles: 'tiles_davos',
    ver: 'davos_ver',
    midden: 'davos_midden',
    gevaar: { frame: 8, teksten: ['GLADDE BOEL!', 'MIJN HEUP!', '#@%&!'] },
    baas: 'klaus',
    muziek: 'complotRustig',   // calm version of the boss song
  },
  {
    key: 'navo',
    naam: 'NAVO-TOP',
    tiles: 'tiles_navo',
    ver: 'navo_ver',
    midden: 'navo_midden',
    gevaar: { frame: 10, teksten: ['WIE LAAT DIE APPEL SLINGEREN?!', 'BAH! KLOKHUIS!', '#@%&!'] },
    baas: 'mark',
  },
  {
    key: 'ai',
    naam: 'DATACENTRUM',
    tiles: 'tiles_ai',
    ver: 'ai_ver',
    midden: 'ai_midden',
    gevaar: { frame: 9, teksten: ['KABELSALADE!', 'WIE HEEFT DIT AANGESLOTEN?!', '#@%&!'] },
    baas: 'kletsgpt',
    muziek: 'hardrockRustig',   // calm version of the boss song
  },
];

export function themeVoorRonde(ronde) {
  return THEMES[(ronde - 1) % THEMES.length];
}
