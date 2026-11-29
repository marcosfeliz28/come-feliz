/// <reference types="jest" />
import { REGISTRAR_GLYPHS } from '../../components/RegistrarGlyph';
import { REGISTRAR_ART, REGISTRAR_ICON_IDS } from '../registrarIcons';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { createHash } = require('node:crypto') as { createHash(alg: string): { update(d: unknown): { digest(enc: string): string } } };
const { existsSync, readFileSync, readdirSync } = require('node:fs') as {
  existsSync(p: string): boolean;
  readFileSync(p: string, enc?: string): { readUInt32BE(o: number): number } & string;
  readdirSync(p: string): string[];
};
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const DIR = join(process.cwd(), 'assets', 'icons', 'registrar');
const sha = (file: string) => createHash('sha256').update(readFileSync(join(DIR, file))).digest('hex');
const manifest = JSON.parse(readFileSync(join(DIR, 'sha256.json'), 'utf8')) as { files: Record<string, { sha256: string }> };

const ART_IDS = ['registrar-voz', 'registrar-foto-ia', 'registrar-escanear', 'registrar-arma-tu-plato'];
const SVG_IDS = REGISTRAR_ICON_IDS.filter((id) => id !== 'registrar-voz' && id !== 'registrar-foto-ia' && id !== 'registrar-escanear');
const PNG_FILES = ART_IDS.flatMap((id) => [`${id}.png`, `${id}@2x.png`, `${id}@3x.png`]);

describe('«Añadir comida» approved icons: files', () => {
  it('has the eleven approved ids', () => {
    expect(REGISTRAR_ICON_IDS).toHaveLength(11);
    expect(new Set(REGISTRAR_ICON_IDS).size).toBe(11);
  });

  it('maps every id to existing files: three PNG sizes for the 3D objects, an SVG for the eight glyphs', () => {
    for (const id of ART_IDS) {
      for (const f of [`${id}.png`, `${id}@2x.png`, `${id}@3x.png`]) expect(existsSync(join(DIR, f))).toBe(true);
    }
    expect(SVG_IDS).toHaveLength(8);
    for (const id of SVG_IDS) expect(existsSync(join(DIR, `${id}.svg`))).toBe(true);
  });

  it('registers each 3D object for the app and a drawn glyph for each SVG', () => {
    expect(Object.keys(REGISTRAR_ART).sort()).toEqual([...ART_IDS].sort());
    for (const id of Object.keys(REGISTRAR_ART)) expect(REGISTRAR_ART[id as keyof typeof REGISTRAR_ART]).toBeTruthy();
    expect(Object.keys(REGISTRAR_GLYPHS).sort()).toEqual([...SVG_IDS].sort());
  });

  it('ships only the exports the manifest lists (no originals, no extra files)', () => {
    const shipped = readdirSync(DIR).filter((f) => f !== 'sha256.json').sort();
    expect(shipped).toEqual(Object.keys(manifest.files).sort());
    expect(shipped).toHaveLength(PNG_FILES.length + SVG_IDS.length);
  });
});

describe('«Añadir comida» approved icons: bytes', () => {
  it.each(PNG_FILES)('%s keeps the approved SHA-256 and size', (file) => {
    expect(sha(file)).toBe(manifest.files[file].sha256);
    const px = file.includes('@3x') ? 168 : file.includes('@2x') ? 112 : 56;
    const bytes = readFileSync(join(DIR, file));
    expect(bytes.readUInt32BE(16)).toBe(px); // IHDR width
    expect(bytes.readUInt32BE(20)).toBe(px); // IHDR height
  });

  it.each(SVG_IDS)('%s.svg keeps the approved SHA-256', (id) => {
    expect(sha(`${id}.svg`)).toBe(manifest.files[`${id}.svg`].sha256);
  });

  it('draws every SVG path unchanged in the glyph components', () => {
    const tsx = readFileSync(join(process.cwd(), 'src', 'components', 'RegistrarGlyph.tsx'), 'utf8');
    for (const id of SVG_IDS) {
      const svg = readFileSync(join(DIR, `${id}.svg`), 'utf8');
      const shapes = [...svg.matchAll(/\b(d|cx|cy|r|x|y|width|height|rx|fill|stroke|stroke-width|stop-color|offset)="([^"]+)"/g)];
      expect(shapes.length).toBeGreaterThan(0);
      for (const m of shapes) if (m[1] === 'd') expect(tsx).toContain(`d="${m[2]}"`);
    }
  });
});
