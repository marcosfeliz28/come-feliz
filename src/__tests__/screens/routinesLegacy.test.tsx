import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Routines from '../../app/routines';
import { Button, SectionTitle } from '../../components/ui';
import i18n from '../../i18n';
import type { LegacyRoutine } from '../../lib/legacyRoutines';
import type { Routine } from '../../lib/routines';

/*
 * «Rutinas de antes en este teléfono» in «Mis rutinas»: the routines from before are listed read-only (names, exercise
 * count, their exercises when opened), copied to the profile only after a confirmation («Solo si son tuyas») stating
 * the count, with «Deshacer»; without a verified profile they stay read-only with a neutral explanation, and they are
 * still listed when the profile's own list cannot be opened.
 */
const routine = (id: string, name: string, items = 2): Routine =>
  ({ id, name, items: Array.from({ length: items }, (_, i) => ({ exercise: i ? 'pushup' : 'squat', sets: 3, reps: 10 + i })), createdAt: 1, updatedAt: 1 });
let mockMine: Routine[] = [];
let mockPending: LegacyRoutine[] = [];
let mockCanAdopt = true;
const mockAdopt = jest.fn(async (_options?: { confirmed?: ReadonlySet<string> }) => {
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
let mockOpenFails = false;
let mockIdentity: string | null = 'synthetic-owner';
const mockRead = jest.fn(async (_personal: readonly Routine[], _owner: string | null) => mockPending);

jest.mock('../../lib/personalRoutineUi', () => ({
  personalRoutineOwnerSource: { current: async () => mockIdentity },
  openPersonalRoutineUiSession: jest.fn(async () => {
    if (mockOpenFails) throw new Error('personal_routine_payload_invalid');
    return { ownerAppUserId: 'synthetic-owner', permit: {}, routines: mockMine };
  }),
  savePersonalRoutineUiSession: jest.fn(async () => undefined),
}));
jest.mock('../../lib/legacyRoutineAdoption', () => ({
  readPendingLegacyRoutines: (personal: readonly Routine[], owner: string | null) => mockRead(personal, owner),
  adoptLegacyRoutines: (_source: unknown, _permit: unknown, options?: { confirmed?: ReadonlySet<string> }) => mockAdopt(options),
  undoLegacyRoutineAdoption: () => mockUndo(),
}));
jest.mock('../../lib/legacyWorkoutSets', () => ({ canAdoptPreProfileData: () => mockGuard() }));
let mockMode: 'simple' | 'advanced' = 'simple';
jest.mock('../../store/app', () => ({
  useApp: (selector: (value: unknown) => unknown) => selector({ mode: mockMode, touchData: jest.fn() }),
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
  mockOpenFails = false;
  mockIdentity = 'synthetic-owner';
  mockRead.mockClear();
  mockAdopt.mockClear();
  mockUndo.mockClear();
  mockGuard.mockClear();
});
afterEach(async () => {
  await act(async () => { screen?.unmount(); });
  screen = undefined;
  mockMode = 'simple';
});

const ADOPT = 'Son mías: añadirlas a mis rutinas';
const YES = 'Sí, son mías';
const mount = async () => act(async () => { screen = create(<Routines />); });
const buttons = (title: string) => screen!.root.findAllByType(Button).filter((x) => x.props.title === title);
const press = async (title: string, index = 0) => act(async () => { await buttons(title)[index].props.onPress(); });
const text = () => JSON.stringify(screen!.toJSON());
const legacyShown = () => screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Rutinas de antes en este teléfono');

it.each(['simple', 'advanced'] as const)('«Crear rutina» is the first button, above the list (%s; QA encargo 32, step 2)', async (mode) => {
  mockMode = mode;
  await mount();
  const all = screen!.root.findAllByType(Button);
  expect(all[0].props.title).toBe('Crear rutina');
  expect(buttons('Crear rutina')).toHaveLength(1);
  expect(text().indexOf('Crear rutina')).toBeLessThan(text().indexOf('Mía'));
  await press('Crear rutina');
  expect(jest.requireMock<{ router: { push: jest.Mock } }>('expo-router').router.push).toHaveBeenLastCalledWith('/routine-edit');
});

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
  expect(show.props.accessibilityLabel).toBe('Ver los ejercicios de la rutina de antes Brazos de antes');
  await press('Ver', 1);
  expect(text()).toContain('Sentadilla · 3 × 10');
  expect(text()).toContain('Flexiones · 3 × 11');

  const adopt = buttons(ADOPT)[0];
  expect(adopt.props.accessibilityLabel).toBe('Añadir a mis rutinas 2 rutinas de antes');
  await press(ADOPT);
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(text()).toContain('Solo si son tuyas: se añadirán 2 rutinas a tus rutinas.');
  expect(buttons(YES)[0].props.accessibilityLabel).toBe('Sí, son mías: añadir 2 rutinas a mis rutinas');
  await press(YES);
  // The active profile is checked again right before the write, and only what was confirmed is copied.
  expect(mockGuard).toHaveBeenCalledTimes(2);
  expect(mockAdopt).toHaveBeenCalledTimes(1);
  expect(mockAdopt.mock.calls[0][0]?.confirmed?.size).toBe(2);
  expect(mockRead).toHaveBeenCalledWith(expect.any(Array), 'synthetic-owner');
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
  expect(buttons(ADOPT)[0].props.accessibilityLabel).toBe('Añadir a mis rutinas 1 rutina de antes');
  await press(ADOPT);
  expect(text()).toContain('Solo si es tuya: se añadirá 1 rutina a tus rutinas.');
  expect(text()).toContain('1 no cabe ahora (máximo 30 rutinas): se queda aquí.');
});

it('with a full list there is nothing to confirm, only how to make room', async () => {
  mockMine = Array.from({ length: 30 }, (_, i) => routine(`m${i}`, `Mía ${i}`));
  await mount();
  expect(buttons(ADOPT)).toHaveLength(0);
  expect(text()).toContain('Ya tienes 30 rutinas. Borra alguna para poder añadir estas.');
});

it('cancel keeps everything as it was', async () => {
  await mount();
  await press(ADOPT);
  await press(i18n.t('common.cancel'));
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(buttons(ADOPT)).toHaveLength(1);
});

it('without a verified profile the routines from before stay read-only with a neutral explanation', async () => {
  mockCanAdopt = false;
  await mount();
  expect(legacyShown()).toBe(true);
  expect(buttons(ADOPT)).toHaveLength(0);
  expect(text()).toContain(i18n.t('routines.legacy.readOnly'));
});

it('if the profile is no longer verified right before the write, nothing is added', async () => {
  await mount();
  await press(ADOPT);
  mockCanAdopt = false;
  await press(YES);
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(text()).toContain(i18n.t('routines.legacy.readOnly'));
});

it('shows nothing when there are no old routines', async () => {
  mockPending = [];
  await mount();
  expect(legacyShown()).toBe(false);
  expect(buttons(ADOPT)).toHaveLength(0);
});

it('in English too', async () => {
  await i18n.changeLanguage('en');
  await mount();
  expect(screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Earlier routines on this phone')).toBe(true);
  expect(buttons('They’re mine: add them to my routines')[0].props.accessibilityLabel).toBe('Add 2 earlier routines to my routines');
});

it('when the profile\'s list cannot be opened, shows the error and still lists the routines from before, read-only', async () => {
  mockOpenFails = true;
  await mount();
  expect(text()).toContain(i18n.t('common.error'));
  expect(legacyShown()).toBe(true);
  expect(text()).toContain('Piernas de antes');
  expect(buttons(ADOPT)).toHaveLength(0);
  expect(mockRead).toHaveBeenCalledWith([], 'synthetic-owner');
});

it('with no identity at all, lists them read-only with no button', async () => {
  mockOpenFails = true;
  mockIdentity = null;
  await mount();
  expect(legacyShown()).toBe(true);
  expect(buttons(ADOPT)).toHaveLength(0);
  expect(mockRead).toHaveBeenCalledWith([], null);
  expect(mockGuard).not.toHaveBeenCalled();
});
