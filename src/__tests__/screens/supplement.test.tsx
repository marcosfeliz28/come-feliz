import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { SUPPLEMENT_PHOTOS } from '../../components/supplementImages';
import { allSupplements } from '../../lib/supplementCatalog';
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
    expect(has(s.name.es)).toBe(true);
    expect(has(i18n.t(`supplements.evidence.${s.evidence}`))).toBe(true);
    for (const line of s.cautions.es) expect(has(line)).toBe(true);
    expect(has(i18n.t('supplements.ed.noticeLabel'))).toBe(true);
    act(() => r.unmount());
  }
});

test('an entry with an amount shows it with its source; one without a photo shows the plain status line', () => {
  const withDose = allSupplements().find((s) => s.dose && !SUPPLEMENT_PHOTOS[s.id]);
  expect(withDose).toBeDefined();
  render(withDose!.id);
  expect(has(i18n.t(`supplements.ed.doseTitleKind.${withDose!.dose!.kind}`))).toBe(true);
  expect(has(i18n.t('supplements.ed.noPhoto'))).toBe(true);
  expect(has(i18n.t('supplements.ed.photoCaption'))).toBe(false);
});

test('an entry with its own photo shows the caption instead of the status line', () => {
  const id = Object.keys(SUPPLEMENT_PHOTOS).find((k) => allSupplements().some((s) => s.id === k));
  expect(id).toBeDefined();
  render(id!);
  expect(has(i18n.t('supplements.ed.photoCaption'))).toBe(true);
  expect(has(i18n.t('supplements.ed.noPhoto'))).toBe(false);
});

test('an unknown id shows the not-found state', () => {
  render('no-existe');
  expect(has(i18n.t('supplements.notFound'))).toBe(true);
});
