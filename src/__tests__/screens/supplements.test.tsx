import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { FEATURED_SUPPLEMENT_IDS } from '../../data/supplementsFeatured';
import { allSupplements, preloadCatalog } from '../../lib/supplementCatalog';
import { categoryCounts, SUPPLEMENT_CATEGORIES, SUPPLEMENT_EVIDENCE } from '../../lib/supplements';
import SupplementsScreen from '../../app/supplements';
// The screen shows a loading shell until the catalog is read (QA 62); these tests are about the loaded screen.
beforeAll(() => preloadCatalog());

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockCanGoBack = true;
jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: () => mockBack(), replace: (...a: unknown[]) => mockReplace(...a), canGoBack: () => mockCanGoBack },
  Stack: { Screen: () => null },
}));
jest.mock('../../lib/useSupplementsTaking', () => ({ useSupplementsTaking: () => ({ state: 'unavailable', reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer;
const render = () => {
  act(() => {
    r = create(<SupplementsScreen />);
  });
};
afterEach(() => act(() => r.unmount()));
beforeAll(() => i18n.changeLanguage('es'));

const rows = () => r.root.findAll((n) => n.props.testID === 'supplement-row' && typeof n.props.onPress === 'function');
const rowCount = () => rows().length;
const label = (n: { props: { accessibilityLabel?: unknown } }) => (typeof n.props.accessibilityLabel === 'string' ? n.props.accessibilityLabel : '');
const search = () => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.ed.searchLabel') && typeof n.props.onChangeText === 'function')[0];

test('virtualized: only the first rows render, not the whole catalog', () => {
  render();
  const total = allSupplements().length;
  expect(total).toBeGreaterThan(100);
  const rows = rowCount();
  expect(rows).toBeGreaterThanOrEqual(12);
  expect(rows).toBeLessThan(total / 4);
  expect(r.root.findByProps({ testID: 'supplements-list' })).toBeTruthy();
});

test('search narrows the list and a miss shows the empty state', () => {
  render();
  const first = allSupplements()[0];
  act(() => search().props.onChangeText(first.name.es));
  const rows = rowCount();
  expect(rows).toBeGreaterThanOrEqual(1);
  expect(rows).toBeLessThan(12);
  act(() => search().props.onChangeText('zzzzqqqq-no-existe'));
  expect(rowCount()).toBe(0);
  expect(r.root.findAll((n) => n.children.includes(i18n.t('supplements.ed.noMatchTitle'))).length).toBeGreaterThan(0);
});

test('category tiles show their package reference photo (rights cleared 7 Dec 2026), labelled as a reference, with the third-party note, in both languages', async () => {
  const renderedCount = (value: string) => r.root.findAll((n) => n.children.includes(value)).length;
  render();
  expect(r.root.findAll((n) => n.props.testID === 'supplement-category-icon' && typeof n.type === 'string')).toHaveLength(0);
  expect(renderedCount('Envase de referencia')).toBe(9);
  expect(renderedCount('Envases de terceros; sin patrocinio ni recomendación. Lo que dice cada envase es del fabricante.')).toBe(1);
  const tiles = () => r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.props.accessibilityState?.selected !== undefined && /\. Envase de referencia$|\. Packaging reference$/.test(label(n)));
  const counts = categoryCounts(allSupplements());
  expect(new Set(tiles().map(label))).toEqual(new Set(SUPPLEMENT_CATEGORIES.map((k) => `${i18n.t(`supplements.category.${k}`)}, ${counts[k]} fichas, filtro. Envase de referencia`)));

  await act(async () => { await i18n.changeLanguage('en'); });
  expect(renderedCount('Packaging reference')).toBe(9);
  expect(renderedCount('Third-party packages; no sponsorship or recommendation. What each package says comes from its manufacturer.')).toBe(1);
  expect(new Set(tiles().map(label))).toContain(`Proteins, ${counts.proteinas} entries, filter. Packaging reference`);
  await act(async () => { await i18n.changeLanguage('es'); });
});

test('risk-flagged entries leave the index and its counts and are listed apart under «Evita», at the end', () => {
  const risky = allSupplements().filter((s) => s.risk);
  expect(risky.map((s) => s.id).sort()).toEqual(['dmaa', 'ephedra', 'sarms', 'yohimbe']);
  const perf = allSupplements().filter((s) => s.category === 'rendimiento');
  expect(categoryCounts(allSupplements()).rendimiento).toBe(perf.filter((s) => !s.risk).length);
  render();
  const avoid = r.root.findAll((n) => n.props.testID === 'supplements-avoid' && typeof n.type === 'string');
  expect(avoid).toHaveLength(1);
  const avoidRows = avoid[0].findAll((n) => n.props.testID === 'supplement-row' && typeof n.props.onPress === 'function');
  expect(avoidRows.map(label).sort()).toEqual(risky.map((s) => i18n.t('supplements.ed.openEntry', { name: s.name.es })).sort());
  // The count announces only the ordinary list.
  const count = r.root.findAll((n) => n.props.testID === 'supplements-count' && typeof n.type === 'string')[0];
  expect(count.props.accessibilityLiveRegion).toBe('polite');
  expect(count.props.accessible).toBe(true);
  expect(count.props.accessibilityLabel).toBe(i18n.t('supplements.count', { count: allSupplements().length - risky.length }));
  // Searching a risky one finds it only in «Evita».
  act(() => search().props.onChangeText('DMAA'));
  const data = r.root.findByProps({ testID: 'supplements-list' }).props.data as { id: string }[];
  expect(data.some((s) => s.id === 'dmaa')).toBe(false);
  const avoidNow = r.root.findAll((n) => n.props.testID === 'supplements-avoid' && typeof n.type === 'string')[0];
  expect(avoidNow.findAll((n) => n.props.testID === 'supplement-row' && typeof n.props.onPress === 'function').map(label)).toContain(i18n.t('supplements.ed.openEntry', { name: risky.find((s) => s.id === 'dmaa')!.name.es }));
});

test('the coach line is always visible and the full notice (with the minors line) unfolds from the catalog', () => {
  render();
  const has = (text: string) => r.root.findAll((n) => n.children.some((ch) => typeof ch === 'string' && ch.replace(/\u00A0/g, ' ') === text)).length > 0;
  expect(has(i18n.t('supplements.coachLine'))).toBe(true);
  expect(i18n.t('supplements.coachLine')).toBe('Marcos Feliz y Génesis Vargas son Coaches de fitness y de transformación, no médicos ni nutricionistas.');
  expect(has(i18n.t('supplements.notice'))).toBe(false);
  const toggle = r.root.findAll((n) => n.props.accessibilityState?.expanded === false && typeof n.props.onPress === 'function')[0];
  act(() => toggle.props.onPress());
  expect(has(i18n.t('supplements.notice'))).toBe(true);
  expect(i18n.t('supplements.notice')).toContain('Información para adultos; menores de 18: habla con tu pediatra.');
  expect(i18n.t('supplements.notice', { lng: 'en' })).toContain('under 18: talk to your pediatrician');
});

test('local synonyms find the protein powders («batida», «batido», «shake»)', () => {
  render();
  for (const q of ['batida', 'batido', 'shake']) {
    act(() => search().props.onChangeText(q));
    expect(rows().map(label)).toContain(i18n.t('supplements.ed.openEntry', { name: allSupplements().find((s) => s.id === 'whey-isolate')!.name.es }));
  }
});

test('«Atrás» goes back through the stack (which keeps this screen, so the category and the search stay); without history it goes home', () => {
  render();
  const first = allSupplements()[0];
  act(() => search().props.onChangeText(first.name.es));
  const press = () => act(() => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('common.back') && typeof n.props.onPress === 'function')[0].props.onPress());
  mockCanGoBack = true;
  press();
  expect(mockBack).toHaveBeenCalledTimes(1);
  // the same mounted screen still holds the search
  expect(search().props.value).toBe(first.name.es);
  mockCanGoBack = false;
  press();
  expect(mockReplace).toHaveBeenCalledWith('/');
});

const featuredRows = () => r.root.findAll((n) => n.props.testID === 'supplement-featured-row' && typeof n.props.onPress === 'function');
const press = (testID: string) => act(() => r.root.findAll((n) => n.props.testID === testID && typeof n.props.onPress === 'function')[0].props.onPress());

test('point 39: «Lo más usado al entrenar» tops the catalog with the configured entries and an evidence badge, and hides while filtering', () => {
  render();
  const rowsNow = featuredRows();
  expect(rowsNow).toHaveLength(FEATURED_SUPPLEMENT_IDS.length);
  expect(r.root.findAll((n) => n.children.includes(i18n.t('supplements.ed.featuredTitle'))).length).toBeGreaterThan(0);
  expect(r.root.findAll((n) => n.props.testID === 'supplement-evidence-badge' && typeof n.type === 'string')).toHaveLength(FEATURED_SUPPLEMENT_IDS.length);
  FEATURED_SUPPLEMENT_IDS.forEach((id, i) => {
    const s = allSupplements().find((x) => x.id === id)!;
    expect(label(rowsNow[i])).toBe(`${i18n.t('supplements.ed.openEntry', { name: s.name.es })}, ${i18n.t(`supplements.evidence.${s.evidence}`)}`);
  });
  act(() => rowsNow[0].props.onPress());
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/supplement', params: { id: FEATURED_SUPPLEMENT_IDS[0] } });
  act(() => search().props.onChangeText('creatina'));
  expect(featuredRows()).toHaveLength(0);
});

test('point 39: the evidence filter narrows the index and its count; the sort puts the strongest evidence first; chips are 48 dp', () => {
  render();
  const countLabel = () => r.root.findAll((n) => n.props.testID === 'supplements-count' && typeof n.type === 'string')[0].props.accessibilityLabel;
  const strong = allSupplements().filter((s) => s.evidence === 'fuerte' && !s.risk).length;
  press('evidence-chip-fuerte');
  expect(countLabel()).toBe(i18n.t('supplements.count', { count: strong }));
  const data = () => r.root.findByProps({ testID: 'supplements-list' }).props.data as { evidence: string }[];
  expect(data().every((s) => s.evidence === 'fuerte')).toBe(true);
  expect(featuredRows()).toHaveLength(0);
  const chip = r.root.findAll((n) => n.props.testID === 'evidence-chip-fuerte' && n.props.accessibilityState !== undefined && typeof n.props.onPress === 'function')[0];
  expect(chip.props.accessibilityState).toEqual({ selected: true });
  expect(StyleSheet.flatten(chip.props.style({ pressed: false })).minHeight).toBeGreaterThanOrEqual(48);
  press('evidence-chip-fuerte');
  expect(countLabel()).toBe(i18n.t('supplements.count', { count: allSupplements().filter((s) => !s.risk).length }));
  press('sort-evidence');
  const order = SUPPLEMENT_EVIDENCE.map((e) => e);
  const ranks = data().map((s) => order.indexOf(s.evidence as (typeof order)[number]));
  expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  expect(r.root.findAll((n) => n.props.testID === 'sort-evidence' && n.props.accessibilityState !== undefined)[0].props.accessibilityState).toEqual({ selected: true });
});

test('owner, 7 Dec 2026: only «fuerte» and «moderada» are named; no chip, badge or row label for the other levels', () => {
  render();
  const chipIds = r.root.findAll((n) => typeof n.props.testID === 'string' && n.props.testID.startsWith('evidence-chip-') && typeof n.type === 'string').map((n) => n.props.testID);
  expect(new Set(chipIds)).toEqual(new Set(['evidence-chip-all', 'evidence-chip-fuerte', 'evidence-chip-moderada']));
  const rows = r.root.findByProps({ testID: 'supplements-list' }).props.data as { evidence: string; category: string }[];
  expect(rows.some((s) => s.evidence === 'limitada' || s.evidence === 'insuficiente')).toBe(true);
  const text = r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => n.children.filter((c) => typeof c === 'string').join('')).join('|');
  expect(text).not.toMatch(/limitada|insuficiente|limited|insufficient/i);
});

test('DM-07 A: while browsing, «fuerte» and «moderada» first, then «Otras fichas» and the rest; the search still finds everything', () => {
  render();
  const list = () => r.root.findByProps({ testID: 'supplements-list' });
  const data = () => list().props.data as { id: string; evidence: string; risk?: string }[];
  const named = (e: string) => e === 'fuerte' || e === 'moderada';
  const all = allSupplements().filter((s) => !s.risk);
  // Nothing hidden: the same entries as before, the named-evidence ones first.
  expect(data()).toHaveLength(all.length);
  const firstOther = data().findIndex((s) => !named(s.evidence));
  expect(firstOther).toBeGreaterThan(0);
  expect(data().slice(0, firstOther).every((s) => named(s.evidence))).toBe(true);
  expect(data().slice(firstOther).every((s) => !named(s.evidence))).toBe(true);
  // The separator is drawn once, above the first other entry, with the neutral words and the header role.
  let sep!: ReactTestRenderer;
  act(() => {
    sep = create(list().props.renderItem({ item: data()[firstOther], index: firstOther }));
  });
  const heading = sep.root.findAll((n) => n.props.accessibilityRole === 'header' && n.props.children === 'Otras fichas');
  expect(heading.length).toBeGreaterThan(0);
  expect(sep.root.findAll((n) => n.props.testID === 'supplements-other-separator' && typeof n.type === 'string')).toHaveLength(1);
  act(() => sep.unmount());
  let plain!: ReactTestRenderer;
  act(() => {
    plain = create(list().props.renderItem({ item: data()[firstOther - 1], index: firstOther - 1 }));
  });
  expect(plain.root.findAll((n) => n.props.testID === 'supplements-other-separator')).toHaveLength(0);
  act(() => plain.unmount());
  // The filter is unchanged: «Fuerte» keeps only those entries, so there is nothing to separate.
  press('evidence-chip-fuerte');
  expect(data().every((s) => s.evidence === 'fuerte')).toBe(true);
  press('evidence-chip-fuerte');
  // A search keeps its own order and finds an entry with no named level.
  const weak = all.find((s) => !named(s.evidence))!;
  act(() => search().props.onChangeText(weak.name.es));
  expect(data().map((s) => s.id)).toContain(weak.id);
});

test('point 44: the catalog opens «Mis suplementos»', () => {
  render();
  mockPush.mockClear();
  const open = r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.mine.open') && typeof n.props.onPress === 'function');
  expect(open.length).toBeGreaterThan(0);
  act(() => open[0].props.onPress());
  expect(mockPush).toHaveBeenCalledWith('/my-supplements');
});
