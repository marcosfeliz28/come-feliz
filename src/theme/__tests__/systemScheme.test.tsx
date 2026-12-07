/// <reference types="jest" />
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Platform, Text } from 'react-native';

import { resetSystemSchemeForTests, syncSystemScheme, useScheme } from '..';

// React Native's cached answer, as on the ZTE at first frame: «light» although the phone is dark.
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));

function Probe() {
  return <Text>{useScheme()}</Text>;
}

const shown = (r: ReactTestRenderer) => r.root.findByType(Text).props.children as string;

describe('first frame follows the phone scheme (QA 41 dark-mode flash)', () => {
  const os = Platform.OS;
  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
    act(() => resetSystemSchemeForTests());
  });

  it('on Android, the fresh native read replaces the stale cached «light» before the app is shown', () => {
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    syncSystemScheme(() => 'dark');
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<Probe />);
    });
    expect(shown(r)).toBe('dark');
  });

  it('an unreadable native value keeps React Native’s own answer', () => {
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    syncSystemScheme(() => null);
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<Probe />);
    });
    expect(shown(r)).toBe('light');
  });

  it('does nothing on other platforms', () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
    syncSystemScheme(() => 'dark');
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<Probe />);
    });
    expect(shown(r)).toBe('light');
  });
});
