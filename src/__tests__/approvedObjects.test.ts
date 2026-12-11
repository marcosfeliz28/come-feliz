import { BADGE_PHOTOS, FOOD_ART_PHOTOS, GOALS_PHOTO, PLAN_PHOTOS, SHARE_PHOTO } from '../components/higgsfieldFotos';
import { EMPTY_OBJECTS, H7_V4_ICONS, HIGGSFIELD_EMPTY, HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS, TOOL_OBJECTS } from '../components/approvedObjects';
import { en } from '../i18n/en';
import { es } from '../i18n/es';
import { FOOD_ART_KINDS } from '../lib/foodArt';
import { REGISTRAR_ART } from '../lib/registrarIcons';
import { SUPPLEMENT_CATEGORIES } from '../lib/supplements';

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

const BASE = 'assets/ui/fase2-calidad-global';

/** The ficha ENTREGA-APROBADA-OBJETOS-01.md and the sala entry «H7 V4 aprobado» (the large originals and masters are not bundled). */
const SHIPPED: Record<string, string> = {
  'hoy-vacios-objetos-v1/ayuno.png': '04ada25cf00b5b1cb97c5f7fef0fbf42066b193417238fa20c1915168a4bcbee',
  'hoy-vacios-objetos-v1/ayuno-512.webp': '849b182e63ca0685a0609b8be811a6f9bd0fd2f76fbe56ae66d277b792ddaca7',
  'p-rev-prot-v1/revision-semanal-168.png': '0bb3c15a1e5887d4082b175e891da7a6c5c6c2d7db714ebd9d0e053d55a3c775',
  'p-rev-prot-v1/proteina-por-comida-168.png': 'dfb4d9c3521bdcd53ff052aba8eb85ed8b2c17b89f07ae86337df3b02ebfd54a',
  'hoy-vacios-objetos-v1/rutinas-56.png': '0afee46232fc4476270ff0d048f8ee9debfb4355453ab3f8368881ca98d01f56',
  'hoy-vacios-objetos-v2/comidas-guardadas-v2-56.png': '48649d3760dfa96cf03c20510e3555cb3b352a97a893cb98cbdc20f585d1ddd5',
  'hoy-vacios-objetos-v2/comidas-guardadas-v2-112.png': '3389dd716d8f2f301f5641a6832722278165c9473785fe888059abcf7149e8f4',
  'hoy-vacios-objetos-v2/comidas-guardadas-v2-168.png': '2a49e6683535ce50d269c6943bc1726e0cf82196d9e7d153e0cd0147ab68739a',
  'hoy-vacios-objetos-v2/crear-receta-v2-56.png': '0af7ea364f53cbb09745a45d194de9189c073b910ce286c86831448659e7b959',
  'hoy-vacios-objetos-v2/crear-receta-v2-112.png': '3bd47d4d3152f1cbf6037222af87ab6ad885b03e5a9081a865d4098249577709',
  'hoy-vacios-objetos-v2/crear-receta-v2-168.png': 'f11d89b3fab694ff017ee9fecd2e29ba0dd5f28570668180da5921b785ea7a80',
  'suplementos-basicos-v1/proteinas-1024.webp': '1b809f03809a4fa070c6bc2f9217d6f42d7bc6d2a0fe6fa60d5ad3927a59aa44',
  'suplementos-basicos-v1/proteinas-384.webp': '3a86fbfcfb95e4573fe8664d9dfcdd583f069c997e1278a18ecbdff09d56a880',
  'suplementos-categorias-v4/derivados/acidos-grasos-48.png': '0ca86f5c0b09e57e19f6936314522393c0565fadac42d789edb074e1baef300e',
  'suplementos-categorias-v4/derivados/acidos-grasos-56.png': 'aa095fe6553028c95c059947c5073e9b8c8a542f93e0197b217e45c2c7112b8e',
  'suplementos-categorias-v4/correccion-probioticos-01/derivados/probioticos-clean-48.png': 'd499e33a3b7d4193e00a96a205dc7899c4a148888e6d5d4d1a6b7404bc52cfe2',
  'suplementos-categorias-v4/correccion-probioticos-01/derivados/probioticos-clean-56.png': 'ee526c27ffc95d5a3233482179505edc43ac90e4cf8140ad3c42f53893d5dabc',
};

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'qa') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

describe('approved objects', () => {
  test('every shipped file has the SHA-256 of the ficha', () => {
    for (const [rel, sha] of Object.entries(SHIPPED)) {
      const file = path.join(ROOT, BASE, rel);
      expect(fs.existsSync(file)).toBe(true);
      expect(createHash('sha256').update(fs.readFileSync(file)).digest('hex')).toBe(sha);
    }
  });

  test('only the listed files are shipped: no originals, masters, V1 comidas-guardadas or non-clean probióticos', () => {
    const found = walk(path.join(ROOT, BASE))
      .map((f) => path.relative(path.join(ROOT, BASE), f).split(path.sep).join('/'))
      .filter((f) => !f.endsWith('.md'))
      .sort();
    expect(found).toEqual(Object.keys(SHIPPED).sort());
    expect(found.some((f) => f.endsWith('hoy-vacios-objetos-v1/comidas-guardadas.png'))).toBe(false);
  });

  test('the mapping IDs exist', () => {
    expect(Object.keys(EMPTY_OBJECTS).sort()).toEqual(['recipe', 'savedMeals']);
    for (const o of Object.values(EMPTY_OBJECTS)) expect(o.size1x && o.size2x).toBeTruthy();
    expect(TOOL_OBJECTS.fasting).toBeTruthy();
    expect(TOOL_OBJECTS.routines).toBeTruthy();
    expect(TOOL_OBJECTS.review).toBeTruthy();
    expect(TOOL_OBJECTS.proteinSplit).toBeTruthy();
    expect(SUPPLEMENT_CATEGORIES).toContain('proteinas');
    for (const k of Object.keys(H7_V4_ICONS)) expect(SUPPLEMENT_CATEGORIES).toContain(k);
    for (const k of ['acidos_grasos', 'probioticos'] as const) expect([H7_V4_ICONS[k][48], H7_V4_ICONS[k][56]].every(Boolean)).toBe(true);
    // Labels stay in text, in both languages.
    for (const d of [es, en]) {
      expect(d.routines.title).toBeTruthy();
      expect(d.routines.rowHint).toBeTruthy();
      expect(d.fasting.title).toBeTruthy();
    }
  });

  test('the V1 «comidas-guardadas.png» is not referenced by the source', () => {
    const src = walk(path.join(ROOT, 'src')).filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('approvedObjects.test.ts'));
    for (const f of src) {
      const text = fs.readFileSync(f, 'utf8');
      expect(text).not.toMatch(/hoy-vacios-objetos-v1\/comidas-guardadas/);
      expect(text).not.toMatch(/probioticos-(48|56)\.png/);
    }
  });

  describe('Higgsfield objects (29 Nov 2026)', () => {
    const HF = path.join(ROOT, 'assets/ui/higgsfield-objetos-2026-11-29');
    const ficha = fs.readFileSync(path.join(HF, 'FICHA.md'), 'utf8');
    const rows = [...ficha.matchAll(/^\| (\S+\.webp) \|.*\| ([0-9a-f]{64}) \|$/gm)].map((m) => [m[1], m[2]] as const);

    test('every shipped derivative has the SHA-256 and size of the ficha', () => {
      expect(rows.length).toBe(25);
      for (const [name, sha] of rows) {
        const bytes = fs.readFileSync(path.join(HF, name));
        expect(createHash('sha256').update(bytes).digest('hex')).toBe(sha);
        expect(new RegExp(`\\| ${name} \\|.*\\| ${(bytes as { length: number }).length} \\|`).test(ficha)).toBe(true);
        expect((bytes as { length: number }).length).toBeLessThan(name.endsWith('-336.webp') ? 60000 : 25000);
      }
    });

    test('only the ficha derivatives are shipped (masters live in masters/ and are never required)', () => {
      const top = fs.readdirSync(HF, { withFileTypes: true }).filter((e) => !e.isDirectory() && e.name.endsWith('.webp')).map((e) => e.name).sort();
      expect(top).toEqual(rows.map((r) => r[0]).sort());
      const src = walk(path.join(ROOT, 'src')).filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'));
      for (const f of src) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/higgsfield-objetos-2026-11-29\/masters/);
    });

    test('every derivative is registered and the mapping IDs exist', () => {
      expect(Object.values(HIGGSFIELD_OBJECTS).every(Boolean)).toBe(true);
      expect(Object.values(HIGGSFIELD_EMPTY).every((o) => o.size1x && o.size2x)).toBe(true);
      expect(Object.keys(HIGGSFIELD_OBJECTS)).toHaveLength(12);
      expect(Object.keys(HIGGSFIELD_EMPTY)).toHaveLength(13);
      const registry = fs.readFileSync(path.join(ROOT, 'src/components/approvedObjects.ts'), 'utf8');
      // Five rows now draw the realistic objects of 11 Dec 2026 (assets/ui/realistas-2026-12-11); their old files stay unused.
      const replaced = ['respaldo-subir-168.webp', 'respaldo-bajar-168.webp', 'privacidad-168.webp', 'opciones-avanzadas-168.webp', 'aviso-salud-168.webp'];
      for (const [name] of rows) if (!replaced.includes(name)) expect(registry).toContain(`higgsfield-objetos-2026-11-29/${name}`);
      for (const name of ['disco-duro', 'caja-archivo', 'candado', 'consola-faders', 'botiquin']) expect(registry).toContain(`realistas-2026-12-11/${name}-168.webp`);
    });
  });
});

describe('Higgsfield objects, tanda 3 (29 Nov 2026)', () => {
  const HF = path.join(ROOT, 'assets/ui/higgsfield-tanda3-2026-11-29');
  const ficha = fs.readFileSync(path.join(HF, 'FICHA.md'), 'utf8');
  const rows = [...ficha.matchAll(/^\| (\S+\.webp) \| .* \| (\d+)x\d+ \| (\d+) \| ([0-9a-f]{64}) \|$/gm)].map((m) => ({ name: m[1], px: Number(m[2]), bytes: Number(m[3]), sha: m[4] }));

  test('every derivative has the size, bytes and SHA-256 of the ficha', () => {
    expect(rows).toHaveLength(94);
    for (const r of rows) {
      const bytes = fs.readFileSync(path.join(HF, r.name)) as { length: number };
      expect([r.name, bytes.length]).toEqual([r.name, r.bytes]);
      expect([r.name, createHash('sha256').update(bytes).digest('hex')]).toEqual([r.name, r.sha]);
      expect(bytes.length).toBeLessThan(r.px === 336 ? 30000 : 10000);
    }
  });

  test('the folder holds exactly the ficha derivatives; masters are not required by the source', () => {
    const top = fs.readdirSync(HF, { withFileTypes: true }).filter((e) => !e.isDirectory() && e.name.endsWith('.webp')).map((e) => e.name).sort();
    expect(top).toEqual(rows.map((r) => r.name).sort());
    // The 1024 px masters live outside the repository (75 MB); only the derivatives are committed.
    const src = walk(path.join(ROOT, 'src')).filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'));
    for (const f of src) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/higgsfield-tanda3-2026-11-29\/masters/);
  });

  test('TANDA3_OBJECTS has one entry per inventory row and registers every file', () => {
    const keys = Object.keys(TANDA3_OBJECTS);
    expect(keys).toHaveLength(47);
    for (const o of Object.values(TANDA3_OBJECTS)) expect(o.row && o.empty.size1x && o.empty.size2x).toBeTruthy();
    const registry = fs.readFileSync(path.join(ROOT, 'src/components/approvedObjects.ts'), 'utf8');
    for (const r of rows) expect(registry).toContain(`higgsfield-tanda3-2026-11-29/${r.name}`);
  });
});

describe('Higgsfield photographs, batch 3 (29 Nov 2026)', () => {
  const HF = path.join(ROOT, 'assets/ui/higgsfield-fotos-2026-11-29');
  const ficha = fs.readFileSync(path.join(HF, 'FICHA.md'), 'utf8');
  const rows = [...ficha.matchAll(/^\| (\S+\.webp) \| (\d+) \| .*\| (\d+x\d+) \| (\d+) \| ([0-9a-f]{64}) \|$/gm)].map((m) => ({
    name: m[1],
    px: m[3],
    bytes: Number(m[4]),
    sha: m[5],
  }));
  /** A row is a file of the folder, or (reto-21, zones) a file that replaces one under assets/. */
  const fileOf = (name: string) => (name.startsWith('assets/') ? path.join(ROOT, name) : path.join(HF, name));

  test('every shipped file has the size, bytes and SHA-256 of the ficha', () => {
    expect(rows).toHaveLength(78);
    for (const r of rows) {
      const bytes = fs.readFileSync(fileOf(r.name)) as { length: number };
      expect([r.name, bytes.length]).toEqual([r.name, r.bytes]);
      expect([r.name, createHash('sha256').update(bytes).digest('hex')]).toEqual([r.name, r.sha]);
      expect(bytes.length).toBeLessThan(120000);
    }
  });

  test('the derivatives of the folder are exactly the ficha rows; masters are never required by the source', () => {
    const found = walk(HF)
      .map((f) => path.relative(HF, f).split(path.sep).join('/'))
      .filter((f) => !f.endsWith('.md') && !f.startsWith('masters/'))
      .sort();
    expect(found).toEqual(rows.filter((r) => !r.name.startsWith('assets/')).map((r) => r.name).sort());
    expect(fs.readdirSync(path.join(HF, 'masters'), { withFileTypes: true }).length).toBe(45);
    const src = walk(path.join(ROOT, 'src')).filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'));
    for (const f of src) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/higgsfield-fotos-2026-11-29\/masters/);
  });

  test('food photos: both sizes of each of the 21 kinds, and the registry reaches every other file', () => {
    expect(Object.keys(FOOD_ART_PHOTOS).sort()).toEqual([...FOOD_ART_KINDS].sort());
    for (const f of Object.values(FOOD_ART_PHOTOS)) expect(f.small && f.large).toBeTruthy();
    const registry = fs.readFileSync(path.join(ROOT, 'src/components/higgsfieldFotos.ts'), 'utf8');
    const reg = fs.readFileSync(path.join(ROOT, 'src/lib/registrarIcons.ts'), 'utf8');
    for (const r of rows) {
      if (r.name.startsWith('assets/') || r.name.startsWith('registrar/')) continue;
      expect(registry).toContain(r.name);
    }
    for (const id of ['escanear', 'foto-ia', 'voz']) expect(reg).toContain(`higgsfield-fotos-2026-11-29/registrar/registrar-${id}.webp`);
    expect([GOALS_PHOTO, SHARE_PHOTO, ...Object.values(PLAN_PHOTOS), ...Object.values(BADGE_PHOTOS)].every(Boolean)).toBe(true);
    expect(Object.keys(PLAN_PHOTOS)).toHaveLength(3);
    expect(Object.keys(BADGE_PHOTOS)).toHaveLength(9);
    expect(['registrar-escanear', 'registrar-foto-ia', 'registrar-voz'].every((k) => REGISTRAR_ART[k as keyof typeof REGISTRAR_ART])).toBe(true);
  });

  test('replaced assets keep their pixel sizes', () => {
    const px = (name: string) => rows.find((r) => r.name === name)?.px;
    expect(px('assets/plans/reto-21.webp')).toBe('1050x525');
    for (const z of ['legs', 'glutes', 'back', 'chest', 'core', 'arms']) {
      expect(px(`assets/zones/${z}.webp`)).toBe('1024x768');
      expect(px(`assets/zones/${z}@384.webp`)).toBe('384x288');
    }
  });
});

test('Higgsfield icons (30 Nov 2026): the folder, the ficha and the registry agree', () => {
  const HF = path.join(ROOT, 'assets/ui/higgsfield-iconos-2026-11-30');
  const rows = [...fs.readFileSync(path.join(HF, 'FICHA.md'), 'utf8').matchAll(/^\| (\S+\.webp) \| .*\| 168x168 \| (\d+) \| ([0-9a-f]{64}) \| \S+ \|\r?$/gm)];
  expect(rows).toHaveLength(14);
  const registry = fs.readFileSync(path.join(ROOT, 'src/components/approvedObjects.ts'), 'utf8');
  for (const [, name, size, sha] of rows) {
    const bytes = fs.readFileSync(path.join(HF, name)) as { length: number };
    expect([name, bytes.length]).toEqual([name, Number(size)]);
    expect([name, createHash('sha256').update(bytes).digest('hex')]).toEqual([name, sha]);
    expect(registry).toContain(`higgsfield-iconos-2026-11-30/${name}`);
  }
  const files = fs.readdirSync(HF, { withFileTypes: true }).map((e) => e.name).filter((n) => n.endsWith('.webp')).sort();
  expect(files).toEqual(rows.map((r) => r[1]).sort());
  expect(Object.values(HIGGSFIELD_ICONS).every(Boolean)).toBe(true);
});
