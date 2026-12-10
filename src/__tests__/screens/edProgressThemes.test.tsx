/*
 * UI audit of 8 Dec 2026, §4.6: the progress and tracking sub-screens move to the editorial design (back bar with the brand,
 * serif title, editorial cards). The theme changes only the colors: light and dark show the same texts, controls and fields,
 * in the same order, with data loaded (the repo is replaced by jest.fn; nothing touches a database).
 */
import ProgressTab from '../../app/(tabs)/progress';
import ConsistencyScreen from '../../app/consistency';
import FastingScreen from '../../app/fasting';
import HabitsScreen from '../../app/habits';
import MacrosScreen from '../../app/macros';
import MeasurementsScreen from '../../app/measurements';
import MonthScreen from '../../app/month';
import ProgressPhotosScreen from '../../app/progress-photos';
import ProteinSplitScreen from '../../app/protein-split';
import WeeklyReviewScreen from '../../app/weekly-review';
import WeightScreen from '../../app/weight';
import WinsScreen from '../../app/wins';
import { MacrosLockedScreen } from '../../components/MacrosLock';
import i18n from '../../i18n';
import { addDays, todayKey } from '../../lib/dates';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testSupport/themeOutline';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true, setParams: jest.fn() },
    Stack: { Screen: () => null },
    useRoute: () => ({ key: undefined }),
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined, setOptions: jest.fn() }),
    usePathname: () => '/',
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../lib/notifications', () => ({ ...jest.requireActual('../../lib/notifications'), ensurePermission: jest.fn(async () => true) }));
jest.mock('../../lib/secureScreen', () => ({ useSecureScreen: () => undefined }));
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: jest.fn(), addProgressPhoto: jest.fn(), deleteProgressPhoto: jest.fn() }));
// Every read of the repo answers «nothing yet» (empty lists, null values) unless a test gives it an answer (mockRepoAnswers).
const mockRepoAnswers: Record<string, unknown> = {};
jest.mock('../../db/repo', () => {
  const answer = (name: string) => (name.startsWith('list') || (name.startsWith('get') && /Range|Totals|Days/.test(name)) ? [] : null);
  const fns = new Map<string, jest.Mock>();
  return new Proxy(
    {},
    {
      get: (_t, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (!fns.has(name)) fns.set(name, jest.fn(async () => (name in mockRepoAnswers ? mockRepoAnswers[name] : answer(name))));
        return fns.get(name);
      },
    },
  );
});

const photos = jest.requireMock<Record<string, jest.Mock>>('../../lib/progressPhotos');
const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initial = useApp.getState();

beforeAll(async () => {
  await i18n.changeLanguage('es');
});
beforeEach(() => {
  mockParams = {};
  for (const k of Object.keys(mockRepoAnswers)) delete mockRepoAnswers[k];
  useApp.setState({ ...initial, profile: PROFILE, goals: GOALS }, true);
});

it('medidas: the hint, the fields of today, the kind chips and the history, the same in light and dark', async () => {
  mockRepoAnswers.listMeasurements = [
    { date: '2026-12-01', kind: 'waist', cm: 90 },
    { date: '2026-12-05', kind: 'waist', cm: 89 },
  ];
  const { light, dark } = await bothThemes(() => <MeasurementsScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('measurements.title'), i18n.t('measurements.today'), i18n.t('measurements.history')]));
  expect(light.controls).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('common.save')}`]));
  expect(light.inputs.length).toBeGreaterThanOrEqual(6);
  expect(dark).toEqual(light);
});

it('fotos de progreso: the privacy note, the comparison and the photos, the same in light and dark', async () => {
  photos.listProgressPhotos.mockResolvedValue([
    { id: 1, date: '2026-11-01', uri: 'file:///a.jpg' },
    { id: 2, date: '2026-12-01', uri: 'file:///b.jpg' },
  ]);
  const { light, dark } = await bothThemes(() => <ProgressPhotosScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('progressPhotos.title'), i18n.t('progressPhotos.compare'), i18n.t('progressPhotos.all')]));
  expect(dark).toEqual(light);
});

it('tu mes: the month, the title and the counts card, the same in light and dark', async () => {
  mockRepoAnswers.getDailyTotals = [{ date: todayKey(), kcal: 1800, protein: 100, carbs: 200, fat: 60 }];
  const { light, dark } = await bothThemes(() => <MonthScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('month.title'), i18n.t('month.daysLogged')]));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});

it('ayuno: the health notice, the plan chips and «Empezar», the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <FastingScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('fasting.eyebrow'), i18n.t('fasting.title'), i18n.t('fasting.plan'), i18n.t('fasting.history')]));
  expect(light.controls).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('fasting.start')}`]));
  expect(dark).toEqual(light);
});

it('revisión semanal: expenditure, goal date and the review day, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <WeeklyReviewScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('review.title'), i18n.t('review.expenditure'), i18n.t('review.dateTitle'), i18n.t('review.day')]));
  expect(light.inputs).toHaveLength(1);
  expect(dark).toEqual(light);
});

it('proteína por comida: the ideas, the meals with their steppers and «Guardar», the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <ProteinSplitScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('proteinSplit.title'), i18n.t('proteinSplit.ideas')]));
  expect(light.controls).toEqual(expect.arrayContaining([`button:${i18n.t('proteinSplit.more', { meal: i18n.t('meals.lunch'), step: 5 })}`, `button:${i18n.t('common.save')}`]));
  expect(dark).toEqual(light);
});

it('a locked Macros Avanzada screen keeps the back bar and the same outline in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <MacrosLockedScreen feature="weeklyReview" />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('macrosLock.badge'), i18n.t('macrosLock.weeklyReview.title')]));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});

it('macros: the entry title, «¿Qué es esto?» and the Simple form, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <MacrosScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('macrosArea.entryEyebrow'), i18n.t('macrosArea.entryTitle'), i18n.t('macrosArea.whatIs')]));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(light.inputs.length).toBeGreaterThan(0);
  expect(dark).toEqual(light);
});

it('constancia: the streak card, the last days and the badges switch, the same in light and dark', async () => {
  mockRepoAnswers.listLoggedDays = [addDays(todayKey(), -1), todayKey()];
  const { light, dark } = await bothThemes(() => <ConsistencyScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('consistency.title'), i18n.t('consistency.lastDays'), i18n.t('consistency.showBadges')]));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});

it('logros: the add card and the list, the same in light and dark', async () => {
  mockRepoAnswers.kvGet = [{ id: 'w1', date: todayKey(), kind: 'custom', text: 'Caminé 30 minutos' }];
  const { light, dark } = await bothThemes(() => <WinsScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('wins.eyebrow'), i18n.t('wins.title')]));
  expect(light.inputs.length).toBeGreaterThanOrEqual(1);
  expect(dark).toEqual(light);
});

it('hábitos: the title and the add card, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <HabitsScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('habits.eyebrow'), i18n.t('habits.title')]));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});

it('peso: the log card, the stats, the chart and the history, the same in light and dark', async () => {
  mockRepoAnswers.listWeights = [
    { id: 1, date: '2026-12-01', kg: 80 },
    { id: 2, date: '2026-12-05', kg: 79.4 },
  ];
  const { light, dark } = await bothThemes(() => <WeightScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('weight.title'), i18n.t('weight.logTitle'), i18n.t('weight.history')]));
  expect(light.controls).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('common.save')}`]));
  expect(light.inputs).toEqual([i18n.t('weight.logTitle')]);
  expect(dark).toEqual(light);
});

it('progreso (pestaña): the charts and cards below the photo, the same in light and dark', async () => {
  mockRepoAnswers.getDailyTotals = [{ date: todayKey(), kcal: 1800, protein: 100, carbs: 200, fat: 60 }];
  const { light, dark } = await bothThemes(() => <ProgressTab />);
  expect(light.texts).toContain(i18n.t('progress.avgTitle'));
  expect(dark).toEqual(light);
});
