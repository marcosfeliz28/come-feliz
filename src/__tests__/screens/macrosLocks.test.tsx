/*
 * Paid locks inside the screens (audit item E4; owner, 7 Dec 2026, §7.2-3 and §7.8-9). Each Macros Avanzada feature checks
 * access itself (weekly review, protein per meal, micronutrients, 30/90-day charts, comparing weeks): without access it shows
 * a gentle locked state with what it does and a link to the paywall; it opens with Macros Avanzada, the Versión completa or a
 * running coach plan (never with a reto, nor with a plan not delivered yet). Free and never locked: measurements, progress
 * photos, fasting, any past diary day and the «Vista completa» display mode. A protein split saved before stays viewable.
 */
import type { ReactElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import ProgressScreen from '../../app/(tabs)/progress';
import { CalorieChart, LineChart } from '../../components/charts';
import FastingScreen from '../../app/fasting';
import MeasurementsScreen from '../../app/measurements';
import ProgressPhotosScreen from '../../app/progress-photos';
import ProteinSplitScreen from '../../app/protein-split';
import WeeklyReviewScreen from '../../app/weekly-review';
import { CompareCard } from '../../components/CompareCard';
import { MicrosCard } from '../../components/MicrosCard';
import i18n from '../../i18n';
import type { AccessService } from '../../lib/access';
import type { Goals, LogEntry, Profile } from '../../lib/types';
import { useApp } from '../../store/app';

jest.setTimeout(60000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
const mockPush = jest.fn();
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useRoute: () => ({ key: undefined }),
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({}),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
// A build that can sell (RevenueCat key present); without a key nothing is locked (see the last test).
jest.mock('../../config', () => {
  const actual = jest.requireActual('../../config');
  return { ...actual, REVENUECAT: { ...actual.REVENUECAT, apiKey: 'test_key' } };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
// Every read of the repo answers «nothing yet» (empty lists, null values): only the locks are looked at here. A test can
// give one read its own answer (mockRepoAnswers).
const mockRepoAnswers: Record<string, unknown> = {};
jest.mock('../../db/repo', () => {
  const answer = (name: string) => (name.startsWith('list') || name.startsWith('get') && /Range|Totals|Days/.test(name) ? [] : null);
  return new Proxy(
    {},
    {
      get: (_t, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        return jest.fn(async () => (name in mockRepoAnswers ? mockRepoAnswers[name] : answer(name)));
      },
    },
  );
});
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: jest.fn(async () => []), addProgressPhoto: jest.fn(), deleteProgressPhoto: jest.fn() }));

const NOW = Date.parse('2026-12-08T12:00:00Z');
const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 62, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const ENTRY = { id: 'e1', date: '2026-12-08', meal: 'lunch', name: 'Avena', grams: 100, kcal: 380, protein: 13, carbs: 67, fat: 7, fiber: 10, sugar: 1, sodium: 5, createdAt: NOW } as unknown as LogEntry;
const initial = useApp.getState();

type Grant = { name: string; entitlements?: string[]; services?: AccessService[] };
const LOCKED: Grant[] = [
  { name: 'nothing bought' },
  { name: 'a reto running (no ads only)', services: [{ product: 'guide_cut', state: 'active', validUntil: NOW + 86_400_000 }] },
  { name: 'a plan paid but not delivered yet', services: [{ product: 'plan_4', state: 'in_review', validUntil: null }] },
  { name: 'a plan that ended', services: [{ product: 'gluteos_4', state: 'active', validUntil: NOW - 1 }] },
  { name: 'Rutina Avanzada alone', entitlements: ['rutina_avanzada'] },
];
const OPEN: Grant[] = [
  { name: 'Macros Avanzada', entitlements: ['macros_avanzada'] },
  { name: 'the Versión completa', entitlements: ['macros_avanzada', 'rutina_avanzada'] },
  { name: 'a running Plan completo', services: [{ product: 'plan_8', state: 'active', validUntil: NOW + 86_400_000 }] },
  { name: 'a running Solo dieta', services: [{ product: 'dieta_4', state: 'delivered', validUntil: NOW + 86_400_000 }] },
];

function grant(g: Grant, extra: Record<string, unknown> = {}) {
  useApp.setState({ ...initial, profile: PROFILE, goals: GOALS, clock: NOW, toolEntitlements: g.entitlements ?? [], accessServices: g.services ?? [], ...extra }, true);
}

let r: ReactTestRenderer | null = null;
async function mount(el: ReactElement) {
  await act(async () => {
    r = create(el);
  });
  await act(async () => {
    await new Promise((res) => setTimeout(res, 0));
  });
}
const lockIds = () => [...new Set(r!.root.findAll((n) => typeof n.props.testID === 'string' && n.props.testID.startsWith('macros-locked-')).map((n) => n.props.testID as string))];
const allText = () =>
  r!.root
    .findAll((n) => typeof n.props.children === 'string')
    .map((n) => n.props.children as string)
    .join(' | ');

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  mockPush.mockReset();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
  jest.restoreAllMocks();
});

const SCREENS: { feature: string; el: () => ReactElement; open?: () => void }[] = [
  { feature: 'weeklyReview', el: () => <WeeklyReviewScreen /> },
  { feature: 'proteinSplit', el: () => <ProteinSplitScreen /> },
  { feature: 'micros', el: () => <MicrosCard entries={[ENTRY]} title="Hoy" /> },
  { feature: 'compareWeeks', el: () => <CompareCard goals={GOALS} units="metric" /> },
];

describe.each(SCREENS)('$feature checks Macros Avanzada itself', ({ feature, el }) => {
  it.each(LOCKED)('locked with $name: what it does and a link to the paywall', async (g) => {
    grant(g);
    await mount(el());
    expect(lockIds()).toEqual([`macros-locked-${feature}`]);
    const text = allText();
    expect(text).toContain(i18n.t(`macrosLock.${feature}.what`));
    const link = r!.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => m.props.children === i18n.t('macrosLock.action')).length > 0)[0];
    act(() => link.props.onPress());
    expect(mockPush).toHaveBeenCalledWith('/premium');
  });

  it.each(OPEN)('opens with $name', async (g) => {
    grant(g);
    await mount(el());
    expect(lockIds()).toEqual([]);
  });
});

describe('30 and 90-day charts (Progreso)', () => {
  const pick = async (days: 30 | 90) => {
    const option = r!.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((m) => m.props.children === i18n.t(`progress.range.${days}`)).length > 0);
    await act(async () => {
      option.props.onPress();
    });
  };

  it.each(LOCKED)('7 days stay free; 30 and 90 are locked with $name', async (g) => {
    grant(g);
    await mount(<ProgressScreen />);
    expect(lockIds()).not.toContain('macros-locked-longCharts');
    await pick(30);
    expect(lockIds()).toContain('macros-locked-longCharts');
    await pick(90);
    expect(lockIds()).toContain('macros-locked-longCharts');
  });

  it.each(LOCKED)('the weight chart of 30 and 90 days stays free with $name (L3-51); only the food charts lock', async (g) => {
    mockRepoAnswers.listWeights = [
      { date: '2026-11-20', kg: 63, createdAt: NOW },
      { date: '2026-12-01', kg: 62.5, createdAt: NOW },
      { date: '2026-12-07', kg: 62, createdAt: NOW },
    ];
    try {
      grant(g);
      await mount(<ProgressScreen />);
      for (const days of [30, 90] as const) {
        await pick(days);
        await act(async () => {
          await new Promise((res) => setTimeout(res, 0));
        });
        expect(lockIds()).toContain('macros-locked-longCharts');
        const text = allText();
        // The weight line chart of the range, with its three weigh-ins; no calorie chart.
        const lines = r!.root.findAllByType(LineChart);
        expect(lines).toHaveLength(1);
        expect(lines[0]!.props.points).toHaveLength(3);
        expect(r!.root.findAllByType(CalorieChart)).toHaveLength(0);
        expect(text).not.toContain(i18n.t('progress.caloriesChart'));
        expect(text).not.toContain(i18n.t('progress.macrosChart'));
      }
    } finally {
      delete mockRepoAnswers.listWeights;
    }
  });

  it.each(OPEN)('30 and 90 open with $name', async (g) => {
    grant(g);
    await mount(<ProgressScreen />);
    await pick(30);
    expect(lockIds()).not.toContain('macros-locked-longCharts');
    await pick(90);
    expect(lockIds()).not.toContain('macros-locked-longCharts');
  });
});

describe('what the person already has stays viewable', () => {
  it('a protein split saved before is shown read-only next to the lock, and can be turned off', async () => {
    grant(LOCKED[0], { proteinSplit: { breakfast: 30, lunch: 40, snack: 10, dinner: 40 } });
    await mount(<ProteinSplitScreen />);
    expect(lockIds()).toEqual(['macros-locked-proteinSplit']);
    const text = allText();
    expect(text).toContain(i18n.t('proteinSplit.savedTitle'));
    expect(text).toContain(`${i18n.t('meals.lunch')}: 40 g`);
    expect(text).toContain(i18n.t('proteinSplit.turnOff'));
  });
});

describe('free and never locked (Macros Básica)', () => {
  const FREE: { name: string; el: () => ReactElement }[] = [
    { name: 'measurements', el: () => <MeasurementsScreen /> },
    { name: 'progress photos', el: () => <ProgressPhotosScreen /> },
    { name: 'fasting', el: () => <FastingScreen /> },
  ];
  it.each(FREE)('$name opens without anything bought', async ({ el }) => {
    grant(LOCKED[0]);
    await mount(el());
    expect(lockIds()).toEqual([]);
    expect(allText()).not.toContain(i18n.t('macrosLock.badge'));
  });

  it('«Vista completa» (the display mode) is never locked: Progreso in Vista completa shows no lock but comparing weeks', async () => {
    grant(LOCKED[0], { mode: 'advanced' });
    await mount(<ProgressScreen />);
    // Only the paid card inside it is locked; the mode itself, the 7-day view and the rest of the screen are there.
    expect(lockIds().filter((id) => id !== 'macros-locked-compareWeeks')).toEqual([]);
  });

  it('none of the free screens or the diary imports the Macros Avanzada lock', () => {
    const fs = jest.requireActual<{ readFileSync(p: string, enc: string): string }>('node:fs');
    for (const file of ['measurements.tsx', 'progress-photos.tsx', 'fasting.tsx', '(tabs)/today.tsx', '(tabs)/log.tsx', 'meal.tsx', 'routines.tsx', 'workout.tsx']) {
      const source = fs.readFileSync(`${process.cwd()}/src/app/${file}`, 'utf8');
      expect([file, /MacrosLock|useMacrosAdvanced|macrosAdvanced/.test(source)]).toEqual([file, false]);
    }
  });
});
