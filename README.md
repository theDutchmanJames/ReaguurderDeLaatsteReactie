# Reaguurder: De Laatste Reactie

**Speel online: https://thedutchmanjames.github.io/ReaguurderDeLaatsteReactie/**

A satirical 2D sidescroller. Play as Opa (player name **CENSUUR!**), **SNOR** (a stoic
cowboy-handyman with a duct-taped keyboard sledgehammer and a 4x4), **VEGAMUTS** (a vegan
hippie with a protest sign and a bakfiets) or **OMA** (posh, with a wooden spoon and a
shopping trolley). Opa is a grumpy reaguurder who fights the news with his keyboard. Built
with Phaser 3 and runs in any browser: Windows, macOS and iPad.

On an iPad: open the link in Safari, tap the share button and choose **Zet op beginscherm**,
then it opens full screen like an app.

## Playing it locally

```powershell
npm start
```

Then open http://localhost:8080 in your browser.

| Action | Keyboard | iPad |
|---|---|---|
| Walk | ← → or A D | ◀ ▶ buttons, bottom left |
| Jump | Space, ↑ or W | ▲ button, bottom right |
| Attack (keyboard swing) | X, J or K | ⌨ button, bottom right |
| Duck (Opa refuses, in a speech bubble) | ↓ or S | none |
| CAPS LOCK MODE (when the WOEDE meter is full) | Z or Caps Lock, then mash Z and X: every tap fires a comment | pink ⇪ button, then keep tapping it |
| Pause menu | P or Esc | II button, bottom centre |
| Menus | Arrows + Space/Enter | Tap an option |
| Sound on/off | M (or GELUID in the start menu) | GELUID in the start menu |

Add `?debug` to the address (http://localhost:8080/?debug) to see the hitboxes.

## Changing the art

All art is in `assets/` as plain PNG files. Open one in **Piskel** (free, in
the browser: https://www.piskelapp.com) or **Aseprite**, paint over it and save
it under the same name. Refresh the browser and you'll see your change.

- `assets/sprites/opa.png`: Opa, 12 frames of 48×48 in a row:
  0–1 idle, 2–5 walking, 6 jump, 7 fall, 8–10 attack, 11 hurt.
- `assets/sprites/props.png`: 16×20 frames: newspaper stack, stack being hit, LEGO brick.
- `assets/sprites/particles.png`: 6×6 frames: paper scrap, key cap, spark, steam.
- `assets/tiles/zolder.png`: 16×16 tiles: floor, floor fill, moving box, suitcase.
- `assets/backgrounds/`: parallax layers (480×270).
- `assets/ui/`: font, HUD icon, touch buttons.
- `assets/palette.png` / `palette.gpl`: the colour palette (load the `.gpl` in Aseprite or GIMP).

Keep frame sizes the same, or the animations will be out of step.

**Note:** `npm run art` redraws ALL the art from `tools/make-art.mjs` and
**overwrites** the PNGs. Once you start editing PNGs by hand, don't run it
again (or first remove the files you edited from the list at the bottom of that script).

## Tweaking the game

The numbers for speed, jump height, blood pressure, enemies and so on are in `src/config.js`.
Themes (backgrounds, tiles, floor hazard, boss) are listed in `src/themes.js`, the playable characters in `src/spelers.js`.
The start menu has a TEMPO setting (NORMAAL / RUSTIG / SLAKKENGANG) that slows enemies and their attacks; the factors are in `src/config.js` under `TEMPOS`.
The level pieces are in `src/level/chunks.js` (drawn as text, easy to add your own).
Add `?seed=something` to the address to get the same levels every time, and `?boss=1` (always) or `?boss=0` (never) for the moderator.
`?spelen` skips the start screen (add `&opamodus=1` for easy mode, `&ronde=2` to start in round 2).
The Opa-modus numbers are in `src/config.js` under `OPA_MODUS`.
All sound is generated live by `src/geluid.js` (no sound files); the music is written as note lists in `src/muziek.js`, so you can change the tunes there.
The newspaper headlines are in `src/headlines.js` and Opa's CAPS LOCK comments in `src/woorden.js`: add your own!

## Project structure

```
index.html        page + loading text + "rotate your iPad" message
css/style.css
lib/phaser.min.js the Phaser game engine (copy of node_modules, so no build step is needed)
src/
  main.js         starts the game
  config.js       all the settings
  controls.js     keyboard + touch
  text.js         pixel text and pop-up text
  objects/Opa.js  the player
  scenes/         Boot (loading), Game (level), UI (HUD + game over + touch buttons)
tools/
  make-art.mjs    draws all the pixel art
  serve.mjs       local web server
```

## Roadmap

1. ✅ Foundation: Opa walks, jumps, swings his keyboard, blood-pressure meter, attic level
2. ✅ Enemies: walking newspaper with a random headline (swat it or stomp on it) + BREAKING (jump over it)
3. ✅ Rage meter + CAPS LOCK MODE
4. ✅ Random level generator (chunks) + rounds + the computer at the end
5. ✅ Power-ups: banhammer (WEGGEJORIST!), tin-foil hat, coffee, oma's gehaktballetje (meatball: blood pressure -40)
6. ✅ Boss: De Moderator (random round, random place in the level)
7. ✅ Start screen, Opa-modus (easy mode), pause menu, record
8. First playable version for Opa 🎉 (skipped for now)
9. Expanding: themes + bosses
   - ✅ 9a: theme system + Dorpsplein with Frans de Klimaatpaus (wind turbines, climate agreements)
   - ✅ 9b: Weiland (windmills, tulips, cow pats) + Stikstof-Stientje (nitrogen zones, permit forms)
   - ✅ 9c: Binnenhof (under renovation, banana peels) + Rob Jet-Set (spinning top, coalition agreements, jetpack with blue envelopes)
   - ✅ 9d: Brussel (Atomium, EU flags, Opa's conspiracy board, red tape) + boss Brussel (paperwork blob: AFGEKEURD stamp, little § rules, paper rain) with a finale
   - ✅ 9e: sound and music (generated live, chiptune style; M = sound on/off)
   - ✅ 9f: three levels after Brussel: the Naturistenbos at night (chase level: escape the forest with the dog), Davos with Klaus van Davos (cricket burgers, QR barriers, private jet) and the data centre with the new final boss KLETS-GPT (hallucinations, deepfakes, CAPTCHA rain)
   - ✅ 9k: Hilversum/NPO (talk show guests, cameramen, Arjen Luibach) and Schiphol (conveyor belts, tourists with backpacks, Douanier Dirk and his free sandwich)
   - ✅ 9j: De NS (round 4): the roof of a moving train, runaway suitcases, charging conductors, slippery leaves and Wouter Wisselstoring; VERDER SPELEN on the start screen
   - ✅ 9i: Lockdown: wappies, BOA's, harmless 5G masts, toilet paper walls, a curfew and Hugo de Schoen (the hammer and the dance)
   - ✅ 9h: the NAVO summit (before the data centre) with Teflon Mark: hits slide off him, except while he eats his apple
   - ✅ 9g: every character has their own lines per level and boss, their own end of the level (computer, workbench, tree, picnic table) and their own CAPS LOCK MODE (keyboard, angle grinder, tomato soup, frying pan)
