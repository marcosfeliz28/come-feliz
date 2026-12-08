/*
 * «Tengo un código» (preview builds only) on the structure of 7 Dec 2026: no «plan Coach», no «30 días» nor «60 fotos»;
 * the code is the store's, and the screen says it arrived whatever it included (a tool, AI photos or, for whoever still has
 * them, Coach months).
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import RedeemScreen from '../../app/redeem';
import i18n from '../../i18n';
import { useApp } from '../../store/app';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() }, Stack: { Screen: () => null } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, codeRedemption: true } }));
jest.mock('../../lib/purchases', () => ({ redeemStoreCode: jest.fn(async () => true), refreshPurchases: jest.fn(async () => null), whenPurchasesReady: jest.fn(async () => true) }));
jest.mock('../../lib/credits', () => ({ refreshCredits: jest.fn(async () => undefined) }));
jest.mock('../../lib/foreground', () => ({ useForeground: () => undefined }));

const initial = useApp.getState();
let r: ReactTestRenderer;
const texts = () => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string).join(' | ');
async function openStore() {
  const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => m.props.children === i18n.t('redeem.open.appStore')).length > 0)[0];
  await act(async () => {
    button.props.onPress();
  });
}

beforeEach(() => useApp.setState({ ...initial, toolEntitlements: [], credits: { granted: 0, used: 0, remaining: 0 }, coachUntil: null }, true));
afterEach(() => act(() => r.unmount()));

describe.each(['es', 'en'])('«Tengo un código» (%s)', (lang) => {
  beforeAll(() => i18n.changeLanguage(lang));
  afterAll(() => i18n.changeLanguage('es'));

  it('never mentions the retired Coach plan, its 30 days or 60 photos', async () => {
    await act(async () => {
      r = create(<RedeemScreen />);
    });
    expect(texts()).not.toMatch(/plan Coach|Coach plan|30 días|30 days|60 fotos|60 AI photos/i);
  });

  it.each([
    ['a tool (Macros Avanzada)', { toolEntitlements: ['macros_avanzada'] }],
    ['AI photos', { credits: { granted: 30, used: 0, remaining: 30 } }],
  ])('says the code arrived when it brings %s', async (_name, gained) => {
    await act(async () => {
      r = create(<RedeemScreen />);
    });
    await openStore();
    expect(texts()).not.toContain(i18n.t('redeem.successText'));
    await act(async () => {
      useApp.setState(gained as never);
    });
    expect(texts()).toContain(i18n.t('redeem.successText'));
  });
});
