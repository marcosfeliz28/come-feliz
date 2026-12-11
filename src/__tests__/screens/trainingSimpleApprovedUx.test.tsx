import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import TrainingScreen from '../../app/(tabs)/training';
import i18n from '../../i18n';

let mockAdvanced = false;
const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 24, left: 0, right: 0 }),
}));
jest.mock('../../store/app', () => ({ useAdvanced: () => mockAdvanced }));
jest.mock('../../components/approvedObjects', () => ({
  HIGGSFIELD_OBJECTS: {},
  TANDA3_OBJECTS: { inv15: {}, inv28: {}, inv52: {} },
  REALISTAS: {},
}));
jest.mock('../../components/coachServicesEditorial', () => ({
  ServiceHeading: () => null,
  ListRow: () => null,
}));
jest.mock('../../components/editorial', () => {
  const { Text, View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { EdBrand: () => null, ED: { group: 16, margin: 16, cardRadius: 12 }, EdScreen: View, DisplayText: Text };
});
jest.mock('../../theme', () => ({
  font: { body: 16, title: 24 },
  DENSITY: { section: 14, item: 8, card: 60 },
  isWide: (width: number) => width >= 768,
  useColors: () => ({ border: '#aaa', primary: '#124', edCard: '#fff', text: '#111' }),
  useScheme: () => 'light',
}));
jest.mock('../../lib/exerciseLibrary', () => ({ libraryAvailable: () => false }));
let mockSells = false;
jest.mock('../../lib/plansSelling', () => ({ canSellAnyLine: () => mockSells }));

let renderer: ReactTestRenderer | undefined;
const label = (key: string) => i18n.t('areas.training.explore.tiles.' + key);
const simpleLabel = (key: string, locale: 'es' | 'en') => {
  if (key === 'routines') return locale === 'es' ? 'Mis rutinas' : 'My routines';
  if (key === 'exercises') return locale === 'es' ? 'Lista de ejercicios' : 'Exercise list';
  return label(key);
};

async function mount(advanced: boolean, locale: 'es' | 'en' = 'es') {
  mockAdvanced = advanced;
  await i18n.changeLanguage(locale);
  await act(async () => { renderer = create(<TrainingScreen />); });
}

function tiles() {
  return renderer!.root.findAll((node) =>
    node.props.accessibilityRole === 'button' && typeof node.props.onPress === 'function',
  );
}

function press(key: string) {
  const target = tiles().find((node) => node.props.accessibilityLabel === (mockAdvanced ? label(key) : simpleLabel(key, 'es')));
  expect(target).toBeDefined();
  act(() => target!.props.onPress());
}

beforeEach(() => { mockPush.mockClear(); mockSells = false; });
afterEach(async () => {
  await act(async () => renderer?.unmount());
  renderer = undefined;
  await i18n.changeLanguage('es');
});

describe('approved Sencillo training entry', () => {
  test.each(['es', 'en'] as const)('orders the accessible destinations in %s', async (locale) => {
    await mount(false, locale);
    expect(tiles().map((node) => node.props.accessibilityLabel)).toEqual(
      ['routines', 'map', 'exercises', 'log', 'records'].map((key) => simpleLabel(key, locale)),
    );
    expect(renderer!.root.findAll((node) =>
      node.props.accessibilityRole === 'header' &&
      node.children.includes(locale === 'es' ? 'Explorar' : 'Explore'),
    )).not.toHaveLength(0);
  });

  test('keeps exercise exploration and workout logging as different intents', async () => {
    await mount(false);
    press('routines');
    press('map');
    press('exercises');
    press('log');
    press('records');
    expect(mockPush.mock.calls).toEqual([
      ['/routines'],
      ['/workout-map'],
      ['/workout-library'],
      [{ pathname: '/workout-library', params: { intent: 'log' } }],
      ['/records'],
    ]);
  });

  test('keeps advanced-only destinations in Avanzado', async () => {
    await mount(true);
    expect(tiles().map((node) => node.props.accessibilityLabel)).toEqual(
      ['routines', 'exercises', 'map', 'create', 'log', 'records', 'agenda', 'progress', 'tools'].map(label),
    );
    press('create');
    press('agenda');
    press('progress');
    press('tools');
    expect(mockPush.mock.calls).toEqual([
      ['/routine-edit'],
      ['/workout-agenda'],
      ['/progress'],
      ['/workout-tools'],
    ]);
  });
});

describe('Entrenar grid (audit §4.2)', () => {
  test.each([false, true])('every card has the same height and no visible help text (advanced %s)', async (advanced) => {
    await mount(advanced);
    const heights = tiles().map((node) => node.props.style({ pressed: false }).minHeight);
    expect(new Set(heights)).toEqual(new Set([60]));
    const texts = renderer!.root.findAll((node) => typeof node.children[0] === 'string').map((node) => node.children[0]);
    expect(texts).not.toContain(i18n.t('areas.training.explore.logHint'));
  });
});

describe('«Rutinas de Marcos» (audit A5)', () => {
  const coachRows = () => renderer!.root.findAll((node) =>
    typeof node.type === 'function' && node.props.title === i18n.t('areas.training.coachTitle', { coach: 'Marcos' }),
  );

  test.each([false, true])('is hidden without the chat and with nothing to sell (advanced %s): no dead end to an empty Planes', async (advanced) => {
    await mount(advanced);
    expect(coachRows()).toHaveLength(0);
  });

  test('shows when Planes really sells something, with a text that does not say buying is unavailable', async () => {
    mockSells = true;
    await mount(false);
    const rows = coachRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.props.text).toBe(i18n.t('areas.training.coachSoon', { coach: 'Marcos' }));
    expect(rows[0]!.props.text).not.toMatch(/no disponible/i);
  });
});
