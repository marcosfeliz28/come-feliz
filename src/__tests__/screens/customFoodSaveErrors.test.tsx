/*
 * QA encargo 51 (clics muertos): Crear alimento › «Guardar» with the form empty seemed to do nothing, because «Obligatorio»
 * under Nombre was at the top, out of view. Now the first field in error gets the focus and its message is announced.
 */
import { AccessibilityInfo, Alert, TextInput } from 'react-native';
import { router } from 'expo-router';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CustomFoodScreen from '../../app/custom-food';
import i18n from '../../i18n';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined, blockLeave: () => undefined }) }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn(() => true), dismissTo: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({}),
}));
const mockSaveCustomFood = jest.fn(async () => 7);
jest.mock('../../db/repo', () => ({
  saveCustomFood: (...args: unknown[]) => (mockSaveCustomFood as (...a: unknown[]) => Promise<number>)(...args),
  getCustomFood: jest.fn(),
  deleteCustomFood: jest.fn(),
}));

let root: ReactTestRenderer | null = null;
let announce: jest.SpyInstance;
const focused: string[] = [];

beforeEach(async () => {
  await i18n.changeLanguage('es');
  focused.length = 0;
  mockSaveCustomFood.mockClear();
  announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  await act(async () => {
    root = create(<CustomFoodScreen />);
  });
  for (const n of root!.root.findAllByType(TextInput)) {
    (n.instance as { focus: () => void }).focus = () => focused.push(String(n.props.accessibilityLabel));
  }
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  announce.mockRestore();
});

const field = (label: string) => root!.root.findAllByType(TextInput).find((n) => String(n.props.accessibilityLabel ?? '').startsWith(label))!;
const save = async () => {
  const button = root!.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === i18n.t('common.save') && typeof n.props.onPress === 'function')[0];
  await act(async () => {
    await button.props.onPress();
  });
};

describe('Crear alimento › Guardar with errors', () => {
  it('empty form: Nombre is focused and «Nombre: Obligatorio» is said; nothing is saved', async () => {
    await save();
    expect(mockSaveCustomFood).not.toHaveBeenCalled();
    expect(focused).toEqual([i18n.t('custom.name')]);
    expect(announce).toHaveBeenCalledWith(`${i18n.t('custom.name')}: ${i18n.t('common.required')}`);
  });

  it('with a name, the first wrong number is the one brought up', async () => {
    act(() => field(i18n.t('custom.name')).props.onChangeText('Borrador QA'));
    act(() => field(i18n.t('macros.calories')).props.onChangeText('abc'));
    await save();
    expect(mockSaveCustomFood).not.toHaveBeenCalled();
    expect(focused).toEqual([expect.stringContaining(i18n.t('macros.calories'))]);
    expect(announce).toHaveBeenCalledWith(`${i18n.t('macros.calories')}: ${i18n.t('common.invalidNumber')}`);
  });

  it('a valid food saves without announcing an error', async () => {
    act(() => field(i18n.t('custom.name')).props.onChangeText('Arroz QA'));
    act(() => field(i18n.t('macros.calories')).props.onChangeText('130'));
    act(() => field(i18n.t('macros.carbs')).props.onChangeText('28'));
    act(() => field(i18n.t('macros.protein')).props.onChangeText('2.7'));
    act(() => field(i18n.t('macros.fat')).props.onChangeText('0.3'));
    await save();
    expect(mockSaveCustomFood).toHaveBeenCalledTimes(1);
    expect(announce).not.toHaveBeenCalled();
    expect(focused).toEqual([]);
  });

  it('opened by a link (no history): saves, opens Mis alimentos and says it was saved', async () => {
    (router.canGoBack as jest.Mock).mockReturnValueOnce(false);
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    act(() => field(i18n.t('custom.name')).props.onChangeText('Arroz QA'));
    act(() => field(i18n.t('macros.calories')).props.onChangeText('130'));
    act(() => field(i18n.t('macros.carbs')).props.onChangeText('32'));
    await save();
    expect(mockSaveCustomFood).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith('/my-foods');
    expect(alert).toHaveBeenCalledWith(i18n.t('custom.savedTitle'), i18n.t('custom.savedText', { name: 'Arroz QA' }));
    alert.mockRestore();
  });

  it('with history it goes back as before', async () => {
    act(() => field(i18n.t('custom.name')).props.onChangeText('Arroz QA'));
    act(() => field(i18n.t('macros.calories')).props.onChangeText('130'));
    act(() => field(i18n.t('macros.carbs')).props.onChangeText('32'));
    await save();
    expect(router.back).toHaveBeenCalled();
  });

  it('calories «2,5» with no macros warn about the rounding and save nothing until confirmed', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    act(() => field(i18n.t('custom.name')).props.onChangeText('QA solo calorias'));
    act(() => field(i18n.t('macros.calories')).props.onChangeText('2,5'));
    await save();
    expect(mockSaveCustomFood).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith(i18n.t('custom.kcalRoundingTitle'), i18n.t('custom.kcalRounding', { kcal: '2,5', shown: 3 }), expect.any(Array));
    const buttons = alert.mock.calls[0][2] as { text: string; onPress?: () => void }[];
    await act(async () => {
      buttons.find((b) => b.text === i18n.t('custom.saveAnyway'))!.onPress!();
    });
    expect(mockSaveCustomFood).toHaveBeenCalledTimes(1);
    alert.mockRestore();
  });
});
