import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Routines from '../../app/routines';
import { Button, SectionTitle } from '../../components/ui';
import i18n from '../../i18n';
import type { LegacyRoutine } from '../../lib/legacyRoutines';
import type { Routine } from '../../lib/routines';

/*
 * «Rutinas anteriores de este teléfono» in «Mis rutinas»: the old routines are listed read-only (names, exercise count,
 * their exercises when opened), copied to the profile only after a confirmation stating the count, with «Deshacer»;
 * with the guard off they stay read-only with a neutral explanation.
 */
const routine = (id: string, name: string, items = 2): Routine =>
  ({ id, name, items: Array.from({ length: items }, (_, i) => ({ exercise: i ? 'pushup' : 'squat', sets: 3, reps: 10 + i })), createdAt: 1, updatedAt: 1 });
let mockMine: Routine[] = [];
let mockPending: LegacyRoutine[] = [];
let mockCanAdopt = true;
const mockAdopt = jest.fn(async () => {
  const added = mockPending.length;
  mockMine = [...mockMine, ...mockPending.map((p, i) => ({ ...p.routine, id: `copy-${i}` }))];
  mockPending = [];
  return { added, left: 0 };
});
const mockUndo = jest.fn(async () => {
  const removed = mockMine.filter((r) => r.id.startsWith('copy-')).length;
  mockMine = mockMine.filter((r) => !r.id.startsWith('copy-'));
  mockPending = [{ key: '0:a', routine: routine('a', 'Piernas de antes'), adoptable: true }, { key: '1:b', routine: routine('b', 'Brazos de antes', 3), adoptable: true }];
  return { removed, kept: 0 };
});
const mockGuard = jest.fn(async () => mockCanAdopt);

jest.mock('../../lib/personalRoutineUi', () => ({
  personalRoutineOwnerSource: { current: async () => 'synthetic-owner' },
  openPersonalRoutineUiSession: jest.fn(async () => ({ ownerAppUserId: 'synthetic-owner', permit: {}, routines: mockMine })),
  savePersonalRoutineUiSession: jest.fn(async () => undefined),
}));
jest.mock('../../lib/legacyRoutineAdoption', () => ({
  readPendingLegacyRoutines: jest.fn(async () => mockPending),
  adoptLegacyRoutines: () => mockAdopt(),
  undoLegacyRoutineAdoption: () => mockUndo(),
}));
jest.mock('../../lib/legacyWorkoutSets', () => ({ canAdoptPreProfileData: () => mockGuard() }));
jest.mock('../../store/app', () => ({
  useApp: (selector: (value: unknown) => unknown) => selector({ mode: 'simple', touchData: jest.fn() }),
}));
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn() },
    Stack: { Screen: () => null },
    useLocalSearchParams: () => ({}),
    useFocusEffect: (cb: () => void) => react.useEffect(cb, [cb]),
  };
});
jest.mock('../../components/ExerciseThumb', () => ({ ExerciseThumb: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

let screen: ReactTestRenderer | undefined;
beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockMine = [routine('mine', 'Mía')];
  mockPending = [{ key: '0:a', routine: routine('a', 'Piernas de antes'), adoptable: true }, { key: '1:b', routine: routine('b', 'Brazos de antes', 3), adoptable: true }];
  mockCanAdopt = true;
  mockAdopt.mockClear();
  mockUndo.mockClear();
  mockGuard.mockClear();
});
afterEach(async () => {
  await act(async () => { screen?.unmount(); });
  screen = undefined;
});

const mount = async () => act(async () => { screen = create(<Routines />); });
const buttons = (title: string) => screen!.root.findAllByType(Button).filter((x) => x.props.title === title);
const press = async (title: string, index = 0) => act(async () => { await buttons(title)[index].props.onPress(); });
const text = () => JSON.stringify(screen!.toJSON());
const legacyShown = () => screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Rutinas anteriores de este teléfono');

it('lists old routines read-only, adds them only after confirming the count, and undoes it', async () => {
  await mount();
  expect(legacyShown()).toBe(true);
  expect(text()).toContain('2 rutinas');
  expect(text()).toContain('Piernas de antes');
  expect(text()).toContain('3 ejercicios');
  // Read-only: no «Empezar» or «Editar» for an old routine (only the profile's own one has them).
  expect(buttons(i18n.t('routines.start'))).toHaveLength(1);
  expect(buttons(i18n.t('routines.edit'))).toHaveLength(1);

  // Opening one shows its exercises, nothing else.
  const show = buttons('Ver')[1];
  expect(show.props.accessibilityLabel).toBe('Ver los ejercicios de la rutina anterior Brazos de antes');
  await press('Ver', 1);
  expect(text()).toContain('Sentadilla · 3 × 10');
  expect(text()).toContain('Flexiones · 3 × 11');

  const adopt = buttons('Añadirlas a mis rutinas')[0];
  expect(adopt.props.accessibilityLabel).toBe('Añadir 2 rutinas anteriores a mis rutinas');
  await press('Añadirlas a mis rutinas');
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(text()).toContain('¿Añadir 2 rutinas a tus rutinas?');
  expect(buttons('Sí, añadirlas')[0].props.accessibilityLabel).toBe('Sí, añadir 2 rutinas a mis rutinas');
  await press('Sí, añadirlas');
  // The guard is checked again right before the write.
  expect(mockGuard).toHaveBeenCalledTimes(2);
  expect(mockAdopt).toHaveBeenCalledTimes(1);
  expect(text()).toContain('Listo: añadimos 2 rutinas a tus rutinas.');
  expect(legacyShown()).toBe(false);
  expect(buttons(i18n.t('routines.start'))).toHaveLength(3);

  expect(buttons('Deshacer')[0].props.accessibilityLabel).toBe('Deshacer: quitar de mis rutinas las copias que acabamos de añadir');
  await press('Deshacer');
  expect(mockUndo).toHaveBeenCalledTimes(1);
  expect(text()).toContain('Quitamos 2 copias de tus rutinas.');
  expect(legacyShown()).toBe(true);
  expect(buttons(i18n.t('routines.start'))).toHaveLength(1);
});

it('at the limit, the confirmation states what will really be added and what stays', async () => {
  mockMine = Array.from({ length: 29 }, (_, i) => routine(`m${i}`, `Mía ${i}`));
  await mount();
  expect(buttons('Añadirlas a mis rutinas')[0].props.accessibilityLabel).toBe('Añadir 1 rutina anterior a mis rutinas');
  await press('Añadirlas a mis rutinas');
  expect(text()).toContain('¿Añadir 1 rutina a tus rutinas?');
  expect(text()).toContain('1 no cabe ahora (máximo 30 rutinas): se queda aquí.');
});

it('with a full list there is nothing to confirm, only how to make room', async () => {
  mockMine = Array.from({ length: 30 }, (_, i) => routine(`m${i}`, `Mía ${i}`));
  await mount();
  expect(buttons('Añadirlas a mis rutinas')).toHaveLength(0);
  expect(text()).toContain('Ya tienes 30 rutinas. Borra alguna para poder añadir estas.');
});

it('cancel keeps everything as it was', async () => {
  await mount();
  await press('Añadirlas a mis rutinas');
  await press(i18n.t('common.cancel'));
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(buttons('Añadirlas a mis rutinas')).toHaveLength(1);
});

it('with the guard off the old routines stay read-only with a neutral explanation', async () => {
  mockCanAdopt = false;
  await mount();
  expect(legacyShown()).toBe(true);
  expect(buttons('Añadirlas a mis rutinas')).toHaveLength(0);
  expect(text()).toContain(i18n.t('routines.legacy.readOnly'));
});

it('if the guard refuses right before the write, nothing is added', async () => {
  await mount();
  await press('Añadirlas a mis rutinas');
  mockCanAdopt = false;
  await press('Sí, añadirlas');
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(text()).toContain(i18n.t('routines.legacy.readOnly'));
});

it('shows nothing when there are no old routines', async () => {
  mockPending = [];
  await mount();
  expect(legacyShown()).toBe(false);
  expect(buttons('Añadirlas a mis rutinas')).toHaveLength(0);
});

it('in English too', async () => {
  await i18n.changeLanguage('en');
  await mount();
  expect(screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Earlier routines on this phone')).toBe(true);
  expect(buttons('Add them to my routines')[0].props.accessibilityLabel).toBe('Add 2 earlier routines to my routines');
});
