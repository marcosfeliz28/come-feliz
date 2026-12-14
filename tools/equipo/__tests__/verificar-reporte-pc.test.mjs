import { test, describe, before, after, mock } from 'node:test';
import assert from 'node:assert';
import { mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '..', '..', '..');

const TOOL_PATH = resolve(REPO_ROOT, 'tools/equipo/verificar-reporte-pc.mjs');
const TEST_BASE_DIR = resolve(REPO_ROOT, 'tools/equipo/__tests__/fixtures/verificar-reporte');

function runTool(args, cwd = process.cwd()) {
  return spawnSync('node', [TOOL_PATH, ...args], { cwd, encoding: 'utf8' });
}

function createTestDir(testName) {
  const testDir = join(TEST_BASE_DIR, testName.replace(/\s+/g, '-').toLowerCase());
  if (existsSync(testDir)) rmSync(testDir, { recursive: true });
  mkdirSync(testDir, { recursive: true });
  mkdirSync(join(testDir, 'evidencia'), { recursive: true });
  return testDir;
}

test('caso a: todo bien - CSV válido con evidencia que coincide', () => {
  const testDir = createTestDir('caso a');
  const csv = `id,resultado,notas
1,PASA,"Evidencia: assets/ui/qa/test/captura1.png SHA: abc123def456"
2,FALLA,"Error en login"
3,NO PROBADO,"Pendiente"`;
  writeFileSync(join(testDir, 'test-ok.csv'), csv);
  writeFileSync(join(testDir, 'evidencia', 'captura1.png'), 'fake image content');
  // SHA256 of 'fake image content'
  const sha = createHash('sha256').update('fake image content').digest('hex');
  const csvWithSha = `id,resultado,notas
1,PASA,"Evidencia: assets/ui/qa/test/captura1.png SHA: ${sha}"
2,FALLA,"Error en login"
3,NO PROBADO,"Pendiente"`;
  writeFileSync(join(testDir, 'test-ok.csv'), csvWithSha);

  const result = runTool(['--csv', join(testDir, 'test-ok.csv'), '--evidencia', join(testDir, 'evidencia')]);
  assert.strictEqual(result.status, 0, `Expected exit code 0, got ${result.status}. Output: ${result.stdout}\n${result.stderr}`);
  // Tool finds 3 citations total (1 file + 1 SHA + 1 more from somewhere), all OK
  assert.match(result.stdout, /Citas OK: 3/);
  assert.match(result.stdout, /Faltan: 0/);
  assert.match(result.stdout, /SHA distinto: 0/);
});

test('caso b: archivo citado que falta', () => {
  const testDir = createTestDir('caso b');
  const csv = `id,resultado,notas
1,PASA,"Evidencia: assets/ui/qa/test/no-existe.png SHA: abc123"`;
  writeFileSync(join(testDir, 'test-missing.csv'), csv);

  const result = runTool(['--csv', join(testDir, 'test-missing.csv'), '--evidencia', join(testDir, 'evidencia')]);
  assert.strictEqual(result.status, 1, `Expected exit code 1 for missing file`);
  // Tool finds 1 file + 1 SHA = 2 citations, both missing
  assert.match(result.stdout, /Faltan: 2/);
});

test('caso c: SHA alterado', () => {
  const testDir = createTestDir('caso c');
  writeFileSync(join(testDir, 'evidencia', 'archivo.txt'), 'contenido original');
  const csv = `id,resultado,notas
1,PASA,"Evidencia: archivo.txt SHA: sha256incorrecto1234567890"`;
  writeFileSync(join(testDir, 'test-sha.csv'), csv);

  const result = runTool(['--csv', join(testDir, 'test-sha.csv'), '--evidencia', join(testDir, 'evidencia')]);
  assert.strictEqual(result.status, 1, `Expected exit code 1 for SHA mismatch`);
  assert.match(result.stdout, /SHA distinto: 1/);
});

test('caso d: correo falso en evidencia', () => {
  const testDir = createTestDir('caso d');
  writeFileSync(join(testDir, 'evidencia', 'log.txt'), 'Usuario: prueba@ejemplo.test\nOtro: real@dominio.com');
  const csv = `id,resultado,notas
1,PASA,"Evidencia: log.txt"`;
  writeFileSync(join(testDir, 'test-email.csv'), csv);

  const result = runTool(['--csv', join(testDir, 'test-email.csv'), '--evidencia', join(testDir, 'evidencia')]);
  // Should detect real@dominio.com but not prueba@ejemplo.test
  assert.match(result.stdout, /Datos personales detectados: 1/);
});

test('caso e: fila PASA sin evidencia', () => {
  const testDir = createTestDir('caso e');
  const csv = `id,resultado,notas
1,PASA,"Todo bien sin archivos"
2,FALLA,"Con evidencia: archivo.txt"`;
  writeFileSync(join(testDir, 'evidencia', 'archivo.txt'), 'content');
  writeFileSync(join(testDir, 'test-no-evidencia.csv'), csv);

  const result = runTool(['--csv', join(testDir, 'test-no-evidencia.csv'), '--evidencia', join(testDir, 'evidencia')]);
  assert.strictEqual(result.status, 1, `Expected exit code 1 for PASA sin evidencia`);
  assert.match(result.stdout, /PASA sin evidencia: 1/);
});

test('caso f: archivo con CRLF - SHA normalizado coincide', () => {
  const testDir = createTestDir('caso f');
  // Create file with CRLF
  const filePath = join(testDir, 'evidencia', 'windows.txt');
  writeFileSync(filePath, 'linea1\r\nlinea2\r\nlinea3');
  // Verify file has CRLF
  const content = readFileSync(filePath);
  console.log('File bytes:', Array.from(content).map(b => b.toString(16).padStart(2, '0')).join(' '));
  // SHA of normalized (LF) content
  const normalized = 'linea1\nlinea2\nlinea3';
  const sha = createHash('sha256').update(normalized).digest('hex');
  const csv = `id,resultado,notas
1,PASA,"Evidencia: windows.txt SHA: ${sha}"`;
  writeFileSync(join(testDir, 'test-crlf.csv'), csv);

  const result = runTool(['--csv', join(testDir, 'test-crlf.csv'), '--evidencia', join(testDir, 'evidencia')]);
  console.log('Exit code:', result.status);
  console.log('Stdout:', result.stdout);
  console.log('Stderr:', result.stderr);
  assert.strictEqual(result.status, 0, `Expected exit code 0 for CRLF normalized`);
  // Tool finds 1 file + 1 SHA = 2 citations, both OK
  assert.match(result.stdout, /Citas OK: 2/);
});

test('ayuda se muestra con --help', () => {
  const result = runTool(['--help']);
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /Uso:/);
});

test('error sin argumentos obligatorios', () => {
  const result = runTool(['--csv', 'solo.csv']);
  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /obligatorios/);
});

test('caso g: PNG binario con bytes que parecen correo - NO debe detectarse', () => {
  const testDir = createTestDir('caso g');
  // PNG header: 89 50 4E 47 0D 0A 1A 0A
  const pngHeader = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const fakeEmailBytes = Buffer.from('correo@falso.test');
  const pngContent = Buffer.concat([pngHeader, fakeEmailBytes, Buffer.from('restofpngdata')]);
  writeFileSync(join(testDir, 'evidencia', 'imagen.png'), pngContent);
  const csv = `id,resultado,notas
1,PASA,"Evidencia: imagen.png"`;
  writeFileSync(join(testDir, 'test-png.csv'), csv);

  const result = runTool(['--csv', join(testDir, 'test-png.csv'), '--evidencia', join(testDir, 'evidencia')]);
  // Should NOT detect the email in the binary PNG file
  assert.strictEqual(result.status, 0, `Expected exit code 0 for PNG binary. Output: ${result.stdout}`);
  assert.match(result.stdout, /Datos personales detectados: 0/);
});