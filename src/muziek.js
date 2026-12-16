// The music, written as note lists. One entry = one eighth note.
//   'C5'  = play that note        '-'  = hold the previous note
//   '.'   = rest
// Drums: k = kick, s = snare, h = hi-hat, . = nothing
// All tunes are original, made for this game.

const bar = (s) => s.trim().split(/\s+/);

export const MUZIEK = {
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
};

// The level tune is played in a different key per theme (semitones up/down).
export const THEMA_TOONSOORT = { zolder: 0, dorpsplein: 2, weiland: 5, binnenhof: -3, brussel: -5, bos: 3, davos: 7, ai: -2 };
