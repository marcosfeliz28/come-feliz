/*
 * Point 84 (audit C8): two quick taps on «Copiar» or «Anotar» log the meal once. State (`busy`) only changes on the
 * next render, so a ref stops the second tap. The repo is replaced by jest.fn; nothing touches a database.
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import CopyMealScreen from '../../app/copy-meal';
import SavedMealsScreen from '../../app/saved-meals';
import i18n from '../../i18n';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useRoute: () => ({ key: undefined }),
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({ meal: 'lunch', date: '2026-12-07' }),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/repo', () => ({
  listDayMeals: jest.fn(),
  copyMeal: jest.fn(),
  listSavedMeals: jest.fn(),
  logSavedMeal: jest.fn(),
  deleteSavedMeal: jest.fn(),
}));

const repo = jest.requireMock<Record<string, jest.Mock>>('../../db/repo');
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });

let r: ReactTestRenderer | null = null;
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
});
beforeEach(async () => {
  await i18n.changeLanguage('es');
  Object.values(repo).forEach((f) => f.mockReset());
});

const buttonWithText = (text: string) =>
  r!.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === text).length > 0)[0];

const ENTRY = { id: 1, date: '2026-12-06', meal: 'lunch', foodKey: 'g:1', name: 'Arroz', brand: null, grams: 100, servingLabel: '100 g', quantity: 1, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, createdAt: 1 };

it('copiar comida: a double tap copies once', async () => {
  repo.listDayMeals.mockResolvedValue([{ date: '2026-12-06', meal: 'lunch', entries: [ENTRY], kcal: 130 }]);
  repo.copyMeal.mockReturnValue(new Promise(() => undefined)); // still saving
  await act(async () => {
    r = create(<CopyMealScreen />);
  });
  await flush();
  const button = buttonWithText(i18n.t('copyMeal.copy', { count: 1 }));
  expect(button).toBeDefined();
  act(() => {
    button.props.onPress();
    button.props.onPress();
  });
  expect(repo.copyMeal).toHaveBeenCalledTimes(1);
});

it('comidas guardadas: a double tap logs once', async () => {
  repo.listSavedMeals.mockResolvedValue([{ id: 7, name: 'Desayuno', items: [{ ...ENTRY }], kcal: 130 }]);
  repo.logSavedMeal.mockReturnValue(new Promise(() => undefined));
  await act(async () => {
    r = create(<SavedMealsScreen />);
  });
  await flush();
  const button = buttonWithText(i18n.t('savedMeals.log', { meal: i18n.t('meals.lunch') }));
  expect(button).toBeDefined();
  act(() => {
    button.props.onPress();
    button.props.onPress();
  });
  expect(repo.logSavedMeal).toHaveBeenCalledTimes(1);
});

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

it.each(['photo.tsx', 'voice.tsx'])('%s: the save checks and sets a ref before writing, and clears it in finally', (file) => {
  const src = readFileSync(join(process.cwd(), 'src', 'app', file), 'utf8');
  const guard = src.indexOf('if (savingRef.current) return;');
  const set = src.indexOf('savingRef.current = true;');
  const write = src.indexOf('await addEntries(');
  expect(guard).toBeGreaterThan(0);
  expect(set).toBeGreaterThan(guard);
  expect(write).toBeGreaterThan(set);
  expect(src.slice(write)).toMatch(/finally \{\s*savingRef\.current = false;/);
});
