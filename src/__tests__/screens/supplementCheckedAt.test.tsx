// @ts-nocheck -- also runs scripts/check-supplement-links.mjs in a Node process (the app tsconfig omits Node types).
/*
 * L3-04 (GPT-027 · CL-092 · DS-081): «Revisado el …» next to each source that has a checked date. No entry has one yet
 * (the dates are set by hand after opening each link, from the report of `npm run check:supplement-links`), so the screen is
 * tested with one source dated here. A failed or blocked link check never changes a date: the checker only writes its report.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { act, create } from 'react-test-renderer';

import i18n from '../../i18n';
import { supplementById } from '../../lib/supplementCatalog';
import SupplementScreen from '../../app/supplement';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: 'vitamin-d' }),
  useNavigation: () => ({ getState: () => ({ routes: [] }) }),
}));
jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } }, reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const texts = (r) => r.root.findAll((n) => n.children.some((ch) => typeof ch === 'string')).flatMap((n) => n.children.filter((ch) => typeof ch === 'string'));

describe('L3-04: review date next to each source', () => {
  it.each([
    ['es', 'Revisado el 7 de diciembre de 2026'],
    ['en', 'Checked on December 7, 2026'],
  ])('shows the date under a dated source only (%s)', async (lang, line) => {
    await i18n.changeLanguage(lang);
    const s = supplementById('vitamin-d');
    expect(s.sources.length).toBeGreaterThan(1);
    s.sources[0].checkedAt = '2026-12-07';
    let r;
    try {
      act(() => {
        r = create(<SupplementScreen />);
      });
      const all = texts(r).map((x) => x.replace(/\u00A0/g, ' '));
      expect(all.filter((x) => x === line)).toHaveLength(1);
      act(() => r.unmount());
    } finally {
      delete s.sources[0].checkedAt;
      await i18n.changeLanguage('es');
    }
  });

  it('a link that fails or times out leaves the stored date as it was', () => {
    const root = mkdtempSync(join(tmpdir(), 'links-'));
    mkdirSync(join(root, 'src/data/supplements'), { recursive: true });
    const data = JSON.stringify([{ id: 'a', sources: [{ name: 'A', url: 'https://ods.od.nih.gov/down', checkedAt: '2026-11-01' }] }]);
    writeFileSync(join(root, 'src/data/supplements/batch-01.json'), data);
    const script = resolve(__dirname, '../../../scripts/check-supplement-links.mjs');
    const code = `import * as m from ${JSON.stringify(pathToFileURL(script).href)};
      const fetch = async () => { throw new Error('ETIMEDOUT'); };
      await m.run({ root: ${JSON.stringify(root)}, argv: ['--date=2026-12-08'], fetch, log: () => {} });`;
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
    expect(run.status).toBe(0);
    expect(readFileSync(join(root, 'src/data/supplements/batch-01.json'), 'utf8')).toBe(data);
  });
});
