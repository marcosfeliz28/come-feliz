/*
 * QA 35: in the QA build (EXPO_PUBLIC_PLANS_PREVIEW=0, EXPO_PUBLIC_INCLUDE_REPDB=0) `exercise?id=…` rendered a blank page.
 * It must always say why, and offer the app's own exercise page when the same movement exists there.
 */
import { router } from 'expo-router';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import ExerciseScreen from '../../app/exercise';
import i18n from '../../i18n';

const mockParams: Record<string, string> = {};
jest.mock('../../config', () => {
  const actual = jest.requireActual('../../config');
  return { ...actual, FEATURES: { ...actual.FEATURES, plansPreview: false } };
});
const mockFeatures = jest.requireMock<{ FEATURES: { plansPreview: boolean } }>('../../config').FEATURES;
jest.mock('../../data/exercises.json', () => ({ exercises: [] }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer;
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const screenText = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => textOf(n)).join('\n');
const mount = async () => { await act(async () => { r = create(<ExerciseScreen />); }); };

beforeEach(async () => {
  await i18n.changeLanguage('es');
  for (const key of Object.keys(mockParams)) delete mockParams[key];
  mockFeatures.plansPreview = false;
  jest.mocked(router.replace).mockClear();
});

it.each([
  [{ id: 'bodyweight-squat' }, null],
  [{ id: 'squat' }, 'Sentadilla'],
  [{ guide: 'glute_bridge' }, 'Puente de glúteos'],
  [{ id: 'flexion-en-el-piso' }, 'Flexiones'],
])('with plans off, %j explains instead of rendering nothing', async (params, own) => {
  Object.assign(mockParams, params);
  await mount();
  expect(r.toJSON()).not.toBeNull();
  expect(screenText()).toContain(i18n.t('plans.exercise.plansOff'));
  if (!own) {
    expect(screenText()).not.toContain('Ver la ficha de');
    return;
  }
  expect(screenText()).toContain(`Ver la ficha de ${own}`);
  const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && textOf(n).includes('Ver la ficha de'));
  await act(async () => { button.at(-1)!.props.onPress(); });
  expect(router.replace).toHaveBeenCalledWith({ pathname: '/workout-exercise', params: { id: expect.any(String) } });
});

it('with plans on but RepDB left out, says the exercise is missing (never blank)', async () => {
  mockFeatures.plansPreview = true;
  Object.assign(mockParams, { id: 'bodyweight-squat' });
  await mount();
  expect(screenText()).toContain(i18n.t('plans.exercise.missing'));
});
