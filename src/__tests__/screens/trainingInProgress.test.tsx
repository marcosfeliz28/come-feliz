import { act, create } from 'react-test-renderer';
import TrainingInProgressScreen from '../../app/training-in-progress';
import { markTrainingRun, offerTrainingBridge } from '../../lib/trainingRunBridge';

const run = { name: 'routine-run', key: 'run-A' };
const bridge = { name: 'training-in-progress', key: 'bridge-A' };
const tabs = { name: '(tabs)', key: 'tabs' };
const library = { name: 'workout-library', key: 'library' };
const ownerA = 'synthetic-profile-A';
const ownerB = 'synthetic-profile-B';

let mockOwner = ownerA;
let mockEpoch = 0;
let mockTicket = '';
let mockRoute = bridge;
let mockState = { index: 2, routes: [tabs, run, bridge] };
const mockListeners = new Map<string, () => void>();
const mockGoBack = jest.fn();
const mockDismissTo = jest.fn();
const mockPush = jest.fn();
const mockNavigation = {
  getState: () => mockState,
  addListener: (name: string, listener: () => void) => {
    mockListeners.set(name, listener);
    return () => mockListeners.delete(name);
  },
  goBack: mockGoBack,
};

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    dismissTo: (...args: unknown[]) => mockDismissTo(...args),
  },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ ticket: mockTicket }),
  useNavigation: () => mockNavigation,
  useRoute: () => mockRoute,
}));
jest.mock('../../components/editorial', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return { EdButton: (props: object) => react.createElement('FakeButton', props) };
});
jest.mock('../../components/edSubScreen', () => ({
  EdSubScreen: ({ children }: { children: import('react').ReactNode }) => children,
}));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
// L3-38: the screen's words come from the translations; the Spanish ones, read straight from es.ts.
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], jest.requireActual<typeof import('../../i18n/es')>('../../i18n/es').es),
  }),
}));
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: () => mockEpoch,
  getActiveAppUserId: async () => mockOwner,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: (listener: () => void) => {
    mockListeners.set('account', listener);
    return () => mockListeners.delete('account');
  },
}));

let unmark: () => void;
let tree: ReturnType<typeof create>;
const find = (title: string) => tree.root.findAll((node) => (node.type as unknown) === 'FakeButton' && node.props.title === title);
const press = async (title: string) => {
  expect(find(title)).toHaveLength(1);
  await act(async () => find(title)[0].props.onPress());
};
const mount = async () => { await act(async () => { tree = create(<TrainingInProgressScreen />); }); };

beforeEach(() => {
  jest.clearAllMocks();
  mockOwner = ownerA;
  mockEpoch = 0;
  mockState = { index: 2, routes: [tabs, run, bridge] };
  mockRoute = bridge;
  unmark = markTrainingRun(run.key, ownerA, 0);
  mockTicket = offerTrainingBridge({ index: 1, routes: [tabs, run] }, run.key, ownerA, 0)!;
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  unmark();
});

it('keeps the same live run beneath the bridge across logging and pops only once to continue', async () => {
  await mount();
  const log = find('Registrar aparte')[0].props.onPress;
  await act(async () => { log(); log(); });
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/workout-library', params: { intent: 'log' } });
  mockState = { index: 3, routes: [tabs, run, bridge, library] };
  await act(async () => mockListeners.get('blur')?.());
  expect(find('Continuar rutina')).toHaveLength(0);
  mockState = { index: 2, routes: [tabs, run, bridge] };
  await act(async () => mockListeners.get('focus')?.());
  const resume = find('Continuar rutina')[0].props.onPress;
  await act(async () => { resume(); resume(); });
  expect(mockGoBack).toHaveBeenCalledTimes(1);
  expect(mockPush).toHaveBeenCalledTimes(1);
  expect(mockDismissTo).not.toHaveBeenCalled();
});

it.each(['forged-ticket', 'not-adjacent', 'wrong-route-key', 'run-unmounted'] as const)('rejects %s', async (kind) => {
  if (kind === 'forged-ticket') mockTicket = 'forged';
  if (kind === 'not-adjacent') mockState = { index: 3, routes: [tabs, run, library, bridge] };
  if (kind === 'wrong-route-key') mockRoute = { ...bridge, key: 'other-bridge' };
  if (kind === 'run-unmounted') unmark();
  await mount();
  expect(find('Continuar rutina')).toHaveLength(0);
  expect(find('Registrar aparte')).toHaveLength(0);
  await press('Ir a Entrenar');
  expect(mockDismissTo).toHaveBeenCalledWith('/(tabs)/training');
  expect(mockGoBack).not.toHaveBeenCalled();
});

it.each([ownerA, ownerB])('invalidates a stale Continue handler after changing account epoch (%s)', async (replaced) => {
  await mount();
  const retry = find('Continuar rutina')[0].props.onPress;
  mockEpoch++;
  mockOwner = replaced;
  await act(async () => retry());
  expect(mockGoBack).not.toHaveBeenCalled();
  expect(mockDismissTo).toHaveBeenCalledWith('/(tabs)/training');
  await act(async () => mockListeners.get('account')?.());
  expect(find('Continuar rutina')).toHaveLength(0);
});

it('preserves the live route key through the installed Expo stack reducer and removes only the bridge', () => {
  const { StackRouter, StackActions } = jest.requireActual<typeof import('expo-router/build/react-navigation/routers/StackRouter')>(
    'expo-router/build/react-navigation/routers/StackRouter',
  );
  const { verifyTrainingBridge } = jest.requireActual<typeof import('../../lib/trainingRunBridge')>('../../lib/trainingRunBridge');
  const stack = StackRouter({ initialRouteName: '(tabs)' });
  const options = {
    routeNames: ['(tabs)', 'routine-run', 'training-in-progress', 'workout-library'],
    routeParamList: {},
    routeGetIdList: {},
  };
  let state = stack.getInitialState(options);
  const dispatch = (action: ReturnType<typeof StackActions.push> | ReturnType<typeof StackActions.pop>) => {
    const next = stack.getStateForAction(state, action, options);
    if (!next || next.stale !== false) throw new Error('Expected a complete Expo stack state');
    state = next;
  };
  dispatch(StackActions.push('routine-run', { id: 'synthetic-routine' }));
  const initialRunKey = state.routes[state.index].key;
  const cleanup = markTrainingRun(initialRunKey, ownerA, 0);
  try {
    const ticket = offerTrainingBridge(state, initialRunKey, ownerA, 0)!;
    dispatch(StackActions.push('training-in-progress', { ticket }));
    const bridgeKey = state.routes[state.index].key;
    expect(verifyTrainingBridge(state, bridgeKey, ticket, ownerA, 0, true)).toBe(true);
    dispatch(StackActions.push('workout-library', { intent: 'log' }));
    expect(verifyTrainingBridge(state, bridgeKey, ticket, ownerA, 0)).toBe(false);
    dispatch(StackActions.pop(1));
    expect(verifyTrainingBridge(state, bridgeKey, ticket, ownerA, 0)).toBe(true);
    dispatch(StackActions.pop(1));
    expect(state.routes[state.index]).toMatchObject({ name: 'routine-run', key: initialRunKey, params: { id: 'synthetic-routine' } });
    dispatch(StackActions.push('training-in-progress', { ticket }));
    const recreatedKey = state.routes[state.index].key;
    expect(recreatedKey).not.toBe(bridgeKey);
    expect(verifyTrainingBridge(state, recreatedKey, ticket, ownerA, 0, true)).toBe(false);
  } finally {
    cleanup();
  }
});
