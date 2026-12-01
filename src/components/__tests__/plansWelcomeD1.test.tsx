import { Dimensions } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import * as theme from '../../theme';
import { D1_CAMINATA } from '../paqueteUnico';
import { PlansWelcome } from '../PlansWelcome';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn(), canGoBack: () => false }, useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../theme', () => ({ ...jest.requireActual<typeof import('../../theme')>('../../theme'), useIsLight: jest.fn() }));

jest.setTimeout(30000);

const mounted: ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach((r) => r.unmount())));
beforeEach(() => i18n.changeLanguage('es'));

async function show(light: boolean, width: number) {
  (theme.useIsLight as jest.Mock).mockReturnValue(light);
  Dimensions.set({ window: { width, height: 800, scale: 2, fontScale: 1 } });
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<PlansWelcome path={null} onPick={jest.fn()} showError={false} onStart={jest.fn()} />);
  });
  mounted.push(r);
  return r;
}

describe('bienvenida: foto D1 (aprobada 1 dic 2026)', () => {
  it.each([
    [true, 390, 'light', 'large'],
    [false, 390, 'dark', 'large'],
    [true, 320, 'light', 'compact'],
    [false, 320, 'dark', 'compact'],
  ] as const)('claro=%s a %i dp muestra la foto %s %s, completa y decorativa', async (light, width, tema, tam) => {
    const r = await show(light, width);
    const photo = r.root.findByProps({ testID: 'welcome-d1-photo' });
    expect(photo.props.source).toBe(D1_CAMINATA[tema][tam]);
    expect(photo.props.resizeMode).toBe('contain');
    expect(photo.props.accessible).toBe(false);
  });

  it('los textos, el radiogroup y la región viva siguen como estaban', async () => {
    const r = await show(true, 390);
    expect(r.root.findAll((n) => n.props?.accessibilityRole === 'radiogroup').length).toBeGreaterThan(0);
    expect(r.root.findAll((n) => n.props?.accessibilityRole === 'radio' && 'onPress' in n.props)).toHaveLength(2);
    expect(r.root.findAll((n) => n.props?.accessibilityLiveRegion === 'polite').length).toBeGreaterThan(0);
  });
});
