import { act, create } from 'react-test-renderer';

import i18n from '../../i18n';
import { SW15_REGIONS } from '../../data/sw15Atlas';
import { applyAppearance } from '../../theme';
import { Sw15BodyMap } from '../Sw15BodyMap';

async function narrow(side: 'front' | 'back', width: number, onSelect = jest.fn()) {
  let renderer!: ReturnType<typeof create>;
  await act(async () => { renderer = create(<Sw15BodyMap side={side} onSelect={onSelect} />); });
  const layout = renderer.root.findAll((node) => typeof node.props.onLayout === 'function')[0];
  act(() => layout.props.onLayout({ nativeEvent: { layout: { width } } }));
  const buttons = renderer.root.findAll((node) => typeof node.type !== 'string' && node.props.accessibilityRole === 'button' && typeof node.props.onPress === 'function');
  return { renderer, buttons, onSelect };
}

describe.each(['es', 'en'] as const)('mapa de 21 zonas con ancho estrecho (%s)', (locale) => {
  beforeEach(async () => { await i18n.changeLanguage(locale); });

  it.each([['front', 10], ['back', 11]] as const)('%s: cada zona tiene un botón con nombre y objetivo de al menos 48', async (side, count) => {
    const { renderer, buttons, onSelect } = await narrow(side, 200);
    expect(renderer.root.findAllByProps({ testID: 'sw15-zone-list' }).length).toBeGreaterThan(0);
    expect(buttons.map((b) => b.props.accessibilityLabel).sort()).toEqual(SW15_REGIONS[side].map((r) => r[locale]).sort());
    expect(buttons).toHaveLength(count);
    for (const b of buttons) {
      const style = Array.isArray(b.props.style) ? Object.assign({}, ...b.props.style) : b.props.style;
      expect(style.minHeight).toBeGreaterThanOrEqual(48);
    }
    act(() => buttons[0].props.onPress());
    expect(onSelect).toHaveBeenCalledWith(SW15_REGIONS[side][0]);
    act(() => renderer.unmount());
  });

  it('con etiquetas visibles no añade la lista de respaldo', async () => {
    const { renderer } = await narrow('front', 360);
    expect(renderer.root.findAllByProps({ testID: 'sw15-zone-list' })).toHaveLength(0);
    act(() => renderer.unmount());
  });
});

it.each(['light', 'dark'] as const)('en estrecho (%s) los 21 botones existen', async (scheme) => {
  applyAppearance(scheme);
  for (const [side, count] of [['front', 10], ['back', 11]] as const) {
    const { renderer, buttons } = await narrow(side, 200);
    expect(buttons).toHaveLength(count);
    act(() => renderer.unmount());
  }
  applyAppearance('system');
});
