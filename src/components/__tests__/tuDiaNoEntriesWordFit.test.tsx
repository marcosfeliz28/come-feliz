import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';

import i18n from '../../i18n';
import { TuDiaCard } from '../TuDiaCard';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

type Props = React.ComponentProps<typeof TuDiaCard>;
const zero = { kcal: 0, protein: 0, carbs: 0, fat: 0 } as Props['totals'];
const goals = { kcal: 2000, protein: 120, carbs: 250, fat: 70 };

// QA 18-dic (ZTE, Android a 2,0 y letra Muy grande): «Sin registros» partía «registros» en el anillo de Tu Día.
test('«Sin registros» in the Tu Día ring wraps only between words (WordFitText), never inside a word', async () => {
  await i18n.changeLanguage('es');
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<TuDiaCard totals={zero} goals={goals} empty view="kcal" onToggleView={jest.fn()} onEditGoal={jest.fn()} />);
  });
  const label = r.root.findAll((n) => n.type === Text && n.props.children === 'Sin registros');
  expect(label).toHaveLength(1);
  // WordFitText's multi-word mode: breaks only at spaces and sizes the text so its longest word fits.
  expect(label[0]!.props.textBreakStrategy).toBe('simple');
  expect(typeof label[0]!.props.onLayout).toBe('function');
  act(() => r.unmount());
});
