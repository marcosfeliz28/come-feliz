import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { preview21 } from '../../lib/preview21';
import { preview21Copy } from '../../lib/preview21Copy';
import { DietImage } from '../DietImage';
import { FormButton, FormField, FormSectionTitle, FormText } from '../formEditorial';

const mockSave = jest.fn();
jest.mock('../../lib/saveDietImage', () => ({
  saveDietImage: (...args: unknown[]) => mockSave(...args),
}));
jest.mock('expo-router', () => ({ router: {}, Stack: { Screen: () => null } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: jest.fn(), kvDelete: jest.fn() }));

let screen: ReactTestRenderer;
const capture = {};
async function render(en: boolean, hideNumbers: boolean) {
  const day = preview21('maintain', 3, en ? 'en' : 'es', 'home')[20];
  await act(async () => {
    screen = create(<DietImage day={day} firstDay="2026-12-12" en={en} hideNumbers={hideNumbers} />, {
      createNodeMock: el => (el.props as { testID?: string }).testID === 'diet-image' ? capture : null,
    });
  });
  return day;
}
const texts = () => screen.root.findAllByType(FormText).map(n => n.props.children);
afterEach(() => {
  if (screen) act(() => screen.unmount());
  jest.clearAllMocks();
});

it('uses the visible menu as accessible text and exports only the document on explicit request', async () => {
  const day = await render(false, false);
  const copy = preview21Copy(false);
  for (const meal of day.meals) {
    expect(texts()).toEqual(expect.arrayContaining([meal.time, meal.detail, copy.nutrition(meal)]));
  }
  expect(texts()).toContain(copy.nutrition(day.macros));
  expect(mockSave).not.toHaveBeenCalled();
  act(() => { screen.root.findByType(FormField).props.onChangeText('  Alex 2  '); });
  expect(screen.root.findAllByType(FormSectionTitle).map(n => n.props.children)).toContain('Menú de Alex 2');
  mockSave.mockResolvedValueOnce('saved');
  const button = screen.root.findByType(FormButton);
  expect(button.props.title).toBe('Descargar mi dieta');
  await act(async () => { await Promise.all([button.props.onPress(), button.props.onPress()]); });
  expect(mockSave).toHaveBeenCalledTimes(1);
  expect(mockSave.mock.calls[0][0]).toBeTruthy();
  expect(mockSave.mock.calls[0].slice(1)).toEqual(['2027-01-01', copy.download]);
  expect(texts()).toContain(copy.saved);
});

it('keeps the English portions but hides calorie and macro totals and reports a failed download', async () => {
  const day = await render(true, true);
  const copy = preview21Copy(true);
  expect(texts()).toContain(day.meals[0].detail);
  expect(texts().join(' ')).not.toContain('kcal');
  mockSave.mockRejectedValueOnce(new Error('disk'));
  const button = screen.root.findByType(FormButton);
  await act(async () => { await button.props.onPress(); });
  expect(texts()).toContain(copy.exportError);
  expect(button.props.disabled).toBe(false);
});
