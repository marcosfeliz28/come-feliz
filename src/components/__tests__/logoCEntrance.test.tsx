import { AccessibilityInfo, Animated } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { useApp } from '../../store/app';
import { LogoCEntrance, LOGO_C_DURATION_MS } from '../LogoCEntrance';

const mounted: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  act(() => useApp.setState({ reduceMotion: 'system' } as never));
  jest.restoreAllMocks();
});

async function render(): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<LogoCEntrance size={120} />);
  });
  mounted.push(r);
  return r;
}
const ids = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.props.testID === 'string' && typeof n.type === 'string').map((n) => n.props.testID as string);

describe('LogoCEntrance (guion C2)', () => {
  test('draws no logo layer while the phone reduce-motion setting is still unknown', async () => {
    act(() => useApp.setState({ reduceMotion: 'system' } as never));
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockReturnValue(new Promise<boolean>(() => {}));
    const timing = jest.spyOn(Animated, 'timing');

    const r = await render();

    expect(timing).not.toHaveBeenCalled();
    expect(ids(r)).toEqual(['logo-c-entrance']);
  });

  test('shows the static master on the first known frame when the phone requests reduced motion', async () => {
    act(() => useApp.setState({ reduceMotion: 'system' } as never));
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const timing = jest.spyOn(Animated, 'timing');

    const r = await render();

    expect(timing).not.toHaveBeenCalled();
    expect(ids(r)).toEqual(expect.arrayContaining(['logo-c-entrance', 'logo-c-master']));
    for (const layer of ['logo-c-shadow', 'logo-c-c', 'logo-c-f', 'logo-c-glint']) expect(ids(r)).not.toContain(layer);
  });

  test('lasts at most 560 ms', () => {
    expect(LOGO_C_DURATION_MS).toBeLessThanOrEqual(600);
    expect(LOGO_C_DURATION_MS).toBe(560);
  });

  test('with «Reducir movimiento» on it shows the exact master and never starts an animation', async () => {
    act(() => useApp.setState({ reduceMotion: 'on' } as never));
    const timing = jest.spyOn(Animated, 'timing');
    const r = await render();
    expect(timing).not.toHaveBeenCalled();
    const found = ids(r);
    expect(found).toContain('logo-c-master');
    for (const layer of ['logo-c-shadow', 'logo-c-c', 'logo-c-f', 'logo-c-glint']) expect(found).not.toContain(layer);
  });

  test('without the setting it plays the layers (shadow, C, F, glint) and then swaps to the master', async () => {
    act(() => useApp.setState({ reduceMotion: 'off' } as never));
    let finish: (r: { finished: boolean }) => void = () => {};
    const start = jest.fn((cb?: (r: { finished: boolean }) => void) => {
      if (cb) finish = cb;
    });
    const timing = jest.spyOn(Animated, 'timing').mockReturnValue({ start, stop: jest.fn(), reset: jest.fn() } as never);
    const r = await render();
    expect(timing).toHaveBeenCalledTimes(1);
    expect(timing.mock.calls[0][1]).toMatchObject({ toValue: 560, duration: 560 });
    expect(ids(r)).toEqual(expect.arrayContaining(['logo-c-shadow', 'logo-c-c', 'logo-c-f', 'logo-c-glint']));
    expect(ids(r)).not.toContain('logo-c-master');
    await act(async () => finish({ finished: true }));
    expect(ids(r)).toContain('logo-c-master');
    expect(ids(r)).not.toContain('logo-c-c');
  });

  test('the picture is decorative: hidden from screen readers', async () => {
    act(() => useApp.setState({ reduceMotion: 'on' } as never));
    const r = await render();
    const root = r.root.findByProps({ testID: 'logo-c-entrance' });
    expect(root.props.accessible).toBe(false);
    expect(root.props.accessibilityElementsHidden).toBe(true);
  });
});
