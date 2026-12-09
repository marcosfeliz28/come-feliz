/*
 * QA 55 (B): each row of Recordatorios is one switch for screen readers: name, time and state together, a tap on the row
 * toggles it, the native Switch inside is hidden, and the edit-time button stays a separate control (48 dp).
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Switch } from 'react-native';

import i18n from '../../i18n';
import RemindersScreen from '../../app/reminders';
import { DEFAULT_REMINDERS, useApp, type ReminderSettings } from '../../store/app';

jest.setTimeout(30000);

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
  applyReminders: async () => undefined,
  deviceTimeZone: () => 'America/Santo_Domingo',
  ensurePermission: async () => true,
  loadPlannedInfo: async () => null,
  notificationAccess: async () => 'granted',
  reminderTexts: () => ({}),
}));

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
  await act(async () => { r = create(<RemindersScreen />); });
  await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
});
afterEach(() => act(() => r.unmount()));

it('the row is one switch with name, time and state; the native switch is hidden; the edit button is apart', async () => {
  const rows = r.root.findAll((n) => n.props.accessibilityRole === 'switch' && typeof n.props.onPress === 'function');
  expect(rows.length).toBeGreaterThan(3);
  const lunch = rows.find((n) => String(n.props.accessibilityLabel).includes(i18n.t('meals.lunch')))!;
  expect(lunch.props.accessibilityLabel).toMatch(/\d:\d\d/);
  const before = !!lunch.props.accessibilityState.checked;
  await act(async () => { lunch.props.onPress(); });
  expect(saved.at(-1)?.lunch.enabled).toBe(!before);
  // The visible Switch is hidden from the accessibility tree.
  for (const sw of r.root.findAllByType(Switch)) expect(sw.props.accessible).toBe(false);
  // The edit button is still reachable by itself.
  const edit = r.root.findAll((n) => n.props.accessibilityRole === 'button' && String(n.props.accessibilityLabel).includes(i18n.t('meals.lunch')));
  expect(edit.length).toBeGreaterThan(0);
});
