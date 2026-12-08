/// <reference types="jest" />
/*
 * Decision of 8 Dec 2026, L1-06: the example notes reach the screens only through PREVIEW_CONTENT (src/lib/plansPreviewContent.ts),
 * which store builds do not carry; the translations (shipped in every build) hold none of them, and nothing promises a
 * nutritionist's review (the coaches prepare the plans). `npm run verify:store` checks the same in the exported bundle.
 */
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { exampleNote, PREVIEW_MARKERS } from '../plansPreviewContent';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, e: string): string };
const { join } = require('node:path') as { join(...p: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const translations = JSON.stringify([es, en]);

describe('example notes only in the preview module', () => {
  it('no preview marker is in the translations', () => {
    for (const marker of PREVIEW_MARKERS) expect(translations).not.toContain(marker);
  });

  it('every note exists in Spanish and English and is a verify:store marker', () => {
    for (const which of ['hub', 'product', 'eligibility', 'guide'] as const) {
      expect(PREVIEW_MARKERS).toContain(exampleNote(which, false));
      expect(PREVIEW_MARKERS).toContain(exampleNote(which, true));
      expect(exampleNote(which, false)).not.toBe(exampleNote(which, true));
    }
  });

  it('the markers are readable by scripts/verify-store-bundle.mjs (no straight apostrophe or closing bracket)', () => {
    for (const marker of PREVIEW_MARKERS) expect(marker).not.toMatch(/['\]]/);
    const text = readFileSync(join(process.cwd(), 'src/lib/plansPreviewContent.ts'), 'utf8');
    const list = /PREVIEW_MARKERS = \[([^\]]+)\]/.exec(text)?.[1] ?? '';
    expect([...list.matchAll(/'([^']+)'/g)].map((m) => m[1])).toEqual([...PREVIEW_MARKERS]);
  });

  it('nothing promises a nutritionist or dietitian review', () => {
    expect(translations).not.toMatch(/revisa(?:n)? (?:una?|el|la) (?:nutricionista|dietista)|(?:dietitian|nutritionist) reviews|reviewed by a (?:dietitian|nutritionist)/i);
  });
});
