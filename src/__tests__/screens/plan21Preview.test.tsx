import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import PlanProductScreen from '../../app/plan-product';
import PlanEligibilityScreen from '../../app/plan-eligibility';
import { FormButton, FormChoice, FormHeading, FormScreen, FormText } from '../../components/formEditorial';
import { ExerciseThumb } from '../../components/ExerciseThumb';
import { Plan21Preview } from '../../components/Plan21Preview';
import { preview21 } from '../../lib/preview21';
import i18n from '../../i18n';
import { useApp } from '../../store/app';

const mockPush = jest.fn();
let mockParams: Record<string, string>;
let mockStore = false;
const mockPurchase = jest.fn();
jest.setTimeout(30000);
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args), back: jest.fn() },
  useFocusEffect: jest.requireActual('react').useEffect,
  useLocalSearchParams: () => mockParams,
  Stack: { Screen: () => null },
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('../../config', () => {
  const real = jest.requireActual('../../config');
  return { ...real, FEATURES: new Proxy(real.FEATURES, { get: (t, key) => key === 'plansStore' ? mockStore : t[key] }) };
});
jest.mock('../../lib/planPush', () => ({ offerPlanPush: jest.fn(), planPushTexts: jest.fn() }));
jest.mock('../../lib/notifications', () => ({}));
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: jest.fn(), kvDelete: jest.fn() }));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: async () => [] }));
jest.mock('../../lib/planNoticeSource', () => ({ askedCapacityNotice: async () => null }));
jest.mock('../../lib/purchases', () => ({
  purchase: (...a: unknown[]) => mockPurchase(...a), purchasesAvailable: () => false, loadPlanProduct: async () => null,
}));

let r: ReactTestRenderer;
const render = async (el: React.ReactElement) => { await act(async () => { r = create(el); }); };
const press = async (fn: () => void) => { await act(async () => { fn(); }); };
const buttons = () => r.root.findAllByType(FormButton);
const button = (title: string) => buttons().find(n => n.props.title === title)!;
const choose = async (label: string) => press(r.root.findAllByType(FormChoice).find(n => n.props.label === label)!.props.onPress);
const page = () => r.root.findByType(FormHeading).props.title;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockParams = { line: 'plan', weeks: '4' };
  mockPush.mockReset();
  mockStore = false;
  useApp.setState({ ready: true, profile: null });
});
afterEach(() => {
  if (r) act(() => r.unmount());
  expect(mockPurchase).not.toHaveBeenCalled();
});

async function checkEligibility(exclude = false) {
  await render(<PlanEligibilityScreen />);
  const answers = r.root.findAllByType(FormChoice).filter(n => n.props.label === i18n.t('plans.eligibility.no'));
  expect(answers.length).toBeGreaterThan(0);
  for (const answer of answers) await press(answer.props.onPress);
  if (exclude) await choose(i18n.t('plans.eligibility.yes'));
  await choose(i18n.t('plans.eligibility.consentPlan'));
  const check = button(i18n.t('plans.eligibility.submit'));
  expect(check.props.disabled).toBe(false);
  await press(check.props.onPress);
}

it('enters after the complete product and eligibility, connects all three sections, drops the sample on exit', async () => {
  await render(<PlanProductScreen />);
  const entry = r.root.findAll(n => !!n.props.onPress && n.props.title === i18n.t('plans.product.check'))[0];
  await press(entry.props.onPress);
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/plan-eligibility', params: { product: 'plan_4' } });
  mockParams = mockPush.mock.calls[0][0].params;
  act(() => r.unmount());
  await checkEligibility();
  const start = 'Probar un ejemplo de 21 días';
  await press(button(start).props.onPress);
  expect(page()).toBe('Tu plan empieza');
  await press(button('Empezar cuestionario').props.onPress);
  expect(button('Elegir meta').props.disabled).toBe(true);
  await choose('3 días');
  await choose('Gimnasio');
  await press(button('Elegir meta').props.onPress);
  expect(button('Ver los 21 días').props.disabled).toBe(true);
  await choose('Mantener');
  await press(button('Ver los 21 días').props.onPress);
  const [first] = preview21('maintain', 3, 'es', 'gym');
  const texts = () => r.root.findAllByType(FormText).map(n => n.props.children);
  expect(texts()).toContain(first.meals[0].detail);
  expect(texts()).toContainEqual(expect.stringContaining(first.macros.kcal + ' kcal'));
  await choose('Protocolo de suplementos');
  await press(button('Abrir ficha').props.onPress);
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/supplement', params: { id: first.supplements[0].id } });
  await choose('Rutina');
  expect(r.root.findAllByType(ExerciseThumb).map(n => n.props.id)).toEqual(first.exercises.map(e => e.id));
  await press(button('Ver técnica').props.onPress);
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/workout-exercise', params: { id: first.exercises[0].id, source: 'plan' } });
  await choose('2');
  expect(texts()).toContain('Día de descanso');
  await choose('Semana 3');
  await choose('21');
  expect(page()).toBe('Día 21 de 21');
  await press(button('Salir del ejemplo').props.onPress);
  await press(button(start).props.onPress);
  await press(button('Empezar cuestionario').props.onPress);
  expect(button('Elegir meta').props.disabled).toBe(true);
});

it.each([['plan_4', true, false], ['plan_4', false, true], ['dieta_4', false, false]] as const)(
  'hides preview for product %s with exclusion %s and store %s', async (product, exclude, store) => {
    mockParams = { product };
    mockStore = store;
    await checkEligibility(exclude);
    expect(button('Probar un ejemplo de 21 días')).toBeUndefined();
  });

it('supports English and back navigation without losing the questionnaire', async () => {
  await i18n.changeLanguage('en');
  await render(<Plan21Preview onExit={jest.fn()} />);
  await press(button('Start questionnaire').props.onPress);
  await choose('2 days');
  await choose('Home without equipment');
  await press(button('Choose a goal').props.onPress);
  await choose('Gain weight');
  await press(button('View 21 days').props.onPress);
  expect(page()).toBe('Day 1 of 21');
  await press(r.root.findByType(FormScreen).props.onBack);
  await choose('Lose weight');
  await press(button('View 21 days').props.onPress);
  expect(r.root.findByType(FormHeading).props.subtitle).toContain('Lose weight');
});
