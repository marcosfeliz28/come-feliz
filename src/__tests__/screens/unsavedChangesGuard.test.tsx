/*
 * QA encargo 51, punto 3: Atrás descartaba sin preguntar lo escrito en la bienvenida, Crear alimento y Editar rutina.
 * The guard (src/components/useUnsavedChangesGuard.ts) holds the screen only while the form is dirty and asks
 * «¿Salir sin guardar?» with «Seguir editando» / «Salir». Here React Navigation's usePreventRemove is replaced by a probe
 * that records whether the screen is held and lets a test «press Back» (the callback the navigator calls).
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Alert, type AlertButton } from 'react-native';

import CustomFoodScreen from '../../app/custom-food';
import { Field } from '../../components/ui';
import { useUnsavedChangesGuard } from '../../components/useUnsavedChangesGuard';
import i18n from '../../i18n';
import { formSnapshot, isFormDirty, onboardingDraft, routineDraftSnapshot, shouldConfirmLeave } from '../../lib/unsavedChanges';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

type PreventCallback = (e: { data: { action: { type: string } } }) => void;
const mockProbe: { prevent: boolean; callback: PreventCallback | null } = { prevent: false, callback: null };
const mockDispatch = jest.fn();
jest.mock('expo-router/react-navigation', () => ({
  useNavigation: () => ({ dispatch: mockDispatch }),
  usePreventRemove: (prevent: boolean, callback: PreventCallback) => {
    mockProbe.prevent = prevent;
    mockProbe.callback = callback;
  },
}));
const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  router: { back: () => mockBack(), replace: jest.fn(), canGoBack: () => true, dismissTo: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({}),
}));
const mockSaveCustomFood = jest.fn(async () => 7);
jest.mock('../../db/repo', () => ({
  saveCustomFood: (...args: unknown[]) => (mockSaveCustomFood as (...a: unknown[]) => Promise<number>)(...args),
  getCustomFood: jest.fn(),
  deleteCustomFood: jest.fn(),
}));

const BACK = { type: 'GO_BACK' };
const pressBack = () => act(async () => { mockProbe.callback?.({ data: { action: BACK } }); });
let alertSpy: jest.SpyInstance;
let view: ReactTestRenderer | undefined;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockProbe.prevent = false;
  mockProbe.callback = null;
  mockDispatch.mockClear();
  mockBack.mockClear();
  mockSaveCustomFood.mockClear();
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});
afterEach(async () => {
  await act(async () => { view?.unmount(); });
  view = undefined;
  jest.restoreAllMocks();
});

const lastButtons = () => (alertSpy.mock.calls.at(-1)?.[2] ?? []) as AlertButton[];

describe('dirty forms (pure)', () => {
  it('compares with the baseline whatever the key order; a baseline still being read is never dirty', () => {
    const base = formSnapshot({ a: '1', b: '' });
    expect(isFormDirty(base, { b: '', a: '1' })).toBe(false);
    expect(isFormDirty(base, { a: '1', b: 'x' })).toBe(true);
    expect(isFormDirty(null, { a: 'typed' })).toBe(false);
  });

  it('asks only for a dirty form that is not already leaving', () => {
    expect(shouldConfirmLeave(true, false)).toBe(true);
    expect(shouldConfirmLeave(false, false)).toBe(false);
    expect(shouldConfirmLeave(true, true)).toBe(false);
  });

  it('a routine ignores its list keys, but a new name or other numbers count', () => {
    const items = [{ key: 'k1', exercise: 'squat', setsText: '3', valueText: '10', timed: false }];
    const base = formSnapshot(routineDraftSnapshot('Piernas QA', items));
    expect(isFormDirty(base, routineDraftSnapshot('Piernas QA', [{ ...items[0], key: 'k2' }]))).toBe(false);
    expect(isFormDirty(base, routineDraftSnapshot('Piernas QA EDIT', items))).toBe(true);
    expect(isFormDirty(base, routineDraftSnapshot('Piernas QA', [{ ...items[0], setsText: '4' }]))).toBe(true);
  });

  it('the welcome counts the 18+ confirmation as well as the values', () => {
    const base = formSnapshot(onboardingDraft({ name: '' }, false));
    expect(isFormDirty(base, onboardingDraft({ name: '' }, true))).toBe(true);
    expect(isFormDirty(base, onboardingDraft({ name: 'Ana' }, false))).toBe(true);
  });
});

describe('the guard', () => {
  function Probe({ dirty, onApi }: { dirty: boolean; onApi?: (api: ReturnType<typeof useUnsavedChangesGuard>) => void }) {
    const api = useUnsavedChangesGuard(dirty);
    onApi?.(api);
    return null;
  }

  it('does not hold a clean form', async () => {
    await act(async () => { view = create(<Probe dirty={false} />); });
    expect(mockProbe.prevent).toBe(false);
  });

  it('asks «¿Salir sin guardar?»; «Seguir editando» stays, «Salir» completes the same navigation', async () => {
    await act(async () => { view = create(<Probe dirty />); });
    expect(mockProbe.prevent).toBe(true);
    await pressBack();
    expect(alertSpy).toHaveBeenCalledWith('¿Salir sin guardar?', 'Perderás lo que escribiste.', expect.any(Array));
    const [keep, leave] = lastButtons();
    expect(keep).toMatchObject({ text: 'Seguir editando', style: 'cancel' });
    expect(keep.onPress).toBeUndefined();
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(leave.text).toBe('Salir');
    await act(async () => { leave.onPress?.(); });
    expect(mockDispatch).toHaveBeenCalledWith(BACK);
  });

  it('after allowLeave (saved) it lets the navigation through without asking; blockLeave asks again', async () => {
    let api: ReturnType<typeof useUnsavedChangesGuard> | undefined;
    await act(async () => { view = create(<Probe dirty onApi={(a) => { api = a; }} />); });
    api!.allowLeave();
    await pressBack();
    expect(alertSpy).not.toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalledWith(BACK);
    api!.blockLeave();
    await pressBack();
    expect(alertSpy).toHaveBeenCalledTimes(1);
  });
});

describe('Crear alimento', () => {
  const type = async (index: number, text: string) => {
    await act(async () => { view!.root.findAllByType(Field)[index].props.onChangeText(text); });
  };

  it('is held only once something is typed, and typing it back to empty releases it', async () => {
    await act(async () => { view = create(<CustomFoodScreen />); });
    expect(mockProbe.prevent).toBe(false);
    await type(0, 'Borrador QA');
    expect(mockProbe.prevent).toBe(true);
    await pressBack();
    expect(alertSpy).toHaveBeenCalledWith('¿Salir sin guardar?', 'Perderás lo que escribiste.', expect.any(Array));
    await type(0, '');
    expect(mockProbe.prevent).toBe(false);
  });

  it('saving leaves without asking', async () => {
    await act(async () => { view = create(<CustomFoodScreen />); });
    await type(0, 'Arepa QA');
    // 120 kcal from 30 g of protein: no «calories far from 4-4-9» question in between.
    await type(5, '120');
    await type(6, '30');
    const save = view!.root.findAll((n) => n.props.title === 'Guardar' && typeof n.props.onPress === 'function')[0];
    await act(async () => { await save.props.onPress(); });
    expect(mockSaveCustomFood).toHaveBeenCalledTimes(1);
    expect(mockBack).toHaveBeenCalledTimes(1);
    // The navigator asks the screen before removing it: no question after a save.
    await pressBack();
    expect(alertSpy).not.toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalledWith(BACK);
  });
});
