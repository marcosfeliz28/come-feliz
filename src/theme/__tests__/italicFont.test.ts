/// <reference types="jest" />
/*
 * The scientific names of the supplement entries use the real IBM Plex Sans Italic (assets/fonts, SIL OFL), not a slanted
 * upright: the face is registered for the three platforms.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { existsSync, readFileSync } = require('node:fs') as { existsSync(p: string): boolean; readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const root = process.cwd();
const FILE = 'IBMPlexSans-Italic-Variable.ttf';

describe('IBM Plex Sans Italic', () => {
  it('is in the repository', () => {
    expect(existsSync(join(root, 'assets/fonts', FILE))).toBe(true);
  });

  it('is declared as the italic style of the same family on the web', () => {
    const web = readFileSync(join(root, 'src/theme/loadFonts.web.ts'), 'utf8');
    expect(web).toContain(FILE);
    expect(web).toMatch(/face\('IBM Plex Sans', '100 700', SANS_ITALIC, 'italic'\)/);
    expect(web).toContain('font-style:${style}');
  });

  it('is embedded on iOS and declared italic on Android, in the same families as the upright face', () => {
    const config = readFileSync(join(root, 'app.config.ts'), 'utf8');
    expect(config.match(new RegExp(`\\./assets/fonts/${FILE}'`, 'g'))?.length).toBe(5);
    expect(config.match(new RegExp(`${FILE}', weight: \\d+, style: 'italic'`, 'g'))?.length).toBe(4);
  });
});
