import { Text as RNText } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { microsTitleKey } from '../../lib/hoyLayout';
import { applyTextSize } from '../../theme';
import { HoyG1Top } from '../hoyG1';
import { DayHeader } from '../today';

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 800, scale: 2, fontScale: mockFontScale }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }) }));

const mounted: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  mockFontScale = 1;
  applyTextSize('normal');
});
beforeEach(() => i18n.changeLanguage('es'));

async function top(): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<HoyG1Top dayLabel="Hoy" onPrev={jest.fn()} onNext={jest.fn()} nextDisabled />);
  });
  mounted.push(r);
  return r;
}
const sizeOf = (r: ReactTestRenderer, text: string) => {
  const n = r.root.findAll((x) => x.type === RNText && x.props.children === text)[0];
  return (Array.isArray(n.props.style) ? Object.assign({}, ...n.props.style.flat()) : n.props.style).fontSize as number;
};
const pillMin = (r: ReactTestRenderer) => r.root.findAll((x) => x.props.style && !Array.isArray(x.props.style) && x.props.style.minWidth !== undefined)[0].props.style.minHeight as number;

describe('Hoy G1 header', () => {
  test('the photo is absolute, covers (cover) and has an explicit height, also before it is measured', async () => {
    const r = await top();
    const img = r.root.findAll((x) => x.props.resizeMode === 'cover')[0];
    const shade = r.root.findAll((x) => x.props.preserveAspectRatio === 'none')[0];
    expect(img.props.style).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 });
    expect(typeof img.props.style.height).toBe('number');
    expect(typeof shade.props.height).toBe('number');
    const box = r.root.findAll((x) => typeof x.props.onLayout === 'function')[0];
    await act(async () => box.props.onLayout({ nativeEvent: { layout: { width: 390, height: 410 } } }));
    expect(r.root.findAll((x) => x.props.resizeMode === 'cover')[0].props.style).toMatchObject({ width: 390, height: 410 });
    expect(r.root.findAll((x) => x.props.preserveAspectRatio === 'none')[0].props).toMatchObject({ width: 390, height: 410 });
  });

  test('«Come Feliz» and the day selector grow with «Muy grande» and the phone text size', async () => {
    const normal = await top();
    const t0 = sizeOf(normal, 'Come Feliz');
    const d0 = sizeOf(normal, 'Hoy');
    const p0 = pillMin(normal);
    applyTextSize('xlarge');
    mockFontScale = 1.3;
    const big = await top();
    expect(sizeOf(big, 'Come Feliz')).toBeGreaterThan(t0);
    expect(sizeOf(big, 'Hoy')).toBeGreaterThan(d0);
    expect(pillMin(big)).toBeGreaterThan(p0);
  });
});

describe('Hoy G1 detail', () => {
  test('the micronutrients title says «de hoy» only on today', () => {
    expect(i18n.t(microsTitleKey(0), { day: 'Hoy' })).toContain('de hoy');
    expect(i18n.t(microsTitleKey(1), { day: 'Ayer' })).toBe('Fibra, azúcares y sodio · Ayer');
    expect(i18n.t(microsTitleKey(5), { day: '26 de noviembre' })).not.toContain('hoy');
  });

  test('DayHeader bare repeats neither title nor date nor arrows, but keeps the streak', async () => {
    let r!: ReactTestRenderer;
    await act(async () => {
      r = create(<DayHeader bare title="Ayer" dateLabel="29 de noviembre" aside={<RNText>Racha 3</RNText>} onPrev={jest.fn()} onNext={jest.fn()} nextDisabled={false} />);
    });
    mounted.push(r);
    const s = JSON.stringify(r.toJSON());
    expect(s).toContain('Racha 3');
    expect(s).not.toContain('Ayer');
    expect(s).not.toContain('29 de noviembre');
  });
});
