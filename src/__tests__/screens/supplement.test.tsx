import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { APPROVED_SUPPLEMENT_PHOTO_IDS, approvedSupplementPhoto, SUPPLEMENT_PHOTOS } from '../../components/supplementImages';
import { allSupplements } from '../../lib/supplementCatalog';
import { evidenceRow, isEvidenceFirst, splitTitle } from '../../lib/supplementDisplay';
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

// The screen joins short groups with no-break spaces (display only); the comparison reads them as the plain spaces of the data.
const plain = (v: unknown) => (typeof v === 'string' ? v.replace(/\u00A0/g, ' ') : v);
const hasText = (n: { children: unknown[] }, text: string) => n.children.some((ch) => plain(ch) === text);
const has = (text: string) => r.root.findAll((n) => hasText(n, text)).length > 0;

test('one template serves every catalog entry: name, evidence, cautions and the doctor line', () => {
  for (const s of allSupplements().slice(0, 40)) {
    render(s.id);
    expect(has(isEvidenceFirst(s.id) ? splitTitle(s.name.es).title : s.name.es)).toBe(true);
    expect(has(isEvidenceFirst(s.id) ? evidenceRow(s.id, s.evidence, 'es')!.level : i18n.t(`supplements.evidence.${s.evidence}`))).toBe(true);
    for (const line of s.cautions.es) expect(has(line)).toBe(true);
    expect(has(i18n.t('supplements.ed.noticeLabel'))).toBe(true);
    act(() => r.unmount());
  }
});

test('an entry with an amount shows it with its source; one without a photo shows the plain status line', () => {
  const withDose = allSupplements().find((s) => s.dose && !s.inReview && !approvedSupplementPhoto(s.id));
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
    const all = r.root.findAll((n) => hasText(n, text) && typeof n.type === 'string');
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
    textOrder(i18n.t('supplements.ed.noticeLabel'), evidenceRow(id, entry.evidence, 'es')!.title, i18n.t('supplements.whatTitle'), i18n.t('supplements.cautionsTitle'), i18n.t('supplements.ed.noticeFullLabel'));
    expect(has(i18n.t('supplements.ed.searchTerms'))).toBe(true);
    expect(has(entry.what.es)).toBe(true);
    expect(has(evidenceRow(id, entry.evidence, 'es')!.level)).toBe(true);
    act(() => r.unmount());
  }
});

const allText = () =>
  r.root
    .findAll((n) => (n.type as unknown) === 'Text')
    .map((n) => plain(n.children.filter((c) => typeof c === 'string').join('')))
    .join('|');

describe.each([
  ['es', 'spirulina', ['Alga azul-verde · Cianobacterias'], 'Evidencia', 'Limitada', 'MedlinePlus · Algas azul-verdes'],
  ['en', 'spirulina', ['Blue-green algae · Cyanobacteria'], 'Evidence', 'Limited', 'MedlinePlus · Blue-green algae'],
  ['es', 'valerian', ['Valeriana officinalis', 'Raíz y rizomas'], 'Evidencia', 'Insuficiente', 'NCCIH · Valeriana'],
  ['en', 'valerian', ['Valeriana officinalis', 'Roots and rhizomes'], 'Evidence', 'Insufficient', 'NCCIH · Valerian'],
] as const)('approved display overrides %s %s', (lang, id, shown, evTitle, level, citation) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
  });
  afterAll(() => i18n.changeLanguage('es'));

  test('subtitle, evidence row and citation title follow the approved design', () => {
    render(id);
    for (const t of shown) expect(has(t)).toBe(true);
    const text = allText();
    expect(has(evTitle)).toBe(true);
    expect(has(level)).toBe(true);
    expect(has(citation)).toBe(true);
    expect(text).not.toMatch(/Consultada|Accessed/);
    // The scientific name is an italic run of its own where the design shows it (valerian's lede), and is not in spirulina's lede.
    const lede = r.root.findAll((n) => (n.type as unknown) === 'Text' && n.children.some((ch) => plain(ch) === ' · ' || plain(ch) === shown[shown.length - 1]));
    const ledeText = lede.map((n) => n.children.map((ch) => (typeof ch === 'string' ? plain(ch) : '')).join('')).join('');
    expect(ledeText.includes('platensis')).toBe(false);
    const italic = r.root.findAll((n) => (n.type as unknown) === 'Text' && StyleSheet.flatten(n.props.style)?.fontStyle === 'italic').map((n) => n.children.join(''));
    expect(italic.includes('Valeriana officinalis')).toBe(id === 'valerian');
  });
});

test('the other entries keep «Qué es» before the evidence (designs 01-20)', () => {
  render('whey-protein');
  textOrder(i18n.t('supplements.ed.noPhoto'), i18n.t('supplements.whatTitle'), i18n.t('supplements.evidenceTitle'));
});

test('an unknown id shows the not-found state', () => {
  render('no-existe');
  expect(has(i18n.t('supplements.notFound'))).toBe(true);
});

test('the displayed text keeps «tu médico» together while every accessibility label keeps normal spaces', () => {
  render('creatine');
  const texts = r.root.findAll((n) => typeof n.type === 'string' && n.children.some((c) => typeof c === 'string'));
  const all = texts.flatMap((n) => n.children.filter((c): c is string => typeof c === 'string'));
  expect(all.some((x) => x.includes('tu\u00A0médico'))).toBe(true);
  expect(all.some((x) => /tu médico/.test(x))).toBe(false);
  for (const n of r.root.findAll(() => true)) {
    for (const key of ['accessibilityLabel', 'accessibilityHint'] as const) {
      const v = n.props[key];
      if (typeof v === 'string') expect(v).not.toContain('\u00A0');
    }
  }
});

test('zma shows the generic approved name in the entry, its accessibility label and the data keeps ZMA', () => {
  render('zma');
  expect(has('Zinc, magnesio y vitamina B6')).toBe(true);
  expect(has('ZMA (zinc, magnesio y vitamina B6)')).toBe(false);
  expect(allSupplements().find((x) => x.id === 'zma')!.name.es).toBe('ZMA (zinc, magnesio y vitamina B6)');
});

test('an entry in professional review shows the review title and no amounts', () => {
  const inReview = allSupplements().find((s) => s.inReview && s.dose);
  expect(inReview).toBeDefined();
  render(inReview!.id);
  expect(has(i18n.t('supplements.ed.inReviewTitle'))).toBe(true);
  expect(has(inReview!.dose!.text[i18n.language === 'en' ? 'en' : 'es'])).toBe(false);
});
