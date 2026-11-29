/* PC encargo 8: TalkBack heard only «Peso: …» on the Weight screen chart; it must also hear the values. */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import '../../i18n';
import { LineChart } from '../../components/charts';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

describe('LineChart screen-reader label', () => {
  it('includes the first and latest values with their dates', () => {
    let r!: ReactTestRenderer;
    act(() => {
      r = create(
        <LineChart
          points={[
            { x: 1, value: 80, label: '1 nov' },
            { x: 2, value: 78.5, label: '20 nov' },
          ]}
          formatValue={(v) => `${v} kg`}
          accessibilityLabel="Peso"
        />,
      );
    });
    const node = r.root.find((n) => n.props.accessibilityRole === 'image' && typeof n.props.accessibilityLabel === 'string');
    const label = node.props.accessibilityLabel as string;
    expect(label).toContain('Peso');
    expect(label).toContain('80 kg');
    expect(label).toContain('78.5 kg');
    expect(label).toContain('20 nov');
  });
});
