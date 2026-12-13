#!/usr/bin/env node
/**
 * armar-candidata.mjs
 * Automatiza "armar la candidata N" sin errores manuales.
 *
 * Uso: node tools/equipo/armar-candidata.mjs --worktree <ruta> --base <sha> --numero <N> [--saltar-store] [--simular]
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { exit } from 'node:process';
import { createHash } from 'node:crypto';

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    worktree: null,
    base: null,
    numero: null,
    saltarStore: false,
    simular: false,
  };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--worktree') opts.worktree = resolve(args[++i]);
    else if (arg === '--base') opts.base = args[++i];
    else if (arg === '--numero') opts.numero = parseInt(args[++i], 10);
    else if (arg === '--saltar-store') opts.saltarStore = true;
    else if (arg === '--simular') opts.simular = true;
    else if (arg === '--help' || arg === '-h') {
      printHelp();
      exit(0);
    }
  }
  if (!opts.worktree || !opts.base || !opts.numero) {
    console.error('Error: --worktree, --base y --numero son obligatorios');
    printHelp();
    exit(1);
  }
  return opts;
}

function printHelp() {
  console.log(`
Uso: node armar-candidata.mjs --worktree <ruta> --base <sha> --numero <N> [opciones]

Opciones:
  --worktree <ruta>     Ruta al worktree de git (debe estar limpio)
  --base <sha>          SHA base (debe ser antecesor de HEAD)
  --numero <N>          Número de candidata (entero positivo)
  --saltar-store        Saltar verificación verify:store
  --simular             Modo simulación: imprime lo que haría sin escribir
  --help                Mostrar esta ayuda
`);
}

function runCmd(cmd, args, cwd, env = {}) {
  const fullEnv = { ...process.env, ...env };
  const result = spawnSync(cmd, args, { cwd, encoding: 'utf8', env: fullEnv, shell: true });
  return {
    code: result.status ?? 0,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    success: result.status === 0,
  };
}

function getCurrentBranch(cwd) {
  const result = runCmd('git', ['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
  return result.success ? result.stdout.trim() : null;
}

function getHeadCommit(cwd) {
  const result = runCmd('git', ['rev-parse', 'HEAD'], cwd);
  return result.success ? result.stdout.trim() : null;
}

function getShortHash(sha) {
  return sha.substring(0, 8);
}

function getTreeHash(cwd) {
  const result = runCmd('git', ['rev-parse', 'HEAD^{tree}'], cwd);
  return result.success ? result.stdout.trim() : null;
}

function isAncestor(base, head, cwd) {
  const result = runCmd('git', ['merge-base', '--is-ancestor', base, head], cwd);
  return result.success;
}

function isClean(cwd) {
  const result = runCmd('git', ['status', '--porcelain'], cwd);
  return result.success && result.stdout.trim() === '';
}

function parseJestOutput(output) {
  const suites = output.match(/Test Suites:\s*(\d+)\s+passed(?:,\s*(\d+)\s+failed)?(?:,\s*(\d+)\s+skipped)?/);
  const tests = output.match(/Tests:\s*(\d+)\s+passed(?:,\s*(\d+)\s+failed)?(?:,\s*(\d+)\s+skipped)?/);
  return {
    suitesPassed: suites ? parseInt(suites[1], 10) : 0,
    suitesFailed: suites ? parseInt(suites[2] || '0', 10) : 0,
    suitesSkipped: suites ? parseInt(suites[3] || '0', 10) : 0,
    testsPassed: tests ? parseInt(tests[1], 10) : 0,
    testsFailed: tests ? parseInt(tests[2] || '0', 10) : 0,
    testsSkipped: tests ? parseInt(tests[3] || '0', 10) : 0,
  };
}

function createBundle(base, head, branchName, outputPath) {
  // Use branch name, not SHA, to avoid empty bundle from detached HEAD
  const result = runCmd('git', ['bundle', 'create', outputPath, `${base}..${branchName}`], process.cwd());
  return result;
}

function verifyBundle(bundlePath) {
  const result = runCmd('git', ['bundle', 'verify', bundlePath], process.cwd());
  return result.success;
}

function computeFileSHA256(filePath) {
  const buffer = readFileSync(filePath);
  return createHash('sha256').update(buffer).digest('hex');
}

function writeLeeme(candidataDir, numero, commitShort, base, branchName, bundlePath, treeHash, checks) {
  const leemePath = join(candidataDir, 'LEEME.md');
  const bundleSha = computeFileSHA256(bundlePath);

  const content = `# Candidata ${numero}

**Commit:** ${commitShort}
**Base:** ${base}
**Rama:** ${branchName}
**Contenido:** <<COMPLETAR por Claude>>
**SHA-256 del bundle:** ${bundleSha}
**Árbol (tree):** ${treeHash}

## Comprobaciones

| Comando | Estado | Detalle |
|---------|--------|---------|
| \`npx tsc --noEmit\` | ${checks.tsc.success ? '✅ PASS' : '❌ FAIL'} | ${checks.tsc.success ? 'Sin errores de tipos' : checks.tsc.stderr.slice(0, 200)} |
| \`CI=true npx jest\` | ${checks.jest.success ? '✅ PASS' : '❌ FAIL'} | ${checks.jest.suitesPassed} suites, ${checks.jest.testsPassed} tests OK${checks.jest.testsFailed ? `, ${checks.jest.testsFailed} fallos` : ''} |
| \`npm run verify:qa-config\` | ${checks.qaConfig.success ? '✅ PASS' : '❌ FAIL'} | ${checks.qaConfig.success ? 'OK' : checks.qaConfig.stderr.slice(0, 200)} |
${!checks.skipStore ? `| \`npm run verify:store\` | ${checks.store.success ? '✅ PASS' : '❌ FAIL'} | ${checks.store.success ? 'OK' : checks.store.stderr.slice(0, 200)} |` : ''}

> **Nota:** Este archivo se genera automáticamente. El campo "Contenido" debe ser completado por Claude.
`;

  writeFileSync(leemePath, content);
  return leemePath;
}

function main() {
  const opts = parseArgs();

  console.log('=== ARMAR CANDIDATA ===');
  console.log(`Worktree: ${opts.worktree}`);
  console.log(`Base: ${opts.base}`);
  console.log(`Número: ${opts.numero}`);
  console.log(`Saltar store: ${opts.saltarStore}`);
  console.log(`Simular: ${opts.simular}`);
  console.log('');

  // Verificar worktree existe
  if (!existsSync(opts.worktree)) {
    console.error(`Error: Worktree no existe: ${opts.worktree}`);
    exit(1);
  }

  // Verificar árbol limpio
  if (!isClean(opts.worktree)) {
    console.error('Error: Árbol sucio (git status --porcelain no está vacío)');
    const status = runCmd('git', ['status', '--porcelain'], opts.worktree);
    console.error(status.stdout);
    exit(1);
  }
  console.log('✅ Árbol limpio');

  // Verificar base es antecesor de HEAD
  const head = getHeadCommit(opts.worktree);
  if (!head) {
    console.error('Error: No se pudo obtener HEAD');
    exit(1);
  }
  console.log(`HEAD actual: ${getShortHash(head)}`);

  if (!isAncestor(opts.base, head, opts.worktree)) {
    console.error(`Error: Base ${opts.base} no es antecesora de HEAD ${head}`);
    exit(1);
  }
  // Rechazar si base == HEAD (rango vacío, no hay commits nuevos)
  if (opts.base === head) {
    console.error('Error: Base es igual a HEAD (rango vacío, no hay commits nuevos)');
    exit(1);
  }
  console.log(`✅ Base ${getShortHash(opts.base)} es antecesora de HEAD`);

  // Obtener rama actual
  const branchName = getCurrentBranch(opts.worktree);
  if (!branchName) {
    console.error('Error: No se pudo determinar la rama actual');
    exit(1);
  }
  console.log(`Rama actual: ${branchName}`);

  // Correr comprobaciones (salvo en modo simular con comandos falsos)
  const checks = { tsc: null, jest: null, qaConfig: null, store: null, skipStore: opts.saltarStore };

  const useFakeCmds = process.env.CF_CMD_TSC || process.env.CF_CMD_JEST || process.env.CF_CMD_QA || process.env.CF_CMD_STORE;

  if (opts.simular && !useFakeCmds) {
    console.log('⚠️  Modo simular: saltando comprobaciones reales');
    checks.tsc = { success: true, stdout: '', stderr: '' };
    checks.jest = { success: true, stdout: 'Test Suites: 10 passed, 429 total\nTests: 100 passed, 4666 total', stderr: '', suitesPassed: 10, testsPassed: 100, testsFailed: 0 };
    checks.qaConfig = { success: true, stdout: '', stderr: '' };
    if (!opts.saltarStore) checks.store = { success: true, stdout: '', stderr: '' };
  } else {
    console.log('Ejecutando comprobaciones...');

    // tsc
    const tscCmd = process.env.CF_CMD_TSC || 'npx tsc --noEmit';
    console.log(`  $ ${tscCmd}`);
    const tscResult = runCmd(tscCmd.split(' ')[0], tscCmd.split(' ').slice(1), opts.worktree);
    checks.tsc = tscResult;
    if (!tscResult.success) {
      console.error(`❌ tsc falló:\n${tscResult.stderr}`);
      exit(1);
    }
    console.log('  ✅ tsc OK');

    // jest
    const jestCmd = process.env.CF_CMD_JEST || 'CI=true npx jest';
    console.log(`  $ ${jestCmd}`);
    const jestResult = runCmd(jestCmd.split(' ')[0], jestCmd.split(' ').slice(1), opts.worktree, { CI: 'true' });
    checks.jest = { ...jestResult, ...parseJestOutput(jestResult.stdout) };
    if (!jestResult.success) {
      console.error(`❌ jest falló:\n${jestResult.stdout}\n${jestResult.stderr}`);
      exit(1);
    }
    console.log(`  ✅ jest: ${checks.jest.suitesPassed} suites, ${checks.jest.testsPassed} tests`);

    // verify:qa-config
    const qaCmd = process.env.CF_CMD_QA || 'npm run verify:qa-config';
    console.log(`  $ ${qaCmd}`);
    const qaResult = runCmd(qaCmd.split(' ')[0], qaCmd.split(' ').slice(1), opts.worktree);
    checks.qaConfig = qaResult;
    if (!qaResult.success) {
      console.error(`❌ verify:qa-config falló:\n${qaResult.stderr}`);
      exit(1);
    }
    console.log('  ✅ verify:qa-config OK');

    // verify:store (opcional)
    if (!opts.saltarStore) {
      const storeCmd = process.env.CF_CMD_STORE || 'npm run verify:store';
      console.log(`  $ ${storeCmd}`);
      const storeResult = runCmd(storeCmd.split(' ')[0], storeCmd.split(' ').slice(1), opts.worktree);
      checks.store = storeResult;
      if (!storeResult.success) {
        console.error(`❌ verify:store falló:\n${storeResult.stderr}`);
        exit(1);
      }
      console.log('  ✅ verify:store OK');
    }
  }

  // Crear bundle incremental
  const candidataDir = join(process.cwd(), 'assets', 'ui', 'qa', `candidata-${opts.numero}`);
  const bundleName = `come-feliz-candidata-${opts.numero}.bundle`;
  const bundlePath = join(candidataDir, bundleName);

  console.log(`\nCreando bundle: ${opts.base}..${branchName} -> ${bundlePath}`);

  if (opts.simular) {
    console.log('  ⚠️  Modo simular: no se crea bundle ni LEEME');
    console.log(`  Comando que se ejecutaría: git bundle create ${bundlePath} ${opts.base}..${branchName}`);
    console.log(`  Verificación: git bundle verify ${bundlePath}`);
    console.log(`  LEEME se escribiría en: ${join(candidataDir, 'LEEME.md')}`);
    console.log('\nComandos para que Claude haga commit y push:');
    console.log(`  git add ${candidataDir}`);
    console.log(`  git commit -m "Candidata ${opts.numero}: bundle incremental, LEEME y checks"`);
    console.log(`  git push origin ${branchName}`);
    return;
  }

  // Crear directorio
  mkdirSync(candidataDir, { recursive: true });

  // Crear bundle
  const bundleResult = createBundle(opts.base, head, branchName, bundlePath);
  if (!bundleResult.success) {
    console.error(`❌ Error creando bundle:\n${bundleResult.stderr}`);
    exit(1);
  }

  // Verificar bundle no está vacío
  const verifyResult = runCmd('git', ['bundle', 'list-heads', bundlePath], process.cwd());
  if (!verifyResult.success || !verifyResult.stdout.trim()) {
    console.error('❌ Bundle vacío o inválido (no hay commits en el rango)');
    rmSync(bundlePath);
    exit(1);
  }
  console.log('  ✅ Bundle creado y verificado');

  // Verificar con git bundle verify
  if (!verifyBundle(bundlePath)) {
    console.error('❌ git bundle verify falló');
    rmSync(bundlePath);
    exit(1);
  }
  console.log('  ✅ git bundle verify OK');

  // Obtener tree hash
  const treeHash = getTreeHash(opts.worktree);
  if (!treeHash) {
    console.error('❌ No se pudo obtener tree hash');
    rmSync(bundlePath);
    exit(1);
  }
  console.log(`  Tree: ${treeHash}`);

  // Escribir LEEME
  const leemePath = writeLeeme(candidataDir, opts.numero, getShortHash(head), opts.base, branchName, bundlePath, treeHash, checks);
  console.log(`  ✅ LEEME escrito en ${leemePath}`);

  // Verificar SHA del bundle
  const bundleSha = computeFileSHA256(bundlePath);
  if (!bundleSha) {
    console.error('❌ No se pudo calcular SHA-256 del bundle');
    exit(1);
  }
  console.log(`  SHA-256: ${bundleSha}`);

  console.log('\n=== LISTO ===');
  console.log('Comandos para que Claude haga commit y push:');
  console.log(`  git add ${candidataDir}`);
  console.log(`  git commit -m "Candidata ${opts.numero}: bundle incremental, LEEME y checks"`);
  console.log(`  git push origin ${branchName}`);
}

main();