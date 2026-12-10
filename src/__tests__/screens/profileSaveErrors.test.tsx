/*
 * QA encargo 51 (clics muertos): Perfil › «Guardar» with the year 2015 seemed to do nothing, because the message «Come Feliz
 * es para mayores de 18 años» was at the top, out of view. Now the first field in error gets the focus (which brings it above
 * the keyboard) and its message is announced; nothing is saved. The welcome's «Siguiente» does the same.
 */
import { AccessibilityInfo, ScrollView, TextInput } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import OnboardingScreen from '../../app/onboarding';
import ProfileScreen from '../../app/profile';
import i18n from '../../i18n';
import { ERROR_SCROLL_MARGIN } from '../../lib/formErrors';
import type { Goals, Profile } from '../../lib/types';
import { MIN_AGE } from '../../lib/validate';
import { useApp } from '../../store/app';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined, blockLeave: () => undefined }) }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  Redirect: () => null,
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({}),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 70, activity: 'light', goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'high_protein' };
const GOALS: Goals = { kcal: 1900, protein: 140, carbs: 150, fat: 70, waterMl: 2000, custom: false };
const mockRouter = (jest.requireMock('expo-router') as { router: Record<string, jest.Mock> }).router;
const initialState = useApp.getState();

/** Which text boxes got the focus, by their spoken name (the mocked TextInput's own focus does nothing). */
const focused: string[] = [];
const watchFocus = () => {
  for (const n of root!.root.findAllByType(TextInput)) {
    (n.instance as { focus: () => void }).focus = () => focused.push(String(n.props.accessibilityLabel));
  }
};

let root: ReactTestRenderer | null = null;
let announce: jest.SpyInstance;
let saveProfile: jest.Mock;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  focused.length = 0;
  Object.values(mockRouter).forEach((f) => f.mockClear?.());
  announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  saveProfile = jest.fn(async () => undefined);
  useApp.setState({ ...initialState, profile: PROFILE, goals: GOALS, saveProfile }, true);
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  announce.mockRestore();
});

async function mount(el: React.ReactElement) {
  await act(async () => {
    root = create(el);
    await new Promise((r) => setTimeout(r, 0));
  });
  watchFocus();
}
const input = (label: string): ReactTestInstance => {
  const found = root!.root.findAllByType(TextInput).find((n) => String(n.props.accessibilityLabel ?? '').startsWith(label));
  if (!found) throw new Error(`no field «${label}»`);
  return found;
};
const pressButton = async (label: string) => {
  const found = root!.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');
  if (!found[0]) throw new Error(`no button «${label}»`);
  await act(async () => {
    await found[0].props.onPress();
  });
};

describe('Perfil › Guardar with an error out of view', () => {
  it('year 2015: says the age message, focuses the year and saves nothing', async () => {
    await mount(<ProfileScreen />);
    act(() => input(i18n.t('profile.birthYear')).props.onChangeText('2015'));
    await pressButton(i18n.t('common.save'));
    expect(saveProfile).not.toHaveBeenCalled();
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(announce).toHaveBeenCalledWith(i18n.t('profile.ageError', { age: MIN_AGE }));
    expect(focused).toEqual([expect.stringContaining(i18n.t('profile.birthYear'))]);
  });

  it('the screen scrolls to the field in error (the scroll view reaches the form)', async () => {
    await mount(<ProfileScreen />);
    // The mocked ScrollView and TextInput cannot lay out: stand-ins for the inner view, the scroll and the field's place.
    const scroll = root!.root.findByType(ScrollView).instance as { getInnerViewRef: () => unknown; scrollTo: jest.Mock };
    scroll.getInnerViewRef = () => 'inner';
    scroll.scrollTo = jest.fn();
    const year = input(i18n.t('profile.birthYear')).instance as { measureLayout: (rel: unknown, ok: (x: number, y: number) => void) => void };
    year.measureLayout = (rel, ok) => {
      expect(rel).toBe('inner');
      ok(0, 640);
    };
    act(() => input(i18n.t('profile.birthYear')).props.onChangeText('2015'));
    await pressButton(i18n.t('common.save'));
    expect(scroll.scrollTo).toHaveBeenCalledWith({ y: 640 - ERROR_SCROLL_MARGIN, animated: true });
  });

  it('only the weight wrong: that field is the one focused and said', async () => {
    await mount(<ProfileScreen />);
    act(() => input(i18n.t('profile.weight')).props.onChangeText('9999'));
    await pressButton(i18n.t('common.save'));
    expect(saveProfile).not.toHaveBeenCalled();
    expect(announce).toHaveBeenCalledWith(i18n.t('profile.weightErrorMetric'));
    expect(focused).toEqual([expect.stringContaining(i18n.t('profile.weight'))]);
  });

  it('a valid profile saves and leaves, with nothing announced', async () => {
    await mount(<ProfileScreen />);
    await pressButton(i18n.t('common.save'));
    expect(saveProfile).toHaveBeenCalledTimes(1);
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(announce).not.toHaveBeenCalled();
  });

  it('«Bajar» with a low BMI: no silent return, the reason is said', async () => {
    useApp.setState({ profile: { ...PROFILE, weightKg: 45, goal: 'lose', weeklyRateKg: 0.25 } });
    await mount(<ProfileScreen />);
    await pressButton(i18n.t('common.save'));
    expect(saveProfile).not.toHaveBeenCalled();
    expect(announce).toHaveBeenCalledWith(i18n.t('profile.underweightLose'));
  });
});

describe('welcome › step 1 «Siguiente»', () => {
  it('empty year: the year message is said and the field focused', async () => {
    useApp.setState({ profile: null });
    await mount(<OnboardingScreen />);
    await pressButton(i18n.t('onboarding.start'));
    watchFocus();
    await pressButton(i18n.t('common.next'));
    expect(announce).toHaveBeenCalledWith(i18n.t('profile.birthYearMissing'));
    expect(focused).toEqual([expect.stringContaining(i18n.t('profile.birthYear'))]);
  });
});
