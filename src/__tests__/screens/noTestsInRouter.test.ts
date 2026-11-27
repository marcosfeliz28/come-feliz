/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readdirSync, statSync } = require('node:fs') as {
  readdirSync(p: string): string[];
  statSync(p: string): { isDirectory(): boolean };
};
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

/** expo-router bundles every file under src/app as a route, so a test there breaks the app bundle (web crashed on process.cwd). */
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? [full, ...walk(full)] : [full];
  });
}

describe('src/app holds only routes', () => {
  it('has no test files or __tests__ folders', () => {
    const offenders = walk(join(process.cwd(), 'src', 'app')).filter((p) => /__tests__|\.test\.[jt]sx?$/.test(p));
    expect(offenders).toEqual([]);
  });
});
