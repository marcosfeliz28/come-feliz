import { StyleSheet } from 'react-native';
import { act, create } from 'react-test-renderer';

import { TopInsetCover } from '../TopInsetCover';

let mockTop = 36;
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: mockTop, bottom: 0, left: 0, right: 0 }) }));

describe('TopInsetCover', () => {
  it('covers exactly the top inset with the page color and lets touches through', () => {
    mockTop = 36;
    let tree!: ReturnType<typeof create>;
    act(() => {
      tree = create(<TopInsetCover color="#FAF5EC" />);
    });
    const node = tree.root.findByProps({ testID: 'top-inset-cover' });
    expect(StyleSheet.flatten(node.props.style)).toMatchObject({ position: 'absolute', top: 0, height: 36, backgroundColor: '#FAF5EC' });
    expect(node.props.pointerEvents).toBe('none');
  });

  it('renders nothing without a top inset (web, no notch)', () => {
    mockTop = 0;
    let tree!: ReturnType<typeof create>;
    act(() => {
      tree = create(<TopInsetCover color="#FAF5EC" />);
    });
    expect(tree.toJSON()).toBeNull();
  });
});
