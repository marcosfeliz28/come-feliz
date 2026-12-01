// @ts-nocheck -- This process-level Node test is outside the Expo runtime; the app tsconfig intentionally omits Node types.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const script = resolve(process.cwd(), 'server/scripts/plans-signing-key.mjs');

describe('plans signing key generator', () => {
  it('requires an explicit private output file and never prints the private key', () => {
    const missing = spawnSync(process.execPath, [script], { encoding: 'utf8' });
    expect(missing.status).toBe(2);
    expect(missing.stdout).toBe('');
    expect(missing.stderr).toContain('--private-out');

    const dir = mkdtempSync(join(tmpdir(), 'cf-plans-key-'));
    const privatePath = join(dir, 'plans-signing-key.txt');
    try {
      const made = spawnSync(process.execPath, [script, '--private-out', privatePath], { encoding: 'utf8' });
      expect(made.status).toBe(0);
      expect(made.stdout).toMatch(/^PLANS_PUBLIC_KEY \(src\/config\.ts\):\s+[A-Za-z0-9_-]{43}\r?\n$/);
      expect(made.stderr).toContain('guardada sin mostrarla');

      const privateKey = readFileSync(privatePath, 'utf8').trim();
      expect(privateKey).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(made.stdout).not.toContain(privateKey);
      expect(made.stderr).not.toContain(privateKey);

      const repeated = spawnSync(process.execPath, [script, '--private-out', privatePath], { encoding: 'utf8' });
      expect(repeated.status).not.toBe(0);
      expect(readFileSync(privatePath, 'utf8').trim()).toBe(privateKey);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
