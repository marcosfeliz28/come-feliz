import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import type { FoodItem } from '../../lib/types';
import { useApp } from '../../store/app';
import { CompareCard } from '../CompareCard';
import { FoodRow } from '../FoodRow';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../FoodArt', () => ({ FoodArt: () => null }));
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

const food = {
  key: 'x',
  name: 'Arroz blanco',
  source: 'builtin',
  per100g: { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  servings: [{ label: '1 taza', grams: 158 }],
} as unknown as FoodItem;

const mounted: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  act(() => useApp.setState({ hideNumbers: false }));
});
async function render(el: React.ReactElement): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}
const allText = (r: ReactTestRenderer) => JSON.stringify(r.toJSON());

beforeEach(() => (i18n.language === 'es' ? undefined : i18n.changeLanguage('es')));

describe('«Ocultar calorías y números» outside the editorial tabs', () => {
  test('food rows show the calories of the portion, and not when numbers are hidden', async () => {
    const shown = await render(<FoodRow item={food} onPress={() => {}} />);
    expect(allText(shown)).toContain('kcal');
    act(() => useApp.setState({ hideNumbers: true }));
    const hidden = await render(<FoodRow item={food} onPress={() => {}} />);
    expect(allText(hidden)).not.toContain('kcal');
    expect(allText(hidden)).toContain('Arroz blanco');
  });

  test('the Comparar card drops calories and macros but keeps water, logged days and weight', async () => {
    const goals = { kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never;
    // Comparing weeks is Macros Avanzada and checks it inside the card (audit E4).
    act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'] }));
    const shown = await render(<CompareCard goals={goals} units="metric" />);
    expect(allText(shown)).toContain(i18n.t('compare.kcal'));
    expect(allText(shown)).toContain(i18n.t('compare.protein'));
    act(() => useApp.setState({ hideNumbers: true }));
    const hidden = await render(<CompareCard goals={goals} units="metric" />);
    const text = allText(hidden);
    for (const k of ['kcal', 'protein', 'carbs', 'fat']) expect(text).not.toContain(`"${i18n.t(`compare.${k}`)}"`);
    expect(text).toContain(i18n.t('compare.water'));
    expect(text).toContain(i18n.t('compare.logged'));
    expect(text).toContain(i18n.t('compare.weight'));
  });
});
