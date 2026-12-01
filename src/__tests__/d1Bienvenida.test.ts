import { D1_CAMINATA } from '../components/paqueteUnico';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { createHash } = require('node:crypto') as { createHash(a: string): { update(b: unknown): { digest(e: string): string } } };
const fs = require('node:fs') as { readFileSync(p: string): unknown; readFileSync(p: string, enc: string): string; readdirSync(p: string): string[] };
const path = require('node:path') as { join(...p: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = process.cwd();
const D1 = 'assets/ui/paquete-unico-2026-11-30/d1';
const sha = (file: string) => createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');

/** | `Archivo` | `SHA` | Bytes | Uso | */
const rows = [...fs.readFileSync(path.join(ROOT, D1, 'FICHA.md'), 'utf8').matchAll(/^\| `([^`]+)` \| `([0-9a-f]{64})` \| (\d+) \| .* \|$/gm)].map((m) => ({
  file: m[1],
  sha: m[2],
  bytes: Number(m[3]),
}));
const sums = new Map(
  fs
    .readFileSync(path.join(ROOT, D1, 'SHA256SUMS-origen.txt'), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => [l.slice(66).trim(), l.slice(0, 64).toLowerCase()] as const),
);

describe('D1 · foto de bienvenida (aprobada 1 dic 2026)', () => {
  test('la ficha lista los cuatro PNG y la carpeta no tiene nada más que sus documentos', () => {
    expect(rows.map((r) => r.file).sort()).toEqual(
      ['D1-caminata-completa-dark-292x200.png', 'D1-caminata-completa-dark-704x568.png', 'D1-caminata-completa-light-292x200.png', 'D1-caminata-completa-light-704x568.png'],
    );
    expect(fs.readdirSync(path.join(ROOT, D1)).sort()).toEqual(
      [...rows.map((r) => r.file), 'FICHA.md', 'MANIFEST-origen.json', 'SHA256SUMS-origen.txt'].sort(),
    );
  });

  test.each([
    ['D1-caminata-completa-light-704x568.png', '79ACAE48A92070E77BF7B8C3B6EFDC6F53F9A73C7FFE02325ECF6F4938C8CCAE'],
    ['D1-caminata-completa-dark-704x568.png', 'EFF0A714DE498ED220B90A631936751C30891AD8E2DBBA73A4647EA4EE350075'],
    ['D1-caminata-completa-light-292x200.png', '9EDE27310B7C19F0440F6095C374196A1A26EA5D73C2D66AAF59DEEF39B0F9FF'],
    ['D1-caminata-completa-dark-292x200.png', '4D89456A2804B891160ED79FBA0CCD8F6DF492D27D98CBD77EA61639DCFAC132'],
  ])('%s: byte a byte (SHA de la ficha = SHA256SUMS.txt de ChatGPT = SHA aprobado)', (file, approved) => {
    const r = rows.find((x) => x.file === file);
    expect(r).toBeDefined();
    expect(sha(`${D1}/${file}`)).toBe(r!.sha);
    expect(sha(`${D1}/${file}`).toUpperCase()).toBe(approved);
    expect(sums.get(file)).toBe(r!.sha);
    expect((fs.readFileSync(path.join(ROOT, D1, file)) as { length: number }).length).toBe(r!.bytes);
  });

  test('los PNG tienen las dimensiones exactas de la ficha de ChatGPT', () => {
    for (const [file, w, h] of [
      ['D1-caminata-completa-light-704x568.png', 704, 568],
      ['D1-caminata-completa-dark-704x568.png', 704, 568],
      ['D1-caminata-completa-light-292x200.png', 292, 200],
      ['D1-caminata-completa-dark-292x200.png', 292, 200],
    ] as const) {
      const png = fs.readFileSync(path.join(ROOT, D1, file)) as { readUInt32BE(o: number): number };
      expect([file, png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([file, w, h]);
    }
  });

  test('el registro tiene claro y oscuro, grande y compacto', () => {
    expect(Object.keys(D1_CAMINATA)).toEqual(['light', 'dark']);
    for (const t of Object.values(D1_CAMINATA)) expect(Object.keys(t)).toEqual(['large', 'compact']);
  });
});
