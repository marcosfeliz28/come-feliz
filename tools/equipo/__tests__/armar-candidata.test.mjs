import { test, describe, before, after, mock } from 'node:test';
import assert from 'node:assert';
import { mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '..', '..', '..');

const TOOL_PATH = resolve(REPO_ROOT, 'tools/equipo/armar-candidata.mjs');

function runTool(args, cwd = process.cwd(), env = {}) {
  return spawnSync('node', [TOOL_PATH, ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env }, shell: true });
}

function createTestRepo(repoPath) {
  if (existsSync(repoPath)) rmSync(repoPath, { recursive: true });
  mkdirSync(repoPath, { recursive: true });

  // Init git repo
  spawnSync('git', ['init'], { cwd: repoPath, encoding: 'utf8' });
  spawnSync('git', ['config', 'user.email', 'test@test.test'], { cwd: repoPath });
  spawnSync('git', ['config', 'user.name', 'Test User'], { cwd: repoPath });

  // Create 3 commits on main
  writeFileSync(join(repoPath, 'file1.txt'), 'commit 1');
  spawnSync('git', ['add', 'file1.txt'], { cwd: repoPath });
  spawnSync('git', ['commit', '-m', 'Commit 1'], { cwd: repoPath });

  writeFileSync(join(repoPath, 'file2.txt'), 'commit 2');
  spawnSync('git', ['add', 'file2.txt'], { cwd: repoPath });
  spawnSync('git', ['commit', '-m', 'Commit 2'], { cwd: repoPath });

  writeFileSync(join(repoPath, 'file3.txt'), 'commit 3');
  spawnSync('git', ['add', 'file3.txt'], { cwd: repoPath });
  spawnSync('git', ['commit', '-m', 'Commit 3'], { cwd: repoPath });

  // Get the hash of commit 2 (base)
  const baseHash = spawnSync('git', ['rev-parse', 'HEAD~1'], { cwd: repoPath, encoding: 'utf8' }).stdout.trim();

  // Create a branch for testing
  spawnSync('git', ['checkout', '-b', 'test-branch'], { cwd: repoPath });

  return { baseHash };
}

function createEmptyRepo(repoPath) {
  if (existsSync(repoPath)) rmSync(repoPath, { recursive: true });
  mkdirSync(repoPath, { recursive: true });
  spawnSync('git', ['init'], { cwd: repoPath });
  spawnSync('git', ['config', 'user.email', 'test@test.test'], { cwd: repoPath });
  spawnSync('git', ['config', 'user.name', 'Test User'], { cwd: repoPath });
  writeFileSync(join(repoPath, 'file.txt'), 'content');
  spawnSync('git', ['add', 'file.txt'], { cwd: repoPath });
  spawnSync('git', ['commit', '-m', 'Initial'], { cwd: repoPath });
  const headHash = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: repoPath, encoding: 'utf8' }).stdout.trim();
  spawnSync('git', ['checkout', '-b', 'empty-branch'], { cwd: repoPath });
  return headHash;
}

const TEST_REPO = resolve('tools/equipo/__tests__/fixtures/test-repo');
const EMPTY_REPO = resolve('tools/equipo/__tests__/fixtures/empty-repo');

test('caso a: árbol sucio → rechaza', () => {
  const repoInfo = createTestRepo(TEST_REPO);
  writeFileSync(join(TEST_REPO, 'dirty.txt'), 'uncommitted');
  const result = runTool([
    '--worktree', TEST_REPO,
    '--base', repoInfo.baseHash,
    '--numero', '1',
    '--saltar-store',
    '--simular',
  ], TEST_REPO, { CF_CMD_TSC: 'echo', CF_CMD_JEST: 'echo', CF_CMD_QA: 'echo' });
  assert.strictEqual(result.status, 1, `Expected exit code 1 for dirty tree. stderr: ${result.stderr}`);
  assert.match(result.stderr, /sucio/);
  rmSync(join(TEST_REPO, 'dirty.txt'));
  rmSync(TEST_REPO, { recursive: true });
});

test('caso b: base que no es antecesora → rechaza', () => {
  const repoInfo = createTestRepo(TEST_REPO);
  // Get the default branch name
  const defaultBranch = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], { cwd: TEST_REPO, encoding: 'utf8' }).stdout.trim();
  // Switch to default branch and create a new commit
  spawnSync('git', ['checkout', defaultBranch], { cwd: TEST_REPO });
  writeFileSync(join(TEST_REPO, 'other.txt'), 'other');
  spawnSync('git', ['add', 'other.txt'], { cwd: TEST_REPO });
  spawnSync('git', ['commit', '-m', 'Other commit'], { cwd: TEST_REPO });
  const otherHash = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: TEST_REPO, encoding: 'utf8' }).stdout.trim();
  // Switch back to test-branch
  spawnSync('git', ['checkout', 'test-branch'], { cwd: TEST_REPO });

  const result = runTool([
    '--worktree', TEST_REPO,
    '--base', otherHash,
    '--numero', '1',
    '--saltar-store',
    '--simular',
  ], TEST_REPO, { CF_CMD_TSC: 'echo', CF_CMD_JEST: 'echo', CF_CMD_QA: 'echo' });

  const output = result.stdout + result.stderr;
  assert.strictEqual(result.status, 1, `Expected exit code 1 for non-ancestor base. output: ${output}`);
  assert.match(output, /no es antecesora|rango vacío/);
  rmSync(TEST_REPO, { recursive: true });
});

test('caso c: caso feliz con --saltar-store y comandos falsos', () => {
  const repoInfo = createTestRepo(TEST_REPO);
  const result = runTool([
    '--worktree', TEST_REPO,
    '--base', repoInfo.baseHash,
    '--numero', '5',
    '--saltar-store',
    '--simular',
  ], TEST_REPO, { CF_CMD_TSC: 'echo', CF_CMD_JEST: 'echo', CF_CMD_QA: 'echo' });

  assert.strictEqual(result.status, 0, `Expected exit code 0 for happy path. stderr: ${result.stderr}`);
  assert.match(result.stdout, /Modo simular/);
  assert.match(result.stdout, /Comandos para que Claude/);
  rmSync(TEST_REPO, { recursive: true });
});

test('caso d: bundle vacío → rechaza', () => {
  const headHash = createEmptyRepo(EMPTY_REPO);

  const result = runTool([
    '--worktree', EMPTY_REPO,
    '--base', headHash,  // Same as HEAD, empty range
    '--numero', '1',
    '--saltar-store',
  ], EMPTY_REPO, { CF_CMD_TSC: 'echo', CF_CMD_JEST: 'echo', CF_CMD_QA: 'echo', CF_CMD_STORE: 'echo' });

  const output = result.stdout + result.stderr;
  assert.strictEqual(result.status, 1, `Expected exit code 1 for empty bundle. output: ${output}`);
  assert.match(output, /rango vacío|vacío/);
  rmSync(EMPTY_REPO, { recursive: true });
});

test('caso e: LEEME sin SHA imposible', () => {
  const repoInfo = createTestRepo(TEST_REPO);
  const result = runTool([
    '--worktree', TEST_REPO,
    '--base', repoInfo.baseHash,
    '--numero', '6',
    '--saltar-store',
    '--simular',
  ], TEST_REPO, { CF_CMD_TSC: 'echo', CF_CMD_JEST: 'echo', CF_CMD_QA: 'echo' });

  assert.strictEqual(result.status, 0, `Expected exit code 0. stderr: ${result.stderr}`);
  // In sim mode with fake commands, it runs commands then shows simular output
  assert.match(result.stdout, /Modo simular/);
  assert.match(result.stdout, /LEEME se escribir/);
  rmSync(TEST_REPO, { recursive: true });
});

test('caso f: modo simular no escribe archivos', () => {
  const repoInfo = createTestRepo(TEST_REPO);
  const candidataDir = join(process.cwd(), 'assets', 'ui', 'qa', 'candidata-99');
  // Clean up any existing
  if (existsSync(candidataDir)) rmSync(candidataDir, { recursive: true });

  const result = runTool([
    '--worktree', TEST_REPO,
    '--base', repoInfo.baseHash,
    '--numero', '99',
    '--saltar-store',
    '--simular',
  ], TEST_REPO, { CF_CMD_TSC: 'echo', CF_CMD_JEST: 'echo', CF_CMD_QA: 'echo' });

  assert.strictEqual(result.status, 0, `Expected exit code 0. stderr: ${result.stderr}`);
  // In sim mode, it should NOT create the directory
  assert.strictEqual(existsSync(candidataDir), false, 'Simular no debe crear archivos');
  rmSync(TEST_REPO, { recursive: true });
});

test('error sin argumentos obligatorios', () => {
  const result = runTool(['--worktree', '/tmp']);
  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /obligatorios/);
});

test('ayuda con --help', () => {
  const result = runTool(['--help']);
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /Uso:/);
});