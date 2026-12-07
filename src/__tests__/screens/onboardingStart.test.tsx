/*
 * First use (owner point 15, from Dot's web review of 6 Dec 2026): the welcome has a way back, and step 1 says what is wrong
 * with each field instead of a generic «Revisa este valor». Only the router, the insets, the icons and reanimated are replaced.
 */
import { Text, TextInput } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import OnboardingScreen from '../../app/onboarding';
import { aboutFieldMessage, birthYearError } from '../../components/ProfileForm';
import i18n from '../../i18n';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
const mockCanGoBack = { value: true };
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => mockCanGoBack.value },
  Redirect: () => null,
  useLocalSearchParams: () => ({}),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const mockRouter = (jest.requireMock('expo-router') as { router: Record<string, jest.Mock> }).router;
let root: ReactTestRenderer | null = null;

beforeEach(async () => {
  Object.values(mockRouter).forEach((f) => f.mockClear?.());
  mockCanGoBack.value = true;
  await i18n.changeLanguage('es');
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
});

const texts = () => root!.root.findAllByType(Text).map((n) => [n.props.children].flat().join(''));
const button = (label: string): ReactTestInstance => {
  const found = root!.root.findAll((n) => n.props.accessibilityRole === 'button' && JSON.stringify(n.findAllByType(Text).map((t) => t.props.children)).includes(label));
  if (!found[0]) throw new Error(`no button «${label}»`);
  return found[0];
};
const press = (label: string) => act(() => button(label).props.onPress());

async function mount() {
  await act(async () => {
    root = create(<OnboardingScreen />);
    await new Promise((r) => setTimeout(r, 0));
  });
}

describe('welcome', () => {
  it('offers «Volver» next to «Empezar»: back where the person came from', async () => {
    await mount();
    expect(texts()).toEqual(expect.arrayContaining(['Empezar', 'Volver']));
    press('Volver');
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('with nothing behind it (a direct link), «Volver» goes to Inicio', async () => {
    mockCanGoBack.value = false;
    await mount();
    press('Volver');
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(mockRouter.replace).toHaveBeenCalledWith('/');
  });
});

describe('step 1 validation', () => {
  it('an empty step says what each field needs, once, without the generic message', async () => {
    await mount();
    press('Empezar');
    press('Siguiente');
    const shown = texts();
    expect(shown).toContain(i18n.t('profile.birthYearMissing'));
    // Feet and inches: one message, the full width of the row, and both boxes marked.
    expect(shown.filter((s) => s === i18n.t('profile.heightErrorImperial'))).toHaveLength(1);
    const boxes = root!.root.findAllByType(TextInput).filter((n) => n.props.placeholder === '5' || n.props.placeholder === '6');
    expect(boxes.every((b) => String(b.props.accessibilityHint).includes(i18n.t('profile.heightErrorImperial')))).toBe(true);
    expect(shown).toContain(i18n.t('profile.weightErrorImperial'));
    expect(shown.filter((s) => s === i18n.t('profile.adultRequired', { age: 18 }))).toHaveLength(1);
    expect(shown).not.toContain(i18n.t('profile.ageError', { age: 18 }));
    expect(shown).not.toContain(i18n.t('common.invalidNumber'));
  });

  it('an under-age year says it once: the box does not repeat it', async () => {
    await mount();
    press('Empezar');
    const year = root!.root.findAllByType(TextInput).find((n) => n.props.placeholder === '1990')!;
    act(() => year.props.onChangeText(String(new Date().getFullYear() - 10)));
    press('Siguiente');
    const shown = texts();
    expect(shown).toContain(i18n.t('profile.ageError', { age: 18 }));
    expect(shown).not.toContain(i18n.t('profile.adultRequired', { age: 18 }));
  });
});

describe('field messages', () => {
  const t = (key: string, o?: Record<string, unknown>) => (o ? `${key}:${JSON.stringify(o)}` : key);
  it('the year: missing, too far back, under age, or fine', () => {
    expect(birthYearError('', 2026)).toBe('missing');
    expect(birthYearError('199', 2026)).toBe('missing');
    expect(birthYearError('2030', 2026)).toBe('missing');
    expect(birthYearError('1925', 2026)).toBe('old');
    expect(birthYearError('1926', 2026)).toBeNull();
    expect(birthYearError('2008', 2026)).toBeNull();
    expect(birthYearError('2009', 2026)).toBe('young');
  });
  it('height and weight follow the units chosen; no error, no message', () => {
    expect(aboutFieldMessage('height', 'height', 'metric', t)).toBe('profile.heightErrorMetric');
    expect(aboutFieldMessage('height', 'height', 'imperial', t)).toBe('profile.heightErrorImperial');
    expect(aboutFieldMessage('weight', 'weight', 'metric', t)).toBe('profile.weightErrorMetric');
    expect(aboutFieldMessage('weight', 'weight', 'imperial', t)).toBe('profile.weightErrorImperial');
    expect(aboutFieldMessage('birthYear', 'old', 'metric', t, 2026)).toBe('profile.birthYearTooOld:{"min":1926}');
    expect(aboutFieldMessage('weight', null, 'metric', t)).toBeNull();
  });
  it('English has its own words for every new message', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('profile.birthYearMissing')).toBe('Enter your year of birth with 4 digits, for example 1990.');
    expect(i18n.t('onboarding.welcomeBack')).toBe('Go back');
    expect(i18n.t('common.loadingApp')).toBe('Loading Come Feliz…');
  });
});
