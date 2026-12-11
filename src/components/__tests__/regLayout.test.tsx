import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { applyTextSize } from '../../theme';
import { Segmented } from '../ui';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

let mockWidth = 320;
let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 700, scale: 2, fontScale: mockFontScale }),
}));

const mounted: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  mockWidth = 320;
  mockFontScale = 1;
});

const OPTIONS = {
  es: ['Recientes', 'Favoritos', 'Míos'],
  en: ['Recent', 'Favorites', 'Mine'],
};
function render(lang: 'es' | 'en', snug: boolean): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<Segmented<string> snug={snug} value="mine" onChange={() => {}} options={OPTIONS[lang].map((l) => ({ value: l, label: l }))} />);
  });
  mounted.push(r);
  return r;
}
/** The segmented control is one row with a pill track; the wrapped fallback is a flexWrap row of chips. */
const wraps = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.type === 'string' && JSON.stringify(n.props.style ?? '').includes('"flexWrap":"wrap"')).length > 0;

describe('Recientes / Favoritos / Míos at 320', () => {
  it.each(['es', 'en'] as const)('stays one row at normal text with snug (%s)', (lang) => {
    expect(wraps(render(lang, true))).toBe(false);
  });
  it('the default (non-snug) control still wraps at 320 with the old 16 dp text (Grande), so other screens do not change', () => {
    // Since the Dec 2026 density decision Normal text is 14 dp, and the three options fit in one row at 320 there too.
    expect(wraps(render('es', false))).toBe(false);
    applyTextSize('large');
    try {
      expect(wraps(render('es', false))).toBe(true);
    } finally {
      applyTextSize('normal');
    }
  });
  it('wraps into chips with very large text (a second row is acceptable there)', () => {
    mockFontScale = 1.5; // the phone cap; with the Dec 2026 smaller body (13) 1.3 now still fits in one row
    expect(wraps(render('es', true))).toBe(true);
  });
  it('stays one row at 390 either way', () => {
    mockWidth = 390;
    expect(wraps(render('es', false))).toBe(false);
  });
});

describe('Registrar search field', () => {
  it('has a short placeholder in both languages and keeps the full description as the label', () => {
    expect(es.editorial.searchHint.length).toBeLessThanOrEqual(20);
    expect(en.editorial.searchHint.length).toBeLessThanOrEqual(20);
    expect(es.editorial.searchLabel).toBe('Buscar alimento o plato');
    expect(en.editorial.searchLabel).toBe('Search a food or dish');
  });
  // One search field since light and dark share one structure (QA 52).
  it('log.tsx uses the short placeholder and the full accessibility label on its field', () => {
    const src = readFileSync(join(process.cwd(), 'src', 'app', '(tabs)', 'log.tsx'), 'utf8');
    expect(src.match(/placeholder=\{t\('editorial\.searchHint'\)\}/g)).toHaveLength(1);
    expect(src.match(/accessibilityLabel=\{t\('editorial\.searchLabel'\)\}/g)).toHaveLength(1);
  });
});
