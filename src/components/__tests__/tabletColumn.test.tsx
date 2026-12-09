/*
 * QA 52 (emulator D, tablet ~800 dp): screens used the whole width. The shared containers keep a centered column of at
 * most ~750 dp (side padding included); `wide` card lists widen only on a laptop-wide window.
 */
import { StyleSheet, Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { CONTENT_COLUMN_MAX, contentColumnMaxWidth, WIDE_COLUMN_MIN_WIDTH, WIDE_CONTENT_MAX_WIDTH } from '../../theme';
import { EdScreen } from '../editorial';
import { GalaxyScreen } from '../Galaxy';
import { ListScreen } from '../ListScreen';
import { Screen } from '../ui';

const mockDims = { width: 800, height: 1280, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => mockDims }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { back: jest.fn(), canGoBack: () => false, replace: jest.fn(), push: jest.fn() }, usePathname: () => '/x' }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer | undefined;
afterEach(() => { if (r) act(() => r!.unmount()); r = undefined; mockDims.width = 800; });
const column = (el: React.ReactElement) => {
  act(() => { r = create(el); });
  const scroll = r!.root.findAll((n) => typeof n.props.contentContainerStyle !== 'undefined')[0]!;
  return StyleSheet.flatten(scroll.props.contentContainerStyle);
};

describe('content column on wide screens', () => {
  it('the rule: ~750 dp, and the wide column only from a laptop-wide window', () => {
    expect(CONTENT_COLUMN_MAX).toBe(750);
    expect(contentColumnMaxWidth(800)).toBe(750);
    expect(contentColumnMaxWidth(800, true)).toBe(750);
    expect(contentColumnMaxWidth(WIDE_COLUMN_MIN_WIDTH, true)).toBe(WIDE_CONTENT_MAX_WIDTH);
    expect(contentColumnMaxWidth(360)).toBe(750);
  });

  it.each([
    ['Screen', <Screen key="s"><Text>x</Text></Screen>],
    ['Screen wide', <Screen key="w" wide><Text>x</Text></Screen>],
    ['EdScreen', <EdScreen key="e"><Text>x</Text></EdScreen>],
    ['EdScreen wide', <EdScreen key="ew" wide><Text>x</Text></EdScreen>],
    ['GalaxyScreen', <GalaxyScreen key="g" header={false}><Text>x</Text></GalaxyScreen>],
    ['ListScreen', <ListScreen key="l" data={[1]} renderItem={() => <Text>x</Text>} />],
  ])('%s on an 800 dp tablet is centered and at most 750 dp wide', (_name, el) => {
    const style = column(el);
    expect(style.maxWidth).toBe(750);
    expect(style.alignSelf).toBe('center');
    expect(style.width).toBe('100%');
  });

  it('a wide card list widens on a laptop-wide window', () => {
    mockDims.width = 1280;
    expect(column(<Screen wide><Text>x</Text></Screen>).maxWidth).toBe(WIDE_CONTENT_MAX_WIDTH);
  });
});

