/*
 * Fotos de progreso (QA 51): a thumbnail opens the photo full screen (contain) with its date and «Cerrar»; the system back button
 * closes it; arrows and swipe go to the previous / next photo; delete stays on the thumbnails. The photos are private: the viewer
 * is not a React Native Modal (a Modal is another Android window, without the activity's FLAG_SECURE), it lives inside the screen
 * that holds the secure flag.
 */
import { Alert, BackHandler, Image } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import ProgressPhotosScreen from '../../app/progress-photos';
import { ProgressPhotoViewer, swipeStep } from '../../components/ProgressPhotoViewer';
import i18n from '../../i18n';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('expo-image-picker', () => ({}));
jest.mock('expo-sharing', () => ({ isAvailableAsync: async () => true, shareAsync: jest.fn() }));
const mockUseSecureScreen = jest.fn();
jest.mock('../../lib/secureScreen', () => ({ useSecureScreen: () => mockUseSecureScreen() }));
const mockList = jest.fn();
const mockDelete = jest.fn(async (_photo: unknown) => undefined);
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: () => mockList(), addProgressPhoto: jest.fn(), deleteProgressPhoto: (p: unknown) => mockDelete(p) }));

const PHOTOS = [
  { id: 1, date: '2026-11-01', uri: 'file:///p1.jpg' },
  { id: 2, date: '2026-11-15', uri: 'file:///p2.jpg' },
  { id: 3, date: '2026-12-01', uri: 'file:///p3.jpg' },
];
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
let r: ReactTestRenderer;
const flush = () =>
  act(async () => {
    await new Promise((res) => setTimeout(res, 0));
  });
const byLabel = (label: string) => r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === label);
const press = async (label: string) => {
  const target = byLabel(label)[0];
  expect(target).toBeDefined();
  await act(async () => target.props.onPress());
};
const viewer = () => r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'progress-photo-viewer');
const thumbOf = (month: string) => r.root.findAll((n) => typeof n.props.onPress === 'function' && /^Ver la foto del /.test(String(n.props.accessibilityLabel)) && String(n.props.accessibilityLabel).includes(month))[0];
const viewerTexts = () => viewer()[0].findAll((n) => (n.type as unknown) === 'Text').map((n) => textOf(n));

let backHandlers: (() => boolean)[];
beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockList.mockResolvedValue(PHOTOS);
  mockUseSecureScreen.mockClear();
  backHandlers = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_e, h) => {
    backHandlers.push(h as () => boolean);
    return { remove: () => void (backHandlers = backHandlers.filter((x) => x !== h)) };
  });
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await act(async () => {
    r = create(<ProgressPhotosScreen />);
  });
  await flush();
});
afterEach(() => {
  act(() => r.unmount());
  jest.restoreAllMocks();
});

const openLabel = (d: string) => i18n.t('progressPhotos.open', { date: d });

it('the thumbnails are buttons of at least 48 dp and the viewer is closed at first', () => {
  const thumbs = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith(openLabel('').slice(0, 12)));
  expect(thumbs.length).toBeGreaterThanOrEqual(3);
  for (const t of thumbs) {
    const style = typeof t.props.style === 'function' ? t.props.style({ pressed: false }) : t.props.style;
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
  }
  expect(viewer()).toHaveLength(0);
});

it('a tap opens the photo large (contain) with its date and Cerrar; Cerrar and the back button close it', async () => {
  const label = thumbOf('diciembre').props.accessibilityLabel as string;
  await press(label);
  expect(viewer()).toHaveLength(1);
  const image = viewer()[0].findByType(Image);
  expect(image.props.resizeMode).toBe('contain');
  expect(image.props.source.uri).toBe('file:///p3.jpg');
  expect(viewerTexts().some((x) => x.toLowerCase().includes('diciembre'))).toBe(true);
  expect(viewerTexts()).toContain(i18n.t('common.close'));
  // The same window as the screen that holds FLAG_SECURE: no Modal.
  expect(r.root.findAll((n) => (n.type as unknown) === 'Modal')).toHaveLength(0);
  expect(mockUseSecureScreen).toHaveBeenCalled();
  // Android's back closes it (the last listener wins) and does not leave the screen.
  expect(backHandlers.length).toBeGreaterThan(0);
  await act(async () => void expect(backHandlers[backHandlers.length - 1]()).toBe(true));
  expect(viewer()).toHaveLength(0);
  await press(label);
  await press(i18n.t('common.close'));
  expect(viewer()).toHaveLength(0);
});

it('the arrows go to the previous and next photo and stop at the ends; delete stays on the thumbnails', async () => {
  await act(async () => thumbOf('diciembre').props.onPress()); // the newest is p3
  const uri = () => viewer()[0].findByType(Image).props.source.uri;
  expect(uri()).toBe('file:///p3.jpg');
  expect(viewerTexts()).toContain(i18n.t('progressPhotos.viewer.position', { n: 1, total: 3 }));
  const prev = () => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('progressPhotos.viewer.previous') && typeof n.props.onPress === 'function')[0];
  const next = () => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('progressPhotos.viewer.next') && typeof n.props.onPress === 'function')[0];
  expect(prev().props.disabled).toBe(true);
  await act(async () => next().props.onPress());
  expect(uri()).toBe('file:///p2.jpg');
  await act(async () => next().props.onPress());
  expect(uri()).toBe('file:///p1.jpg');
  expect(next().props.disabled).toBe(true);
  await act(async () => prev().props.onPress());
  expect(uri()).toBe('file:///p2.jpg');
  // Delete is not in the viewer: it is still on each thumbnail, and asks first.
  expect(viewer()[0].findAll((n) => String(n.props.accessibilityLabel).startsWith(i18n.t('progressPhotos.delete', { date: '' }).slice(0, 10)))).toHaveLength(0);
  const del = r.root.findAll((n) => typeof n.props.onPress === 'function' && String(n.props.accessibilityLabel).startsWith(i18n.t('progressPhotos.delete', { date: '' }).slice(0, 10)));
  expect(del.length).toBe(3);
  await act(async () => del[0].props.onPress());
  expect(Alert.alert).toHaveBeenCalledWith(i18n.t('progressPhotos.deleteConfirm'), undefined, expect.any(Array));
});

it('the arrow buttons are 48 dp targets and the viewer is an accessibility modal that hides the screen beneath', async () => {
  await act(async () => thumbOf('diciembre').props.onPress());
  expect(viewer()[0].props.accessibilityViewIsModal).toBe(true);
  for (const label of [i18n.t('progressPhotos.viewer.next'), i18n.t('common.close')]) {
    const btn = viewer()[0].findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
    const style = typeof btn.props.style === 'function' ? btn.props.style({ pressed: false }) : btn.props.style;
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
    expect(style.minWidth).toBeGreaterThanOrEqual(48);
  }
  expect(r.root.findAll((n) => n.props.importantForAccessibility === 'no-hide-descendants').length).toBeGreaterThan(0);
  expect(r.root.findAll((n) => n.props.accessibilityElementsHidden === true).length).toBeGreaterThan(0);
  // The close button says where it goes, and the viewer itself stays reachable.
  expect(viewer()[0].props.importantForAccessibility).toBe('yes');
  const close = viewer()[0].findAll((n) => n.props.accessibilityLabel === i18n.t('common.close') && typeof n.props.onPress === 'function')[0];
  expect(close.props.accessibilityRole).toBe('button');
  expect(close.props.accessibilityHint).toBe(i18n.t('progressPhotos.viewer.closeHint'));
});

it('English labels', async () => {
  await i18n.changeLanguage('en');
  await act(async () => {
    r.update(<ProgressPhotosScreen />);
  });
  await flush();
  const open = r.root.findAll((n) => typeof n.props.onPress === 'function' && /^View the photo of/.test(String(n.props.accessibilityLabel)));
  expect(open.length).toBeGreaterThanOrEqual(3);
  await act(async () => open[0].props.onPress());
  expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Next photo').length).toBeGreaterThan(0);
  expect(viewerTexts()).toContain('Close');
});

describe('swipeStep', () => {
  it('a long sideways drag changes photo; short or mostly vertical ones do not', () => {
    expect(swipeStep(-120, 10)).toBe(1);
    expect(swipeStep(120, -10)).toBe(-1);
    expect(swipeStep(-20, 0)).toBe(0);
    expect(swipeStep(-80, 90)).toBe(0);
  });
});

it('the viewer alone shows nothing for a photo that no longer exists', () => {
  const t = create(<ProgressPhotoViewer photos={[]} index={0} onIndexChange={() => undefined} onClose={() => undefined} />);
  expect(t.toJSON()).toBeNull();
  t.unmount();
});
