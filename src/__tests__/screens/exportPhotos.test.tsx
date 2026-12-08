/*
 * L3-12: «Guardar todas» las fotos de progreso, con vista previa. Android: every photo is copied into the folder the person
 * picks, with the date in the name; nothing in the app is deleted. Free: no purchase is looked at.
 */
import { Alert, Image, Platform } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import ExportDataScreen from '../../app/export-data';
import { Button } from '../../components/ui';
import i18n from '../../i18n';

const mockWritten: { name: string; bytes: Uint8Array }[] = [];
const mockPick = jest.fn(async () => ({
  createFile: (name: string) => ({ write: (bytes: Uint8Array) => void mockWritten.push({ name, bytes }) }),
}));
jest.mock('expo-file-system', () => ({
  Directory: { pickDirectoryAsync: () => mockPick() },
  File: function File(this: { bytesSync: () => Uint8Array }, uri: string) {
    this.bytesSync = () => new Uint8Array([uri.length]);
  },
}));
jest.mock('../../lib/progressPhotos', () => ({
  listProgressPhotos: async () => [
    { id: 1, date: '2026-11-01', uri: 'file:///progreso/1.jpg' },
    { id: 2, date: '2026-12-01', uri: 'file:///progreso/22.jpg' },
  ],
}));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { router: { push: jest.fn() }, Stack: { Screen: () => null }, useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]) };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

let r: ReactTestRenderer;
afterEach(() => act(() => r.unmount()));

it('previews every photo, then copies them all into the picked folder (Android)', async () => {
  const os = Platform.OS;
  Object.defineProperty(Platform, 'OS', { get: () => 'android', configurable: true });
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  try {
    await i18n.changeLanguage('es');
    await act(async () => {
      r = create(<ExportDataScreen />);
    });
    expect(r.root.findAllByType(Image)).toHaveLength(2);
    const save = r.root.findAllByType(Button).find((b) => b.props.title === i18n.t('exportData.photos.saveAll', { count: 2 }))!;
    await act(async () => save.props.onPress());
    expect(mockPick).toHaveBeenCalledTimes(1);
    expect(mockWritten.map((w) => w.name)).toEqual(['comefeliz-progreso-2026-11-01-1', 'comefeliz-progreso-2026-12-01-2']);
    expect(alert).toHaveBeenCalledWith(i18n.t('exportData.photos.savedTitle'), i18n.t('exportData.photos.saved', { count: 2 }));
  } finally {
    Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
    alert.mockRestore();
  }
});
