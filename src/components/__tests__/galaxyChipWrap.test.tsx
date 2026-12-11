/** QA 65: with «Muy grande» the pill «Empezar mañana» was cut at the right edge; the chip shrinks and wraps its label. */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { applyAppearance } from '../../theme';
import { GChip } from '../Galaxy';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(3).filter(Boolean));

describe.each(['light', 'dark'] as const)('GChip wraps its label (%s)', (scheme) => {
  it('may shrink, stays inside its row and wraps between words', () => {
    applyAppearance(scheme);
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<GChip grow label="Empezar mañana" selected onPress={() => undefined} />);
    });
    const pressable = r.root.findAll((n) => typeof n.props.style === 'function')[0];
    const style = flat(pressable.props.style({ pressed: false }));
    expect(style.flexShrink).toBe(1);
    expect(style.maxWidth).toBe('100%');
    expect(style.minHeight).toBe(48);
    const text = r.root.findAll((n) => n.props.children === 'Empezar mañana' && n.props.style)[0];
    expect(flat(text.props.style).flexShrink).toBe(1);
    expect(text.props.textBreakStrategy).toBe('simple');
    act(() => r.unmount());
  });
});
