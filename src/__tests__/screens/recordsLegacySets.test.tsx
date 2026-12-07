import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Records from '../../app/records';
import { Button, EmptyState, SectionTitle, Segmented, Small } from '../../components/ui';
import type { WorkoutSet } from '../../db/repo';
import i18n from '../../i18n';

/*
 * «Series de antes en este teléfono» in «Mis récords»: sets with no owner or under another id of this phone are shown
 * apart and read-only, are not counted in the records, and are added to the profile only after an explicit
 * confirmation («Solo si son tuyas») that can be undone. The profile's sets are read with one query, and sets of an
 * exercise no longer in the catalog stay visible under their raw id.
 */
const OWNER = 'fixture-a';
const EARLIER_ID = 'fixture-earlier';
let mockCanAdopt = true;
let mockRows: WorkoutSet[] = [];
const legacyRow = (id: number, date: string, kg: number): WorkoutSet =>
  ({ id, ownerAppUserId: null, exercise: 'squat', date, setNo: 1, kg, reps: 8, seconds: null, source: 'free', createdAt: id });
let mockPrevious = new Map<number, string | null>();
const mockAdopt = jest.fn(async (ids: readonly number[], owner: string) => {
  const changed = mockRows.filter((row) => ids.includes(row.id) && row.ownerAppUserId !== owner);
  changed.forEach((row) => { mockPrevious.set(row.id, row.ownerAppUserId); row.ownerAppUserId = owner; });
  return changed.map((row) => row.id);
});
const mockUndo = jest.fn(async (owner: string) => {
  const back = mockRows.filter((row) => row.ownerAppUserId === owner && mockPrevious.has(row.id));
  back.forEach((row) => { row.ownerAppUserId = mockPrevious.get(row.id) ?? null; });
  mockPrevious = new Map();
  return back.length;
});
const mockOwnQuery = jest.fn(async (owner: string) => mockRows.filter((row) => row.ownerAppUserId === owner).map((row) => ({ ...row })));

jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => OWNER,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
}));
jest.mock('../../db/repo', () => ({
  listOwnWorkoutSets: (owner: string) => mockOwnQuery(owner),
  listWorkoutSetsNotOwnedBy: async (owner: string | null) => mockRows.filter((row) => owner === null || row.ownerAppUserId !== owner).map((row) => ({ ...row })),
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
  mockPrevious = new Map();
  mockAdopt.mockClear();
  mockUndo.mockClear();
  mockOwnQuery.mockClear();
});
afterEach(async () => {
  await act(async () => { screen?.unmount(); });
  screen = undefined;
});

const ADOPT = 'Son mías: añadirlas a mi perfil';
const mount = async () => act(async () => { screen = create(<Records />); });
const buttons = (title: string) => screen!.root.findAllByType(Button).filter((x) => x.props.title === title);
const press = async (title: string) => act(async () => { await buttons(title)[0].props.onPress(); });
const legacyTitleShown = () => screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Series de antes en este teléfono');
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
  await press('Ver series de antes');
  expect(text()).toMatch(/60[.,]5 kg/);
  expect(buttons('Editar serie')).toHaveLength(0);
  expect(buttons('Eliminar serie')).toHaveLength(0);

  const adopt = buttons(ADOPT)[0];
  expect(adopt.props.accessibilityLabel).toBe('Añadir a mi perfil las 3 series de antes de este teléfono');
  await press(ADOPT);
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(text()).toContain('Solo si son tuyas: se añadirán 3 series a tu perfil.');
  // Cancelling changes nothing.
  await press(i18n.t('common.cancel'));
  expect(mockAdopt).not.toHaveBeenCalled();
  await press(ADOPT);
  expect(buttons('Sí, son mías')[0].props.accessibilityLabel).toBe('Sí, son mías: añadir 3 series a mi perfil');
  await press('Sí, son mías');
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
  expect(text()).toContain('3 series volvieron a «Series de antes en este teléfono».');
  expect(buttons('Editar serie')).toHaveLength(0);
  expect(buttons('Deshacer')).toHaveLength(0);
});

it('keeps old sets read-only, with no adoption button, when there is no verified active profile (en)', async () => {
  await i18n.changeLanguage('en');
  mockCanAdopt = false;
  await mount();
  expect(screen!.root.findAllByType(SectionTitle).some((x) => x.props.children === 'Earlier sets on this phone')).toBe(true);
  expect(buttons('They’re mine: add them to my profile')).toHaveLength(0);
  expect(screen!.root.findAllByType(Small).some((x) => x.props.children === i18n.t('workout.records.legacy.readOnly'))).toBe(true);
});

it('checks the active profile again right before adding and writes nothing if it no longer holds', async () => {
  await mount();
  await press(ADOPT);
  mockCanAdopt = false;
  await press('Sí, son mías');
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(buttons(ADOPT)).toHaveLength(0);
  expect(screen!.root.findAllByType(Small).some((x) => x.props.children === i18n.t('workout.records.legacy.readOnly'))).toBe(true);
});

it('shows no section when there are no old sets', async () => {
  mockRows = [];
  await mount();
  expect(legacyTitleShown()).toBe(false);
});

it('shows the sets of another id of this phone apart, adopts them with the same consent, and undo gives them back', async () => {
  mockRows = [legacyRow(1, '2026-10-01', 60.5), { ...legacyRow(2, '2026-10-02', 70), ownerAppUserId: EARLIER_ID }];
  await mount();
  expect(legacyTitleShown()).toBe(true);
  expect(text()).toContain('2 series');
  expect(recordCards()).toHaveLength(0);
  await press(ADOPT);
  expect(text()).toContain('Solo si son tuyas: se añadirán 2 series a tu perfil.');
  await press('Sí, son mías');
  expect(mockAdopt).toHaveBeenCalledWith([1, 2], OWNER);
  expect(recordCards()).toEqual([expect.stringContaining('Mejor peso: 70 kg')]);
  await press('Deshacer');
  expect(mockRows.map((row) => row.ownerAppUserId)).toEqual([null, EARLIER_ID]);
  expect(legacyTitleShown()).toBe(true);
});

it('reads the profile\'s sets with one query and keeps sets of an exercise no longer in the catalog visible after adoption', async () => {
  mockRows = [legacyRow(1, '2026-10-01', 60.5), { ...legacyRow(2, '2026-10-02', 30), exercise: 'retired-exercise-id' }];
  await mount();
  await press(ADOPT);
  await press('Sí, son mías');
  expect(mockAdopt).toHaveBeenCalledWith([1, 2], OWNER);
  expect(mockOwnQuery).toHaveBeenCalledTimes(2);
  expect(mockOwnQuery).toHaveBeenCalledWith(OWNER);
  // Both groups are there: the catalog exercise and the raw id with its notice.
  expect(recordCards()).toEqual([expect.stringContaining('Mejor peso: 60')]);
  const unknown = screen!.root.findAll((x) => typeof x.props.accessibilityLabel === 'string' && x.props.accessibilityLabel.startsWith('retired-exercise-id.'));
  expect(unknown.length).toBeGreaterThan(0);
  expect(unknown[0].props.accessibilityLabel).toContain('Mejor peso: 30 kg');
  expect(unknown[0].props.accessibilityLabel).toContain(i18n.t('workout.records.unknownExercise'));
  await showDates();
  expect(text()).toContain('retired-exercise-id');
});
