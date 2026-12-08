import { Share, StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import MySupplementsScreen from '../../app/my-supplements';
import { supplementById } from '../../lib/supplementCatalog';

const mockPush = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true, replace: (...a: unknown[]) => mockReplace(...a) },
  Stack: { Screen: () => null },
  useFocusEffect: () => undefined,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockEnsure = jest.fn(async () => true);
jest.mock('../../lib/notifications', () => ({ ensurePermission: () => mockEnsure() }));
const mockSetTaking = jest.fn();
const mockSetReminder = jest.fn();
let mockState: unknown;
jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: mockState, reload: async () => undefined, setTaking: mockSetTaking, setReminder: mockSetReminder }),
}));

let r: ReactTestRenderer;
const render = (state: unknown) => {
  mockState = state;
  act(() => {
    r = create(<MySupplementsScreen />);
  });
};
afterEach(() => act(() => r.unmount()));
beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => jest.clearAllMocks());

const plain = (v: unknown) => (typeof v === 'string' ? v.replace(/ /g, ' ') : v);
const has = (text: string) => r.root.findAll((n) => n.children.some((ch) => plain(ch) === text)).length > 0;
const byId = (id: string) => r.root.findAll((n) => n.props.testID === id);
const off = { enabled: false, hour: 9, minute: 0 };

test('empty list: says how to add one and goes to the catalog', () => {
  render({ ids: [], reminder: off });
  expect(has(i18n.t('supplements.mine.empty'))).toBe(true);
  expect(byId('my-supplement-row')).toHaveLength(0);
  expect(r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.mine.share'))).toHaveLength(0);
  act(() => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.mine.seeCatalog') && typeof n.props.onPress === 'function')[0].props.onPress());
  expect(mockReplace).toHaveBeenCalledWith('/supplements');
});

test('without a profile on the phone it says the list is not available', () => {
  render('unavailable');
  expect(has(i18n.t('supplements.mine.unavailable'))).toBe(true);
  expect(byId('my-supplements-reminder-switch')).toHaveLength(0);
});

test('lists the marked entries, removes one, and shows only the cautions and interactions each entry already carries', () => {
  render({ ids: ['creatine', 'no-such-entry', 'vitamin-d'], reminder: off });
  expect(byId('my-supplement-row').filter((n) => typeof n.type === 'string')).toHaveLength(2);
  const blocks = byId('my-supplement-cautions').filter((n) => typeof n.type === 'string');
  expect(blocks).toHaveLength(2);
  for (const id of ['creatine', 'vitamin-d']) {
    const s = supplementById(id)!;
    for (const line of s.cautions.es) expect(has(line)).toBe(true);
    for (const line of s.interactions?.es ?? []) expect(has(line)).toBe(true);
  }
  expect(has(i18n.t('supplements.mine.interactionsNote'))).toBe(true);
  expect(i18n.t('supplements.mine.interactionsNote')).toContain('no compara tus suplementos entre sí');
  const remove = r.root.findAll((n) => n.props.testID === 'my-supplement-remove' && typeof n.props.onPress === 'function');
  expect(remove).toHaveLength(2);
  expect(StyleSheet.flatten(remove[0].props.style({ pressed: false })).minHeight).toBeGreaterThanOrEqual(48);
  act(() => remove[0].props.onPress());
  expect(mockSetTaking).toHaveBeenCalledWith('creatine', false);
  expect(has(i18n.t('supplements.coachLine'))).toBe(true);
  expect(has(i18n.t('supplements.mine.localOnly'))).toBe(true);
});

test('the reminder: asks for permission when turned on, steps by 15 minutes around midnight, and explains the quiet hours', async () => {
  render({ ids: ['creatine'], reminder: off });
  expect(byId('my-supplements-reminder-time')).toHaveLength(0);
  const sw = byId('my-supplements-reminder-switch').filter((n) => typeof n.props.onValueChange === 'function')[0];
  await act(async () => sw.props.onValueChange(true));
  expect(mockEnsure).toHaveBeenCalled();
  expect(mockSetReminder).toHaveBeenCalledWith({ enabled: true, hour: 9, minute: 0 });

  act(() => r.unmount());
  render({ ids: ['creatine'], reminder: { enabled: true, hour: 23, minute: 50 } });
  expect(has(i18n.t('supplements.mine.reminderQuiet'))).toBe(true);
  const later = r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.mine.reminderLater') && typeof n.props.onPress === 'function')[0];
  expect(StyleSheet.flatten(later.props.style({ pressed: false })).minHeight).toBeGreaterThanOrEqual(48);
  act(() => later.props.onPress());
  expect(mockSetReminder).toHaveBeenLastCalledWith({ enabled: true, hour: 0, minute: 5 });
  const earlier = r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.mine.reminderEarlier') && typeof n.props.onPress === 'function')[0];
  act(() => earlier.props.onPress());
  expect(mockSetReminder).toHaveBeenLastCalledWith({ enabled: true, hour: 23, minute: 35 });
});

test('a refused permission is said, and the choice is still saved', async () => {
  mockEnsure.mockResolvedValueOnce(false);
  render({ ids: ['creatine'], reminder: off });
  await act(async () => byId('my-supplements-reminder-switch').filter((n) => typeof n.props.onValueChange === 'function')[0].props.onValueChange(true));
  expect(mockSetReminder).toHaveBeenCalledWith({ enabled: true, hour: 9, minute: 0 });
  act(() => r.unmount());
  render({ ids: [], reminder: { enabled: true, hour: 9, minute: 0 } });
  expect(has(i18n.t('supplements.mine.reminderNeedsOne'))).toBe(true);
});

test('«Compartir con tu médico» sends the names, the date and the notice through the share sheet (no amounts)', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as never);
  render({ ids: ['creatine', 'vitamin-d'], reminder: off });
  const btn = r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.mine.share') && typeof n.props.onPress === 'function')[0];
  await act(async () => btn.props.onPress());
  expect(share).toHaveBeenCalledTimes(1);
  const message = (share.mock.calls[0]![0] as { message: string }).message;
  expect(message).toContain(i18n.t('supplements.mine.shareTitle'));
  expect(message).toContain(`• ${supplementById('creatine')!.name.es}`);
  expect(message).toContain(`• ${supplementById('vitamin-d')!.name.es}`);
  expect(message).toContain(i18n.t('supplements.notice'));
  expect(message).toMatch(/\d{4}-\d{2}-\d{2}/);
  expect(message).not.toMatch(/\d+\s?(mg|mcg|g|UI)\b/);
  share.mockRestore();
});

test('point 32: the pregnancy block of a marked entry shows for a woman and is left out for a man', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useApp } = require('../../store/app') as typeof import('../../store/app');
  const text = supplementById('caffeine-anhydrous')!.pregnancy!.text.es;
  act(() => useApp.setState({ profile: { sex: 'female' } as never }));
  render({ ids: ['caffeine-anhydrous'], reminder: off });
  expect(has(text)).toBe(true);
  act(() => r.unmount());
  act(() => useApp.setState({ profile: { sex: 'male' } as never }));
  render({ ids: ['caffeine-anhydrous'], reminder: off });
  expect(has(text)).toBe(false);
  act(() => useApp.setState({ profile: null }));
});

test('a risk-flagged item kept from an older list: shown with its warning, no reminder for it, and it can be removed', () => {
  render({ ids: ['dmaa', 'creatine'], reminder: { enabled: true, hour: 9, minute: 0 } });
  expect(byId('my-supplement-row').filter((n) => typeof n.type === 'string')).toHaveLength(2);
  const warn = byId('my-supplement-risk').filter((n) => typeof n.type === 'string');
  expect(warn).toHaveLength(1);
  expect(has(`${i18n.t('supplements.risk.banned.label')}. ${i18n.t('supplements.mine.blockedInList')}`)).toBe(true);
  // An ordinary item is there: the reminder has something to remind.
  expect(has(i18n.t('supplements.mine.reminderNeedsOne'))).toBe(false);
  const remove = r.root.findAll((n) => n.props.testID === 'my-supplement-remove' && typeof n.props.onPress === 'function');
  act(() => remove[0].props.onPress());
  expect(mockSetTaking).toHaveBeenCalledWith('dmaa', false);

  // Only the risk-flagged item left: the reminder says it needs an ordinary one.
  act(() => r.unmount());
  render({ ids: ['dmaa'], reminder: { enabled: true, hour: 9, minute: 0 } });
  expect(has(i18n.t('supplements.mine.reminderNeedsOne'))).toBe(true);
});

test('an entry retired from the catalog is not dropped silently: it says so and can be removed, nothing on its own (L2-12)', () => {
  render({ ids: ['creatine', 'no-such-entry'], reminder: off });
  const rows = byId('my-supplement-retired').filter((n) => typeof n.type === 'string');
  expect(rows).toHaveLength(1);
  expect(has('no-such-entry')).toBe(true);
  expect(has(i18n.t('supplements.mine.retired'))).toBe(true);
  expect(mockSetTaking).not.toHaveBeenCalled();
  const remove = r.root.findAll((n) => n.props.testID === 'my-supplement-retired-remove' && typeof n.props.onPress === 'function');
  expect(remove).toHaveLength(1);
  act(() => remove[0].props.onPress());
  expect(mockSetTaking).toHaveBeenCalledWith('no-such-entry', false);
});

test('only retired entries left: no «empty list» text, the retired one is shown (L2-12)', () => {
  render({ ids: ['no-such-entry'], reminder: off });
  expect(has(i18n.t('supplements.mine.empty'))).toBe(false);
  expect(byId('my-supplement-retired').filter((n) => typeof n.type === 'string')).toHaveLength(1);
});
