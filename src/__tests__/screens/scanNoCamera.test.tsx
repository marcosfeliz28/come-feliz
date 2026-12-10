/*
 * QA encargo 51: Escanear código without the camera permission only offered «Permitir cámara». Now it also offers typing
 * the code (Crear alimento has the field) and searching by name, keeping the meal and the day.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import ScanScreen from '../../app/scan';
import i18n from '../../i18n';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: false, canAskAgain: false }, jest.fn()],
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: jest.fn(() => true) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ meal: 'lunch', date: '2026-12-08' }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 30, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../../db/repo', () => ({ findCustomFoodByBarcode: jest.fn(), getCachedFood: jest.fn() }));

const mockRouter = (jest.requireMock('expo-router') as { router: Record<string, jest.Mock> }).router;
let root: ReactTestRenderer | null = null;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  act(() => {
    root = create(<ScanScreen />);
  });
});
afterEach(() => act(() => root?.unmount()));

const press = (label: string) => {
  const b = root!.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
  if (!b) throw new Error(`no button «${label}»`);
  act(() => b.props.onPress());
};

describe('Escanear sin permiso de cámara', () => {
  it('«Escribir el código» opens Crear alimento for the same meal and day', () => {
    press(i18n.t('scan.typeCode'));
    expect(mockRouter.replace).toHaveBeenLastCalledWith({ pathname: '/custom-food', params: { meal: 'lunch', date: '2026-12-08', mode: undefined } });
  });

  it('«Buscar por nombre» opens the search for the same meal and day', () => {
    press(i18n.t('scan.webSearch'));
    expect(mockRouter.replace).toHaveBeenLastCalledWith({ pathname: '/add', params: { meal: 'lunch', date: '2026-12-08', mode: undefined } });
  });

  // QA 59 N1: the stack's old bar is hidden on this screen, so «Atrás» floats over it (48 dp, below the status bar).
  it('«Atrás» goes back, or home when there is no history, and is 48 dp below the status bar', () => {
    press(i18n.t('common.back'));
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    mockRouter.canGoBack!.mockReturnValueOnce(false);
    press(i18n.t('common.back'));
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/');
    const b = root!.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === i18n.t('common.back'))[0]!;
    const style = typeof b.props.style === 'function' ? b.props.style({ pressed: false }) : b.props.style;
    expect(style).toMatchObject({ position: 'absolute', minHeight: 48, minWidth: 48 });
    expect(style.top).toBeGreaterThanOrEqual(30);
  });
});
