/// <reference types="jest" />
/*
 * QA 52 item 7 / QA 54 finding 2: on Android every bold and semibold text looked regular. The font XML that expo-font writes
 * (res/font/xml_<family>.xml) pointed weights 400-700 at one variable file without fontVariationSettings, so Android drew
 * its default instance. These tests run the real config through expo-font's own XML generator and check that each declared
 * weight points at a distinct STATIC file (no `fvar` table) whose OS/2 weight class is that weight.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins, expo-font's CommonJS plugin and the config */
const { existsSync, readFileSync } = require('node:fs') as { existsSync(p: string): boolean; readFileSync(p: string): Uint8Array & { readUInt16BE(o: number): number; readUInt32BE(o: number): number; toString(enc: string, s: number, e: number): string } };
const { join } = require('node:path') as { join(...parts: string[]): string };
const { getXmlSpecs, groupByFamily } = require(join(process.cwd(), 'node_modules/expo-font/plugin/build/withFontsAndroid.js')) as {
  groupByFamily(fonts: FontObject[]): Record<string, FontDefinition[]>;
  getXmlSpecs(dir: string, byFamily: Record<string, FontDefinition[]>): { path: string; xml: { 'font-family': { font: { $: Record<string, string> }[] } } }[];
};
const { toValidAndroidResourceName } = require(join(process.cwd(), 'node_modules/expo-font/plugin/build/utils.js')) as { toValidAndroidResourceName(v: string): string };
/* eslint-enable @typescript-eslint/no-require-imports */

type FontDefinition = { path: string; weight: number; style?: 'normal' | 'italic' };
type FontObject = { fontFamily: string; fontDefinitions: FontDefinition[] };
type Config = { plugins: (string | [string, unknown?])[] };

const root = process.cwd();

function loadConfig(): Config {
  const previous = process.env.APP_VARIANT;
  delete process.env.APP_VARIANT;
  try {
    let config!: Config;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      config = (require(join(root, 'app.config.ts')) as { default: Config }).default;
    });
    return config;
  } finally {
    if (previous !== undefined) process.env.APP_VARIANT = previous;
  }
}

function androidFonts(config: Config): FontObject[] {
  const entry = config.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-font') as [string, { android: { fonts: (string | FontObject)[] } }];
  return entry[1].android.fonts.filter((f): f is FontObject => typeof f === 'object');
}

/** The sfnt table directory of a TTF: tag → offset. */
function tables(file: string): { buf: ReturnType<typeof readFileSync>; dir: Map<string, number> } {
  const buf = readFileSync(file);
  const count = buf.readUInt16BE(4);
  const dir = new Map<string, number>();
  for (let i = 0; i < count; i++) {
    const rec = 12 + i * 16;
    dir.set(buf.toString('latin1', rec, rec + 4), buf.readUInt32BE(rec + 8));
  }
  return { buf, dir };
}

function faceInfo(file: string): { variable: boolean; weightClass: number; italic: boolean } {
  const { buf, dir } = tables(file);
  const os2 = dir.get('OS/2');
  if (os2 === undefined) throw new Error(`no OS/2 table in ${file}`);
  const fsSelection = buf.readUInt16BE(os2 + 62);
  return { variable: dir.has('fvar'), weightClass: buf.readUInt16BE(os2 + 4), italic: (fsSelection & 1) === 1 };
}

const config = loadConfig();
const fonts = androidFonts(config);
const byFamily = groupByFamily(fonts);
const specs = getXmlSpecs('/android/app/src/main/res/font', byFamily);

describe('Android font XML (expo-font plugin output)', () => {
  it('declares the families the theme uses', () => {
    expect(Object.keys(byFamily).sort()).toEqual(['DMSerifDisplay', 'IBMPlexSans', 'SourceSerif4']);
    expect(specs.map((s) => s.path.split('/').pop()).sort()).toEqual(['xml_dm_serif_display.xml', 'xml_ibm_plex_sans.xml', 'xml_source_serif4.xml']);
  });

  it.each([
    ['IBMPlexSans', ['400 normal', '500 normal', '600 normal', '700 normal', '400 italic', '500 italic', '600 italic', '700 italic']],
    ['SourceSerif4', ['400 normal', '600 normal', '700 normal']],
  ])('%s has every weight the app asks for, each on its own file', (family, expected) => {
    const defs = byFamily[family];
    expect(defs.map((d) => `${d.weight} ${d.style ?? 'normal'}`)).toEqual(expected);
    expect(new Set(defs.map((d) => d.path)).size).toBe(defs.length);
  });

  it('every entry of the generated XML points at a static file of exactly that weight and style', () => {
    for (const spec of specs) {
      const family = Object.keys(byFamily).find((f) => spec.path.endsWith(`xml_${toValidAndroidResourceName(f)}.xml`))!;
      const entries = spec.xml['font-family'].font.map((f) => f.$);
      expect(entries).toHaveLength(byFamily[family].length);
      entries.forEach((entry, i) => {
        const def = byFamily[family][i];
        const file = join(root, def.path);
        expect(existsSync(file)).toBe(true);
        expect(entry['app:font']).toBe(`@font/${toValidAndroidResourceName(def.path)}`);
        expect(entry['app:fontWeight']).toBe(String(def.weight));
        expect(entry['app:fontStyle']).toBe(def.style ?? 'normal');
        const info = faceInfo(file);
        expect({ file: def.path, variable: info.variable }).toEqual({ file: def.path, variable: false });
        expect({ file: def.path, weight: info.weightClass }).toEqual({ file: def.path, weight: def.weight });
        expect({ file: def.path, italic: info.italic }).toEqual({ file: def.path, italic: def.style === 'italic' });
      });
    }
  });

  it('the resource names of the copied files do not collide', () => {
    const names = fonts.flatMap((f) => f.fontDefinitions.map((d) => toValidAndroidResourceName(d.path)));
    expect(new Set(names).size).toBe(names.length);
  });

  it('every weight the theme roles use is declared for its family', () => {
    const theme = readFileSync(join(root, 'src/theme/index.ts')).toString('utf8', 0, Infinity);
    const used = new Set([...theme.matchAll(/weight: '(\d00)'/g)].map((m) => Number(m[1])));
    for (const w of used) expect(byFamily.IBMPlexSans.some((d) => d.weight === w)).toBe(true);
  });

  it('ships the licences of the static files (SIL OFL 1.1, notices intact)', () => {
    const plex = readFileSync(join(root, 'assets/fonts/OFL-IBMPlexSans.txt')).toString('utf8', 0, Infinity);
    expect(plex).toMatch(/Copyright © 2017 IBM Corp\. with Reserved Font Name "Plex"/);
    expect(plex).toContain('SIL OPEN FONT LICENSE Version 1.1');
    const serif = readFileSync(join(root, 'assets/fonts/OFL-SourceSerif4-Static.txt')).toString('utf8', 0, Infinity);
    expect(serif).toMatch(/Adobe .*Reserved Font Name ‘Source’/);
    expect(serif).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });
});
