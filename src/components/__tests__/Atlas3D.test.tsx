import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Atlas3D, ATLAS_LOAD_TIMEOUT_MS } from '../Atlas3D';

jest.mock('../../../assets/atlas/atlas.html', () => 1);
jest.mock('../../config', () => ({ FEATURES: { atlas3d: true } }));
jest.mock('expo-asset', () => ({
  Asset: { fromModule: () => ({ downloadAsync: () => Promise.resolve({ localUri: 'file:///atlas.html', uri: 'file:///atlas.html' }) }) },
}));
jest.mock('react-native-webview', () => {
  const actual = jest.requireActual<typeof import('react')>('react');
  return { WebView: (props: object) => actual.createElement('WebView', props) };
});

const props = { side: 'front' as const, selected: null, lang: 'es' as const, onSelect: jest.fn() };

/** Renders the atlas and lets the asset load, so the page (WebView) is on screen and its wait has started. */
async function mount(onUnavailable: () => void): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<Atlas3D {...props} onUnavailable={onUnavailable} />);
  });
  await act(async () => {
    await Promise.resolve();
  });
  return r;
}

const webView = (r: ReactTestRenderer) => r.root.findByType('WebView' as never);
const emit = (r: ReactTestRenderer, data: unknown) => act(() => webView(r).props.onMessage({ nativeEvent: { data: JSON.stringify(data) } }));

describe('Atlas3D falls back to the 2D map when the page does not work', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('calls onUnavailable after 8 seconds when the page never says ready or no3d', async () => {
    const onUnavailable = jest.fn();
    await mount(onUnavailable);
    act(() => jest.advanceTimersByTime(ATLAS_LOAD_TIMEOUT_MS - 1));
    expect(onUnavailable).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(1));
    expect(onUnavailable).toHaveBeenCalledTimes(1);
  });

  it('does not fall back when the page says ready in time', async () => {
    const onUnavailable = jest.fn();
    const r = await mount(onUnavailable);
    act(() => jest.advanceTimersByTime(3000));
    emit(r, { type: 'ready' });
    act(() => jest.advanceTimersByTime(ATLAS_LOAD_TIMEOUT_MS * 2));
    expect(onUnavailable).not.toHaveBeenCalled();
  });

  it('falls back at once when the page says no3d', async () => {
    const onUnavailable = jest.fn();
    const r = await mount(onUnavailable);
    emit(r, { type: 'no3d' });
    expect(onUnavailable).toHaveBeenCalledTimes(1);
    act(() => jest.advanceTimersByTime(ATLAS_LOAD_TIMEOUT_MS * 2));
    expect(onUnavailable).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['an HTTP error', 'onHttpError'],
    ['a crashed renderer (Android)', 'onRenderProcessGone'],
    ['a terminated web process (iOS)', 'onContentProcessDidTerminate'],
    ['a load error', 'onError'],
  ])('falls back at once on %s', async (_label, prop) => {
    const onUnavailable = jest.fn();
    const r = await mount(onUnavailable);
    act(() => webView(r).props[prop]({ nativeEvent: {} }));
    expect(onUnavailable).toHaveBeenCalledTimes(1);
  });

  it('starts the wait again on a new load, and the page must say ready again', async () => {
    const onUnavailable = jest.fn();
    const r = await mount(onUnavailable);
    emit(r, { type: 'ready' });
    act(() => webView(r).props.onLoadStart({ nativeEvent: {} }));
    act(() => jest.advanceTimersByTime(ATLAS_LOAD_TIMEOUT_MS));
    expect(onUnavailable).toHaveBeenCalledTimes(1);
  });
});
