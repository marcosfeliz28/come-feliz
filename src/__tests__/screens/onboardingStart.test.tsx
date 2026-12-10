/*
 * First use (owner point 15, from Dot's web review of 6 Dec 2026): the welcome has a way back, and step 1 says what is wrong
 * with each field instead of a generic «Revisa este valor». Only the router, the insets, the icons and reanimated are replaced.
 */
import { Text, TextInput } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import OnboardingScreen from '../../app/onboarding';
import { aboutFieldMessage, birthYearError } from '../../components/ProfileForm';
import i18n from '../../i18n';
import { useApp } from '../../store/app';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
const mockCanGoBack = { value: true };
// The unsaved-changes question (QA encargo 51) needs a navigator; it has its own tests (unsavedChangesGuard.test.tsx).
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined, blockLeave: () => undefined }) }));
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

jest.mock('../../db/repo', () => ({
  ...jest.requireActual('../../db/repo'),
  setWeight: jest.fn(async () => undefined),
  kvSet: jest.fn(async () => undefined),
  kvSetMany: jest.fn(async () => undefined),
}));
jest.mock('expo-notifications', () => ({
  ...jest.requireActual('expo-notifications'),
  getPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: false })),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  AndroidImportance: { DEFAULT: 3 },
}));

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

describe('L3-17: optional reminders at the end', () => {
  const notifications = jest.requireMock('expo-notifications') as { requestPermissionsAsync: jest.Mock; getPermissionsAsync: jest.Mock };
  const typeIn = (placeholder: string, value: string) => {
    const box = root!.root.findAllByType(TextInput).find((n) => n.props.placeholder === placeholder)!;
    act(() => box.props.onChangeText(value));
  };
  async function toReminders() {
    await mount();
    press('Empezar');
    typeIn('1990', '1990');
    typeIn('5', '5');
    typeIn('6', '6');
    typeIn('160', '160');
    const adult = root!.root.findAll((n) => n.props.accessibilityLabel === i18n.t('profile.adultConfirm', { age: 18 }) && typeof n.props.onPress === 'function')[0]!;
    act(() => adult.props.onPress());
    press('Siguiente');
    press('Siguiente');
    press('Siguiente');
    press('Siguiente');
    expect(texts()).toContain(i18n.t('onboarding.remindersTitle'));
    expect(texts()).toContain(i18n.t('onboarding.step', { current: 5, total: 5 }));
  }

  beforeEach(() => {
    notifications.requestPermissionsAsync.mockClear();
    notifications.getPermissionsAsync.mockClear();
    useApp.setState({ profile: null, reminders: { ...useApp.getState().reminders, breakfast: { enabled: false, hour: 8, minute: 0 } } });
  });

  it('shows three suggested times that can be moved, and asks for nothing until a tap', async () => {
    await toReminders();
    expect(texts()).toEqual(expect.arrayContaining(['08:00', '12:30', '19:00']));
    const later = root!.root.findAll((n) => n.props.accessibilityLabel === i18n.t('reminders.later', { meal: i18n.t('meals.breakfast') }) && typeof n.props.onPress === 'function')[0]!;
    act(() => later.props.onPress());
    expect(texts()).toContain('08:15');
    expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('«Ahora no» ends the welcome without asking for permission or turning anything on', async () => {
    await toReminders();
    await act(async () => {
      button(i18n.t('onboarding.remindersLater')).props.onPress();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(useApp.getState().reminders.breakfast.enabled).toBe(false);
    expect(useApp.getState().profile).not.toBeNull();
    expect(mockRouter.replace).toHaveBeenCalled();
  });

  it('«Ahora no» keeps the times changed here (QA 61 B-0) but leaves every reminder off and asks nothing', async () => {
    await toReminders();
    const later = root!.root.findAll((n) => n.props.accessibilityLabel === i18n.t('reminders.later', { meal: i18n.t('meals.breakfast') }) && typeof n.props.onPress === 'function')[0]!;
    act(() => later.props.onPress());
    await act(async () => {
      button(i18n.t('onboarding.remindersLater')).props.onPress();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(useApp.getState().reminders.breakfast).toMatchObject({ enabled: false, hour: 8, minute: 15 });
    expect(useApp.getState().reminders.lunch.enabled).toBe(false);
    expect(mockRouter.replace).toHaveBeenCalled();
  });

  it('«Activar recordatorios» asks once, after the tap, saves the times and ends the welcome even if the phone says no', async () => {
    await toReminders();
    const later = root!.root.findAll((n) => n.props.accessibilityLabel === i18n.t('reminders.later', { meal: i18n.t('meals.dinner') }) && typeof n.props.onPress === 'function')[0]!;
    act(() => later.props.onPress());
    expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    await act(async () => {
      button(i18n.t('onboarding.remindersOn')).props.onPress();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(useApp.getState().reminders).toMatchObject({ breakfast: { enabled: true, hour: 8, minute: 0 }, dinner: { enabled: true, hour: 19, minute: 15 } });
    expect(useApp.getState().profile).not.toBeNull();
    expect(mockRouter.replace).toHaveBeenCalled();
  });
});
