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
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ meal: 'lunch', date: '2026-12-08' }),
}));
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
});
