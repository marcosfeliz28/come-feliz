import { Text as RNText, TextInput as RNTextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Text, TextInput } from '../typography';

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 360, height: 800, scale: 2, fontScale: mockFontScale }) }));

const mounted: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => mounted.splice(0).forEach((renderer) => renderer.unmount()));
});

function render(element: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  mounted.push(renderer);
  return renderer;
}

describe('app typography wrappers', () => {
  it('cap system font scaling at an accessible 1.5 by default', () => {
    const text = render(<Text>Come Feliz</Text>);
    expect(text.root.findByType(RNText).props.maxFontSizeMultiplier).toBe(1.5);

    const input = render(<TextInput value="" onChangeText={jest.fn()} />);
    expect(input.root.findByType(RNTextInput).props.maxFontSizeMultiplier).toBe(1.5);
  });

  it('preserves an explicit lower cap for a specialized control', () => {
    const text = render(<Text maxFontSizeMultiplier={1.25}>Come Feliz</Text>);
    expect(text.root.findByType(RNText).props.maxFontSizeMultiplier).toBe(1.25);
  });

  it('keeps the line height at base x cap once the phone scale passes the cap (2.0: 1.5 body, 1.25 large)', () => {
    mockFontScale = 2;
    const lh = (style: object) => {
      const flat = Object.assign({}, ...[render(<Text style={style}>x</Text>).root.findByType(RNText).props.style].flat(3).filter(Boolean));
      return flat.lineHeight as number;
    };
    expect(lh({ fontSize: 13, lineHeight: 20 }) * 2).toBeCloseTo(30);
    expect(lh({ fontSize: 40, lineHeight: 44 }) * 2).toBeCloseTo(55);
    mockFontScale = 1.3;
    expect(lh({ fontSize: 13, lineHeight: 20 })).toBe(20);
    mockFontScale = 1;
  });
});
