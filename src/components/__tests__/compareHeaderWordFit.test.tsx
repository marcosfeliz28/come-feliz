import { Dimensions, PixelRatio, StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { CompareCard } from '../CompareCard';

/*
 * QA 73 (P-237): with «Muy grande» the header «Diferencia» of the Progreso comparison split mid-word («Dife-rencia»). The header
 * cells are WordFitText now: a one-word header cannot wrap, so it is one line that shrinks to its column.
 */
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]), router: { push: jest.fn() } };
});
jest.mock('../../db/repo', () => ({
  getDailyTotals: jest.fn(async () => []),
  getWaterRange: jest.fn(async () => []),
  listCompleteDays: jest.fn(async () => []),
  listWeights: jest.fn(async () => []),
}));

let r: ReactTestRenderer | undefined;
afterEach(() => {
  act(() => r?.unmount());
  r = undefined;
});

it('the «Diferencia» header is one fitted line, never split mid-word', async () => {
  await i18n.changeLanguage('es');
  act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'] }));
  await act(async () => {
    r = create(<CompareCard goals={{ kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never} units="metric" />);
  });
  const header = r!.root.findAll((n) => typeof n.type !== 'string' && n.props.children === i18n.t('compare.diff') && n.props.numberOfLines === 1);
  expect(header.length).toBeGreaterThan(0);
  expect(header[0]!.props.adjustsFontSizeToFit).toBe(true);
});

it('the «Últimos 7» / «7 anteriores» headers shrink their longest word to its column at 1,3 and 2,0, never splitting it (QA 74)', async () => {
  await i18n.changeLanguage('es');
  act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'] }));
  const spy = jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(2);
  try {
    await act(async () => {
      r = create(<CompareCard goals={{ kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never} units="metric" />);
    });
    const cell = r!.root.findAll((n) => typeof n.type === 'string' && n.props.children === i18n.t('compare.prev7') && typeof n.props.onLayout === 'function')[0]!;
    act(() => cell.props.onLayout({ nativeEvent: { layout: { width: 66 } } }));
    const after = r!.root.findAll((n) => typeof n.type === 'string' && n.props.children === i18n.t('compare.prev7') && typeof n.props.onLayout === 'function')[0]!;
    const size = StyleSheet.flatten(after.props.style).fontSize as number;
    // «anteriores» is 10 letters: at the capped scale (1,5) its estimated width must fit the 66 dp column
    expect(size * 1.5 * 10 * 0.52).toBeLessThanOrEqual(66 + 0.5);
  } finally {
    spy.mockRestore();
  }
});

it('at a large system font the header columns get equal width and «Diferencia» keeps its fitted size instead of shrinking to 7', async () => {
  await i18n.changeLanguage('es');
  act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'] }));
  const spy = jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(1.3);
  try {
    await act(async () => {
      r = create(<CompareCard goals={{ kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never} units="metric" />);
    });
    const find = () => r!.root.findAll((n) => typeof n.type === 'string' && n.props.children === i18n.t('compare.diff') && typeof n.props.onLayout === 'function')[0]!;
    // stacked: the diff header's flex matches the other two value columns (1.2), not the cramped 1
    expect(StyleSheet.flatten(find().props.style).flex).toBe(1.2);
    act(() => find().props.onLayout({ nativeEvent: { layout: { width: 90 } } }));
    expect(StyleSheet.flatten(find().props.style).fontSize as number).toBeGreaterThan(9);
  } finally {
    spy.mockRestore();
  }
});

/** The Jest RN mock reports fontScale 2: pin the system scale to 1 so only the in-app text size can trigger the stacked layout. */
function pinSystemScale(scale: number) {
  const real = Dimensions.get.bind(Dimensions);
  const dim = jest.spyOn(Dimensions, 'get').mockImplementation((k: 'window' | 'screen') => ({ ...real(k), fontScale: scale }));
  const px = jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(scale);
  return () => {
    dim.mockRestore();
    px.mockRestore();
  };
}

it('with the in-app «Muy grande» (xlarge) and a normal system scale the columns also stack (OUKITEL C52: it stayed 53x9 px)', async () => {
  await i18n.changeLanguage('es');
  act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'], textSize: 'xlarge' }));
  const restore = pinSystemScale(1);
  try {
    await act(async () => {
      r = create(<CompareCard goals={{ kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never} units="metric" />);
    });
    const find = () => r!.root.findAll((n) => typeof n.type === 'string' && n.props.children === i18n.t('compare.diff') && typeof n.props.onLayout === 'function')[0]!;
    expect(StyleSheet.flatten(find().props.style).flex).toBe(1.2);
  } finally {
    restore();
    act(() => useApp.setState({ textSize: 'normal' }));
  }
});

it('with the app text at «Normal» and a normal system scale the compact layout is unchanged', async () => {
  await i18n.changeLanguage('es');
  act(() => useApp.setState({ toolEntitlements: ['macros_avanzada'], textSize: 'normal' }));
  const restore = pinSystemScale(1);
  try {
    await act(async () => {
      r = create(<CompareCard goals={{ kcal: 2000, protein: 100, carbs: 250, fat: 70 } as never} units="metric" />);
    });
    const find = () => r!.root.findAll((n) => typeof n.type === 'string' && n.props.children === i18n.t('compare.diff') && typeof n.props.onLayout === 'function')[0]!;
    expect(StyleSheet.flatten(find().props.style).flex).toBe(1);
  } finally {
    restore();
  }
});
