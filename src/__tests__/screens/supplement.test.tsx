import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { APPROVED_SUPPLEMENT_PHOTO_IDS, approvedSupplementPhoto, SUPPLEMENT_PHOTOS } from '../../components/supplementImages';
import { allSupplements } from '../../lib/supplementCatalog';
import { isEvidenceFirst, splitTitle } from '../../lib/supplementDisplay';
import SupplementScreen from '../../app/supplement';

let mockId = 'vitamin-d';
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: mockId }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer;
const render = (id: string) => {
  mockId = id;
  act(() => {
    r = create(<SupplementScreen />);
  });
};
afterEach(() => act(() => r.unmount()));
beforeAll(() => i18n.changeLanguage('es'));

const has = (text: string) => r.root.findAll((n) => n.children.includes(text)).length > 0;

test('one template serves every catalog entry: name, evidence, cautions and the doctor line', () => {
  for (const s of allSupplements().slice(0, 40)) {
    render(s.id);
    expect(has(isEvidenceFirst(s.id) ? splitTitle(s.name.es).title : s.name.es)).toBe(true);
    expect(has(i18n.t(`supplements.evidence.${s.evidence}`))).toBe(true);
    for (const line of s.cautions.es) expect(has(line)).toBe(true);
    expect(has(i18n.t('supplements.ed.noticeLabel'))).toBe(true);
    act(() => r.unmount());
  }
});

test('an entry with an amount shows it with its source; one without a photo shows the plain status line', () => {
  const withDose = allSupplements().find((s) => s.dose && !approvedSupplementPhoto(s.id));
  expect(withDose).toBeDefined();
  render(withDose!.id);
  expect(has(i18n.t(`supplements.ed.doseTitleKind.${withDose!.dose!.kind}`))).toBe(true);
  expect(has(i18n.t('supplements.ed.noPhoto'))).toBe(true);
  expect(has(i18n.t('supplements.ed.photoCaption'))).toBe(false);
});

test('only the approved photograph shows: spirulina has its own, whey and the rest show the approved «Sin fotografía individual.»', () => {
  expect(APPROVED_SUPPLEMENT_PHOTO_IDS).toEqual(['spirulina']);
  render('spirulina');
  expect(has(i18n.t('supplements.ed.photoCaption'))).toBe(true);
  expect(has(i18n.t('supplements.ed.noPhoto'))).toBe(false);
  act(() => r.unmount());
  for (const id of ['whey-protein', 'creatine', 'valerian']) {
    render(id);
    expect(has(i18n.t('supplements.ed.photoCaption'))).toBe(false);
    expect(has(i18n.t('supplements.ed.noPhoto'))).toBe(true);
    act(() => r.unmount());
  }
});

test('the files of unapproved photographs stay registered but are never offered to the card', () => {
  expect(Object.keys(SUPPLEMENT_PHOTOS)).toContain('whey-protein');
  expect(approvedSupplementPhoto('whey-protein')).toBeNull();
  expect(approvedSupplementPhoto('spirulina')).not.toBeNull();
});

const textOrder = (...texts: string[]) => {
  const pos = (text: string) => {
    const all = r.root.findAll((n) => n.children.includes(text) && typeof n.type === 'string');
    return all.length ? r.root.findAll(() => true).indexOf(all[0]) : -1;
  };
  const p = texts.map(pos);
  expect(p.every((x) => x >= 0)).toBe(true);
  expect([...p].sort((x, y) => x - y)).toEqual(p);
};

test('spirulina and valerian: evidence comes before «Qué es», the terms and the full notice; nothing is dropped', () => {
  for (const id of ['spirulina', 'valerian']) {
    const entry = allSupplements().find((x) => x.id === id)!;
    render(id);
    textOrder(i18n.t('supplements.ed.noticeLabel'), i18n.t('supplements.evidenceTitle'), i18n.t('supplements.whatTitle'), i18n.t('supplements.cautionsTitle'), i18n.t('supplements.ed.noticeFullLabel'));
    expect(has(i18n.t('supplements.ed.searchTerms'))).toBe(true);
    expect(has(entry.what.es)).toBe(true);
    expect(has(i18n.t(`supplements.evidence.${entry.evidence}`))).toBe(true);
    act(() => r.unmount());
  }
});

test('the other entries keep «Qué es» before the evidence (designs 01-20)', () => {
  render('whey-protein');
  textOrder(i18n.t('supplements.ed.noPhoto'), i18n.t('supplements.whatTitle'), i18n.t('supplements.evidenceTitle'));
});

test('an unknown id shows the not-found state', () => {
  render('no-existe');
  expect(has(i18n.t('supplements.notFound'))).toBe(true);
});
