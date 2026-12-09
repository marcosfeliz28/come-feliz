/*
 * The switch «Mensajes diarios del reto» on the reminders screen (owner request, 8 Dec 2026): next to the other reminders,
 * on by default, saved and planned again when turned off or on; turning it on asks for permission only like the other
 * switches of this screen already do.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import RemindersScreen from '../../app/reminders';
import { bothThemes } from '../../testSupport/themeOutline';
import { DEFAULT_REMINDERS, useApp, type ReminderSettings } from '../../store/app';

jest.setTimeout(30000);

const mockApply = jest.fn(async (..._a: unknown[]) => undefined);
const mockEnsure = jest.fn(async () => true);
const mockAccess = { value: 'granted' as string };
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (fn: () => void) => mockReact.useEffect(fn, [fn]),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../lib/notifications', () => ({
  applyReminders: (...a: unknown[]) => mockApply(...a),
  deviceTimeZone: () => 'America/Santo_Domingo',
  ensurePermission: () => mockEnsure(),
  loadPlannedInfo: async () => null,
  notificationAccess: async () => mockAccess.value,
  reminderTexts: () => ({}),
}));

const flush = () => act(async () => { await new Promise((res) => setTimeout(res, 0)); });
let r: ReactTestRenderer;
const saved: ReminderSettings[] = [];

beforeEach(async () => {
  await i18n.changeLanguage('es');
  saved.length = 0;
  useApp.setState({
    reminders: DEFAULT_REMINDERS,
    setReminders: async (next: ReminderSettings) => {
      saved.push(next);
      useApp.setState({ reminders: next });
    },
  } as never);
});
afterEach(() => {
  act(() => r.unmount());
  jest.clearAllMocks();
});

// QA 55: the row itself is the switch (role «switch», checked state); the native Switch inside is hidden from screen readers.
const rowSwitch = () => r.root.findAll((n) => n.props.accessibilityRole === 'switch' && typeof n.props.onPress === 'function' && String(n.props.accessibilityLabel).startsWith('Mensajes diarios del reto'))[0]!;
const retoSwitch = () => {
  const row = rowSwitch();
  return { props: { value: !!row.props.accessibilityState.checked, onValueChange: (on: boolean) => (on === !!row.props.accessibilityState.checked ? undefined : row.props.onPress()) } };
};

it('shows the switch on by default, at 8:00, and turning it off saves and plans again without asking', async () => {
  mockAccess.value = 'granted';
  await act(async () => { r = create(<RemindersScreen />); });
  await flush();
  const text = JSON.stringify(r.toJSON());
  expect(text).toContain('Mensajes diarios del reto');
  expect(text).toContain('8:00');
  expect(retoSwitch().props.value).toBe(true);
  await act(async () => { retoSwitch().props.onValueChange(false); });
  await flush();
  expect(saved.at(-1)?.retoTips).toBe(false);
  expect(mockApply).toHaveBeenCalledWith(expect.objectContaining({ retoTips: false }), expect.anything());
  expect(mockEnsure).not.toHaveBeenCalled();
  expect(retoSwitch().props.value).toBe(false);
});

it('turning it on without permission asks the way this screen already does, then plans', async () => {
  mockAccess.value = 'undetermined';
  useApp.setState({ reminders: { ...DEFAULT_REMINDERS, retoTips: false } });
  await act(async () => { r = create(<RemindersScreen />); });
  await flush();
  await act(async () => { retoSwitch().props.onValueChange(true); });
  await flush();
  expect(saved.at(-1)?.retoTips).toBe(true);
  expect(mockEnsure).toHaveBeenCalledTimes(1);
  expect(mockApply).toHaveBeenCalledWith(expect.objectContaining({ retoTips: true }), expect.anything());
});

it('light and dark show the same texts, switches and buttons (editorial sub-screen, UI audit of 8 Dec 2026)', async () => {
  const { light, dark } = await bothThemes(() => <RemindersScreen />);
  expect(light.texts).toContain(i18n.t('reminders.title'));
  expect(light.controls[0]).toBe(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});
