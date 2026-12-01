/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { createHash } = require('node:crypto') as { createHash(a: string): { update(b: unknown): { digest(e: string): string } } };
type Bytes = { readonly [index: number]: number; readUInt32BE(offset: number): number };
const fs = require('node:fs') as {
  readFileSync(p: string, e?: string): string;
  readdirSync(p: string): string[];
  existsSync(p: string): boolean;
};
const path = require('node:path') as { join(...p: string[]): string };
declare const __dirname: string;

const root = path.join(__dirname, '../..');
const sha = (file: string) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const bytes = (file: string) => fs.readFileSync(file) as unknown as Bytes;
const pngInfo = (file: string) => {
  const data = bytes(file);
  expect(Array.from({ length: 8 }, (_, i) => data[i])).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20), colorType: data[25] };
};

// Servicios V3 icons (official ChatGPT exports): every shipped file matches manifest.json, and the density copies match their size.
describe('Servicios V3 icons', () => {
  const dir = path.join(root, 'assets/plans/servicios-v3');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) as {
    icons: {
      id: string;
      source: { sha256: string };
      exports: { path: string; sha256: string; dimensions: [number, number]; mode: string }[];
    }[];
  };
  test('manifest lists the three icons at 56/112/168 and each file is byte-exact', () => {
    expect(manifest.icons.map((i) => i.id).sort()).toEqual(['checklist', 'gluteos', 'trofeo']);
    for (const icon of manifest.icons) {
      expect(icon.exports).toHaveLength(3);
      for (const e of icon.exports) expect(sha(path.join(dir, e.path.split('/').pop()!))).toBe(e.sha256);
    }
  });
  test('runtime density copies are the 56 / 112 / 168 files', () => {
    for (const icon of manifest.icons) {
      const by = (n: number) => icon.exports.find((e) => e.path.endsWith(`-${n}.png`))!.sha256;
      expect(sha(path.join(dir, 'runtime', `${icon.id}.png`))).toBe(by(56));
      expect(sha(path.join(dir, 'runtime', `${icon.id}@2x.png`))).toBe(by(112));
      expect(sha(path.join(dir, 'runtime', `${icon.id}@3x.png`))).toBe(by(168));
    }
  });
  test('the approved master SHA inventory matches the three manifest sources', () => {
    const inventory = fs
      .readFileSync(path.join(dir, 'MAESTROS-SHA256SUMS.txt'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split(/\s+/)[0])
      .sort();
    expect(inventory).toEqual(manifest.icons.map((icon) => icon.source.sha256).sort());
  });
  test('every export is a square RGBA PNG at exactly 56, 112 or 168 px', () => {
    for (const icon of manifest.icons) {
      for (const e of icon.exports) {
        const file = path.join(dir, e.path.split('/').pop()!);
        expect(pngInfo(file)).toEqual({ width: e.dimensions[0], height: e.dimensions[1], colorType: 6 });
        expect([56, 112, 168]).toContain(e.dimensions[0]);
        expect(e.dimensions[0]).toBe(e.dimensions[1]);
        expect(e.mode).toBe('RGBA');
      }
    }
  });
  test('the old trophy derivative is gone', () => {
    expect(fs.existsSync(path.join(root, 'assets/plans/trofeo-reto21-v2'))).toBe(false);
  });
});

// Logo C platform files: SHA-256 as in PLATFORM-C-SPEC.md; the favicon equals the 48 px line of SHA256SUMS.txt.
describe('Logo C platform files', () => {
  const dir = path.join(root, 'assets/brand-c');
  const spec = fs.readFileSync(path.join(dir, 'PLATFORM-C-SPEC.md'), 'utf8');
  const rows = [...spec.matchAll(/`([\w-]+\.png)` \|.*\| `([0-9A-F]{64})` \|/g)];
  test('every PNG listed in the spec is shipped byte-exact', () => {
    expect(rows).toHaveLength(9);
    for (const [, file, hash] of rows) expect(sha(path.join(dir, file)).toUpperCase()).toBe(hash);
  });
  test('favicon matches SHA256SUMS.txt', () => {
    const sums = fs.readFileSync(path.join(dir, 'SHA256SUMS.txt'), 'utf8');
    expect(sums).toContain(`${sha(path.join(dir, 'favicon-48.png')).toUpperCase()}  C-cf-tenedor-48.png`);
  });
  test('favicon 192 is the byte-exact ChatGPT handoff (ae6c798f, FAVICON-192.md)', () => {
    expect(sha(path.join(dir, 'favicon-192.png')).toUpperCase()).toBe('671B7F990615FE38788FEBC6706D2F3FB5848BC70B07D93BC4876038875B51AD');
    expect(fs.readFileSync(path.join(dir, 'FAVICON-192.md'), 'utf8')).toContain('671B7F990615FE38788FEBC6706D2F3FB5848BC70B07D93BC4876038875B51AD');
  });
  test('app.config points at the shipped files', () => {
    const cfg = fs.readFileSync(path.join(root, 'app.config.ts'), 'utf8');
    for (const f of ['ios-icon-1024', 'android-foreground-1024', 'android-background-1024', 'android-monochrome-1024', 'splash-symbol-transparent-1024', 'notification-white-96', 'favicon-192']) {
      expect(cfg).toContain(`./assets/brand-c/${f}.png`);
      expect(fs.existsSync(path.join(dir, `${f}.png`))).toBe(true);
    }
  });
});
