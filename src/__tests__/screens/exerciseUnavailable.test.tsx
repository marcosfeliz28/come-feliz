/*
 * QA 35: in the QA build (EXPO_PUBLIC_PLANS_PREVIEW=0, EXPO_PUBLIC_INCLUDE_REPDB=0) `exercise?id=…` rendered a blank page.
 * It must always say why. QA 52 (c20): when the same movement exists in the app's own catalog, its page opens directly
 * (no «not on the list» page with a second button).
 */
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
    Redirect: ({ href }: { href: unknown }) => mockReact.createElement('Redirect', { href }),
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
});

it.each([
  [{ id: 'squat' }, 'squat'],
  [{ guide: 'glute_bridge' }, 'glute_bridge'],
  [{ guide: 'squat', easier: '1' }, 'squat'],
  [{ id: 'flexion-en-el-piso' }, 'pushup'],
])('with plans off, %j opens the app\'s own page directly', async (params, ownId) => {
  Object.assign(mockParams, params);
  await mount();
  const redirect = r.root.findAll((n) => (n.type as unknown) === 'Redirect');
  expect(redirect).toHaveLength(1);
  expect(redirect[0]!.props.href).toEqual({ pathname: '/workout-exercise', params: { id: ownId } });
  expect(screenText()).not.toContain(i18n.t('plans.exercise.plansOff'));
});

it('with plans off and a movement the app does not have, explains instead of rendering nothing', async () => {
  Object.assign(mockParams, { id: 'bodyweight-squat' });
  await mount();
  expect(r.toJSON()).not.toBeNull();
  expect(screenText()).toContain(i18n.t('plans.exercise.plansOff'));
  expect(r.root.findAll((n) => (n.type as unknown) === 'Redirect')).toHaveLength(0);
});

it('with plans on but RepDB left out, says the exercise is missing (never blank)', async () => {
  mockFeatures.plansPreview = true;
  Object.assign(mockParams, { id: 'bodyweight-squat' });
  await mount();
  expect(screenText()).toContain(i18n.t('plans.exercise.missing'));
});
