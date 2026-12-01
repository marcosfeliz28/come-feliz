import { PAQUETE_OBJECTS, PAQUETE_PENDING, PAQUETE_THEMED, LOGO_C_LAYERS, CONTRASTE_V2 } from '../components/paqueteUnico';

const ROOT = process.cwd();
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { createHash } = require('node:crypto') as { createHash(a: string): { update(b: unknown): { digest(e: string): string } } };
const fs = require('node:fs') as {
  existsSync(p: string): boolean;
  readFileSync(p: string): unknown;
  readFileSync(p: string, enc: string): string;
  readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
};
const path = require('node:path') as { join(...p: string[]): string; relative(a: string, b: string): string; sep: string };
/* eslint-enable @typescript-eslint/no-require-imports */

const PKG = 'assets/ui/paquete-unico-2026-11-30';
const sha = (file: string) => createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');
const walk = (dir: string, out: string[] = []): string[] => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

const ficha = fs.readFileSync(path.join(ROOT, PKG, 'FICHA.md'), 'utf8');
/** | ID | Uso | `Archivo` | `Origen` | `SHA` | Bytes | Estado | */
const rows = [...ficha.matchAll(/^\| (\S+) \| .* \| `([^`]+)` \| `([^`]+)` \| `([0-9a-f]{64})` \| (\d+) \| .* \|$/gm)].map((m) => ({
  id: m[1],
  file: m[2].startsWith('../../brand-c/') ? m[2].replace('../../', 'assets/') : `${PKG}/${m[2]}`,
  source: m[3],
  sha: m[4],
  bytes: Number(m[5]),
}));

/** Contraste V2 (encargo 19): | `Archivo` | `Origen` | `SHA` | Bytes | Px | Uso | */
const V2 = `${PKG}/contraste-v2`;
/** D1 (bienvenida) has its own ficha and test: src/__tests__/d1Bienvenida.test.ts. */
const D1 = `${PKG}/d1`;
const v2Rows = [...fs.readFileSync(path.join(ROOT, V2, 'FICHA.md'), 'utf8').matchAll(/^\| `([^`]+)` \| `([^`]+)` \| `([0-9a-f]{64})` \| (\d+) \| (\d+) \| .* \|$/gm)].map((m) => ({
  file: `${V2}/${m[1]}`,
  source: m[2],
  sha: m[3],
  bytes: Number(m[4]),
  px: Number(m[5]),
}));
const v2Sums = new Map(
  fs
    .readFileSync(path.join(ROOT, V2, 'SHA256SUMS-origen.txt'), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => [l.slice(66).trim(), l.slice(0, 64).toLowerCase()] as const),
);

/** The package's own SHA256SUMS.txt (uppercase hex, CRLF-safe): every file used must be listed there with the same hash. */
const sums = new Map(
  fs
    .readFileSync(path.join(ROOT, PKG, 'SHA256SUMS.txt'), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => [l.slice(66).trim(), l.slice(0, 64).toLowerCase()] as const),
);

describe('P-PAQUETE-UNICO (30 Nov 2026)', () => {
  test('the ficha lists 43 files', () => {
    expect(rows).toHaveLength(43);
  });

  test('every shipped file has the bytes and SHA-256 of the ficha, and the same hash as the package SHA256SUMS.txt', () => {
    for (const r of rows) {
      expect([r.file, fs.existsSync(path.join(ROOT, r.file))]).toEqual([r.file, true]);
      expect([r.file, sha(r.file)]).toEqual([r.file, r.sha]);
      expect([r.file, (fs.readFileSync(path.join(ROOT, r.file)) as { length: number }).length]).toEqual([r.file, r.bytes]);
      expect([r.source, sums.get(r.source)]).toEqual([r.source, r.sha]);
    }
  });

  test('the package folder holds exactly the ficha files plus its own documents (no PDF, ZIP, scripts or masters)', () => {
    const found = walk(path.join(ROOT, PKG))
      .map((f) => path.relative(ROOT, f).split(path.sep).join('/'))
      .filter((f) => !f.startsWith(`${V2}/`) && !f.startsWith(`${D1}/`))
      .filter((f) => !['FICHA.md', 'MANIFEST.json', 'SHA256SUMS.txt', 'APROBACION.md'].map((n) => `${PKG}/${n}`).includes(f))
      .sort();
    expect(found).toEqual(rows.filter((r) => r.file.startsWith(PKG)).map((r) => r.file).sort());
    expect(found.some((f) => /\.(pdf|zip|py|ps1)$/.test(f))).toBe(false);
    const motion = walk(path.join(ROOT, 'assets/brand-c/motion')).map((f) => path.relative(ROOT, f).split(path.sep).join('/')).sort();
    expect(motion).toEqual(rows.filter((r) => r.file.startsWith('assets/brand-c/motion/')).map((r) => r.file).sort());
  });

  test('A4 (only light) and B1 (not delivered) are not shipped', () => {
    expect(fs.existsSync(path.join(ROOT, PKG, 'A-C/A4-fosforo-opcional'))).toBe(false);
    expect(rows.some((r) => /fosforo|splash-symbol/.test(r.file))).toBe(false);
  });

  test('every wired file is registered in src/components/paqueteUnico.ts; the large ones are listed but never required', () => {
    const registry = fs.readFileSync(path.join(ROOT, 'src/components/paqueteUnico.ts'), 'utf8');
    const pending = Object.values(PAQUETE_PENDING).map((p) => `${PKG}/${p.path}`);
    for (const r of rows) {
      if (pending.includes(r.file)) {
        expect(registry).toContain(`'${r.file.replace(`${PKG}/`, '')}'`);
        expect(registry).not.toContain(`require('../../${r.file}')`);
      } else {
        expect(registry).toContain(r.file.replace('assets/', '../../assets/'));
      }
    }
    expect(Object.keys(PAQUETE_OBJECTS)).toHaveLength(14);
    expect(Object.values(PAQUETE_OBJECTS).every((o) => o.row && o.empty.size1x && o.empty.size2x)).toBe(true);
    expect(Object.values(PAQUETE_THEMED).every((p) => p.light && p.dark)).toBe(true);
    expect(Object.keys(LOGO_C_LAYERS)).toEqual(['master', 'c', 'f', 'shadow', 'glint']);
  });

  test('the master of the logo C is the approved one (SHA of PLATFORM-C-SPEC.md)', () => {
    expect(sha('assets/brand-c/motion/00-logo-C-exacto-1024.png').toUpperCase()).toBe('92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021');
  });

  test('the source never reaches into the package folder for anything the ficha does not list', () => {
    const d1Files = walk(path.join(ROOT, D1)).filter((f) => f.endsWith('.png')).map((f) => path.relative(ROOT, f).split(path.sep).join('/'));
    const listed = new Set([...rows.map((r) => r.file), ...v2Rows.map((r) => r.file), ...d1Files]);
    const src = walk(path.join(ROOT, 'src')).filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts') && !f.endsWith('.test.tsx'));
    for (const f of src) {
      const text = fs.readFileSync(f, 'utf8');
      for (const m of text.matchAll(/assets\/(?:ui\/paquete-unico-2026-11-30|brand-c\/motion)\/[\w./-]+\.(?:webp|png)/g)) expect([f, listed.has(m[0])]).toEqual([f, true]);
    }
  });

  test('contraste V2: eight files, byte for byte as approved (SHA of the ficha = SHA256SUMS.txt of the origin), at 44/56 px and 168 px', () => {
    expect(v2Rows).toHaveLength(8);
    for (const r of v2Rows) {
      expect([r.file, sha(r.file)]).toEqual([r.file, r.sha]);
      expect([r.file, (fs.readFileSync(path.join(ROOT, r.file)) as { length: number }).length]).toEqual([r.file, r.bytes]);
      expect([r.source, v2Sums.get(r.source)]).toEqual([r.source, r.sha]);
      const png = fs.readFileSync(path.join(ROOT, r.file)) as { readUInt32BE(o: number): number };
      expect([r.file, png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([r.file, r.px, r.px]);
    }
    const approved = {
      'crear-alimento-dark-v2.png': 'FDCE4ABF5B7DE63B75A392D24C0289DB8C0E8CA0C3F176514EAF29057B86166D',
      'crear-receta-light-v2.png': '72C797CFF4D350BFD6DF017E17C6F4FE762E94BF9B6F4E96E56F10CA91BC7A45',
      'semaforo-dark-v2.png': '9BC1B819C606C04DEFF71BB1F552DFF17308B359EDC8EBAEC9901078D99E531A',
      'diagnostico-dark-v2.png': 'F8D00C1B481A177F99340EFE3AF67D60D88C3FEC75E7D2051E346EC6BE9259EE',
    };
    for (const [f, h] of Object.entries(approved)) expect([f, sha(`${V2}/${f}`).toUpperCase()]).toEqual([f, h]);
    expect(
      walk(path.join(ROOT, V2))
        .map((f) => path.relative(ROOT, f).split(path.sep).join('/'))
        .sort(),
    ).toEqual([...v2Rows.map((r) => r.file), `${V2}/FICHA.md`, `${V2}/MANIFEST-origen.json`, `${V2}/SHA256SUMS-origen.txt`].sort());
    expect(Object.keys(CONTRASTE_V2)).toEqual(['crearAlimentoDark', 'crearRecetaLight', 'semaforoDark', 'diagnosticoDark']);
  });

  test('contraste V2 is wired only where approved: the semaforo V2 is drawn at 56 dp, never at 44, and the other variants stay', () => {
    const registry = fs.readFileSync(path.join(ROOT, 'src/components/paqueteUnico.ts'), 'utf8');
    expect(registry).toContain('master-transparent-light-168.webp'); // the light variants are unchanged
    expect(registry).toContain('PAQUETE_OBJECTS.crearAlimento.row'); // alimento light
    expect(registry).toContain('PAQUETE_OBJECTS.crearReceta.row'); // receta dark
    const ui = fs.readFileSync(path.join(ROOT, 'src/components/ui.tsx'), 'utf8');
    expect(ui).toContain('export const LEAD_CELL = 56;');
    expect((ui.match(/resizeMode="contain"/g) ?? []).length).toBeGreaterThanOrEqual(2);
    const settings = fs.readFileSync(path.join(ROOT, 'src/app/(tabs)/settings.tsx'), 'utf8');
    expect(settings).not.toMatch(/DecorImage source=\{pu\.(semaforo|diagnostico)\} size=\{44\}/);
  });
});
