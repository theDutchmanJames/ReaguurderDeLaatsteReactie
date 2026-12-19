// The music, written as note lists. One entry = one eighth note.
//   'C5'  = play that note        '-'  = hold the previous note
//   '.'   = rest
// Drums: k = kick, s = snare, h = hi-hat, . = nothing
// All tunes are original, made for this game.

const bar = (s) => s.trim().split(/\s+/);

export const MUZIEK = {
  // Songs with instruments the note player doesn't have are sound files. They loop from
  // lusVan to lusTot (seconds). Made with tools/muziek-schetsen + tools/wav-naar-mp3.ps1.
  // begin = where to start the first time (default: the beginning of the file)
  // (reserve = the tune to play if the file can't be loaded)
  // Rob Jet-Set: funk with clavinet, synth bass, horns and harmonica
  funk: { bestand: 'assets/muziek/funk.mp3', lusVan: 4.6654, lusTot: 69.2807, volume: 0.5, reserve: 'baas' },
  // Klaus van Davos: menacing space rock. The beeps are Morse code for KLAUS.
  complot: { bestand: 'assets/muziek/complot.mp3', lusVan: 7.0065, lusTot: 62.6587, volume: 0.65, reserve: 'baas' },
  // De Zolder: loose rock & roll with cowbell, piano and a saxophone solo
  rock: { bestand: 'assets/muziek/rock.mp3', lusVan: 3.9844, lusTot: 55.1319, volume: 0.42, reserve: 'level' },
  // Wouter Wisselstoring: folk rock with harmonica and a nasal, complaining voice
  spoor: { bestand: 'assets/muziek/spoor.mp3', lusVan: 8.9389, lusTot: 62.2722, volume: 0.60, reserve: 'baas' },
  // Arjen Luibach: big power chords, wild drums and a jig that speeds up (begin = skip the quiet organ)
  anthem: { bestand: 'assets/muziek/anthem.mp3', begin: 7.9188, lusVan: 7.9188, lusTot: 48.8158, volume: 0.84, reserve: 'baas' },
  // Douanier Dirk: rain, a pulsing organ and heavy chords
  wachtrij: { bestand: 'assets/muziek/wachtrij.mp3', begin: 12.464, lusVan: 4.1879, lusTot: 41.4293, volume: 0.94, reserve: 'baas' },
  // Hugo de Schoen: cool, whispery sixties groove with an organ solo
  stilte: { bestand: 'assets/muziek/stilte.mp3', lusVan: 4.2605, lusTot: 54.7868, volume: 0.61, reserve: 'baas' },
  // Brussel (the boss): dark sixties rock with a long organ solo
  orgel: { bestand: 'assets/muziek/orgel.mp3', lusVan: 4.1178, lusTot: 56.9991, volume: 0.66, reserve: 'baas' },
  // KLETS-GPT: slow, heavy riffs and big drums
  hardrock: { bestand: 'assets/muziek/hardrock.mp3', lusVan: 5.1564, lusTot: 71.5393, volume: 0.50, reserve: 'baas' },

  // Calm versions of the boss songs, for the level before that boss
  funkRustig: { bestand: 'assets/muziek/binnenhof-rustig.mp3', lusVan: 0.05, lusTot: 40.05, volume: 0.48, reserve: 'level' },
  spoorRustig: { bestand: 'assets/muziek/spoor-rustig.mp3', lusVan: 0.05, lusTot: 40.4562, volume: 0.34, reserve: 'level' },
  anthemRustig: { bestand: 'assets/muziek/npo-rustig.mp3', lusVan: 0.05, lusTot: 35.6055, volume: 0.53, reserve: 'level' },
  wachtrijRustig: { bestand: 'assets/muziek/schiphol-rustig.mp3', lusVan: 0.05, lusTot: 36.9731, volume: 0.51, reserve: 'level' },
  stilteRustig: { bestand: 'assets/muziek/stilte-rustig.mp3', lusVan: 0.05, lusTot: 37.6971, volume: 0.53, reserve: 'level' },
  orgelRustig: { bestand: 'assets/muziek/brussel-rustig.mp3', lusVan: 0.05, lusTot: 35.6055, volume: 0.42, reserve: 'level' },
  complotRustig: { bestand: 'assets/muziek/davos-rustig.mp3', lusVan: 0.05, lusTot: 31.5254, volume: 0.54, reserve: 'level' },
  hardrockRustig: { bestand: 'assets/muziek/datacentrum-rustig.mp3', lusVan: 0.05, lusTot: 43.6863, volume: 0.42, reserve: 'level' },

  // relaxed tune for the start screen
  titel: {
    bpm: 108,
    lead: bar(`
      C5 . E5 . G5 . E5 .   F5 . A5 . G5 - - .
      E5 . C5 . D5 . G4 .   C5 - - - . . . .
      E5 . G5 . C6 . G5 .   A5 . F5 . G5 - - .
      E5 . D5 . C5 . D5 .   C5 - - - . . . .`),
    bas: bar(`
      C3 . . . G2 . . .   F2 . . . C3 . . .
      A2 . . . G2 . . .   C3 . . . G2 . . .
      C3 . . . G2 . . .   F2 . . . C3 . . .
      A2 . . . G2 . . .   C3 . . . . . . .`),
    drums: bar(`k . h . s . h .`),
  },

  // cheerful oompah tune for the levels
  level: {
    bpm: 138,
    lead: bar(`
      E5 . G5 . C6 . G5 .   A5 . G5 E5 C5 . D5 .
      E5 . G5 . C6 . D6 .   C6 - - . . . . .
      D5 . F5 . A5 . F5 .   G5 . F5 D5 B4 . C5 .
      D5 . E5 . F5 . G5 .   C5 - - . G4 . A4 B4`),
    bas: bar(`
      C3 . G2 . C3 . G2 .   F2 . C3 . F2 . C3 .
      C3 . G2 . C3 . G2 .   C3 . G2 . E2 . G2 .
      G2 . D3 . G2 . D3 .   G2 . D3 . G2 . B2 .
      G2 . D3 . G2 . D3 .   C3 . G2 . C3 . . .`),
    akkoord: bar(`
      . E4 . E4 . E4 . E4   . F4 . F4 . F4 . F4
      . E4 . E4 . E4 . E4   . E4 . E4 . E4 . E4
      . F4 . F4 . F4 . F4   . D4 . D4 . D4 . D4
      . F4 . F4 . F4 . F4   . E4 . E4 . E4 . .`),
    drums: bar(`k . h . s . h .   k . h . s . h h`),
  },

  // tense, driving boss music
  baas: {
    bpm: 152,
    lead: bar(`
      A4 - C5 - E5 - D5 C5   B4 - - - G4 - B4 -
      A4 - C5 - E5 - F5 E5   E5 - - - . . . .
      F5 - E5 - D5 - C5 -   B4 - C5 - D5 - E5 -
      A4 - - - E4 - A4 -   G#4 - - - . . E5 .`),
    bas: bar(`
      A2 A2 A3 A2 A2 A2 G2 G2   G2 G2 G3 G2 G2 G2 E2 E2
      A2 A2 A3 A2 A2 A2 G2 G2   E2 E2 E3 E2 E2 E2 E2 E2
      F2 F2 F3 F2 F2 F2 F2 F2   G2 G2 G3 G2 G2 G2 G2 G2
      A2 A2 A3 A2 A2 A2 A2 A2   E2 E2 E3 E2 E2 E2 E2 E2`),
    drums: bar(`k . h k s . h .   k . h k s . s s`),
  },

  // the naturist forest: a dreamy waltz (3/4) that breaks into a stomping 4/4 chorus.
  // dromerigTot = up to this note the lead gets a wobble and an echo
  droom: {
    bpm: 132,
    dromerigTot: 96,
    lead: bar(`
      E5 - - - G5 -   F#5 - - - D5 -   E5 - G5 - C6 -   A5 - - - - .
      C6 - B5 - A5 -   G5 - - - E5 -   A5 - G5 - F5 -   D5 - - - - .
      E5 - - - G5 -   A5 - - - F#5 -   G5 - E5 - C5 -   D5 - - - - .
      E5 - A5 - C6 -   A5 - - - F5 -   F#5 - A5 - D6 -   B5 - - - - .
      A5 . E5 . C6 - B5 A5   A5 - F5 . C5 - . .
      G5 . E5 . C6 - B5 G5   B5 - - . D5 . G5 .
      C6 . A5 . E5 - A5 B5   C6 - A5 . F5 - . .
      F#5 . A5 . D6 - C6 A5   B5 - G5 - D5 - G5 -`),
    bas: bar(`
      C3 - - . G2 .   D3 - - . A2 .   C3 - - . G2 .   D3 - - . A2 .
      A2 - - . E3 .   E2 - - . B2 .   F2 - - . C3 .   G2 - - . D3 .
      C3 - - . G2 .   D3 - - . A2 .   C3 - - . G2 .   D3 - - . A2 .
      A2 - - . E3 .   F2 - - . C3 .   D3 - - . A2 .   G2 - - . D3 .
      A2 . A2 . E3 . A2 .   F2 . F2 . C3 . F2 .
      C3 . C3 . G2 . C3 .   G2 . G2 . D3 . G2 .
      A2 . A2 . E3 . A2 .   F2 . F2 . C3 . F2 .
      D3 . D3 . A2 . D3 .   G2 . G2 . D3 . G2 .`),
    akkoord: bar(`
      C5 E5 G5 C6 G5 E5   D5 F#5 A5 D6 A5 F#5   C5 E5 G5 C6 G5 E5   D5 F#5 A5 D6 A5 F#5
      A4 C5 E5 A5 E5 C5   E5 G5 B5 E6 B5 G5   F5 A5 C6 F6 C6 A5   G5 B5 D6 G6 D6 B5
      C5 E5 G5 C6 G5 E5   D5 F#5 A5 D6 A5 F#5   C5 E5 G5 C6 G5 E5   D5 F#5 A5 D6 A5 F#5
      A4 C5 E5 A5 E5 C5   F5 A5 C6 F6 C6 A5   D5 F#5 A5 D6 A5 F#5   G5 B5 D6 G6 D6 B5
      . E4 . C4 . E4 . C4   . C5 . A4 . C5 . A4
      . G4 . E4 . G4 . E4   . D5 . B4 . D5 . B4
      . E4 . C4 . E4 . C4   . C5 . A4 . C5 . A4
      . A4 . F#4 . A4 . F#4   . D5 . B4 . D5 . B4`),
    drums: bar(`
      k . h . h .   k . h . h .   k . h . h .   k . h . h .
      k . h . h .   k . h . h .   k . h . h .   k . h . h .
      k . h . h .   k . h . h .   k . h . h .   k . h . h .
      k . h . h .   k . h . h .   k . h . h .   k . h . h .
      k . s h k k s h   k . s h k k s h
      k . s h k k s h   k . s h k k s h
      k . s h k k s h   k . s h k k s h
      k . s h k k s h   k . s h k k s h`),
  },
};

// The level tune is played in a different key per theme (semitones up/down).
export const THEMA_TOONSOORT = { zolder: 0, dorpsplein: 2, weiland: 5, ns: 0, binnenhof: -3, npo: -1, schiphol: 1, lockdown: -4, brussel: -5, bos: 0, davos: 7, navo: 4, ai: -2 };
