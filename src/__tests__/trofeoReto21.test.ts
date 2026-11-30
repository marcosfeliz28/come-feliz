/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { createHash } = require('node:crypto') as { createHash(a: string): { update(b: unknown): { digest(e: string): string } } };
const fs = require('node:fs') as { readFileSync(p: string, e?: string): string; readdirSync(p: string): string[] };
const path = require('node:path') as { join(...p: string[]): string };
declare const __dirname: string;

// Trofeo Reto 21 V2: the shipped derivative matches its FICHA; the 2048 px master is never bundled.
test('trofeo derivative matches the FICHA', () => {
  const dir = path.join(__dirname, '../../assets/plans/trofeo-reto21-v2');
  const sha = createHash('sha256').update(fs.readFileSync(path.join(dir, 'trofeo-192.webp'))).digest('hex');
  expect(sha).toBe('0c2e15689e8687be1622d8cf18969a609c3bd55a4152134546f17fc0b677d512');
  expect(fs.readFileSync(path.join(dir, 'FICHA.md'), 'utf8')).toContain(sha);
  expect(fs.readdirSync(dir).filter((f: string) => f.endsWith('.png'))).toHaveLength(0);
});
