const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const sharp = require('sharp');

const here = __dirname;
const root = path.resolve(here, '..');
const generator = path.join(here, 'generate.js');
const outputs = [
  ['WC2-MAQUETAS/lanzamiento-390.png', 390],
  ['WC2-MAQUETAS/lanzamiento-1440.png', 1440],
  ['WC3-MAQUETAS/confirmado-390.png', 390],
  ['WC3-MAQUETAS/confirmado-1440.png', 1440],
];

function assert(ok, message) {
  if (!ok) throw new Error(message);
}

function sha(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

(async () => {
  const source = fs.readFileSync(generator, 'utf8');
  assert(!source.includes('/tmp'), 'El generador no puede depender de /tmp');
  for (const name of ['SourceSerif4-Variable.ttf', 'IBMPlexSans-Variable.ttf']) {
    assert(fs.existsSync(path.join(root, 'fonts', name)), `Falta ${name}`);
  }

  const run = spawnSync(process.execPath, [generator], { encoding: 'utf8' });
  assert(run.status === 0, run.stderr || 'Falló generate.js');
  for (const [relative, width] of outputs) {
    const metadata = await sharp(path.join(root, relative)).metadata();
    assert(metadata.width === width, `${relative}: ancho inesperado`);
    assert(metadata.height > 1000, `${relative}: alto inesperado`);
  }

  const serif = path.join(root, 'fonts', 'SourceSerif4-Variable.ttf');
  const plex = path.join(root, 'fonts', 'IBMPlexSans-Variable.ttf');
  const fallbackSerif = ['/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', '/usr/share/fonts/truetype/liberation2/LiberationSerif-Regular.ttf'].find(fs.existsSync);
  const fallbackSans = ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf'].find(fs.existsSync);
  assert(fallbackSerif && fallbackSans, 'No se encontró una tipografía de reserva para la comparación');
  const render = (serifFont, sansFont) => {
    const image = spawnSync('magick', ['-size', '900x180', 'xc:#F7F5F1', '-font', serifFont, '-fill', '#183E33', '-pointsize', '52', '-annotate', '+24+72', 'Come Feliz · Source Serif 4', '-font', sansFont, '-pointsize', '30', '-annotate', '+24+132', 'IBM Plex Sans 400 / 600', 'png:-'], { encoding: null, maxBuffer: 8 * 1024 * 1024 });
    assert(image.status === 0, image.stderr && image.stderr.toString() || 'Falló la muestra tipográfica');
    return image.stdout;
  };
  const branded = render(serif, plex);
  const fallback = render(fallbackSerif, fallbackSans);
  assert(sha(branded) !== sha(fallback), 'La muestra tipográfica coincide con la reserva');

  console.log(JSON.stringify({
    result: 'PASS',
    outputs: outputs.map(([relative, width]) => ({ relative, width })),
    typography: 'Source Serif 4 + IBM Plex Sans difieren de la reserva',
    tmpDependency: false,
  }, null, 2));
})().catch(error => {
  console.error(error.message);
  process.exit(1);
});
