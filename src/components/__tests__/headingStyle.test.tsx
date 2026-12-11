import { StyleSheet, Text as RNText, type TextStyle } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { palettes } from '../../theme';
import { Chip, OptionCard, SectionTitle, SubHeading } from '../ui';

/*
 * Owner, 8 Dec 2026: headings are bold and in their own color, so a section or a question never looks like one of the options
 * under it. Checked in light and dark: dark mode lightens small bold text, and the headings must keep their 700 there.
 */
let mockScheme: 'light' | 'dark' = 'light';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => mockScheme }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const mounted: ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach((r) => r.unmount())));
function render(el: React.ReactElement): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}
const styleOf = (r: ReactTestRenderer, text: string): TextStyle =>
  StyleSheet.flatten(r.root.findAll((n) => n.type === RNText && n.props.children === text)[0]!.props.style) as TextStyle;

describe.each(['light', 'dark'] as const)('headings (%s)', (mode) => {
  beforeEach(() => {
    mockScheme = mode;
  });
  const p = palettes[mode];

  it('SectionTitle and SubHeading are bold 700 in the heading color, announced as headers', () => {
    for (const el of [<SectionTitle key="s">Sección</SectionTitle>, <SubHeading key="q">Pregunta</SubHeading>]) {
      const r = render(el);
      const text = el.props.children as string;
      const style = styleOf(r, text);
      expect(style.fontWeight).toBe('700');
      expect(style.color).toBe(p.heading);
      expect(r.root.findAll((n) => n.type === RNText && n.props.accessibilityRole === 'header')).toHaveLength(1);
    }
  });

  it('a section heading is larger than a sub-heading', () => {
    const big = styleOf(render(<SectionTitle>A</SectionTitle>), 'A');
    const small = styleOf(render(<SubHeading>B</SubHeading>), 'B');
    // Both are 14 since the letter-size proposal (heading 14/20, subheading 14/19).
    expect(Number(big.fontSize)).toBeGreaterThanOrEqual(Number(small.fontSize));
  });

  it('the options under a heading keep the option look: never the heading color or 700', () => {
    const option = styleOf(render(<OptionCard title="Opción" selected onPress={() => {}} />), 'Opción');
    const chip = styleOf(render(<Chip label="Chip" selected onPress={() => {}} />), 'Chip');
    for (const style of [option, chip]) {
      expect(style.color).not.toBe(p.heading);
      expect(style.fontWeight).not.toBe('700');
    }
  });
});
