/*
 * Bundled images are drawn only while they can be seen (QA encargo 44, P1; docs/MEMORIA_ANDROID.md): the screens under
 * the current one in the Stack, and every screen while another app covers this one, let their bitmaps go.
 */
import { NavigationContext } from 'expo-router/react-navigation';
import type { ReactElement, ReactNode } from 'react';
import { AppState, Image, Platform, type AppStateStatus } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { BLUR_RELEASE_DELAY_MS, heavyMediaReleased, LAUNCH_DELAY_MS, LEAVE_WAIT_MS, withHeavyMediaReleased } from '../../lib/heavyMedia';
import { ScreenImage } from '../ScreenImage';
import { Sw15BodyMap } from '../Sw15BodyMap';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));

// The gating is Android only (on iOS and the web ScreenImage is a plain Image: last test).
beforeEach(() => {
  jest.replaceProperty(Platform, 'OS', 'android');
});
// Every tree is unmounted after its test, so no later release re-renders it outside act().
let mounted: ReactTestRenderer[] = [];
function mount(element: ReactElement): ReactTestRenderer {
  const renderer = create(element);
  mounted.push(renderer);
  return renderer;
}
afterEach(() => {
  act(() => mounted.forEach((renderer) => renderer.unmount()));
  mounted = [];
  jest.restoreAllMocks();
});

type Listener = () => void;

/** A screen's navigation object, as react-navigation gives it: focus state plus focus/blur events. */
function fakeScreen(initiallyFocused = true) {
  let focused = initiallyFocused;
  const listeners: Record<'focus' | 'blur', Set<Listener>> = { focus: new Set(), blur: new Set() };
  const navigation = {
    isFocused: () => focused,
    addListener: (event: 'focus' | 'blur', callback: Listener) => {
      listeners[event].add(callback);
      return () => void listeners[event].delete(callback);
    },
  };
  return {
    navigation,
    blur: () => {
      focused = false;
      listeners.blur.forEach((listener) => listener());
    },
    focus: () => {
      focused = true;
      listeners.focus.forEach((listener) => listener());
    },
    listenerCount: () => listeners.focus.size + listeners.blur.size,
  };
}

function inScreen(screen: ReturnType<typeof fakeScreen>, children: ReactNode) {
  return <NavigationContext.Provider value={screen.navigation as never}>{children}</NavigationContext.Provider>;
}

const PHOTO = { uri: 'file:///photo.webp' };
const images = (renderer: ReactTestRenderer) => renderer.root.findAllByType(Image);

describe('ScreenImage', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('outside a navigator (tests, previews) it is a plain Image', () => {
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(<ScreenImage source={PHOTO} accessible={false} style={{ width: 40, height: 40 }} />);
    });
    expect(images(renderer)).toHaveLength(1);
    expect(images(renderer)[0].props.source).toBe(PHOTO);
  });

  it('lets the image go once its screen is under another, keeping the box; brings it back on focus', () => {
    const screen = fakeScreen();
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(inScreen(screen, <ScreenImage source={PHOTO} accessible={false} style={{ width: 40, height: 80 }} />));
    });
    expect(images(renderer)).toHaveLength(1);

    act(() => screen.blur());
    // The transition is not blanked: the image stays a moment.
    act(() => jest.advanceTimersByTime(BLUR_RELEASE_DELAY_MS - 50));
    expect(images(renderer)).toHaveLength(1);
    act(() => jest.advanceTimersByTime(50));
    expect(images(renderer)).toHaveLength(0);
    // Same box, so nothing moves.
    expect(renderer.root.findAll((node) => node.props.style?.height === 80).length).toBeGreaterThan(0);

    act(() => screen.focus());
    expect(images(renderer)).toHaveLength(1);

    act(() => renderer.unmount());
    mounted = mounted.filter((item) => item !== renderer);
    expect(screen.listenerCount()).toBe(0);
  });

  it('coming back before the delay keeps the image (no flicker on a quick back)', () => {
    const screen = fakeScreen();
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(inScreen(screen, <ScreenImage source={PHOTO} accessible={false} />));
    });
    act(() => screen.blur());
    act(() => jest.advanceTimersByTime(100));
    act(() => screen.focus());
    act(() => jest.advanceTimersByTime(BLUR_RELEASE_DELAY_MS * 2));
    expect(images(renderer)).toHaveLength(1);
  });

  it('a screen mounted unfocused (preloaded) does not decode its images', () => {
    const screen = fakeScreen(false);
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(inScreen(screen, <ScreenImage source={PHOTO} accessible={false} />));
    });
    expect(images(renderer)).toHaveLength(0);
  });
});

describe('the body map atlas', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('is unmounted while the map screen is under another and comes back on focus, selection kept', () => {
    const screen = fakeScreen();
    const onSelect = jest.fn();
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(inScreen(screen, <Sw15BodyMap side="front" onSelect={onSelect} />));
    });
    const atlas = () => images(renderer).filter((node) => node.props.resizeMethod === 'resize');
    expect(atlas()).toHaveLength(1);
    act(() => screen.blur());
    act(() => jest.advanceTimersByTime(BLUR_RELEASE_DELAY_MS));
    expect(atlas()).toHaveLength(0);
    act(() => screen.focus());
    expect(atlas()).toHaveLength(1);
      });
});

describe('withHeavyMediaReleased (PDF viewer, file picker, share sheet)', () => {
  it('releases the images of the focused screen too while the other app is open, and restores them after', async () => {
    const screen = fakeScreen();
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(inScreen(screen, <ScreenImage source={PHOTO} accessible={false} />));
    });
    jest.useFakeTimers();
    let finish: (value: string) => void = () => undefined;
    let started = false;
    let pending!: Promise<string>;
    await act(async () => {
      pending = withHeavyMediaReleased(() => new Promise<string>((resolve) => {
        started = true;
        finish = resolve;
      }));
    });
    // Released at once, and the other app is only started once that has been drawn.
    expect(heavyMediaReleased()).toBe(true);
    expect(images(renderer)).toHaveLength(0);
    expect(started).toBe(false);
    await act(async () => jest.advanceTimersByTime(LAUNCH_DELAY_MS));
    expect(started).toBe(true);

    await act(async () => {
      finish('picked');
      expect(await pending).toBe('picked');
    });
    jest.useRealTimers();
    expect(heavyMediaReleased()).toBe(false);
    expect(images(renderer)).toHaveLength(1);
      });

  it('restores them when the launch fails', async () => {
    await expect(withHeavyMediaReleased(() => Promise.reject(new Error('no viewer')))).rejects.toThrow('no viewer');
    expect(heavyMediaReleased()).toBe(false);
  });

  describe('untilReturn (the PDF viewer opens in its own task and the call settles at once)', () => {
    let listeners: ((state: AppStateStatus) => void)[] = [];
    let current: AppStateStatus = 'active';
    let original: PropertyDescriptor | undefined;

    beforeEach(() => {
      jest.useFakeTimers();
      listeners = [];
      current = 'active';
      jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, listener: (state: AppStateStatus) => void) => {
        listeners.push(listener);
        return { remove: () => void (listeners = listeners.filter((l) => l !== listener)) };
      }) as never);
      // React Native's jest mock of AppState has no real state: the app starts in the foreground.
      original = Object.getOwnPropertyDescriptor(AppState, 'currentState');
      Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true, writable: true });
    });
    afterEach(() => {
      if (original) Object.defineProperty(AppState, 'currentState', original);
      jest.restoreAllMocks();
      jest.useRealTimers();
    });
    const emit = (state: AppStateStatus) => {
      current = state;
      listeners.forEach((listener) => listener(current));
    };

    it('keeps the images released while the viewer covers the app, until it is back in the foreground', async () => {
      const launched = withHeavyMediaReleased(async () => undefined, { untilReturn: true });
      await act(async () => jest.advanceTimersByTime(LAUNCH_DELAY_MS));
      await launched;
      expect(heavyMediaReleased()).toBe(true);
      await act(async () => emit('background'));
      await act(async () => jest.advanceTimersByTime(LEAVE_WAIT_MS * 5));
      expect(heavyMediaReleased()).toBe(true);
      await act(async () => emit('active'));
      expect(heavyMediaReleased()).toBe(false);
      expect(listeners).toHaveLength(0);
    });

    it('restores them if nothing covered the app after all', async () => {
      const launched = withHeavyMediaReleased(async () => undefined, { untilReturn: true });
      await act(async () => jest.advanceTimersByTime(LAUNCH_DELAY_MS));
      await launched;
      expect(heavyMediaReleased()).toBe(true);
      await act(async () => jest.advanceTimersByTime(LEAVE_WAIT_MS));
      expect(heavyMediaReleased()).toBe(false);
    });
  });
});

describe('iOS and the web', () => {
  it('draw every image whatever the focus: the screen underneath shows during the swipe back', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.useFakeTimers();
    const screen = fakeScreen();
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = mount(inScreen(screen, <ScreenImage source={PHOTO} accessible={false} />));
    });
    act(() => screen.blur());
    act(() => jest.advanceTimersByTime(BLUR_RELEASE_DELAY_MS * 2));
    expect(images(renderer)).toHaveLength(1);
    // No wait before the share sheet either.
    let launched = false;
    await act(async () => {
      await withHeavyMediaReleased(async () => {
        launched = true;
      });
    });
    expect(launched).toBe(true);
    expect(images(renderer)).toHaveLength(1);
    jest.useRealTimers();
  });
});
