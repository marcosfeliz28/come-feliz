import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { AccessibilityInfo, AppState, type AppStateStatus } from 'react-native';
import * as Haptics from 'expo-haptics';

import { RestTimer } from '../../app/guide';

let mockFocused = true;
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void | (() => void)) => {
    const React = jest.requireActual<typeof import('react')>('react');
    const focused = mockFocused;
    React.useEffect(() => focused ? effect() : undefined, [effect, focused]);
  },
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => undefined),
  NotificationFeedbackType: { Success: 'success' },
}));

it('ticks only by display second, sleeps outside focus or foreground and completes once', async () => {
  jest.useFakeTimers();
  jest.setSystemTime(100000);
  let change: (state: AppStateStatus) => void = () => {};
  const state = jest.spyOn(AppState, 'addEventListener').mockImplementation((_, callback) => {
    change = callback;
    return { remove: jest.fn() };
  });
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  const initialState = AppState.currentState;
  AppState.currentState = 'active';
  const onEnd = jest.fn();
  const onExtend = jest.fn();
  const render = () => <RestTimer endsAt={103000} onExtend={onExtend} onEnd={onEnd} />;
  let tree: ReactTestRenderer | undefined;
  try {
    await act(async () => { tree = create(render()); });
    const shown = () => JSON.stringify(tree!.toJSON());
    expect(shown()).toContain('0:03');
    await act(async () => { jest.advanceTimersByTime(999); });
    expect(shown()).toContain('0:03');
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(shown()).toContain('0:02');
    await act(async () => { change('background'); jest.advanceTimersByTime(500); });
    expect(shown()).toContain('0:02');
    await act(async () => { change('active'); });
    mockFocused = false;
    await act(async () => { tree!.update(render()); });
    await act(async () => { jest.advanceTimersByTime(2500); });
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(announce).not.toHaveBeenCalled();
    mockFocused = true;
    await act(async () => { tree!.update(render()); });
    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledTimes(1);
    await act(async () => { change('background'); jest.advanceTimersByTime(300); change('active'); });
    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    await act(async () => { jest.advanceTimersByTime(3700); });
    expect(onEnd).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => tree?.unmount());
    AppState.currentState = initialState;
    mockFocused = true;
    state.mockRestore();
    announce.mockRestore();
    jest.useRealTimers();
  }
});
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
