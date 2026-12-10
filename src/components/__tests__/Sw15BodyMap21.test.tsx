import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { SW15_REGIONS } from '../../data/sw15Atlas';
import { applyAppearance } from '../../theme';
import { Sw15BodyMap } from '../Sw15BodyMap';

async function render(side: 'front' | 'back', onSelect = jest.fn()) {
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = create(<Sw15BodyMap side={side} onSelect={onSelect} />);
  });
  const layout = renderer.root.findAll((node) => typeof node.props.onLayout === 'function')[0];
  act(() => layout.props.onLayout({ nativeEvent: { layout: { width: 360 } } }));
  const buttons = renderer.root.findAll((node) => node.props.accessibilityRole === 'button' && node.parent?.props.accessibilityLabel !== node.props.accessibilityLabel);
  return { renderer, buttons, onSelect };
}

describe.each(['light', 'dark'] as const)('21-zone body map (%s)', (scheme) => {
  beforeEach(() => applyAppearance(scheme));
  afterEach(() => applyAppearance('system'));

  describe.each(['es', 'en'] as const)('in %s', (locale) => {
    it.each([['front', 10], ['back', 11]] as const)('%s view: one accessible button per zone, at least 48 high', async (side, count) => {
      await i18n.changeLanguage(locale);
      const { renderer, buttons, onSelect } = await render(side);
      expect(buttons.map((b) => b.props.accessibilityLabel).sort()).toEqual(SW15_REGIONS[side].map((r) => r[locale]).sort());
      expect(buttons).toHaveLength(count);
      for (const b of buttons) expect(b.props.style.height).toBeGreaterThanOrEqual(48);
      act(() => buttons[0].props.onPress());
      expect(onSelect).toHaveBeenCalledTimes(1);
      act(() => renderer.unmount());
    });
  });
});
