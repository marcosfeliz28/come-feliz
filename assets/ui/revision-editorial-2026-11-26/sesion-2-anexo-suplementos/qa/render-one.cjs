/* One annex PNG per invocation. Run/read preflight.py in a SEPARATE call first. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');
const { chromium } = require('playwright');
const assertPreflight = require('./assert-preflight.cjs');
const base = path.resolve(__dirname, '..');
const queueFile = path.join(__dirname, 'cola-exportacion.json');
const freezeFile = path.join(__dirname, 'fuentes-congeladas.json');
const sourceFiles = [
  'index.html', 'anexo.js', 'anexo.css', 'datos-catalogo.js', 'catalogo-base.js',
  '../sesion-2-v2/editorial.css', '../sesion-2-v2/core.js',
  '../sesion-2-v2/modules/supplements.js',
  '../../../fonts/SourceSerif4-Variable.ttf',
  '../../../fonts/IBMPlexSans-Variable.ttf',
  '../../../fonts/IBMPlexSans-Italic-Variable.ttf',
];
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const hashFile = file => digest(fs.readFileSync(file));
const sources = () => Object.fromEntries(sourceFiles.map(file => [file, hashFile(path.resolve(base, file))]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function frozenSources() {
  if (!fs.existsSync(freezeFile)) throw Error('No frozen-source authorization. Wait for root: FUENTES CONGELADAS.');
  const frozen = JSON.parse(fs.readFileSync(freezeFile, 'utf8'));
  if (frozen.status !== 'frozen' || !frozen.authorization?.includes('FUENTES CONGELADAS')) throw Error('Invalid frozen-source authorization.');
  if (frozen.queueSha256 !== hashFile(queueFile) || !same(frozen.sourceHashes, sources())) throw Error('Frozen sources or queue changed; stop and coordinate before exporting.');
  return frozen;
}
function refreshIndex() {
  cp.execFileSync('python', [path.join(__dirname, 'close-one.py'), '--refresh-index'], { stdio: 'inherit' });
}
function previousClosed(queue, currentIndex) {
  for (const previous of queue.slice(0, currentIndex)) {
    const file = path.join(__dirname, previous.id + '-render.json');
    if (!fs.existsSync(file)) throw Error('Prior piece still pending: ' + previous.id);
    const record = JSON.parse(fs.readFileSync(file, 'utf8'));
    const actual = hashFile(path.join(base, record.file));
    if (record.status !== 'candidate' || record.technical?.verdict !== 'PASS web render') throw Error('Prior piece not a closed candidate: ' + previous.id);
    for (const field of ['independentPass', 'independentProductPass', 'finalReverification']) {
      if (!record[field]?.verdict?.startsWith('PASS') || record[field].sha256 !== actual) throw Error('Prior piece not closed: ' + previous.id + '/' + field);
    }
    for (const field of ['independentPass', 'independentProductPass']) {
      if (hashFile(path.join(base, record[field].report)) !== record[field].reportSha256) throw Error('Prior review metadata changed: ' + previous.id);
    }
  }
}
function archivePrior(id, reason) {
  const candidates = [
    path.join(base, 'renders', id + '.png'),
    ...['render.json', 'independent.md', 'product.md'].map(suffix => path.join(__dirname, id + '-' + suffix)),
  ].filter(file => fs.existsSync(file));
  if (!candidates.length) return null;
  if (!reason?.trim()) throw Error('Existing version: supply --replace followed by the concrete defect/reason. No silent overwrite.');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const folder = path.join(__dirname, 'historial', id + '-' + stamp);
  fs.mkdirSync(folder, { recursive: true });
  const files = [];
  for (const file of candidates) {
    files.push({ file: path.relative(base, file), sha256: hashFile(file) });
    fs.copyFileSync(file, path.join(folder, path.basename(file)));
  }
  fs.writeFileSync(path.join(folder, 'revision.json'), JSON.stringify({ id, time: new Date().toISOString(), reason, files }, null, 2) + '\n');
  for (const suffix of ['independent.md', 'product.md']) {
    const file = path.join(__dirname, id + '-' + suffix);
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
  return path.relative(base, folder);
}
async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args[0] === '--help') {
    console.log('node qa/render-one.cjs ID [--measure-only] [--replace "reason"]\nnode qa/render-one.cjs --freeze-sources "Root: FUENTES CONGELADAS ..."\nBefore each PNG, run/read qa/preflight.py separately. --measure-only never screenshots or writes a render. Freeze only after the explicit root message.');
    return;
  }
  const queue = JSON.parse(fs.readFileSync(queueFile, 'utf8'));
  if (queue.length !== 20 || new Set(queue.map(row => row.id)).size !== 20) throw Error('Expected exactly 20 unique queued pieces.');
  if (args[0] === '--freeze-sources') {
    const authorization = args[1];
    if (!authorization?.includes('FUENTES CONGELADAS')) throw Error('The explicit root authorization is required.');
    if (fs.existsSync(freezeFile)) {
      const replacement = args.indexOf('--replace');
      const reason = replacement < 0 ? null : args[replacement + 1];
      if (!reason?.trim()) throw Error('Freeze already exists: use --replace "authorized change reason" to preserve its history before renewal.');
      const folder = path.join(__dirname, 'historial', 'fuentes-congeladas');
      fs.mkdirSync(folder, { recursive: true });
      const name = hashFile(freezeFile);
      fs.copyFileSync(freezeFile, path.join(folder, name + '.json'));
      fs.writeFileSync(path.join(folder, name + '-renewal.json'), JSON.stringify({ time: new Date().toISOString(), reason, authorization }, null, 2) + '\n');
    }
    const record = { status: 'frozen', authorizedAt: new Date().toISOString(), authorization, queueSha256: hashFile(queueFile), sourceHashes: sources() };
    fs.writeFileSync(freezeFile, JSON.stringify(record, null, 2) + '\n');
    refreshIndex();
    console.log(JSON.stringify(record));
    return;
  }
  const index = queue.findIndex(row => row.id === args[0]);
  if (index < 0) throw Error('Use an exact ID from the canonical queue.');
  const spec = queue[index];
  const measureOnly = args.includes('--measure-only');
  const replaceIndex = args.indexOf('--replace');
  const replaceReason = replaceIndex < 0 ? null : args[replaceIndex + 1];
  const before = sources();
  let preflight = null, preflightFile = null, frozen = null;
  const reportFile = path.join(__dirname, spec.id + '-render.json');
  if (!measureOnly) {
    frozen = frozenSources();
    previousClosed(queue, index);
    preflight = assertPreflight(spec.id);
    const records = fs.readdirSync(path.join(__dirname, 'preflight')).filter(name => name.startsWith(spec.id + '-') && name.endsWith('.json')).sort();
    preflightFile = path.join(__dirname, 'preflight', records.at(-1));
    if (fs.existsSync(reportFile)) {
      const old = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
      if (!replaceReason) throw Error('Existing render: archive it explicitly with --replace "reason".');
      if (old.preflight?.sha256 === hashFile(preflightFile)) throw Error('Reread a fresh separate preflight before reexporting.');
    }
  }
  const browser = await chromium.launch({ executablePath: process.env.REVIEW_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const errors = [], failedResources = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => failedResources.push({ url: request.url(), error: request.failure()?.errorText }));
    page.on('response', response => { if (response.status() >= 400) failedResources.push({ url: response.url(), status: response.status() }); });
    const query = new URLSearchParams({ page: spec.page, theme: spec.theme, lang: spec.lang, state: spec.state || 'ready' });
    for (const [key, value] of Object.entries(spec.params || {})) query.set(key, String(value));
    const url = (process.env.REVIEW_BASE || 'http://127.0.0.1:8765') + '/assets/ui/revision-editorial-2026-11-26/sesion-2-anexo-suplementos/index.html?' + query;
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode().catch(() => {}))));
    if (spec.scrollSelector) {
      const target = page.locator(spec.scrollSelector);
      if (await target.count() !== 1) throw Error('Missing or ambiguous queued scroll target: ' + spec.scrollSelector);
      await target.evaluate(element => {
        const main = document.getElementById('content');
        main.scrollTop += element.getBoundingClientRect().top - main.getBoundingClientRect().top - 16;
      });
    }
    const measures = await page.evaluate(selector => {
      const main = document.getElementById('content');
      const candidates = [...document.querySelectorAll('#screen h1,#screen h2,#screen h3,#screen p,#screen span,#screen strong,#screen em,#screen i,#screen label,#screen a,#screen button,#screen input,#screen textarea,#screen summary,#screen li,#screen figcaption')];
      const visible = element => { const r = element.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !element.classList.contains('sr-only'); };
      const italic = [...document.querySelectorAll('#screen em,#screen i')].some(element => getComputedStyle(element).fontStyle === 'italic');
      const panel = main.getBoundingClientRect(), target = selector ? document.querySelector(selector).getBoundingClientRect() : null;
      return {
        title: document.title, h1: main.querySelector('h1')?.textContent, actualWidth: innerWidth, actualHeight: innerHeight,
        fonts: document.fonts.check('16px Plex') && document.fonts.check('25px Source'),
        italicFonts: italic ? [...document.fonts].some(face => face.family === 'Plex' && face.style === 'italic' && face.status === 'loaded') : null,
        overflow: main.scrollWidth > main.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1,
        lowType: candidates.filter(element => visible(element) && element.textContent.trim() && parseFloat(getComputedStyle(element).fontSize) < 16).map(element => element.textContent.slice(0, 80)),
        smallControls: [...document.querySelectorAll('#screen button,#screen a,#screen input:not([type=radio]):not([type=checkbox]),#screen textarea,#screen select,#screen summary')].filter(element => { const r = element.getBoundingClientRect(); return visible(element) && (r.width < 47.9 || r.height < 47.9); }).map(element => element.textContent.slice(0, 80)),
        missingImages: [...document.images].filter(image => !image.complete || !image.naturalWidth).map(image => image.src),
        scroll: { top: main.scrollTop, height: main.scrollHeight, viewportHeight: main.clientHeight, selector, targetTop: target?.top ?? null, targetBottom: target?.bottom ?? null, panelTop: panel.top, panelBottom: panel.bottom, targetVisible: !target || (target.top < panel.bottom && target.bottom > panel.top) },
      };
    }, spec.scrollSelector || null);
    if (errors.length || failedResources.length || !measures.fonts || measures.italicFonts === false || measures.overflow || measures.lowType.length || measures.smallControls.length || measures.missingImages.length || !measures.scroll.targetVisible || measures.actualWidth !== spec.width || measures.actualHeight !== spec.height) throw Error(JSON.stringify({ errors, failedResources, measures }));
    if (!same(before, sources())) throw Error('Source changed while measuring. No PNG committed.');
    if (measureOnly) {
      console.log(JSON.stringify({ id: spec.id, mode: 'measure-only', sourceHashes: before, technical: { verdict: 'PASS provisional DOM measurement', errors, failedResources, ...measures } }));
      return;
    }
    frozenSources();
    const bytes = await page.screenshot({ type: 'png', animations: 'disabled' });
    if (!same(before, sources())) throw Error('Source changed during screenshot. No PNG committed.');
    const previousVersion = archivePrior(spec.id, replaceReason);
    fs.mkdirSync(path.join(base, 'renders'), { recursive: true });
    const file = 'renders/' + spec.id + '.png';
    fs.writeFileSync(path.join(base, file), bytes);
    const sha256 = digest(bytes);
    const record = {
      id: spec.id, spec, url, time: new Date().toISOString(), file, sha256,
      dimensions: [spec.width * 2, spec.height * 2], sourceHashes: before,
      frozenSources: { file: 'qa/fuentes-congeladas.json', sha256: hashFile(freezeFile), authorizedAt: frozen.authorizedAt },
      preflight: { file: path.relative(base, preflightFile), sha256: hashFile(preflightFile), record: preflight },
      technical: { verdict: 'PASS web render', errors, failedResources, ...measures },
      designerPass: 'awaiting-open-and-review', independentPass: 'pending',
      independentProductPass: 'pending', finalReverification: 'pending',
      previousVersion, status: 'candidate-awaiting-reviews',
    };
    fs.writeFileSync(reportFile, JSON.stringify(record, null, 2) + '\n');
    refreshIndex();
    console.log(JSON.stringify({ file: path.join(base, file), sha256, dimensions: record.dimensions, technical: record.technical }));
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
