import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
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
afterEach(() => act(() => r.unmount()));
beforeAll(() => i18n.changeLanguage('es'));

test('the doctor notice is global: every one of the catalog entries shows it, in both languages', () => {
  const list = allSupplements();
  expect(list.length).toBeGreaterThan(0);
  for (const lng of ['es', 'en']) {
    act(() => {
      i18n.changeLanguage(lng);
    });
    for (const s of list) {
      mockId = s.id;
      act(() => {
        r = create(<SupplementScreen />);
      });
      const label = i18n.t('supplements.ed.noticeLabel');
      expect([s.id, lng, r.root.findAll((n) => n.children.some((ch) => typeof ch === 'string' && ch.replace(/ /g, ' ') === label)).length > 0]).toEqual([s.id, lng, true]);
      act(() => r.unmount());
    }
  }
});
