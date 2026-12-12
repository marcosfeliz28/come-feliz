import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { CompareCard } from '../CompareCard';

/*
 * QA 73 (P-237): with «Muy grande» the header «Diferencia» of the Progreso comparison split mid-word («Dife-rencia»). The header
 * cells are WordFitText now: a one-word header cannot wrap, so it is one line that shrinks to its column.
 */
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]), router: { push: jest.fn() } };
});
jest.mock('../../db/repo', () => ({
  getDailyTotals: jest.fn(async () => []),
  getWaterRange: jest.fn(async () => []),
  listCompleteDays: jest.fn(async () => []),
  listWeights: jest.fn(async () => []),
}));

let r: ReactTestRenderer | undefined;
afterEach(() => {
  act(() => r?.unmount());
  r = undefined;
});

it('the «Diferencia» header is one fitted line, never split mid-word', async () => {
  await i18n.changeLanguage('es');
  act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'] }));
  await act(async () => {
    r = create(<CompareCard goals={{ kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never} units="metric" />);
  });
  const header = r!.root.findAll((n) => typeof n.type !== 'string' && n.props.children === i18n.t('compare.diff') && n.props.numberOfLines === 1);
  expect(header.length).toBeGreaterThan(0);
  expect(header[0]!.props.adjustsFontSizeToFit).toBe(true);
});
