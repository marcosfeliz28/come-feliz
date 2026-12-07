import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Records from '../../app/records';
import { Button, EmptyState, Field, Segmented, Small } from '../../components/ui';
import i18n from '../../i18n';

let mockOwner = 'fixture-a';
let mockTransitioning = false;
let mockTransition: ((phase: 'begin' | 'end') => void) | undefined;
const mockUpdate = jest.fn(async (..._args: unknown[]) => {});
const mockDelete = jest.fn(async (..._args: unknown[]) => {});
const mockRows = [
  { id: 1, ownerAppUserId: 'fixture-a' },
  { id: 2, ownerAppUserId: 'fixture-b' },
  { id: 3, ownerAppUserId: null },
].map((row) => ({ ...row, exercise: 'squat', date: '2026-01-01', setNo: 1, kg: 60.123456789, reps: 8, seconds: null }));

jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => mockOwner,
  isAccountTransitioning: () => mockTransitioning,
  subscribeAccountTransition: (listener: typeof mockTransition) => {
    mockTransition = listener;
    return () => { mockTransition = undefined; };
  },
}));
jest.mock('../../db/repo', () => ({
  listOwnWorkoutSets: async () => mockRows,
  updateWorkoutSet: (...args: unknown[]) => mockUpdate(...args),
  deleteWorkoutSet: (...args: unknown[]) => mockDelete(...args),
  listWorkoutSetsNotOwnedBy: async () => [],
  adoptUnownedWorkoutSets: jest.fn(),
  undoWorkoutSetAdoption: jest.fn(),
}));
jest.mock('../../lib/legacyWorkoutSets', () => ({ canAdoptUnownedWorkoutSets: async () => false }));
jest.mock('../../store/app', () => ({
  useApp: (selector: (value: unknown) => unknown) => selector({ profile: { units: 'imperial' }, mode: 'simple', touchData: jest.fn() }),
}));
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return { router: { push: jest.fn() }, Stack: { Screen: () => null }, useFocusEffect: (cb: () => void) => react.useEffect(cb, [cb]) };
});
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

it('edits only the owned set in Simple, preserves the exact kg, and requires deletion confirmation', async () => {
  await i18n.changeLanguage('es');
  let screen!: ReactTestRenderer;
  await act(async () => { screen = create(<Records />); });
  const buttons = (title: string) => screen.root.findAllByType(Button).filter((x) => x.props.title === title);
  const press = async (title: string) => act(async () => { await buttons(title)[0].props.onPress(); });
  const openDay = async () => {
    const day = screen.root.findAllByType(Button).find((x) => x.props.icon === 'calendar-outline')!;
    await act(async () => { day.props.onPress(); });
  };
  try {
    const tabs = screen.root.findByType(Segmented);
    expect(tabs.props.options.map((x: { value: string }) => x.value)).toEqual(['dates', 'records']);
    expect(tabs.props.value).toBe('records');
    expect(screen.root.findAllByType(Small).some((node) => node.props.children === i18n.t('workout.records.legacySetsNotice'))).toBe(true);
    expect(buttons(i18n.t('compareRecords.open'))).toHaveLength(0);
    await act(async () => { tabs.props.onChange('dates'); });
    await openDay();
    expect(buttons('Editar serie')).toHaveLength(1);
    await press('Editar serie');
    const reps = screen.root.findAllByType(Field).find((x) => x.props.label === i18n.t('workout.repsLabel'))!;
    await act(async () => { reps.props.onChangeText('9'); });
    await press('Guardar cambios');
    expect(mockUpdate).toHaveBeenCalledWith(1, { reps: 9 }, 'fixture-a');

    await press('Eliminar serie');
    expect(mockDelete).not.toHaveBeenCalled();
    await press(i18n.t('common.cancel'));
    expect(mockDelete).not.toHaveBeenCalled();
    await press('Eliminar serie');
    await press(i18n.t('common.delete'));
    expect(mockDelete).toHaveBeenCalledWith(1, 'fixture-a');

    await press('Editar serie');
    await act(async () => { mockTransitioning = true; mockTransition?.('begin'); });
    expect(buttons('Guardar cambios')).toHaveLength(0);
    await act(async () => { mockOwner = 'fixture-b'; mockTransitioning = false; mockTransition?.('end'); });
    await openDay();
    expect(buttons('Editar serie')).toHaveLength(1);
    await press('Eliminar serie');
    await press(i18n.t('common.delete'));
    expect(mockDelete).toHaveBeenLastCalledWith(2, 'fixture-b');
  } finally {
    await act(async () => screen.unmount());
  }
});

it.each(['es', 'en'])('shows the explanatory notice in the empty state (%s)', async (language) => {
  const previousOwner = mockOwner;
  const previousLanguage = i18n.language;
  mockOwner = 'fixture-no-records';
  let screen: ReactTestRenderer | undefined;
  try {
    await i18n.changeLanguage(language);
    await act(async () => { screen = create(<Records />); });
    expect(screen!.root.findByType(EmptyState).props.text).toBe(i18n.t('workout.records.empty'));
    const notices = screen!.root.findAllByType(Small).map((node) => node.props.children);
    expect(notices).toContain(language === 'es'
      ? 'Las series de este teléfono que no están en tu perfil (anotadas antes de que existieran los perfiles, o con otra cuenta o identidad de este teléfono) se conservan. Si hay alguna, la ves aparte, en «Series de antes en este teléfono», y no cuenta en tus récords hasta que digas que es tuya.'
      : 'Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. If there are any, they appear separately under “Earlier sets on this phone” and don’t count toward your records until you say they’re yours.');
  } finally {
    await act(async () => { screen?.unmount(); });
    mockOwner = previousOwner;
    await i18n.changeLanguage(previousLanguage);
  }
});
