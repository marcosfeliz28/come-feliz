/*
 * L3-03 (GPT-017): Records says «por lado» on exercises done one side at a time; no set is converted.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Records from '../../app/records';
import { Small } from '../../components/ui';
import i18n from '../../i18n';
import { isPerSide, ownExercise, ownExercises, PER_SIDE_EXERCISES } from '../../lib/ownExercises';

const mockRows = [
  { id: 1, exercise: 'lunge', reps: 10, kg: 8 },
  { id: 2, exercise: 'squat', reps: 12, kg: 20 },
].map((row) => ({ ...row, ownerAppUserId: 'fixture-a', date: '2026-01-01', setNo: 1, seconds: null }));

jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => 'fixture-a',
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => {},
}));
jest.mock('../../db/repo', () => ({
  listOwnWorkoutSets: async () => mockRows,
  updateWorkoutSet: jest.fn(),
  deleteWorkoutSet: jest.fn(),
  listWorkoutSetsNotOwnedBy: async () => [],
  adoptUnownedWorkoutSets: jest.fn(),
  undoWorkoutSetAdoption: jest.fn(),
}));
jest.mock('../../lib/legacyWorkoutSets', () => ({ canAdoptUnownedWorkoutSets: async () => false }));
jest.mock('../../store/app', () => ({
  useApp: (selector: (value: unknown) => unknown) => selector({ profile: { units: 'metric' }, mode: 'simple', touchData: jest.fn() }),
}));
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return { router: { push: jest.fn() }, Stack: { Screen: () => null }, useFocusEffect: (cb: () => void) => react.useEffect(cb, [cb]) };
});
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

describe('L3-03: «por lado» in Records', () => {
  it('lists every library exercise whose suggested sets say «por lado»', () => {
    const missing = ownExercises().filter((e) => /por lado/i.test(e.suggested ?? '') && !PER_SIDE_EXERCISES.has(e.id)).map((e) => e.id);
    expect(missing).toEqual([]);
    const ids = new Set(ownExercises().map((e) => e.id));
    expect([...PER_SIDE_EXERCISES].filter((id) => !ids.has(id))).toEqual([]);
    expect(isPerSide('squat')).toBe(false);
  });

  it.each([
    ['es', 'por lado'],
    ['en', 'per side'],
  ])('the lunge card says it, in its text and its label (%s), and the squat one does not', async (lang, words) => {
    await i18n.changeLanguage(lang);
    let screen!: ReactTestRenderer;
    await act(async () => {
      screen = create(<Records />);
    });
    const card = (id: string) => {
      const name = ownExercise(id)!.name[lang as 'es' | 'en'];
      return screen.root.findAll((p) => typeof p.props.accessibilityLabel === 'string' && typeof p.props.onPress === 'function' && p.props.accessibilityLabel.startsWith(name))[0]!;
    };
    const lunge = card('lunge');
    const squat = card('squat');
    expect(lunge.props.accessibilityLabel).toContain(words);
    expect(squat.props.accessibilityLabel).not.toContain(words);
    expect(lunge.findAllByType(Small).some((s) => String(s.props.children).endsWith(words))).toBe(true);
    // The marks themselves are the logged ones, not converted.
    expect(lunge.props.accessibilityLabel).toContain('10');
    act(() => screen.unmount());
    await i18n.changeLanguage('es');
  });
});
