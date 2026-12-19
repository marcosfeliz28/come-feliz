import { Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import i18n from '../../i18n';
import { dietSheetPages } from '../../lib/dietSheet';
import type { DietMeal, PlanContent } from '../../lib/planContent';
import { DietSheet, SHEET_PIXELS, SHEET_WIDTH } from '../DietSheet';
import { Button } from '../ui';

const mockSave = jest.fn();
jest.mock('../../lib/saveDietImage', () => ({ saveDietImage: (...args: unknown[]) => mockSave(...args) }));
jest.mock('expo-router', () => ({ router: {}, Stack: { Screen: () => null } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: jest.fn(), kvDelete: jest.fn() }));

const m = (name: string, items: [string, string][]): DietMeal => ({ name, items: items.map(([food, amount]) => ({ food, amount })) });
const menu = (k: string): DietMeal[] => [
  m('Desayuno', [['Huevos enteros ' + k, '5'], ['Aguacate', '70 g']]),
  m('Almuerzo', [['Pechuga de pollo', '220 g'], ['Arroz blanco', '120 g']]),
  m('Merienda', [['Proteína whey', '2 scoops']]),
  m('Cena', [['Bistec magro', '200 g'], ['Yautía o ñame hervido', '150 g']]),
];
const plan = (keys: string[]): PlanContent => ({
  v: 2,
  kind: 'full',
  title: 'Pérdida de grasa y definición',
  weeks: 3,
  notes: 'Hidratación: 2 a 3 litros de agua al día\nEntrenamiento: 3 días por semana',
  days: keys.map((k, i) => ({ label: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][i]!, meals: menu(k) })),
});
const profile = { name: 'Alexis', sex: 'male', birthYear: 1984, heightCm: 165, weightKg: 74.4, activity: 'moderate', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' } as never;

let screen: ReactTestRenderer;
beforeAll(async () => {
  await i18n.changeLanguage('es');
});
async function render(p: PlanContent) {
  await act(async () => {
    screen = create(<DietSheet plan={p} pages={dietSheetPages(p)} profile={profile} coachName="Marcos Feliz" date="2026-12-19" />, {
      createNodeMock: (el) => ((el.props as { testID?: string }).testID?.startsWith('diet-sheet-') ? { el } : null),
    });
  });
}
const texts = () => screen.root.findAllByType(Text).map((n) => [n.props.children].flat().join(''));
afterEach(() => {
  if (screen) act(() => screen.unmount());
  jest.clearAllMocks();
});

it('draws one image for three groups of days, every food with its amount, the long ones whole', async () => {
  await render(plan(['A', 'B', 'C', 'A', 'C', 'B', 'C']));
  const all = texts();
  expect(all).toEqual(expect.arrayContaining(['LUNES – JUEVES', '(L – J)', '(X – V – D)', 'ALEXIS', 'Comida 1', 'Desayuno', '• Yautía o ñame hervido 150\u00A0g', '• Pechuga de pollo 220\u00A0g', 'Coach Marcos Feliz']));
  expect(all.join(' ')).not.toMatch(/prototipo|f[ée]lix/i);
  // No text is cut: nothing limits its lines.
  for (const n of screen.root.findAllByType(Text)) expect(n.props.numberOfLines).toBeUndefined();
  const buttons = screen.root.findAllByType(Button);
  expect(buttons.map((b) => b.props.title)).toEqual(['Descargar mi dieta']);
});

it('makes two images for five different menus and saves each at a fixed width, once per press', async () => {
  await render(plan(['A', 'B', 'C', 'D', 'E']));
  const buttons = screen.root.findAllByType(Button);
  expect(buttons.map((b) => b.props.title)).toEqual(['Descargar imagen 1 de 2', 'Descargar imagen 2 de 2']);
  act(() => {
    screen.root.findByProps({ testID: 'diet-sheet-2' }).props.onLayout({ nativeEvent: { layout: { width: SHEET_WIDTH, height: 700 } } });
  });
  mockSave.mockResolvedValueOnce('saved');
  await act(async () => {
    await Promise.all([buttons[1]!.props.onPress(), buttons[1]!.props.onPress()]);
  });
  expect(mockSave).toHaveBeenCalledTimes(1);
  expect(mockSave.mock.calls[0].slice(1)).toEqual(['2026-12-19-dieta-2', 'Descargar mi dieta', { width: SHEET_PIXELS, height: 2100 }]);
  expect(texts()).toContain('Imagen guardada en la carpeta elegida.');
});
