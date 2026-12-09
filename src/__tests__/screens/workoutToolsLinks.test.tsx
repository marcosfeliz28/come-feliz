/*
 * QA encargo 51: Entrenar › Herramientas › «Ver progreso» opened the general Progreso (weight), not the sets. The button is
 * gone; the two left go to the screens about sets (comparar sesiones, historial).
 */
import { Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import WorkoutTools from '../../app/workout-tools';
import i18n from '../../i18n';
import { useApp } from '../../store/app';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Redirect: () => null,
  Stack: { Screen: () => null },
}));

const mockRouter = (jest.requireMock('expo-router') as { router: Record<string, jest.Mock> }).router;
let root: ReactTestRenderer | null = null;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  useApp.setState({ mode: 'advanced' });
  act(() => {
    root = create(<WorkoutTools />);
  });
});
afterEach(() => act(() => root?.unmount()));

const buttons = () => root!.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');

describe('Herramientas de entrenamiento', () => {
  it('has no button to the general Progreso', () => {
    const words = root!.root.findAllByType(Text).map((n) => [n.props.children].flat().join(''));
    expect(words.join(' | ')).not.toMatch(/Ver progreso/);
    for (const b of buttons()) act(() => b.props.onPress());
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(mockRouter.push.mock.calls.map((c) => c[0])).toEqual(['/records-compare', '/records']);
  });
});
