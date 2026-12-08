/*
 * UI audit of 8 Dec 2026 (A2; owner, 8 Dec): the logo of the tab screens (EdBrand) goes to Inicio, as the «Come Feliz» header
 * logo (AppHeader) does.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { EdBrand } from '../editorial';

const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({ router: { dismissTo: (href: string) => mockDismissTo(href) } }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

it.each(['default', 'plain', 'split', 'caps'] as const)('the %s logo is a button that goes to Inicio', (look) => {
  let r!: ReactTestRenderer;
  act(() => { r = create(<EdBrand look={look} />); });
  const logo = r.root.findAll((node) => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === i18n.t('common.home') && typeof node.props.onPress === 'function');
  expect(logo.length).toBeGreaterThan(0);
  act(() => logo[0]!.props.onPress());
  expect(mockDismissTo).toHaveBeenLastCalledWith('/');
  act(() => r.unmount());
});
