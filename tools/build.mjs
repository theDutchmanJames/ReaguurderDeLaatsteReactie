// Packs the whole game into ONE html file (dist/reaguurder.html) that runs by
// double-clicking it: no server needed. Also makes dist/Reaguurder.zip.
// Run:  npm run build
//
// How: the ES modules are joined in dependency order (import/export lines
// stripped), every 'assets/....png' path becomes an inline data: URI, and
// Phaser + the CSS are inlined too.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// Dependency order: each file only uses things from files above it.
const MODULES = [
  'src/config.js',
  'src/text.js',
  'src/headlines.js',
  'src/woorden.js',
  'src/themes.js',
  'src/spelers.js',
  'src/level/chunks.js',
  'src/level/generate.js',
  'src/opslag.js',
  'src/muziek.js',
  'src/geluid.js',
  'src/controls.js',
  'src/menu.js',
  'src/objects/Opa.js',
  'src/objects/Krantenkop.js',
  'src/objects/Breaking.js',
  'src/objects/Clickbait.js',
  'src/objects/Updateje.js',
  'src/objects/Liveblog.js',
  'src/objects/Opiniestuk.js',
  'src/objects/Factchecker.js',
  'src/objects/Pickup.js',
  'src/objects/Moderator.js',
  'src/objects/Klimaatpaus.js',
  'src/objects/Stientje.js',
  'src/objects/Jetset.js',
  'src/objects/Regeltje.js',
  'src/objects/Brussel.js',
  'src/objects/Klaus.js',
  'src/objects/KletsGPT.js',
  'src/objects/Mark.js',
  'src/objects/Hugo.js',
  'src/objects/Wappie.js',
  'src/objects/Boa.js',
  'src/objects/Wouter.js',
  'src/objects/Conducteur.js',
  'src/objects/Koffer.js',
  'src/objects/Loper.js',
  'src/objects/Baas.js',
  'src/objects/Dirk.js',
  'src/objects/Arjen.js',
  'src/objects/Naturist.js',
  'src/objects/Deepfake.js',
  'src/scenes/BootScene.js',
  'src/scenes/TitleScene.js',
  'src/scenes/GameScene.js',
  'src/scenes/UIScene.js',
  'src/main.js',
];

const allSrc = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true })
  .filter((f) => f.endsWith('.js')).map((f) => 'src/' + f.replace(/\\/g, '/'));
const missing = allSrc.filter((f) => !MODULES.includes(f));
if (missing.length) throw new Error(`Add these files to MODULES in tools/build.mjs: ${missing.join(', ')}`);

// Each module runs in its own scope; only its exports are shared.
let js = MODULES.map((m) => {
  const raw = read(m);
  const names = [...raw.matchAll(/^export\s+(?:const|let|class|function)\s+([A-Za-z_$][\w$]*)/gm)].map((x) => x[1]);
  const src = raw
    .replace(/^import[^;]+;\s*$/gm, '')
    .replace(/^export\s+(const|let|class|function)\s/gm, '$1 ');
  if (/^\s*(import|export)\s/m.test(src)) throw new Error(`Unhandled import/export in ${m}`);
  const head = names.length ? `const { ${names.join(', ')} } = ` : '';
  return `// ---- ${m} ----\n${head}(() => {\n${src}\nreturn { ${names.join(', ')} };\n})();`;
}).join('\n');

// Inline every PNG referenced from the code.
js = js.replace(/'(assets\/[^']+\.png)'/g, (_, p) => {
  const b64 = fs.readFileSync(path.join(ROOT, p)).toString('base64');
  return `'data:image/png;base64,${b64}'`;
});

// Inline the sound files too.
js = js.replace(/'(assets\/[^']+\.mp3)'/g, (_, p) => `'data:audio/mpeg;base64,${fs.readFileSync(path.join(ROOT, p)).toString('base64')}'`);

const esc = (s) => s.replace(/<\/script/gi, '<\\/script');
let html = read('index.html')
  .replace(/href="(assets\/[^"]+\.png)"/g, (_, p) => `href="data:image/png;base64,${fs.readFileSync(path.join(ROOT, p)).toString('base64')}"`)
  .replace(/<link rel="stylesheet" href="css\/style.css">/, () => `<style>\n${read('css/style.css')}</style>`)
  .replace(/<script src="lib\/phaser.min.js"><\/script>/, () => `<script>${esc(read('lib/phaser.min.js'))}</script>`)
  .replace(/<script type="module" src="src\/main.js"><\/script>/, () => `<script>\n(() => {\n${esc(js)}\n})();\n</script>`);

if (/src="(lib|src)\//.test(html) || /href="(css|assets)\//.test(html)) throw new Error('Something was not inlined');

const dist = path.join(ROOT, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'reaguurder.html'), html);

const leesmij = [
  'REAGUURDER: DE LAATSTE REACTIE',
  '',
  'Dubbelklik op reaguurder.html. Het spel opent in je browser.',
  '(Werkt in Chrome, Edge, Firefox en Safari. Geen installatie nodig.)',
  '',
  'Besturing:',
  '  Lopen ........ pijltjes links/rechts (of A / D)',
  '  Springen ..... spatie (of pijltje omhoog)',
  '  Meppen ....... X  (of spring bovenop een krant: PLAT!)',
  '  Bukken ....... pijltje omlaag (dat gaat opa dus niet doen)',
  '  CAPS LOCK .... Z, als de WOEDE-meter vol is. Ram dan op Z en X: hoe sneller, hoe meer!',
  '  Pauze ........ P of Esc',
  '  Geluid ....... M (aan/uit)',
  '',
  'Te moeilijk? Zet in het startmenu OPA-MODUS aan, en/of TEMPO op RUSTIG.',
  'In het startmenu kies je ook je speler: OPA, SNOR, VEGAMUTS of OMA.',
  '',
  'BREAKING! Spring eroverheen.',
  '',
  'Loop naar de computer aan het eind om je reactie te plaatsen!',
  '',
  "Power-ups: banhammer, aluhoedje, bakkie leut en oma's gehaktballetje.",
  '',
  'Pas op voor DE MODERATOR. Je weet nooit wanneer hij komt...',
  'Op het dorpsplein wacht FRANS DE KLIMAATPAUS,',
  'in het weiland STIKSTOF-STIENTJE, op de trein WOUTER WISSELSTORING,',
  'op het Binnenhof ROB JET-SET, in Hilversum ARJEN LUIBACH,',
  'in de LOCKDOWN staat HUGO DE SCHOEN (mep hem als hij danst!),',
  'en in Brussel... BRUSSEL zelf.',
  'Daarna: het NATURISTENBOS (ontsnap met de hond!), DOUANIER DIRK op Schiphol',
  '(mep hem als hij zijn broodje eet!), KLAUS VAN DAVOS,',
  'TEFLON MARK op de NAVO-top (mep hem als hij zijn appel eet!),',
  'en de grote finale in het datacentrum: KLETS-GPT.',
  '',
].join('\r\n');

// --- tiny zip writer (stored + deflate), no dependencies ---
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (const b of buf) {
    c = (crc ^ b) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function zip(files) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const { name, data } of files) {
    const nameBuf = Buffer.from(name, 'utf8');
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8); local.writeUInt32LE(0, 10); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26); local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, comp);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(8, 10); central.writeUInt32LE(0, 12);
    central.writeUInt32LE(crc, 16); central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28); central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

fs.writeFileSync(path.join(dist, 'Reaguurder.zip'), zip([
  { name: 'Reaguurder/reaguurder.html', data: Buffer.from(html, 'utf8') },
  { name: 'Reaguurder/LEESMIJ.txt', data: Buffer.from(leesmij, 'utf8') },
]));

const kb = (f) => Math.round(fs.statSync(path.join(dist, f)).size / 1024);
console.log(`dist/reaguurder.html  ${kb('reaguurder.html')} KB`);
console.log(`dist/Reaguurder.zip   ${kb('Reaguurder.zip')} KB`);
