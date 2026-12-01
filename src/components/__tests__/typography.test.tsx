import { Text as RNText, TextInput as RNTextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Text, TextInput } from '../typography';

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
});
