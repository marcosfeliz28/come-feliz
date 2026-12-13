/* eslint-disable @typescript-eslint/no-require-imports -- a fresh module registry per case needs require() */
/*
 * L1-15: the QA-only opening-time meter of Suplementos (src/lib/qaTiming.ts). With EXPO_PUBLIC_QA_TIMINGS=1 the screen shows
 * the line «qa-supl-tiempos»; without the flag nothing is rendered and the meter module is never loaded.
 */
import type { ReactTestRenderer } from 'react-test-renderer';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
}));
jest.mock('../../lib/useSupplementsTaking', () => ({ useSupplementsTaking: () => ({ state: 'unavailable', reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const saved = process.env.EXPO_PUBLIC_QA_TIMINGS;
beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  if (saved === undefined) delete process.env.EXPO_PUBLIC_QA_TIMINGS;
  else process.env.EXPO_PUBLIC_QA_TIMINGS = saved;
});

function openScreen(flag: '1' | undefined): ReactTestRenderer {
  if (flag) process.env.EXPO_PUBLIC_QA_TIMINGS = flag;
  else delete process.env.EXPO_PUBLIC_QA_TIMINGS;
  // A fresh registry per case (the flag is read when the module loads); react, the renderer and the screen come from it together.
  jest.resetModules();
  const React = require('react') as typeof import('react');
  const { act, create } = require('react-test-renderer') as typeof import('react-test-renderer');
  const Screen = (require('../../app/supplements') as { default: () => React.JSX.Element }).default;
  let r!: ReactTestRenderer;
  act(() => { r = create(React.createElement(Screen)); });
  act(() => { jest.advanceTimersByTime(200); });
  act(() => { jest.advanceTimersByTime(50); });
  return r;
}

const unmount = (r: ReactTestRenderer) => (require('react-test-renderer') as typeof import('react-test-renderer')).act(() => r.unmount());

it('with the flag on shows the plain-text timing line with the milestones', () => {
  const r = openScreen('1');
  const nodes = r.root.findAllByProps({ testID: 'qa-supl-tiempos' }).filter((n) => typeof n.type === 'string' || n.props.accessibilityLabel);
  expect(nodes.length).toBeGreaterThan(0);
  const node = nodes[0];
  expect(node.props.accessibilityLabel).toBe('qa-supl-tiempos');
  const text = [node.props.children].flat().join('');
  expect(text).toMatch(/^qa t0=\d+/);
  for (const key of ['imp[core=', 'i18n=', 'ui=', 'data=', 'nav0=', '@spin=', '@cat=', '@lr=', 'cat=', 'req=', 'read=', 'idx=', 'cmp=', 'list=', 'feat=', 'cnt=', 'top5=']) {
    expect(text).toContain(key);
  }
  expect(text).toMatch(/b\[(\d+,){12}\d+\]/);
  unmount(r);
});

it('with the flag off renders nothing and shows no meter', () => {
  const r = openScreen(undefined);
  expect(r.root.findAllByProps({ testID: 'supplements-list' }).length).toBeGreaterThan(0);
  expect(r.root.findAllByProps({ testID: 'qa-supl-tiempos' }).length).toBe(0);
  expect(r.root.findAll((n) => n.props?.accessibilityLabel === 'qa-supl-tiempos').length).toBe(0);
  unmount(r);
});
