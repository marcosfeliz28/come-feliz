import { Image } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { FOOD_ART_KINDS } from '../../lib/foodArt';
import { FoodArt } from '../FoodArt';
import { FOOD_ART_PHOTOS } from '../higgsfieldFotos';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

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

// A food without its own photo shows the photograph of its kind (Higgsfield, 29 Nov 2026); the drawing is the last resort.
describe('FoodArt fallback photos', () => {
  it.each([...FOOD_ART_KINDS])('%s shows its photo, not the drawing', (kind) => {
    const r = render(<FoodArt kind={kind} width={64} />);
    expect(r.root.findAllByType(SvgXml)).toHaveLength(0);
    expect(r.root.findByType(Image).props.source).toBe(FOOD_ART_PHOTOS[kind].small);
  });

  it('uses the 192 px file up to 96 dp and the 384 px file above it', () => {
    expect(render(<FoodArt kind="rice" width={96} />).root.findByType(Image).props.source).toBe(FOOD_ART_PHOTOS.rice.small);
    expect(render(<FoodArt kind="rice" width={120} />).root.findByType(Image).props.source).toBe(FOOD_ART_PHOTOS.rice.large);
    expect(render(<FoodArt kind="rice" width={200} height={80} />).root.findByType(Image).props.source).toBe(FOOD_ART_PHOTOS.rice.large);
  });

  it('is hidden from screen readers', () => {
    const r = render(<FoodArt kind="soup" width={64} />);
    expect(r.root.findByType(Image).props.accessible).toBe(false);
  });

  it('falls back to the drawing only when the picture fails to load', () => {
    const r = render(<FoodArt kind="coffee" width={72} />);
    act(() => r.root.findByType(Image).props.onError());
    expect(r.root.findAllByType(Image)).toHaveLength(0);
    expect(r.root.findAllByType(SvgXml)).toHaveLength(1);
  });

  it('a photo the person took still comes first', () => {
    const r = render(<FoodArt kind="fish" width={72} photoUri="file:///x.jpg" />);
    expect(r.root.findByType(Image).props.source).toEqual({ uri: 'file:///x.jpg' });
  });
});
