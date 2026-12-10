/* «Reto de 28 días» (guide) and the other Galaxy titles use the serif heading face, as Metas and the ficha screens (QA 61). */
import { act, create } from 'react-test-renderer';

import { font } from '../../theme';
import { GTitle } from '../Galaxy';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

it('GTitle draws in the display serif', () => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<GTitle>Reto de 28 días</GTitle>);
  });
  const node = r.root.findAll((n) => n.props.accessibilityRole === 'header')[0];
  expect(Object.assign({}, ...[node.props.style].flat(3).filter(Boolean)).fontFamily).toBe(font.display);
  act(() => r.unmount());
});
