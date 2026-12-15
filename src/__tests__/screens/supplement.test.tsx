import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { SupplementCategoryIcon } from '../../components/SupplementCategoryIcon';
import { APPROVED_SUPPLEMENT_PHOTO_IDS, approvedSupplementPhoto, SUPPLEMENT_CATEGORY_PHOTOS, SUPPLEMENT_PHOTOS } from '../../components/supplementImages';
import { allSupplements, supplementById } from '../../lib/supplementCatalog';
import { shownEvidence } from '../../lib/supplements';
import { evidenceRow, isEvidenceFirst, splitTitle } from '../../lib/supplementDisplay';
import SupplementScreen from '../../app/supplement';

let mockId = 'vitamin-d';
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: mockId }),
  useNavigation: () => ({ getState: () => ({ routes: [] }) }),
}));
const mockTaking: { state: unknown; setTaking: jest.Mock } = { state: { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } }, setTaking: jest.fn() };
jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: mockTaking.state, reload: async () => undefined, setTaking: mockTaking.setTaking, setReminder: jest.fn() }),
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
    // Owner's decision (7 Dec 2026): only «fuerte» and «moderada» are named; the other levels show no level line or note.
    const level = shownEvidence(s.evidence);
    if (level) expect(has(isEvidenceFirst(s.id) ? evidenceRow(s.id, s.evidence, 'es')!.level! : i18n.t(`supplements.evidence.${level}`))).toBe(true);
    else {
      expect(r.root.findAll((n) => n.props.testID === 'supplement-evidence-level')).toHaveLength(0);
      expect(has(i18n.t('supplements.ed.levelNote'))).toBe(false);
    }
    expect(has(s.evidenceNote.es)).toBe(true);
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

test('only approved photographs are bundled (point 41): the registry holds exactly the approved ids', () => {
  expect(Object.keys(SUPPLEMENT_PHOTOS).sort()).toEqual([...APPROVED_SUPPLEMENT_PHOTO_IDS].sort());
  expect(approvedSupplementPhoto('whey-protein')).toBeNull();
  expect(approvedSupplementPhoto('spirulina')).not.toBeNull();
  // The nine brand packshots are registered for the catalog tiles (reuse rights cleared, 7 Dec 2026); never for an entry.
  expect(Object.keys(SUPPLEMENT_CATEGORY_PHOTOS).sort()).toEqual(['acidos_grasos', 'aminoacidos', 'minerales', 'otros', 'plantas', 'probioticos', 'proteinas', 'rendimiento', 'vitaminas']);
});

test('without an approved photograph the entry draws its category icon (point 46) beside the plain line', () => {
  render('creatine');
  expect(r.root.findAll((n) => n.type === SupplementCategoryIcon).length).toBe(1);
  act(() => r.unmount());
  render('spirulina');
  expect(r.root.findAll((n) => n.type === SupplementCategoryIcon).length).toBe(0);
});

test('a risk-flagged entry opens with the warning card and the anti-doping note, before anything else; others have none', () => {
  for (const s of allSupplements().filter((x) => x.risk)) {
    render(s.id);
    const card = r.root.findAll((n) => n.props.testID === 'supplement-risk-card' && typeof n.type === 'string');
    expect(card).toHaveLength(1);
    const k = s.risk === 'prohibido-dopaje' ? 'banned' : 'high';
    expect(has(i18n.t(`supplements.risk.${k}.title`))).toBe(true);
    expect(has(i18n.t('supplements.risk.antidoping'))).toBe(true);
    expect(card[0].props.accessibilityRole).toBe('alert');
    textOrder(i18n.t(`supplements.risk.${k}.title`), i18n.t('supplements.whatTitle'));
    expect(r.root.findAll((n) => n.props.testID === 'supplement-related' && typeof n.type === 'string')).toHaveLength(0);
    act(() => r.unmount());
  }
  expect(Object.fromEntries(allSupplements().filter((x) => x.risk).map((x) => [x.id, x.risk]))).toEqual({
    dmaa: 'prohibido-dopaje',
    sarms: 'prohibido-dopaje',
    ephedra: 'prohibido-dopaje',
    yohimbe: 'alto-riesgo',
  });
  render('creatine');
  expect(r.root.findAll((n) => n.props.testID === 'supplement-risk-card')).toHaveLength(0);
});

test('the coach line is always visible on the entry, in both templates', () => {
  for (const id of ['creatine', 'spirulina']) {
    render(id);
    expect(has(i18n.t('supplements.coachLine'))).toBe(true);
    act(() => r.unmount());
  }
});

test('«Relacionados» lists up to four entries of the same category, never a risky one, and opens them', () => {
  const entry = allSupplements().find((x) => x.id === 'whey-protein')!;
  render(entry.id);
  const box = r.root.findAll((n) => n.props.testID === 'supplement-related' && typeof n.type === 'string');
  expect(box).toHaveLength(1);
  const buttons = box[0].findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');
  expect(buttons.length).toBeGreaterThan(0);
  expect(buttons.length).toBeLessThanOrEqual(4);
  const byName = new Map(allSupplements().map((x) => [i18n.t('supplements.ed.openEntry', { name: x.name.es }), x]));
  for (const b of buttons) {
    const other = byName.get(b.props.accessibilityLabel as string)!;
    expect(other.category).toBe(entry.category);
    expect(other.risk).toBeUndefined();
    expect(other.id).not.toBe(entry.id);
  }
});

test('source links say «se abre en el navegador» on a phone (point 37) and the PDF mark comes from the translations', () => {
  render('yohimbe');
  const links = r.root.findAll((n) => n.props.accessibilityRole === 'link' && typeof n.props.onPress === 'function');
  expect(links.length).toBeGreaterThan(0);
  for (const l of links) {
    expect(l.props.accessibilityLabel).toMatch(/se abre en el navegador$/);
    expect(l.props.accessibilityLabel).not.toMatch(/pestaña/);
  }
  expect(links.some((l) => /PDF, se abre en el navegador$/.test(l.props.accessibilityLabel))).toBe(true);
});

test('a label amount that now points to a DSLD search page no longer claims «the linked label» (point 28)', () => {
  const s = allSupplements().find((x) => x.dose?.kind === 'label' && !x.inReview && x.dose.source.startsWith('https://dsld.od.nih.gov/search/'));
  expect(s).toBeDefined();
  render(s!.id);
  expect(has(i18n.t('supplements.ed.doseLabelSearch'))).toBe(true);
  expect(has(i18n.t('supplements.ed.doseLabelLinked'))).toBe(false);
  expect(has(i18n.t('supplements.dsldSearchName'))).toBe(true);
});

test('the English entry never shows a Spanish source title (point 35)', async () => {
  await act(async () => { await i18n.changeLanguage('en'); });
  try {
    for (const id of ['vitamin-d', 'butchers-broom', 'creatine', 'mucuna-pruriens']) {
      render(id);
      const labels = r.root.findAll((n) => n.props.accessibilityRole === 'link').map((n) => n.props.accessibilityLabel as string);
      for (const l of labels) expect(l).not.toMatch(/monograf[ií]a|revisi[oó]n|ensayo|\by\b|\bde\b/i);
      act(() => r.unmount());
    }
  } finally {
    await act(async () => { await i18n.changeLanguage('es'); });
  }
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
    // Both are below «moderada»: the row keeps its heading and names no level.
    expect(evidenceRow(id, entry.evidence, 'es')!.level).toBeNull();
    for (const w of ['Limitada', 'Insuficiente', 'Evidencia limitada', 'Evidencia insuficiente']) expect(has(w)).toBe(false);
    act(() => r.unmount());
  }
});

const allText = () =>
  r.root
    .findAll((n) => (n.type as unknown) === 'Text')
    .map((n) => plain(n.children.filter((c) => typeof c === 'string').join('')))
    .join('|');

describe.each([
  // The fifth column is the level word the row used to show: since the owner's decision of 7 Dec 2026 it is never drawn.
  ['es', 'spirulina', ['Alga azul-verde · Cianobacterias'], 'Evidencia', 'Limitada', 'MedlinePlus · Algas azul-verdes'],
  ['en', 'spirulina', ['Blue-green algae · Cyanobacteria'], 'Evidence', 'Limited', 'MedlinePlus · Blue-green algae'],
  ['es', 'valerian', ['Valeriana officinalis', 'Raíz y rizomas'], 'Evidencia', 'Insuficiente', 'NCCIH · Valeriana'],
  ['en', 'valerian', ['Valeriana officinalis', 'Roots and rhizomes'], 'Evidence', 'Insufficient', 'NCCIH · Valerian'],
] as const)('approved display overrides %s %s', (lang, id, shown, evTitle, hiddenLevel, citation) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
  });
  afterAll(() => i18n.changeLanguage('es'));

  test('subtitle, evidence row and citation title follow the approved design', () => {
    render(id);
    for (const t of shown) expect(has(t)).toBe(true);
    const text = allText();
    expect(has(evTitle)).toBe(true);
    expect(has(hiddenLevel)).toBe(false);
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

test('point 45: a discreet line at the end of every entry points to the coaches and opens the Coach tab (no product, no sale)', () => {
  const { router } = jest.requireMock('expo-router') as { router: { push: jest.Mock } };
  for (const id of ['creatine', 'spirulina']) {
    router.push.mockClear();
    render(id);
    expect(i18n.t('supplements.askCoachLine')).toBe('¿Dudas sobre tu caso? Habla con Marcos o Génesis (coaches)');
    expect(has(i18n.t('supplements.askCoachLine'))).toBe(true);
    const link = r.root.findAll((n) => n.props.testID === 'supplement-ask-coach' && typeof n.props.onPress === 'function');
    expect(link).toHaveLength(1);
    expect(StyleSheet.flatten(link[0].props.style({ pressed: false })).minHeight).toBeGreaterThanOrEqual(48);
    act(() => link[0].props.onPress());
    expect(router.push).toHaveBeenCalledWith('/coach');
    act(() => r.unmount());
  }
  expect(i18n.getFixedT('en')('supplements.askCoachLine')).toContain('Marcos or Génesis');
});

test('point 44: «Lo tomo» marks the entry (a switch of 48 dp or more), shows the link to Mis suplementos once marked, and hides without a profile', () => {
  const { router } = jest.requireMock('expo-router') as { router: { push: jest.Mock } };
  const toggle = () => r.root.findAll((n) => n.props.testID === 'supplement-take-toggle' && n.props.accessibilityRole === 'switch' && typeof n.props.onPress === 'function');
  mockTaking.state = { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } };
  render('creatine');
  expect(toggle().length).toBeGreaterThan(0);
  expect(toggle()[0].props.accessibilityState).toEqual({ checked: false });
  expect(StyleSheet.flatten(toggle()[0].props.style({ pressed: false })).minHeight).toBeGreaterThanOrEqual(48);
  expect(has(i18n.t('supplements.mine.take'))).toBe(true);
  act(() => toggle()[0].props.onPress());
  expect(mockTaking.setTaking).toHaveBeenCalledWith('creatine', true);
  expect(r.root.findAll((n) => n.props.testID === 'supplement-open-mine')).toHaveLength(0);
  act(() => r.unmount());

  mockTaking.state = { ids: ['spirulina'], reminder: { enabled: false, hour: 9, minute: 0 } };
  render('spirulina');
  expect(toggle()[0].props.accessibilityState).toEqual({ checked: true });
  act(() => toggle()[0].props.onPress());
  expect(mockTaking.setTaking).toHaveBeenCalledWith('spirulina', false);
  const mine = r.root.findAll((n) => n.props.testID === 'supplement-open-mine' && typeof n.props.onPress === 'function');
  act(() => mine[0].props.onPress());
  expect(router.push).toHaveBeenCalledWith('/my-supplements');
  act(() => r.unmount());

  mockTaking.state = 'unavailable';
  render('creatine');
  expect(toggle()).toHaveLength(0);
  mockTaking.state = { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } };
});

test('risk-flagged entries (owner, 7 Dec 2026, option A): no «Lo tomo», a neutral note instead, the sheet and its warning stay; an old mark can be removed', () => {
  const toggle = () => r.root.findAll((n) => n.props.testID === 'supplement-take-toggle');
  const blocked = () => r.root.findAll((n) => n.props.testID === 'supplement-take-blocked' && typeof n.type === 'string');
  const removeBtn = () => r.root.findAll((n) => n.props.testID === 'supplement-remove-blocked' && typeof n.props.onPress === 'function');
  for (const s of allSupplements().filter((x) => x.risk)) {
    mockTaking.state = { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } };
    render(s.id);
    expect(toggle()).toHaveLength(0);
    expect(has(i18n.t('supplements.mine.take'))).toBe(false);
    expect(blocked().length).toBeGreaterThan(0);
    expect(has(i18n.t('supplements.mine.blockedNote'))).toBe(true);
    expect(r.root.findAll((n) => n.props.testID === 'supplement-risk-card' && typeof n.type === 'string').length).toBeGreaterThan(0);
    expect(removeBtn()).toHaveLength(0);
    act(() => r.unmount());
  }
  // Even with no profile on the phone the note is shown (the sheet never offers to add it).
  mockTaking.state = 'unavailable';
  render('dmaa');
  expect(has(i18n.t('supplements.mine.blockedNote'))).toBe(true);
  act(() => r.unmount());
  // Marked before the rule: it can be removed from the sheet.
  mockTaking.state = { ids: ['dmaa'], reminder: { enabled: false, hour: 9, minute: 0 } };
  render('dmaa');
  act(() => removeBtn()[0].props.onPress());
  expect(mockTaking.setTaking).toHaveBeenCalledWith('dmaa', false);
  expect(mockTaking.setTaking).not.toHaveBeenCalledWith('dmaa', true);
  mockTaking.state = { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } };
});

describe('points 29, 31 and 32: evidence by use, UL and the pregnancy block', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useApp } = require('../../store/app') as typeof import('../../store/app');
  const testIds = (id: string) => r.root.findAll((n) => n.props.testID === id && typeof n.type === 'string');
  afterEach(() => act(() => useApp.setState({ profile: null })));

  test('caffeine lists each use with its own level and source', () => {
    render('caffeine');
    expect(testIds('supplement-evidence-by-use').length).toBeGreaterThan(0);
    expect(has('Resistencia aeróbica')).toBe(true);
    expect(has(i18n.t('supplements.evidence.fuerte'))).toBe(true);
    expect(has(i18n.t('supplements.ed.byUseNote'))).toBe(true);
  });

  test('a use below «moderada» is not listed, and the block hides when none is left (owner, 7 Dec 2026)', () => {
    render('electrolytes');
    expect(testIds('supplement-evidence-by-use').length).toBeGreaterThan(0);
    const shownUseNames = supplementById('electrolytes')!.evidenceByUse!.filter((u) => u.level === 'moderada').map((u) => u.use.es);
    const hiddenUseNames = supplementById('electrolytes')!.evidenceByUse!.filter((u) => u.level === 'insuficiente').map((u) => u.use.es);
    expect(shownUseNames.length).toBeGreaterThan(0);
    expect(hiddenUseNames.length).toBeGreaterThan(0);
    for (const n of shownUseNames) expect(has(n)).toBe(true);
    for (const n of hiddenUseNames) expect(has(n)).toBe(false);
    act(() => r.unmount());
    render('bcaa');
    expect(testIds('supplement-evidence-by-use')).toHaveLength(0);
    expect(has(i18n.t('supplements.ed.byUseTitle'))).toBe(false);
    expect(has(i18n.t('supplements.ed.byUseNote'))).toBe(false);
  });

  test('magnesium shows its official UL as numbers from the data, with its scope', () => {
    render('magnesium');
    expect(has(i18n.t('supplements.ed.ulTitle'))).toBe(true);
    expect(has(i18n.t('supplements.ed.ulRow', { group: i18n.t('supplements.ed.ulFrom', { from: 19 }), value: 350, unit: 'mg', nutrient: 'magnesio' }))).toBe(true);
    expect(has(i18n.t('supplements.ed.ulScopeSupplemental', { nutrient: 'magnesio' }))).toBe(true);
  });

  test('a not-verified UL shows nothing', () => {
    render('creatine');
    expect(testIds('supplement-ul')).toHaveLength(0);
  });

  test('the pregnancy block shows for a woman and with no profile, never for a man', () => {
    const text = allSupplements().find((s) => s.id === 'cod-liver-oil')!.pregnancy!.text.es;
    render('cod-liver-oil');
    expect(has(text)).toBe(true);
    act(() => r.unmount());

    act(() => useApp.setState({ profile: { sex: 'female' } as never }));
    render('cod-liver-oil');
    expect(has(i18n.t('supplements.ed.pregnancyTitle'))).toBe(true);
    expect(has(text)).toBe(true);
    act(() => r.unmount());

    act(() => useApp.setState({ profile: { sex: 'male' } as never }));
    render('cod-liver-oil');
    expect(has(text)).toBe(false);
    expect(testIds('supplement-pregnancy')).toHaveLength(0);
  });
});
