import { StyleSheet, Text, View } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../../i18n';
import { OptionCard } from '../../ui';
import { MacrosSimple } from '../MacrosSimple';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

/*
 * QA encargo 32, step 4 (ZTE, 360 dp wide): the «Actividad» and «Tu intención ahora» cards showed only a radio
 * circle in Spanish and English. The labels were there (the screen reader read them), but the grid was a column
 * with flexWrap: each wrapped column sized to its content, and the card's text column (flex: 1) got no width.
 * Jest has no layout, so this checks the layout contract that keeps the text visible, plus the visible labels.
 */
const style = (node: ReactTestInstance) => StyleSheet.flatten(node.props.style ?? {}) as Record<string, unknown>;

function ancestors(node: ReactTestInstance): ReactTestInstance[] {
  const out: ReactTestInstance[] = [];
  for (let current = node.parent; current; current = current.parent) out.push(current);
  return out;
}

const SPANISH = ['Sedentaria', 'Suave', 'Media', 'Alta', 'Muy alta', 'Bajar', 'Mantener', 'Subir'];

describe.each(['es', 'en'] as const)('Macros option cards show their labels (%s)', (lang) => {
  let renderer!: ReactTestRenderer;
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
    await act(async () => { renderer = create(<MacrosSimple baseProfile={null} initialGoals={null} onResult={jest.fn()} />); });
  });
  afterEach(async () => {
    await act(async () => renderer.unmount());
    await i18n.changeLanguage('es');
  });

  it('every activity and intention card renders its title as visible text', () => {
    const cards = renderer.root.findAllByType(OptionCard);
    const expected = [
      ...['sedentary', 'light', 'moderate', 'active', 'veryActive'].map((k) => i18n.t(`macrosArea.${k}`)),
      ...['lose', 'maintain', 'gain'].map((k) => i18n.t(`macrosArea.${k}`)),
    ];
    if (lang === 'es') expect(expected).toEqual(SPANISH);
    else expect(expected.some((label) => SPANISH.includes(label))).toBe(false);
    expect(cards.map((card) => card.props.title)).toEqual(expected);
    for (const card of cards) {
      expect(card.props.title).toEqual(expect.any(String));
      expect(card.props.title.trim().length).toBeGreaterThan(0);
      const texts = card.findAllByType(Text).map((node) => node.props.children);
      expect(texts).toContain(card.props.title);
    }
  });

  it('no card sits in a wrapping column (which collapses its text column to zero width)', () => {
    for (const card of renderer.root.findAllByType(OptionCard)) {
      const chain = ancestors(card).filter((node) => node.type === View);
      for (const node of chain) {
        const s = style(node);
        expect(s.flexDirection === 'column' && s.flexWrap === 'wrap').toBe(false);
      }
      // The card's own wrapper fills the width of the group in a column.
      const wrapper = chain[0];
      const container = chain[1];
      if (style(container).flexDirection === 'column') {
        expect(style(wrapper).flexBasis).toBeUndefined();
        expect(style(wrapper).alignSelf ?? 'stretch').toBe('stretch');
      }
    }
  });
});
