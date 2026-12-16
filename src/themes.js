// The level themes, in the order the rounds go through them.
// After the last theme it starts over at the first (but harder).
//
//   naam      shown in the HUD
//   tiles     tileset: 0 floor top, 1 floor fill, 2 'B' block, 3 'S' block, 4 '=' platform
//   ver/midden  parallax background layers
//   gevaar    the floor hazard (frame in props.png) and what Opa shouts when he steps on it
//   baas      the boss at the end of the level (null = none, only the random moderator)

export const THEMES = [
  {
    key: 'zolder',
    naam: 'DE ZOLDER',
    tiles: 'tiles_zolder',
    ver: 'zolder_ver',
    midden: 'zolder_midden',
    gevaar: { frame: 2, teksten: ['AUW! LEGO!', '#@%&!', 'WIE LAAT DIT LIGGEN?!'] },
    baas: null,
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
    key: 'binnenhof',
    naam: 'BINNENHOF',
    tiles: 'tiles_binnenhof',
    ver: 'binnenhof_ver',
    midden: 'binnenhof_midden',
    gevaar: { frame: 5, teksten: ['BANANENREPUBLIEK!', 'WIE HEEFT DIT HIER GELEGD?!', '#@%&!'] },
    baas: 'jetset',
  },
  {
    key: 'brussel',
    naam: 'BRUSSEL',
    tiles: 'tiles_brussel',
    ver: 'brussel_ver',
    midden: 'brussel_midden',
    gevaar: { frame: 6, teksten: ['VERSTRIKT IN DE REGELS!', 'RODE TAPE!', '#@%&!'] },
    baas: 'brussel',
  },
];

export function themeVoorRonde(ronde) {
  return THEMES[(ronde - 1) % THEMES.length];
}
