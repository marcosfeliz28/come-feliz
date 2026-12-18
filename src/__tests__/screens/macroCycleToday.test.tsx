import { router } from 'expo-router';
import { Appearance } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import TodayScreen from '../../app/(tabs)/today';
import { MacroCycleCard } from '../../components/MacroCycleCard';
import { Button, ListRow } from '../../components/ui';
import { FEATURES } from '../../config';
import { addEntry } from '../../db/repo';
import i18n from '../../i18n';
import { todayKey } from '../../lib/dates';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => react.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({}),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const profile: Profile = { sex: 'female', birthYear: 1991, heightCm: 165, weightKg: 65, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const goals: Goals = { kcal: 2000, protein: 100, carbs: 250, fat: 67, waterMl: 2000, custom: true };
const base = useApp.getState();
const day = todayKey();
const flush = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
let screen: ReactTestRenderer;
beforeEach(async () => {
  await openTestDb();
  jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('dark');
  await i18n.changeLanguage('es');
  useApp.setState({ ...base, goals, profile, ready: true }, true);
  await addEntry({ date: day, meal: 'lunch', foodKey: 'local:fr-guineo-maduro', name: 'Ficticio', brand: null, grams: 100, servingLabel: '1', quantity: 1, kcal: 100, protein: 2, carbs: 20, fat: 0 });
});
afterEach(() => {
  if (screen) act(() => screen.unmount());
  closeTestDb();
  jest.restoreAllMocks();
});

test('opens from Today, offers a recent serving, preserves goals and hides figures immediately', async () => {
  await act(async () => { screen = create(<TodayScreen />); });
  await flush();
  await flush();
  const card = () => screen.root.findByType(MacroCycleCard);
  expect(card().props.eaten.kcal).toBe(100);
  const toggle = card().findAll(node => node.props.accessibilityState?.expanded === false && !!node.props.onPress)[0];
  act(() => toggle.props.onPress());
  await flush();
  await flush();
  const recent = card().findAllByType(ListRow).find(r => r.props.subtitle.includes(i18n.t('cycle.recent')));
  expect(recent).toBeDefined();
  act(() => recent!.props.onPress());
  expect(router.push).toHaveBeenCalledWith({ pathname: '/food', params: expect.objectContaining({ key: 'local:fr-guineo-maduro', date: day }) });
  act(() => useApp.getState().setPreviewPlan({ id: 'fixture', delivered: true, kind: 'personalized', state: 'active', startDate: day, endDate: day, macros: { ...goals, protein: 115 } }));
  expect(card().props.locked).toBe(true);
  expect(card().props.goalOn(day).protein).toBe(115);
  expect(JSON.stringify(screen.toJSON())).toContain(i18n.t('cycle.advice.locked'));
  act(() => useApp.setState({ hideNumbers: true }));
  expect(card().findAllByType(ListRow)).toHaveLength(0);
  const words = card().findAll(x => typeof x.props.children === 'string').map(x => x.props.children).join(' ');
  expect(words).toContain(i18n.t('cycle.hidden'));
  expect(words).not.toMatch(/\d|kcal/);
  act(() => card().findByType(Button).props.onPress());
  expect(card().findByType(Button).props.title).toBe(i18n.t('cycle.unmark'));
  expect(useApp.getState().goals?.protein).toBe(115);
});

test('the preview section is absent when the feature is off', async () => {
  const previous = FEATURES.plansPreview;
  try {
    Object.assign(FEATURES, { plansPreview: false });
    await act(async () => { screen = create(<TodayScreen />); });
    await flush();
    expect(screen.root.findAllByType(MacroCycleCard)).toHaveLength(0);
  } finally {
    Object.assign(FEATURES, { plansPreview: previous });
  }
});
