import { MUZIEK } from './muziek.js';
import { lees, bewaar } from './opslag.js';

// All sound is generated on the fly with the Web Audio API: no sound files needed.
// Use:  geluid.sfx('spring')   geluid.muziek('level', { toonsoort: 2 })   geluid.stopMuziek()

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const freqOf = (name, shift = 0) => {
  const m = /^([A-G]#?)(\d)$/.exec(name);
  if (!m) return null;
  const midi = 12 * (Number(m[2]) + 1) + NOTE[m[1]] + shift;
  return 440 * Math.pow(2, (midi - 69) / 12);
};

class Geluid {
  init(game) {
    this.ctx = game.sound?.context ?? null;
    window.reaguurderGeluid = this; // handy for debugging in the console
    if (!this.ctx) return;
    const c = this.ctx;
    this.master = c.createGain();
    this.master.connect(c.destination);
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.55; this.sfxBus.connect(this.master);
    this.musicBus = c.createGain(); this.musicBus.gain.value = 0.32; this.musicBus.connect(this.master);
    this.aan = lees('geluid', true);
    this.master.gain.value = this.aan ? 1 : 0;
    // one second of white noise, reused for whooshes, rips and drums
    this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // browsers start audio "suspended" until the first click/tap/key
    const wake = () => { if (c.state === 'suspended') c.resume(); };
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
  }

  get ok() { return !!this.ctx; }

  setAan(aan) {
    this.aan = aan;
    bewaar('geluid', aan);
    if (this.ok) this.master.gain.setTargetAtTime(aan ? 1 : 0, this.ctx.currentTime, 0.05);
  }

  // ---------------------------------------------------------------- building blocks
  tone({ type = 'square', freq = 440, freqEnd = null, dur = 0.15, vol = 0.3, at = 0, attack = 0.005, bus = this.sfxBus, filter = null, vibrato = 0 }) {
    if (!this.ok) return;
    const c = this.ctx, t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    if (vibrato) {
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 6; lg.gain.value = vibrato;
      lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + dur);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o.connect(g);
    if (filter) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; node = g.connect(f); node.connect(bus); }
    else g.connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  }

  noise({ dur = 0.15, vol = 0.3, at = 0, type = 'highpass', freq = 1000, freqEnd = null, bus = this.sfxBus }) {
    if (!this.ok) return;
    const c = this.ctx, t = c.currentTime + at;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(bus);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }

  // Opa grumbling: a low, wobbly sawtooth through a muffling filter ("mrmbl mrmbl")
  mopper(dur = 0.6, base = 105) {
    if (!this.ok) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 4;
    for (let k = 0; k < dur; k += 0.07) {
      o.frequency.setValueAtTime(base * (0.85 + Math.random() * 0.4), t + k);
      f.frequency.setValueAtTime(450 + Math.random() * 600, t + k);
    }
    g.gain.setValueAtTime(0.0001, t);
    for (let k = 0; k < dur; k += 0.14) {
      g.gain.linearRampToValueAtTime(0.32, t + k + 0.04);
      g.gain.linearRampToValueAtTime(0.06, t + k + 0.12);
    }
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // ---------------------------------------------------------------- sound effects
  sfx(name) {
    if (!this.ok || !this.aan) return;
    const S = (o) => this.tone(o), N = (o) => this.noise(o);
    switch (name) {
      case 'spring': S({ type: 'square', freq: 220, freqEnd: 520, dur: 0.14, vol: 0.12 }); break;
      case 'zwiep': N({ dur: 0.14, vol: 0.7, type: 'bandpass', freq: 2200, freqEnd: 600 }); break;
      case 'scheur': N({ dur: 0.18, vol: 0.35, type: 'highpass', freq: 1500, freqEnd: 4000 }); N({ dur: 0.08, vol: 0.2, at: 0.05, freq: 3000 }); break;
      case 'plat': S({ type: 'sine', freq: 160, freqEnd: 50, dur: 0.18, vol: 0.5 }); N({ dur: 0.08, vol: 0.2, type: 'lowpass', freq: 600 }); break;
      case 'bord': N({ dur: 0.12, vol: 0.5, type: 'lowpass', freq: 900, freqEnd: 300 }); S({ type: 'square', freq: 160, freqEnd: 90, dur: 0.1, vol: 0.18 }); break;
      case 'tok': S({ type: 'triangle', freq: 900, freqEnd: 500, dur: 0.07, vol: 0.35 }); S({ type: 'triangle', freq: 600, freqEnd: 350, dur: 0.09, vol: 0.25, at: 0.06 }); N({ dur: 0.03, vol: 0.12, type: 'bandpass', freq: 1800 }); break;
      case 'bel': S({ type: 'triangle', freq: 2100, dur: 0.18, vol: 0.2 }); S({ type: 'triangle', freq: 2100, dur: 0.25, vol: 0.2, at: 0.16 }); break;
      case 'rammel': for (let i = 0; i < 4; i++) N({ dur: 0.05, vol: 0.25, at: i * 0.07, type: 'bandpass', freq: 3000 + i * 400 }); break;
      case 'toet': S({ type: 'square', freq: 660, dur: 0.12, vol: 0.18 }); S({ type: 'square', freq: 660, dur: 0.16, vol: 0.18, at: 0.18 }); break;
      case 'tjoeng': for (const f of [110, 165, 220]) S({ type: 'sawtooth', freq: f, freqEnd: f * 0.97, dur: 0.45, vol: 0.12, filter: 1800, vibrato: 4 }); N({ dur: 0.04, vol: 0.15, type: 'highpass', freq: 2500 }); break;
      case 'bonk': S({ type: 'square', freq: 200, freqEnd: 60, dur: 0.16, vol: 0.3 }); N({ dur: 0.05, vol: 0.2, type: 'highpass', freq: 3000 }); S({ type: 'triangle', freq: 1400, dur: 0.08, vol: 0.08, at: 0.02 }); break;
      case 'ban': S({ type: 'square', freq: 110, freqEnd: 40, dur: 0.25, vol: 0.35 }); S({ type: 'triangle', freq: 880, dur: 0.3, vol: 0.15, at: 0.02 }); N({ dur: 0.1, vol: 0.3, type: 'lowpass', freq: 900 }); break;
      case 'au': this.mopper(0.45, 125); S({ type: 'square', freq: 700, freqEnd: 350, dur: 0.12, vol: 0.08 }); break;
      case 'mopper': this.mopper(1.1, 100); break;
      case 'tink': S({ type: 'triangle', freq: 1800, dur: 0.25, vol: 0.2 }); S({ type: 'triangle', freq: 2700, dur: 0.2, vol: 0.1, at: 0.03 }); break;
      case 'powerup': [523, 659, 784, 1047].forEach((f, i) => S({ type: 'square', freq: f, dur: 0.09, vol: 0.12, at: i * 0.06 })); break;
      case 'mmm': S({ type: 'sine', freq: 170, freqEnd: 210, dur: 0.8, vol: 0.35, attack: 0.08, vibrato: 6, filter: 900 }); S({ type: 'sawtooth', freq: 85, freqEnd: 105, dur: 0.8, vol: 0.08, attack: 0.08, filter: 500 }); break;
      case 'caps': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => S({ type: 'sawtooth', freq: f, dur: 0.08, vol: 0.2, at: i * 0.04, filter: 3000 })); break;
      case 'slijp': N({ dur: 0.26, vol: 0.3, type: 'bandpass', freq: 3200, freqEnd: 2600 }); S({ type: 'sawtooth', freq: 820, dur: 0.26, vol: 0.05, filter: 2500 }); break;
      case 'krekels': for (let k = 0; k < 5; k++) for (let j = 0; j < 3; j++) S({ type: 'triangle', freq: 4200, dur: 0.035, vol: 0.10, at: k * 0.42 + j * 0.06 }); break;
      case 'soep': N({ dur: 0.16, vol: 0.35, type: 'lowpass', freq: 1400, freqEnd: 300 }); S({ type: 'sine', freq: 300, freqEnd: 120, dur: 0.1, vol: 0.15 }); break;
      case 'megafoon': S({ type: 'square', freq: 240, freqEnd: 300, dur: 0.12, vol: 0.12, filter: 1400, vibrato: 12 }); N({ dur: 0.08, vol: 0.08, type: 'bandpass', freq: 1500 }); break;
      case 'klang': S({ type: 'triangle', freq: 1250, dur: 0.22, vol: 0.22 }); S({ type: 'square', freq: 1870, dur: 0.12, vol: 0.06 }); N({ dur: 0.04, vol: 0.2, type: 'highpass', freq: 2500 }); break;
      case 'tik': N({ dur: 0.03, vol: 0.18, type: 'highpass', freq: 3000 + Math.random() * 2000 }); N({ dur: 0.03, vol: 0.12, at: 0.05, type: 'highpass', freq: 3500 }); break;
      case 'breaking': [880, 660, 880, 1175].forEach((f, i) => S({ type: 'square', freq: f, dur: 0.11, vol: 0.12, at: i * 0.12 })); break;
      case 'boem': S({ type: 'sine', freq: 120, freqEnd: 35, dur: 0.45, vol: 0.6 }); N({ dur: 0.3, vol: 0.3, type: 'lowpass', freq: 500, freqEnd: 100 }); break;
      case 'wind': N({ dur: 1.2, vol: 0.55, type: 'bandpass', freq: 400, freqEnd: 1200 }); break;
      case 'alarm': for (let i = 0; i < 3; i++) { S({ type: 'square', freq: 980, dur: 0.1, vol: 0.1, at: i * 0.2 }); S({ type: 'square', freq: 740, dur: 0.1, vol: 0.1, at: i * 0.2 + 0.1 }); } break;
      case 'gooi': S({ type: 'triangle', freq: 600, freqEnd: 300, dur: 0.15, vol: 0.12 }); break;
      case 'baas': S({ type: 'sawtooth', freq: 110, dur: 0.9, vol: 0.2, filter: 800 }); S({ type: 'sawtooth', freq: 131, dur: 0.9, vol: 0.15, filter: 800 }); S({ type: 'sawtooth', freq: 156, dur: 0.9, vol: 0.12, filter: 800 }); break;
      case 'fanfare': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => S({ type: 'square', freq: f, dur: i === 5 ? 0.5 : 0.12, vol: 0.14, at: i * 0.11 })); break;
      case 'klaar': [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => S({ type: 'square', freq: f, dur: i === 6 ? 0.6 : 0.1, vol: 0.14, at: i * 0.1 })); break;
      case 'gameover': [392, 370, 349, 330].forEach((f, i) => S({ type: 'sawtooth', freq: f, freqEnd: f * 0.97, dur: i === 3 ? 0.9 : 0.35, vol: 0.14, at: i * 0.38, vibrato: i === 3 ? 8 : 0, filter: 1500 })); break;
      case 'blip': S({ type: 'square', freq: 660, dur: 0.06, vol: 0.16 }); break;
      case 'kies': S({ type: 'square', freq: 660, dur: 0.06, vol: 0.1 }); S({ type: 'square', freq: 990, dur: 0.08, vol: 0.1, at: 0.06 }); break;
    }
  }

  // ---------------------------------------------------------------- music
  muziek(naam, { toonsoort = 0, tempo = 1 } = {}) {
    if (!this.ok) return;
    const song = MUZIEK[naam];
    // a sound file has no key or tempo: the same song just keeps playing (level -> boss -> level)
    const key = song?.bestand ? naam : `${naam}/${toonsoort}/${tempo}`;
    if (this.huidig === key && (this.timer || this.bron)) return;
    this.stopMuziek();
    if (!song) return;
    this.huidig = key;
    if (song.bestand) {
      this.laad(naam).then((buf) => {
        if (this.huidig !== key) return;                 // something else started in the meantime
        if (!buf) { this.muziek(song.reserve ?? 'level'); return; }   // file missing
        this.speelBestand(song, buf);
      });
      return;
    }
    this.song = song; this.shift = toonsoort;
    this.stepDur = 60 / (song.bpm * tempo) / 2;          // eighth notes
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.lengte = Math.max(song.lead.length, song.bas.length);
    this.timer = setInterval(() => this.plan(), 25);
  }

  // Load a song that is a sound file (once). Call it early, so it's ready when it's needed.
  laad(naam) {
    const song = MUZIEK[naam];
    if (!this.ok || !song?.bestand) return Promise.resolve(null);
    this.bestanden ??= {};
    return this.bestanden[naam] ??= (async () => {
      const url = song.bestand;
      // in the single-file version the song is inside the page as a data: address
      const data = url.startsWith('data:')
        ? Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer
        : await (await fetch(url)).arrayBuffer();
      return await new Promise((ok, fout) => this.ctx.decodeAudioData(data, ok, fout));
    })().catch((e) => { console.warn('Muziek laden mislukt:', naam, e); return null; });
  }

  speelBestand(song, buf) {
    const c = this.ctx, bron = c.createBufferSource(), g = c.createGain();
    bron.buffer = buf;
    bron.loop = true; bron.loopStart = song.lusVan; bron.loopEnd = song.lusTot;
    g.gain.value = song.volume ?? 0.5;
    bron.connect(g).connect(this.musicBus);
    bron.start(0, song.begin ?? 0);
    this.bron = bron; this.bronGain = g;
  }

  stopMuziek() {
    if (this.bron) {   // short fade, so it doesn't click
      this.bronGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      this.bron.stop(this.ctx.currentTime + 0.3);
      this.bron = null;
    }
    clearInterval(this.timer);
    this.timer = null;
    this.huidig = null;
  }

  pauzeer(pauze) {
    if (!this.ok) return;
    this.musicBus.gain.setTargetAtTime(pauze ? 0.08 : 0.32, this.ctx.currentTime, 0.1);
  }

  // schedule the notes for the next ~0.15 s (keeps the music in time)
  plan() {
    if (this.ctx.state !== 'running') { this.nextTime = this.ctx.currentTime + 0.1; return; }
    while (this.nextTime < this.ctx.currentTime + 0.15) {
      const s = this.song, i = this.step % this.lengte, at = this.nextTime - this.ctx.currentTime;
      const len = (arr) => { let n = 1; while (arr[(i + n) % arr.length] === '-') n++; return n; };
      const play = (arr, opts) => {
        const n = arr[i % arr.length];
        const f = n && freqOf(n, this.shift);
        if (f) this.tone({ freq: f, dur: this.stepDur * len(arr) * 0.95, at, bus: this.musicBus, ...opts });
      };
      const dromerig = i < (s.dromerigTot ?? 0);
      play(s.lead, { type: 'square', vol: 0.11, filter: 3500, vibrato: dromerig ? 3 : 0 });
      if (dromerig) {   // echo of the lead
        play(s.lead, { type: 'square', vol: 0.04, filter: 1800, at: at + 3 * this.stepDur });
        play(s.lead, { type: 'square', vol: 0.018, filter: 1200, at: at + 6 * this.stepDur });
      }
      play(s.bas, { type: 'triangle', vol: 0.3 });
      if (s.akkoord) play(s.akkoord, { type: 'square', vol: 0.05, filter: 1800 });
      const d = s.drums[i % s.drums.length];
      if (d === 'k') this.tone({ type: 'sine', freq: 150, freqEnd: 45, dur: 0.12, vol: 0.45, at, bus: this.musicBus });
      if (d === 's') this.noise({ dur: 0.1, vol: 0.18, at, type: 'bandpass', freq: 1800, bus: this.musicBus });
      if (d === 'h') this.noise({ dur: 0.03, vol: 0.08, at, type: 'highpass', freq: 7000, bus: this.musicBus });
      this.nextTime += this.stepDur;
      this.step++;
    }
  }
}

export const geluid = new Geluid();
