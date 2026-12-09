/*
 * UI audit of 8 Dec 2026, §4.6: the progress and tracking sub-screens move to the editorial design (back bar with the brand,
 * serif title, editorial cards). The theme changes only the colors: light and dark show the same texts, controls and fields,
 * in the same order, with data loaded (the repo is replaced by jest.fn; nothing touches a database).
 */
import MeasurementsScreen from '../../app/measurements';
import MonthScreen from '../../app/month';
import ProgressPhotosScreen from '../../app/progress-photos';
import i18n from '../../i18n';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testing/themeParity';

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
jest.mock('../../lib/secureScreen', () => ({ useSecureScreen: () => undefined }));
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: jest.fn(), addProgressPhoto: jest.fn(), deleteProgressPhoto: jest.fn() }));
jest.mock('../../db/repo', () => ({
  listMeasurements: jest.fn(),
  setMeasurements: jest.fn(),
  deleteMeasurementsOfDay: jest.fn(),
  getDailyTotals: jest.fn(),
  getWaterRange: jest.fn(),
  kvGet: jest.fn(async () => null),
  kvSet: jest.fn(async () => undefined),
}));

const repo = jest.requireMock<Record<string, jest.Mock>>('../../db/repo');
const photos = jest.requireMock<Record<string, jest.Mock>>('../../lib/progressPhotos');
const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initial = useApp.getState();

beforeAll(async () => {
  await i18n.changeLanguage('es');
});
beforeEach(() => {
  mockParams = {};
  useApp.setState({ ...initial, profile: PROFILE, goals: GOALS }, true);
});

it('medidas: the hint, the fields of today, the kind chips and the history, the same in light and dark', async () => {
  repo.listMeasurements.mockResolvedValue([
    { date: '2026-12-01', kind: 'waist', cm: 90 },
    { date: '2026-12-05', kind: 'waist', cm: 89 },
  ]);
  const { light, dark } = await bothThemes(() => <MeasurementsScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('measurements.title'), i18n.t('measurements.today'), i18n.t('measurements.history')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('common.save')}`]));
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
  repo.getDailyTotals.mockResolvedValue([{ date: '2026-12-02', kcal: 1800, protein: 100, carbs: 200, fat: 60 }]);
  repo.getWaterRange.mockResolvedValue([]);
  const { light, dark } = await bothThemes(() => <MonthScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('month.title'), i18n.t('month.daysLogged')]));
  expect(light.roles).toContain(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});
