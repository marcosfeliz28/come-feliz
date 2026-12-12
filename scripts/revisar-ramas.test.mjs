/**
 * Test unitario para revisar-ramas.mjs
 * Ejecutar con: node --test scripts/revisar-ramas.test.mjs
 * Nota: Este test verifica que el script se ejecuta sin errores y produce salida.
 * No prueba la lógica completa de ramas remotas (requiere remoto real).
 */
import { test, describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import fs from 'fs';
import path from 'path';
import { tmpdir } from 'os';

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (res.error) throw new Error(`${cmd} ${args.join(' ')}: ${res.error.message}`);
  return res.stdout.trim();
}

describe('revisar-ramas.mjs', () => {
  let testDir;
  let originalCwd;
  let scriptPath;

  before(() => {
    originalCwd = process.cwd();
    testDir = fs.mkdtempSync(path.join(tmpdir(), 'test-ramas-'));
    scriptPath = path.resolve('scripts/revisar-ramas.mjs');
    process.chdir(testDir);

    // Init repo
    run('git', ['init']);
    run('git', ['config', 'user.email', 'test@test.com']);
    run('git', ['config', 'user.name', 'Test']);
    run('git', ['commit', '--allow-empty', '-m', 'base']);
    run('git', ['branch', 'rama1']);
    run('git', ['checkout', 'rama1']);
    run('git', ['commit', '--allow-empty', '-m', 'commit en rama1']);
    run('git', ['checkout', 'main']);
    run('git', ['commit', '--allow-empty', '-m', 'commit en main']);
    run('git', ['branch', 'rama2']);
    run('git', ['checkout', 'rama2']);
    run('git', ['commit', '--allow-empty', '-m', 'commit en rama2']);
    run('git', ['checkout', 'main']);
  });

  after(() => {
    process.chdir(originalCwd);
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('debe ejecutarse sin errores y producir salida', () => {
    // El script debe ejecutarse sin lanzar excepción
    const res = run('node', [scriptPath], { cwd: testDir });
    assert.ok(res.length > 0, 'debe producir alguna salida');
    // No debe lanzar excepción aunque no haya remoto
  });

  it('con --marcar debe ejecutarse sin errores', () => {
    const res = run('node', [scriptPath, '--marcar'], { cwd: testDir });
    assert.ok(res.length > 0, 'debe producir salida con --marcar');
    // Segunda ejecución también debe funcionar
    const res2 = run('node', [scriptPath], { cwd: testDir });
    assert.ok(res2.length > 0, 'segunda ejecución también debe producir salida');
  });

  it('debe crear .estado-ramas.json con --marcar', () => {
    run('node', [scriptPath, '--marcar'], { cwd: testDir });
    const estadoPath = path.join(testDir, '.estado-ramas.json');
    assert.ok(fs.existsSync(estadoPath), 'debe crear .estado-ramas.json');
    const contenido = JSON.parse(fs.readFileSync(estadoPath, 'utf8'));
    assert.ok(typeof contenido === 'object', 'estado debe ser objeto');
  });

  it('segunda ejecución con --marcar no debe fallar', () => {
    run('node', [scriptPath, '--marcar'], { cwd: testDir });
    const res = run('node', [scriptPath, '--marcar'], { cwd: testDir });
    assert.ok(res.length > 0, 'segunda vez con --marcar debe funcionar');
  });
});