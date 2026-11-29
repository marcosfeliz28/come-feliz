import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer, type ReactTestInstance } from 'react-test-renderer';

import { EdButton } from '../editorial';

let mockScheme: 'light' | 'dark' = 'light';
let mockReduced = false;
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => mockScheme }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../../lib/motion', () => ({ useReducedMotion: () => mockReduced }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const mounted: ReactTestRenderer[] = [];
beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  mockReduced = false;
  mockScheme = 'light';
});
function render(el: React.ReactElement): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}
const flat = (n: ReactTestInstance) => StyleSheet.flatten(n.props.style) as Record<string, unknown>;
/** The face of the relief button: the View that carries the bevel border. */
const face = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.type === 'string' && n.props.style && flat(n).borderWidth === 1 && flat(n).minHeight !== undefined)[0];
const press = (r: ReactTestRenderer, down: boolean) => {
  const host = r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.onResponderGrant === 'function')[0];
  const event = { nativeEvent: { touches: [], changedTouches: [], timestamp: Date.now() }, persist: () => {}, currentTarget: 1, target: 1 };
  act(() => {
    if (down) host.props.onResponderGrant(event);
    else host.props.onResponderRelease(event);
  });
};

describe.each(['light', 'dark'] as const)('EdButton relief (%s)', (mode) => {
  beforeEach(() => {
    mockScheme = mode;
  });

  it('is at least 52 tall even when asked for less, with a 1 px bevel', () => {
    const r = render(<EdButton title="+250 ml" tone="peach" height={40} onPress={() => {}} />);
    const f = flat(face(r));
    expect(Number(f.minHeight)).toBeGreaterThanOrEqual(52);
    expect(f.borderWidth).toBe(1);
  });

  it('moves down 2 px when pressed and comes back when released', () => {
    const r = render(<EdButton title="+250 ml" tone="peach" onPress={() => {}} />);
    expect(flat(face(r)).transform).toEqual([{ translateY: 0 }]);
    press(r, true);
    expect(flat(face(r)).transform).toEqual([{ translateY: 2 }]);
    press(r, false);
    // Pressability keeps the pressed look for a short minimum time before letting go.
    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(flat(face(r)).transform).toEqual([{ translateY: 0 }]);
  });

  it('with reduced motion never translates; pressed shows an inner shadow instead', () => {
    mockReduced = true;
    const r = render(<EdButton title="+250 ml" tone="peach" onPress={() => {}} />);
    press(r, true);
    expect(flat(face(r)).transform).toEqual([{ translateY: 0 }]);
    const inner = r.root.findAll((n) => typeof n.type === 'string' && n.props.style && String(flat(n).boxShadow ?? '').startsWith('inset'));
    expect(inner.length).toBe(1);
  });

  it('disabled is flat, announces its state and ignores presses', () => {
    const onPress = jest.fn();
    const r = render(<EdButton title="+250 ml" tone="peach" disabled onPress={onPress} />);
    const btn = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityState)[0];
    expect(btn.props.accessibilityState).toEqual({ disabled: true });
    press(r, true);
    expect(flat(face(r)).transform).toEqual([{ translateY: 0 }]);
    expect(r.root.findAll((n) => typeof n.type === 'string' && n.props.style && flat(n).boxShadow !== undefined).length).toBe(0);
    expect(onPress).not.toHaveBeenCalled();
  });
});
