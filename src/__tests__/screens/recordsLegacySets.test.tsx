import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Records from '../../app/records';
import { Button, EmptyState, SectionTitle, Segmented, Small } from '../../components/ui';
import type { WorkoutSet } from '../../db/repo';
import i18n from '../../i18n';

/*
 * «Series anteriores de este teléfono» in «Mis récords»: sets from before profiles are shown apart and read-only, are
 * not counted in the records, and are added to the profile only after an explicit confirmation that can be undone.
 */
const OWNER = 'fixture-a';
let mockCanAdopt = true;
let mockRows: WorkoutSet[] = [];
const legacyRow = (id: number, date: string, kg: number): WorkoutSet =>
  ({ id, ownerAppUserId: null, exercise: 'squat', date, setNo: 1, kg, reps: 8, seconds: null, source: 'free', createdAt: id });
const mockAdopt = jest.fn(async (ids: readonly number[], owner: string) => {
  const changed = mockRows.filter((row) => ids.includes(row.id) && row.ownerAppUserId === null);
  changed.forEach((row) => { row.ownerAppUserId = owner; });
  return changed.map((row) => row.id);
});
const mockUndo = jest.fn(async (owner: string) => {
  const back = mockRows.filter((row) => row.ownerAppUserId === owner);
  back.forEach((row) => { row.ownerAppUserId = null; });
  return back.length;
});

jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => OWNER,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
}));
jest.mock('../../db/repo', () => ({
  listWorkoutSets: async (id: string) => mockRows.filter((row) => row.exercise === id && row.ownerAppUserId !== null).map((row) => ({ ...row })),
  listUnownedWorkoutSets: async () => mockRows.filter((row) => row.ownerAppUserId === null).map((row) => ({ ...row })),
  adoptUnownedWorkoutSets: (ids: readonly number[], owner: string) => mockAdopt(ids, owner),
  undoWorkoutSetAdoption: (owner: string) => mockUndo(owner),
  updateWorkoutSet: jest.fn(),
  deleteWorkoutSet: jest.fn(),
}));
jest.mock('../../lib/legacyWorkoutSets', () => ({ canAdoptUnownedWorkoutSets: async () => mockCanAdopt }));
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

let screen: ReactTestRenderer | undefined;
beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockCanAdopt = true;
  mockRows = [legacyRow(1, '2026-10-01', 60.5), legacyRow(2, '2026-10-01', 62.5), legacyRow(3, '2026-10-03', 65)];
  mockAdopt.mockClear();
  mockUndo.mockClear();
});
afterEach(async () => {
  await act(async () => { screen?.unmount(); });
  screen = undefined;
});

const mount = async () => act(async () => { screen = create(<Records />); });
const buttons = (title: string) => screen!.root.findAllByType(Button).filter((x) => x.props.title === title);
const press = async (title: string) => act(async () => { await buttons(title)[0].props.onPress(); });
const legacyTitleShown = () => screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Series anteriores de este teléfono');
const text = () => JSON.stringify(screen!.toJSON());
/** The records cards' screen reader labels (one per exercise with records of the profile). */
const recordCards = () => [...new Set(screen!.root.findAll((x) => typeof x.props.accessibilityLabel === 'string' && x.props.accessibilityLabel.startsWith('Sentadilla.'))
  .map((x) => x.props.accessibilityLabel as string))];
const showDates = async () => {
  await act(async () => { screen!.root.findByType(Segmented).props.onChange('dates'); });
  const day = screen!.root.findAllByType(Button).find((x) => x.props.icon === 'calendar-outline');
  if (day) await act(async () => { day.props.onPress(); });
};

it('shows old sets apart and read-only, adds them only after confirming the count, and undoes it', async () => {
  await mount();
  expect(legacyTitleShown()).toBe(true);
  expect(text()).toContain('3 series');
  // Not counted in the profile's records, and nothing to edit or delete.
  expect(screen!.root.findByType(EmptyState).props.text).toBe(i18n.t('workout.records.empty'));
  expect(recordCards()).toHaveLength(0);
  await press('Ver series anteriores');
  expect(text()).toMatch(/60[.,]5 kg/);
  expect(buttons('Editar serie')).toHaveLength(0);
  expect(buttons('Eliminar serie')).toHaveLength(0);

  const adopt = buttons('Añadirlas a mi perfil')[0];
  expect(adopt.props.accessibilityLabel).toBe('Añadir las 3 series anteriores de este teléfono a mi perfil');
  await press('Añadirlas a mi perfil');
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(text()).toContain('¿Añadir 3 series a tu perfil?');
  // Cancelling changes nothing.
  await press(i18n.t('common.cancel'));
  expect(mockAdopt).not.toHaveBeenCalled();
  await press('Añadirlas a mi perfil');
  expect(buttons('Sí, añadirlas')[0].props.accessibilityLabel).toBe('Sí, añadir 3 series a mi perfil');
  await press('Sí, añadirlas');
  expect(mockAdopt).toHaveBeenCalledWith([1, 2, 3], OWNER);
  expect(legacyTitleShown()).toBe(false);
  expect(text()).toContain('Listo: añadimos 3 series a tu perfil.');
  expect(recordCards()).toEqual([expect.stringContaining('Mejor peso: 65 kg')]);
  await showDates();
  expect(buttons('Editar serie')).toHaveLength(1);

  expect(buttons('Deshacer')[0].props.accessibilityLabel).toBe(i18n.t('workout.records.legacy.undoA11y'));
  await press('Deshacer');
  expect(mockUndo).toHaveBeenCalledWith(OWNER);
  expect(legacyTitleShown()).toBe(true);
  expect(text()).toContain('3 series volvieron a «Series anteriores de este teléfono».');
  expect(buttons('Editar serie')).toHaveLength(0);
  expect(buttons('Deshacer')).toHaveLength(0);
});

it('keeps old sets read-only, with no adoption button, when the multi-profile guard says no (en)', async () => {
  await i18n.changeLanguage('en');
  mockCanAdopt = false;
  await mount();
  expect(screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Earlier sets on this phone')).toBe(true);
  expect(buttons('Add them to my profile')).toHaveLength(0);
  expect(screen!.root.findAllByType(Small).some((x) => x.props.children === i18n.t('workout.records.legacy.readOnly'))).toBe(true);
});

it('checks the guard again right before adding and writes nothing if it no longer holds', async () => {
  await mount();
  await press('Añadirlas a mi perfil');
  mockCanAdopt = false;
  await press('Sí, añadirlas');
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(buttons('Añadirlas a mi perfil')).toHaveLength(0);
  expect(screen!.root.findAllByType(Small).some((x) => x.props.children === i18n.t('workout.records.legacy.readOnly'))).toBe(true);
});

it('shows no section when there are no old sets', async () => {
  mockRows = [];
  await mount();
  expect(legacyTitleShown()).toBe(false);
});
