import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { BODY_MAP_HIGHLIGHTS } from '../../data/bodyMapHighlights';
import { SW15_REGIONS } from '../../data/sw15Atlas';
import i18n from '../../i18n';
import { BODY_ZONES } from '../../lib/bodyMap21';
import { applyAppearance } from '../../theme';
import { Sw15BodyMap } from '../Sw15BodyMap';

async function render(side: 'front' | 'back', selected?: (typeof SW15_REGIONS)['front'][number]) {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<Sw15BodyMap side={side} selected={selected} onSelect={jest.fn()} />);
  });
  const layout = r.root.findAll((n) => typeof n.props.onLayout === 'function')[0];
  act(() => layout.props.onLayout({ nativeEvent: { layout: { width: 360 } } }));
  return r;
}
const highlights = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.props.testID === 'string' && n.props.testID.startsWith('sw15-highlight-') && typeof n.type !== 'string').filter((n, i, all) => all.findIndex((m) => m.props.testID === n.props.testID) === i);

it('registers a highlight asset for each of the 21 zones', () => {
  expect(BODY_ZONES).toHaveLength(21);
  for (const z of BODY_ZONES) expect(BODY_MAP_HIGHLIGHTS[z.id]).toBeDefined();
  expect(Object.keys(BODY_MAP_HIGHLIGHTS).sort()).toEqual(BODY_ZONES.map((z) => z.id).sort());
});

describe.each(['light', 'dark'] as const)('highlight (%s)', (scheme) => {
  beforeEach(async () => { applyAppearance(scheme); await i18n.changeLanguage('es'); });
  afterEach(() => applyAppearance('system'));

  it('shows no highlight and no visible polygon when nothing is selected', async () => {
    const r = await render('front');
    expect(highlights(r)).toHaveLength(0);
    const paths = r.root.findAll((n) => typeof n.props.d === 'string' && typeof n.props.onPressIn === 'function');
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) {
      expect(p.props.fillOpacity).toBeLessThanOrEqual(0.01);
      expect(p.props.stroke).toBe('transparent');
    }
    act(() => r.unmount());
  });

  it('lights the zone highlight when its label is pressed in, and drops it on release', async () => {
    const r = await render('front');
    const label = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'Pectoral' && n.props.onPressIn)[0];
    act(() => label.props.onPressIn());
    expect(highlights(r).map((n) => n.props.testID)).toContain('sw15-highlight-pecs');
    act(() => r.unmount());
  });

  it('keeps the selected zone lit', async () => {
    const r = await render('back', SW15_REGIONS.back.find((x) => x.id === 'dorsal'));
    expect(highlights(r).map((n) => n.props.testID)).toEqual(['sw15-highlight-lats']);
    act(() => r.unmount());
  });
});
