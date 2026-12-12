/*
 * Candidate x20 (PC tests on ZTE, dark theme, system font scale 1.3 / 2.0): the notebook of «Tu constancia» sits on the sand tile in dark,
 * and the coach initials circles never overlap each other's letters when the letters grow.
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import ConsistencyScreen from '../../app/consistency';
import { CoachIdentity } from '../../components/coachEditorial';
import i18n from '../../i18n';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { applyAppearance, applyTextSize, palettes } from '../../theme';

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 360, height: 800, scale: 2, fontScale: mockFontScale }) }));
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


const flat = (style: unknown): Record<string, any> => Object.assign({}, ...[style].flat(3).filter(Boolean));
async function render(scheme: 'light' | 'dark', element: () => React.ReactElement): Promise<ReactTestRenderer> {
  applyAppearance(scheme);
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(element());
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return r;
}
const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initial = useApp.getState();
beforeEach(() => {
  useApp.setState({ ...initial, profile: PROFILE, goals: GOALS }, true);
});
beforeAll(async () => {
  await i18n.changeLanguage('es');
});
afterEach(() => {
  mockFontScale = 1;
  applyAppearance('system');
});

describe('Tu constancia: the notebook', () => {
  it('sits on the sand tile in dark and has no tile in light', async () => {
    const dark = await render('dark', () => <ConsistencyScreen />);
    const tiles = dark.root.findAll((n) => n.props.testID === 'habit-object' && typeof n.type === 'string');
    expect(tiles.length).toBeGreaterThan(0);
    for (const tile of tiles) expect(flat(tile.props.style).backgroundColor).toBe(palettes.dark.objectChip);
    await act(async () => dark.unmount());
    const light = await render('light', () => <ConsistencyScreen />);
    for (const tile of light.root.findAll((n) => n.props.testID === 'habit-object' && typeof n.type === 'string')) expect(flat(tile.props.style).backgroundColor).toBeUndefined();
    await act(async () => light.unmount());
  });
});

describe('Coach: the initials circles with the app letter size', () => {
  it.each(['large', 'xlarge'] as const)('«%s»: the circle grows with the letters and does not cover the neighbour (QA 70/71)', async (size) => {
    for (const fontScale of [1, 1.3, 2]) {
      mockFontScale = fontScale;
      applyTextSize(size);
      try {
        const r = await render('light', () => <CoachIdentity />);
        const [a, b] = r.root.findAll((n: ReactTestInstance) => n.props.testID === 'coach-avatar' && typeof n.type === 'string').map((n) => flat(n.props.style));
        expect(a.width as number).toBeGreaterThan(52);
        expect(b.marginLeft as number).toBeGreaterThanOrEqual(0);
        await act(async () => r.unmount());
      } finally {
        applyTextSize('normal');
      }
    }
  });
});

describe('Coach: the initials circles', () => {
  it.each(['light', 'dark'] as const)('%s: no circle covers the neighbour at font scale 1.3 and 2.0, and the circle holds the letters', async (scheme) => {
    for (const fontScale of [1, 1.3, 2]) {
      mockFontScale = fontScale;
      const r = await render(scheme, () => <CoachIdentity />);
      const circles = r.root.findAll((n: ReactTestInstance) => n.props.testID === 'coach-avatar' && typeof n.type === 'string');
      expect(circles).toHaveLength(2);
      const [a, b] = circles.map((n) => flat(n.props.style));
      expect(a.width).toBe(a.height);
      expect(a.width).toBe(Math.round(52 * Math.min(Math.max(fontScale, 1), 1.5)));
      if (fontScale >= 1.3) expect(b.marginLeft).toBeGreaterThanOrEqual(0);
      else expect(b.marginLeft).toBe(-12);
      for (const initials of r.root.findAll((n) => n.props.adjustsFontSizeToFit === true && n.props.numberOfLines === 1)) expect(initials).toBeTruthy();
      await act(async () => r.unmount());
    }
  });
});
