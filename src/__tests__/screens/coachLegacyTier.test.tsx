/*
 * L2-16: the retired «Coach» tier is never sold again. The Coach tab and the sending screen decide the old WhatsApp path with
 * the access union (src/store/access.ts), not with the tier ladder: whoever bought that tier keeps it, a running plan does
 * not add it (a plan's follow-up is the app chat), and everyone else sees the plans.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CoachScreen from '../../app/(tabs)/coach';
import CoachSendScreen from '../../app/coach-send';
import i18n from '../../i18n';
import { useApp } from '../../store/app';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({ kind: 'hello' }),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/planRepo', () => ({
  getExampleService: jest.fn(async () => null),
  listBoughtServices: jest.fn(async () => []),
  getBoughtGuide: jest.fn(async () => null),
  listMarks: jest.fn(async () => []),
  lastServerTime: jest.fn(async () => null),
}));
jest.mock('../../db/repo', () => ({
  ...jest.requireActual('../../db/repo'),
  kvGet: jest.fn(async () => null),
  kvSet: jest.fn(async () => undefined),
}));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: jest.fn(async () => null) }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: jest.fn(async () => undefined) }));

const NOW = Date.parse('2026-12-08T12:00:00Z');

async function render(el: React.ReactElement): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  await act(async () => undefined);
  return r;
}
const allText = (r: ReactTestRenderer): string =>
  r.root
    .findAll((n) => typeof n.props.children === 'string' || typeof n.props.title === 'string')
    .map((n) => [n.props.children, n.props.title].filter((x) => typeof x === 'string').join(' '))
    .join(' | ');

const whatsAppButton = () => i18n.t('coach.chat', { coach: 'Marcos' });

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  useApp.setState({ purchasedTier: 'free', coachUntil: null, toolEntitlements: [], accessServices: [], clock: NOW, ready: true } as never);
});

describe('the retired «Coach» tier (L2-16)', () => {
  it('whoever bought it keeps the WhatsApp path on the Coach tab and on the sending screen', async () => {
    useApp.setState({ purchasedTier: 'coach' } as never);
    const tab = await render(<CoachScreen />);
    expect(allText(tab)).toContain(whatsAppButton());
    act(() => tab.unmount());
    const send = await render(<CoachSendScreen />);
    expect(allText(send)).toContain(i18n.t('coachSend.open'));
    expect(allText(send)).not.toContain(i18n.t('coachSend.lockedTitle'));
    act(() => send.unmount());
  });

  it('a running plan does not add WhatsApp: its follow-up is the app chat', async () => {
    useApp.setState({ accessServices: [{ product: 'plan_4', state: 'delivered', validUntil: NOW + 10 * 86_400_000 }] } as never);
    const tab = await render(<CoachScreen />);
    expect(allText(tab)).not.toContain(whatsAppButton());
    act(() => tab.unmount());
    const send = await render(<CoachSendScreen />);
    expect(allText(send)).not.toContain(i18n.t('coachSend.open'));
    act(() => send.unmount());
  });

  it('without it: the plans, never the WhatsApp button', async () => {
    const tab = await render(<CoachScreen />);
    const text = allText(tab);
    expect(text).not.toContain(whatsAppButton());
    expect(text).toContain(i18n.t('common.seePlans'));
    act(() => tab.unmount());
    const send = await render(<CoachSendScreen />);
    expect(allText(send)).toContain(i18n.t('coachSend.lockedTitle'));
    act(() => send.unmount());
  });
});
