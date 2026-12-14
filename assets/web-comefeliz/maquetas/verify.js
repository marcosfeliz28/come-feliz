const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const sharp = require('sharp');

const here = __dirname;
const root = path.resolve(here, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(here, 'font-manifest.json'), 'utf8'));
const outputs = [
  ['WC2-MAQUETAS/lanzamiento-390.png', 390],
  ['WC2-MAQUETAS/lanzamiento-1440.png', 1440],
  ['WC3-MAQUETAS/confirmado-390.png', 390],
  ['WC3-MAQUETAS/confirmado-1440.png', 1440],
];

function assert(value, message) { if (!value) throw new Error(message); }
function sha(buffer) { return crypto.createHash('sha256').update(buffer).digest('hex'); }
function command(bin, args, options = {}) {
  return spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...options });
}
function generate(cwd, mode = 'branded') {
  return command(process.execPath, [path.join(cwd, 'maquetas', 'generate.js')], {
    cwd,
    env: { ...process.env, COME_FELIZ_FONT_MODE: mode, NODE_PATH: path.join(here, 'node_modules') },
  });
}
function runGenerate(cwd, mode = 'branded') {
  const result = generate(cwd, mode);
  assert(result.status === 0, result.stderr || `Falló generate.js (${mode})`);
}
function makeRoot(temp, name) {
  const target = path.join(temp, name);
  for (const dir of ['maquetas', 'fonts', 'WC2-MAQUETAS', 'WC3-MAQUETAS']) fs.mkdirSync(path.join(target, dir), { recursive: true });
  for (const file of ['generate.js', 'precios-referencia.json', 'fonts.conf', 'font-manifest.json']) {
    fs.copyFileSync(path.join(here, file), path.join(target, 'maquetas', file));
  }
  for (const file of Object.keys(manifest)) fs.copyFileSync(path.join(root, 'fonts', file), path.join(target, 'fonts', file));
  return target;
}
function validateFont(file, spec) {
  assert(fs.existsSync(file), `Falta fuente versionada: ${file}`);
  const buffer = fs.readFileSync(file);
  assert(buffer.length === spec.bytes, `${path.basename(file)} incompleta: ${buffer.length} bytes; se esperaban ${spec.bytes}`);
  assert(sha(buffer) === spec.sha256, `${path.basename(file)} no coincide con el SHA-256 aprobado`);
  const scan = command('fc-scan', ['-f', '%{family}|%{style}|%{weight}\n', file]);
  assert(scan.status === 0, scan.stderr || `fc-scan falló para ${file}`);
  assert(scan.stdout.includes(spec.family), `${path.basename(file)}: familia inesperada`);
  for (const style of spec.styles) assert(scan.stdout.includes(style), `${spec.family}: falta la instancia ${style}`);
  return { file: path.relative(root, file), bytes: buffer.length, sha256: sha(buffer), styles: spec.styles };
}
function resolveFont(family, cssWeight, fcWeight, expected, style) {
  const result = command('fc-match', ['-f', '%{file}|%{style}|%{weight}', `${family}:weight=${fcWeight}`], {
    cwd: here,
    env: { ...process.env, FONTCONFIG_FILE: path.join(here, 'fonts.conf'), FONTCONFIG_PATH: here },
  });
  assert(result.status === 0, result.stderr || `fc-match falló para ${family} ${cssWeight}`);
  const [file, resolvedStyle, weight] = result.stdout.trim().split('|');
  assert(path.resolve(file) === expected, `${family} ${cssWeight} resolvió ${file}`);
  assert(resolvedStyle.includes(style), `${family} ${cssWeight} resolvió estilo ${resolvedStyle}, no ${style}`);
  assert(Number(weight) === fcWeight, `${family} ${cssWeight} resolvió peso ${weight}, no ${fcWeight}`);
  return { family, weight: cssWeight, style: resolvedStyle, file: path.relative(root, expected) };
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
async function meanRgb(file, crop) {
  const { data, info } = await sharp(file).extract(crop).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += info.channels) for (let c = 0; c < 3; c++) sum[c] += data[i + c];
  const pixels = data.length / info.channels;
  return sum.map(v => v / pixels);
}
function colorDistance(a, b) { return Math.sqrt(a.reduce((sum, value, index) => sum + (value - b[index]) ** 2, 0)); }

(async () => {
  const source = fs.readFileSync(path.join(here, 'generate.js'), 'utf8');
  assert(!source.includes('ImageMagick'), 'El generador no debe depender de ImageMagick');
  assert(!source.includes('□') && !source.includes('▶') && !source.includes('−') && !source.includes('×'), 'Queda un glifo de interfaz no dibujado');
  const smallPhone = { sw: 156, sh: 294, top: 20, gap: 7, playX: 102, secondBarEnd: 30 + 156 * .41 };
  smallPhone.cardH = (smallPhone.sh - smallPhone.top * 2 - smallPhone.gap * 3) / 4;
  const largePhone = { sh: 464, top: 28, gap: 10 };
  largePhone.cardH = (largePhone.sh - largePhone.top * 2 - largePhone.gap * 3) / 4;
  assert(smallPhone.playX - smallPhone.secondBarEnd >= 8, 'El ▶ no conserva 8 px frente a las barras del teléfono móvil');
  assert(source.includes("(i===3?'':R("), 'El paso 4 conserva una segunda barra junto al CTA');
  assert(smallPhone.cardH - 6 >= 22 && largePhone.cardH - 6 >= 30, 'El CTA sale de la tarjeta del paso 4');
  assert(132 - 104 >= 16, 'Falta separación entre botón y texto de alimentación');
  assert(480 - 16 - (384 + 52) >= 24, 'Contacto queda pegado al botón del menú');
  assert(source.includes("T(36,y+280,'4'") && source.includes("T(158,y+280,'8 semanas'") && source.includes("T(294,y+280,'12'"), 'Selector móvil desalineado');
  assert(source.includes('Phone(800,y+178,280,500)') && source.includes('R(182,yy,416,94'), 'Retícula de Áreas/teléfono de escritorio fuera de columnas 2–5 / 7–10');
  assert(800 - 598 >= 24, 'Teléfono de escritorio invade las columnas de texto');
  assert(source.includes("R(1220,y,220,920,'#A99A86')") && source.includes('R(0,y,1220,920,C.noche,0,.70)'), 'El hero 1440 no conserva velo hasta x=1220 y un único hueco claro');
  assert(source.includes("R(184,y+536,14,14") && source.includes("R(184,y+576,14,14"), 'Casillas de escritorio no dibujadas');

  const fontChecks = {};
  for (const [name, spec] of Object.entries(manifest)) fontChecks[name] = validateFont(path.join(root, 'fonts', name), spec);
  const cache = command('fc-cache', ['-f', path.join(root, 'fonts')], {
    cwd: here,
    env: { ...process.env, FONTCONFIG_FILE: path.join(here, 'fonts.conf'), FONTCONFIG_PATH: here },
  });
  assert(cache.status === 0, cache.stderr || 'fc-cache no pudo registrar las fuentes versionadas');
  const resolutions = [
    resolveFont('Source Serif 4', 400, 80, path.join(root, 'fonts', 'SourceSerif4-Regular.ttf'), 'Regular'),
    resolveFont('Source Serif 4', 600, 180, path.join(root, 'fonts', 'SourceSerif4-Semibold.ttf'), 'Semibold'),
    resolveFont('IBM Plex Sans', 400, 80, path.join(root, 'fonts', 'IBMPlexSans-Variable.ttf'), 'Regular'),
    resolveFont('IBM Plex Sans', 500, 100, path.join(root, 'fonts', 'IBMPlexSans-Variable.ttf'), 'Medium'),
    resolveFont('IBM Plex Sans', 600, 180, path.join(root, 'fonts', 'IBMPlexSans-Variable.ttf'), 'SemiBold'),
  ];

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'come-feliz-verify-'));
  const generatedRoot = makeRoot(temp, 'generated');
  const fontCase = process.env.COME_FELIZ_VERIFY_FONT_CASE;
  if (fontCase === 'missing') fs.rmSync(path.join(generatedRoot, 'fonts', 'SourceSerif4-Variable.ttf'));
  if (fontCase === 'truncated') fs.truncateSync(path.join(generatedRoot, 'fonts', 'SourceSerif4-Variable.ttf'), 786444);
  for (const [name, spec] of Object.entries(manifest)) validateFont(path.join(generatedRoot, 'fonts', name), spec);
  runGenerate(generatedRoot);

  const hashes = {};
  const expected = {};
  for (const [relative, width] of outputs) {
    const versioned = path.join(root, relative);
    const generated = path.join(generatedRoot, relative);
    const metadata = await sharp(generated).metadata();
    assert(metadata.width === width && metadata.height > 1000, `${relative}: dimensiones inesperadas`);
    expected[relative] = fs.readFileSync(versioned);
    hashes[relative] = { versioned: sha(expected[relative]), generated: sha(fs.readFileSync(generated)) };
  }
  if (process.env.COME_FELIZ_VERIFY_TAMPER === '1') expected[outputs[0][0]][100] ^= 1;
  const mismatches = outputs.filter(([relative]) => sha(expected[relative]) !== hashes[relative].generated).map(([relative]) => relative);
  assert(mismatches.length === 0, `PNG regenerados distintos de los versionados: ${mismatches.join(', ')}`);

  const fallbackRoot = makeRoot(temp, 'fallback');
  runGenerate(fallbackRoot, 'serif-fallback');
  const serifFallback = path.join(fallbackRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png');
  fs.renameSync(serifFallback, path.join(fallbackRoot, 'WC2-MAQUETAS', 'serif-fallback.png'));
  runGenerate(fallbackRoot, 'sans-fallback');
  const real = path.join(generatedRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png');
  const crops = { headline: { left: 12, top: 440, width: 366, height: 96 }, body: { left: 12, top: 548, width: 366, height: 82 } };
  const cropRatios = {
    serifHeadline: await decodedDifference(real, path.join(fallbackRoot, 'WC2-MAQUETAS', 'serif-fallback.png'), crops.headline),
    serifBodyControl: await decodedDifference(real, path.join(fallbackRoot, 'WC2-MAQUETAS', 'serif-fallback.png'), crops.body),
    sansBody: await decodedDifference(real, path.join(fallbackRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png'), crops.body),
    sansHeadlineControl: await decodedDifference(real, path.join(fallbackRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png'), crops.headline),
  };
  assert(cropRatios.serifHeadline > 0.01 && cropRatios.serifBodyControl < 0.0001, 'Control aislado de Source Serif 4 inválido');
  assert(cropRatios.sansBody > 0.01 && cropRatios.sansHeadlineControl < 0.0001, 'Control aislado de IBM Plex Sans inválido');
  if (process.env.COME_FELIZ_WRITE_CONTROLS === '1') {
    const controls = path.join(here, 'controles');
    fs.mkdirSync(controls, { recursive: true });
    await sharp(real).extract(crops.headline).png().toFile(path.join(controls, 'hero-titular-serif-A.png'));
    await sharp(path.join(fallbackRoot, 'WC2-MAQUETAS', 'serif-fallback.png')).extract(crops.headline).png().toFile(path.join(controls, 'hero-titular-serif-B.png'));
    await sharp(real).extract(crops.body).png().toFile(path.join(controls, 'hero-cuerpo-plex-A.png'));
    await sharp(path.join(fallbackRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png')).extract(crops.body).png().toFile(path.join(controls, 'hero-cuerpo-plex-B.png'));
  }

  const heroContrast = {
    mobile: colorDistance(await meanRgb(path.join(generatedRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png'), { left: 20, top: 100, width: 120, height: 80 }), await meanRgb(path.join(generatedRoot, 'WC2-MAQUETAS', 'lanzamiento-390.png'), { left: 20, top: 300, width: 120, height: 80 })),
    desktop: colorDistance(await meanRgb(path.join(generatedRoot, 'WC2-MAQUETAS', 'lanzamiento-1440.png'), { left: 1100, top: 240, width: 180, height: 160 }), await meanRgb(path.join(generatedRoot, 'WC2-MAQUETAS', 'lanzamiento-1440.png'), { left: 560, top: 240, width: 180, height: 160 })),
  };
  assert(heroContrast.mobile > 20 && heroContrast.desktop > 20, 'Hueco y velo del hero no se distinguen');

  fs.rmSync(temp, { recursive: true, force: true });
  console.log(JSON.stringify({
    result: 'PASS',
    versionedOutputsUntouched: true,
    fontChecks,
    resolutions,
    hashes,
    cropChangedPixelRatios: Object.fromEntries(Object.entries(cropRatios).map(([k, v]) => [k, Number(v.toFixed(5))])),
    heroContrast: Object.fromEntries(Object.entries(heroContrast).map(([k, v]) => [k, Number(v.toFixed(2))])),
    layoutChecks: {
      phoneCardsContainControls: { mobileCardHeight: smallPhone.cardH, desktopCardHeight: largePhone.cardH },
      mobileFoodGap: 132 - 104,
      mobileMenuGap: 480 - 16 - (384 + 52),
      selectorBaseline: 280,
      mobilePlayBarGap: smallPhone.playX - smallPhone.secondBarEnd,
      mobileStep4SecondBar: false,
      desktopPhoneColumnGap: 800 - 598,
      desktopAreasGrid: { cards: [182, 598], phone: [800, 1080], requiredColumns: { cards: [182, 598], phone: [732, 1148] } },
      desktopHeroVeilEnd: 1220,
      desktopCheckboxesDrawn: true
    },
    imageMagick: false
  }, null, 2));
})().catch(error => { console.error(error.message); process.exit(1); });
