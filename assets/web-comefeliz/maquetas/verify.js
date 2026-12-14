const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const sharp = require('sharp');

const here = __dirname;
const root = path.resolve(here, '..');
const generator = path.join(here, 'generate.js');
const controls = path.join(here, 'controles');
const fonts = {
  serif: path.join(root, 'fonts', 'SourceSerif4-Variable.ttf'),
  sans: path.join(root, 'fonts', 'IBMPlexSans-Variable.ttf'),
};
const outputs = [
  ['WC2-MAQUETAS/lanzamiento-390.png', 390],
  ['WC2-MAQUETAS/lanzamiento-1440.png', 1440],
  ['WC3-MAQUETAS/confirmado-390.png', 390],
  ['WC3-MAQUETAS/confirmado-1440.png', 1440],
];

function assert(value, message) { if (!value) throw new Error(message); }
function sha(buffer) { return crypto.createHash('sha256').update(buffer).digest('hex'); }
function generate(cwd, mode = 'branded') {
  return spawnSync(process.execPath, [path.join(cwd, 'maquetas', 'generate.js')], {
    cwd,
    env: { ...process.env, COME_FELIZ_FONT_MODE: mode, NODE_PATH: path.join(here, 'node_modules') },
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
}
function run(cwd, mode = 'branded') {
  const result = generate(cwd, mode);
  assert(result.status === 0, result.stderr || `Falló generate.js (${mode})`);
}
function makeRoot(temp, name, includeFonts = []) {
  const target = path.join(temp, name);
  for (const dir of ['maquetas', 'fonts', 'WC2-MAQUETAS', 'WC3-MAQUETAS']) fs.mkdirSync(path.join(target, dir), { recursive: true });
  for (const file of ['generate.js', 'precios-referencia.json', 'fonts.conf']) fs.copyFileSync(path.join(here, file), path.join(target, 'maquetas', file));
  for (const key of includeFonts) fs.copyFileSync(fonts[key], path.join(target, 'fonts', path.basename(fonts[key])));
  return target;
}
function resolveFont(family, cssWeight, fcWeight, expected) {
  const result = spawnSync('fc-match', ['-f', '%{file}', `${family}:weight=${fcWeight}`], {
    cwd: here,
    env: { ...process.env, FONTCONFIG_FILE: path.join(here, 'fonts.conf'), FONTCONFIG_PATH: here },
    encoding: 'utf8',
  });
  assert(result.status === 0, result.stderr || `fc-match falló para ${family} ${cssWeight}`);
  assert(path.resolve(result.stdout.trim()) === expected, `${family} ${cssWeight} resolvió ${result.stdout.trim()}`);
  return { family, weight: cssWeight, file: path.relative(root, expected) };
}
async function decodedDifference(aFile, bFile, crop) {
  const [a, b] = await Promise.all([
    sharp(aFile).extract(crop).removeAlpha().raw().toBuffer(),
    sharp(bFile).extract(crop).removeAlpha().raw().toBuffer(),
  ]);
  assert(a.length === b.length, 'Los recortes decodificados no coinciden en tamaño');
  let changed = 0;
  for (let i = 0; i < a.length; i += 3) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) changed++;
  }
  return changed / (a.length / 3);
}

(async () => {
  assert(!fs.readFileSync(generator, 'utf8').includes('ImageMagick'), 'El generador no debe depender de ImageMagick');
  for (const file of Object.values(fonts)) assert(fs.existsSync(file), `Falta fuente versionada: ${file}`);
  assert(fs.existsSync(path.join(here, 'fonts.conf')), 'Falta fonts.conf');

  const resolutions = [
    resolveFont('Source Serif 4', 400, 80, fonts.serif),
    resolveFont('Source Serif 4', 600, 180, fonts.serif),
    resolveFont('IBM Plex Sans', 400, 80, fonts.sans),
    resolveFont('IBM Plex Sans', 500, 100, fonts.sans),
    resolveFont('IBM Plex Sans', 600, 180, fonts.sans),
  ];

  run(root);
  const branded = {};
  const hashes = {};
  for (const [relative, width] of outputs) {
    const file = path.join(root, relative);
    const metadata = await sharp(file).metadata();
    assert(metadata.width === width && metadata.height > 1000, `${relative}: dimensiones inesperadas`);
    branded[relative] = fs.readFileSync(file);
    hashes[relative] = sha(branded[relative]);
  }

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'come-feliz-font-qa-'));
  const allFonts = makeRoot(temp, 'families', ['serif', 'sans']);
  const noSerif = makeRoot(temp, 'missing-serif', ['sans']);
  const noSans = makeRoot(temp, 'missing-sans', ['serif']);
  const failSerif = generate(noSerif);
  const failSans = generate(noSans);
  assert(failSerif.status !== 0 && failSerif.stderr.includes('SourceSerif4-Variable.ttf'), 'Debe fallar si falta Source Serif 4');
  assert(failSans.status !== 0 && failSans.stderr.includes('IBMPlexSans-Variable.ttf'), 'Debe fallar si falta IBM Plex Sans');

  run(allFonts, 'serif-fallback');
  const first = path.join(allFonts, 'WC2-MAQUETAS', 'lanzamiento-390.png');
  const serifFallback = path.join(allFonts, 'WC2-MAQUETAS', 'serif-fallback.png');
  fs.renameSync(first, serifFallback);
  run(allFonts, 'sans-fallback');
  const sansFallback = path.join(allFonts, 'WC2-MAQUETAS', 'lanzamiento-390.png');
  const real = path.join(root, 'WC2-MAQUETAS', 'lanzamiento-390.png');
  const crops = {
    headline: { left: 12, top: 440, width: 366, height: 96 },
    body: { left: 12, top: 548, width: 366, height: 82 },
  };
  const cropRatios = {
    serifHeadline: await decodedDifference(real, serifFallback, crops.headline),
    serifBodyControl: await decodedDifference(real, serifFallback, crops.body),
    sansBody: await decodedDifference(real, sansFallback, crops.body),
    sansHeadlineControl: await decodedDifference(real, sansFallback, crops.headline),
  };
  assert(cropRatios.serifHeadline > 0.01, 'Source Serif 4 no afecta el recorte real del titular');
  assert(cropRatios.sansBody > 0.01, 'IBM Plex Sans no afecta el recorte real del cuerpo');
  assert(cropRatios.serifBodyControl < 0.0001, 'El control serif alteró también el cuerpo sans');
  assert(cropRatios.sansHeadlineControl < 0.0001, 'El control sans alteró también el titular serif');

  fs.mkdirSync(controls, { recursive: true });
  const cropFiles = [
    ['hero-titular-serif-A.png', real, crops.headline],
    ['hero-titular-serif-B.png', serifFallback, crops.headline],
    ['hero-cuerpo-plex-A.png', real, crops.body],
    ['hero-cuerpo-plex-B.png', sansFallback, crops.body],
  ];
  for (const [name, source, crop] of cropFiles) await sharp(source).extract(crop).png().toFile(path.join(controls, name));
  fs.rmSync(temp, { recursive: true, force: true });

  console.log(JSON.stringify({
    result: 'PASS',
    resolutions,
    missingFontFailures: { sourceSerif4: true, ibmPlexSans: true },
    imageMagick: false,
    cropChangedPixelRatios: Object.fromEntries(Object.entries(cropRatios).map(([k, v]) => [k, Number(v.toFixed(5))])),
    hashes,
    controls: cropFiles.map(([name]) => `controles/${name}`),
  }, null, 2));
})().catch(error => { console.error(error.message); process.exit(1); });
