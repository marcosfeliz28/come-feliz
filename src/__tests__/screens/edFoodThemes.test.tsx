/*
 * UI audit of 8 Dec 2026, §4.6: the food logging sub-screens move to the editorial design (back bar with the brand, serif
 * title, editorial cards). The theme changes only the colors: light and dark show the same texts, controls and fields, in
 * the same order, with real data loaded (the repo is replaced by jest.fn; nothing touches a database).
 */
import CompareScreen from '../../app/compare';
import CopyMealScreen from '../../app/copy-meal';
import CustomFoodScreen from '../../app/custom-food';
import FoodScreen from '../../app/food';
import MealScreen from '../../app/meal';
import PendingPhotosScreen from '../../app/pending-photos';
import RecipeScreen from '../../app/recipe';
import PlateScreen from '../../app/plate';
import SaveMealScreen from '../../app/save-meal';
import SavedMealsScreen from '../../app/saved-meals';
import i18n from '../../i18n';
import { usePlateDraft } from '../../store/plateDraft';
import { bothThemes } from '../../testing/themeParity';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true, setParams: jest.fn() },
    Stack: { Screen: () => null },
    useRoute: () => ({ key: undefined }),
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined, setOptions: jest.fn() }),
    usePathname: () => '/',
  };
});
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: jest.fn(), blockLeave: jest.fn() }) }));
jest.mock('../../lib/pendingPhotos', () => ({ listPendingPhotos: jest.fn(), addPendingPhoto: jest.fn(), deletePendingPhoto: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/repo', () => ({
  listDayMeals: jest.fn(),
  copyMeal: jest.fn(),
  getEntriesForDate: jest.fn(),
  saveMeal: jest.fn(),
  listSavedMeals: jest.fn(),
  logSavedMeal: jest.fn(),
  deleteSavedMeal: jest.fn(),
  addEntries: jest.fn(),
  kvSet: jest.fn(async () => undefined),
  kvGet: jest.fn(async () => null),
  kvDelete: jest.fn(async () => undefined),
  getCustomFood: jest.fn(),
  saveCustomFood: jest.fn(),
  deleteCustomFood: jest.fn(),
  getRecipe: jest.fn(),
  saveRecipe: jest.fn(),
  deleteRecipe: jest.fn(),
  listCustomPortions: jest.fn(async () => []),
  isFavorite: jest.fn(async () => false),
  getEntry: jest.fn(),
  cacheFood: jest.fn(async () => undefined),
}));

const repo = jest.requireMock<Record<string, jest.Mock>>('../../db/repo');
const ENTRY = { id: 1, date: '2026-12-06', meal: 'lunch', foodKey: 'g:1', name: 'Arroz', brand: null, grams: 100, servingLabel: '100 g', quantity: 1, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, createdAt: 1 };

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

it('copiar comida: the editorial title, the day card and its button, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-07' };
  repo.listDayMeals.mockResolvedValue([{ date: '2026-12-06', meal: 'lunch', entries: [ENTRY], kcal: 130 }]);
  const { light, dark } = await bothThemes(() => <CopyMealScreen />);
  expect(light.texts).toContain(i18n.t('copyMeal.title', { meal: i18n.t('meals.lunch') }));
  expect(light.texts).toContain('Arroz');
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `header:`, `button:${i18n.t('copyMeal.copy', { count: 1 })}`]));
  expect(dark).toEqual(light);
});

it('guardar comida: the name field, the sub-heading over the foods and the save button, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-06' };
  repo.getEntriesForDate.mockResolvedValue([ENTRY]);
  const { light, dark } = await bothThemes(() => <SaveMealScreen />);
  expect(light.texts).toContain(i18n.t('saveMeal.title'));
  expect(light.roles).toEqual(expect.arrayContaining([`header:`, 'checkbox:', `button:${i18n.t('saveMeal.save', { count: 1 })}`]));
  expect(light.texts).toContain(i18n.t('saveMeal.pick'));
  expect(light.inputs).toHaveLength(1);
  expect(dark).toEqual(light);
});

it('comidas guardadas: a saved meal with its log and delete buttons, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-06' };
  repo.listSavedMeals.mockResolvedValue([{ id: 3, name: 'Mi almuerzo', kcal: 130, items: [{ name: 'Arroz' }] }]);
  const { light, dark } = await bothThemes(() => <SavedMealsScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('savedMeals.title'), 'Mi almuerzo']));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('savedMeals.delete', { name: 'Mi almuerzo' })}`, `button:${i18n.t('savedMeals.log', { meal: i18n.t('meals.lunch') })}`]));
  expect(dark).toEqual(light);
});

it('arma tu plato: the meal choice, the foods card and the save button, the same in light and dark', async () => {
  const { id: _id, createdAt: _at, ...item } = ENTRY;
  usePlateDraft.setState({ meal: 'lunch', date: '2026-12-06', items: [{ ...item, meal: 'lunch', group: null }] });
  const { light, dark } = await bothThemes(() => <PlateScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('plateBuilder.eyebrow'), i18n.t('plateBuilder.title', { meal: i18n.t('meals.lunch') }), 'Arroz']));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('plateBuilder.remove', { name: 'Arroz' })}`, `button:${i18n.t('plateBuilder.save', { meal: i18n.t('meals.lunch') })}`]));
  expect(dark).toEqual(light);
});

it('comparar: the basis choice, the comparison card and the buttons, the same in light and dark', async () => {
  mockParams = { a: 'local:b-arroz-blanco-hervido', b: 'local:b-arroz-blanco-hervido' };
  const { light, dark } = await bothThemes(() => <CompareScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('compareFoods.title'), i18n.t('compareFoods.per100')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('compareFoods.change')}`]));
  expect(dark).toEqual(light);
});

it('alimento propio: the two cards of fields, the sub-heading over the values and «Guardar», the same in light and dark', async () => {
  mockParams = {};
  const { light, dark } = await bothThemes(() => <CustomFoodScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('custom.titleNew'), i18n.t('custom.valuesPer')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('common.save')}`]));
  expect(light.inputs.length).toBeGreaterThanOrEqual(8);
  expect(dark).toEqual(light);
});

it('receta: the fields, «Ingredientes» and «Añadir ingrediente», the same in light and dark', async () => {
  mockParams = {};
  const { light, dark } = await bothThemes(() => <RecipeScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('recipe.titleNew'), i18n.t('recipe.ingredients')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('recipe.addIngredient')}`, `button:${i18n.t('common.save')}`]));
  expect(light.inputs).toHaveLength(3);
  expect(dark).toEqual(light);
});

it('tu plato (comida del día): totals, the foods card and the actions, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-06' };
  repo.getEntriesForDate.mockResolvedValue([ENTRY]);
  const { light, dark } = await bothThemes(() => <MealScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('meal.eyebrow'), i18n.t('meals.lunch'), 'Arroz']));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('diary.addTo', { meal: i18n.t('meals.lunch') })}`, `button:${i18n.t('diary.copyFromDay')}`]));
  expect(dark).toEqual(light);
});

it('detalle de alimento: the favourite, the name, the portion sub-heading and the add button, the same in light and dark', async () => {
  mockParams = { key: 'local:b-arroz-blanco-hervido', meal: 'lunch', date: '2026-12-06' };
  const { light, dark } = await bothThemes(() => <FoodScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('food.eyebrowReview'), i18n.t('food.serving'), i18n.t('food.meal')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('food.addToMeal', { meal: i18n.t('meals.lunch') })}`]));
  expect(light.roles.some((r) => r.startsWith('header:'))).toBe(true);
  expect(dark).toEqual(light);
});

it('fotos por registrar: the new photo choices, a waiting photo and its actions, the same in light and dark', async () => {
  mockParams = {};
  jest.requireMock<Record<string, jest.Mock>>('../../lib/pendingPhotos').listPendingPhotos.mockResolvedValue([{ id: 4, date: '2026-12-06', meal: 'lunch', uri: 'file:///p.jpg' }]);
  const { light, dark } = await bothThemes(() => <PendingPhotosScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('pending.title'), i18n.t('pending.newPhoto'), i18n.t('pending.waiting', { count: 1 })]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('pending.log')}`, `button:${i18n.t('pending.analyze')}`]));
  expect(dark).toEqual(light);
});
