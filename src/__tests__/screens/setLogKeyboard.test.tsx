import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Keyboard, ScrollView, TextInput as RNTextInput, View, type KeyboardEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { SetLog } from '../../components/SetLog';
import { Field, Screen } from '../../components/ui';
import i18n from '../../i18n';
import { KEYBOARD_REVEAL_MARGIN } from '../../lib/keyboardReveal';
import { ownExercise } from '../../lib/ownExercises';

// QA encargo 46 (Maestro flow 4): on Android, edge to edge, the keyboard covers the reps field and «Anotar serie» and the
// screen does not move. «Entrenar» and a routine run use `Screen keyboardReveal`; SetLog asks it to keep its form visible.

jest.mock('../../db/repo', () => ({
  listWorkoutSets: async () => [],
  addWorkoutSet: async () => 1,
  deleteWorkoutSet: async () => undefined,
}));
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: () => 0,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
}));
jest.mock('../../lib/workoutJournalOwner', () => ({ getWorkoutJournalOwner: async () => 'fixture-a' }));
jest.mock('../../store/app', () => ({
  useApp: (selector: (value: unknown) => unknown) => selector({ profile: { units: 'metric' }, touchData: jest.fn() }),
}));
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (cb: () => void) => react.useEffect(() => { cb(); }, [cb]) };
});
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

// The ZTE of the report, 360 × 800 dp: the app bar ends at 93, the keyboard starts at 545 and the window keeps its height.
const VIEWPORT = { top: 93, height: 707 };
const KEYBOARD = { screenY: 545, screenX: 0, width: 360, height: 255 };
// Where flow 4 leaves the form before the keyboard shows: fields from 640, «Anotar serie» ending at 779.
const FORM = { top: 640, height: 139 };
const FIELDS = { top: 640, height: 75 };

type Handler = (e: KeyboardEvent) => void;
let handlers: Record<string, Handler[]>;
let view: ReactTestRenderer | undefined;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  handlers = {};
  jest.spyOn(Keyboard, 'addListener').mockImplementation(((event: string, cb: Handler) => {
    (handlers[event] ??= []).push(cb);
    return { remove: () => { handlers[event] = (handlers[event] ?? []).filter((h) => h !== cb); } };
  }) as unknown as typeof Keyboard.addListener);
});
afterEach(async () => {
  await act(async () => { view?.unmount(); });
  view = undefined;
  jest.restoreAllMocks();
});

type Measure = (cb: (x: number, y: number, w: number, h: number) => void) => void;
const boxMeasure = (box: { top: number; height: number }): Measure => (cb) => cb(20, box.top, 320, box.height);
// The View mock's measureInWindow never answers: each measured view answers with its place on the ZTE's screen.
const placeForm = () => {
  for (const [testID, box] of [['set-log-form', FORM], ['set-log-fields', FIELDS]] as const) {
    for (const node of view!.root.findAll((n) => n.type === View && n.props.testID === testID)) {
      (node.instance as { measureInWindow: Measure }).measureInWindow = boxMeasure(box);
    }
  }
};

const mount = async (keyboardReveal: boolean) => {
  await act(async () => {
    view = create(
      <Screen dense keyboardReveal={keyboardReveal}>
        <SetLog exercise={ownExercise('squat')!} source="free" />
      </Screen>,
    );
  });
  const scroll = view!.root.findByType(ScrollView);
  const instance = scroll.instance as { measureInWindow: unknown; scrollTo: jest.Mock };
  instance.measureInWindow = (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, VIEWPORT.top, 360, VIEWPORT.height);
  instance.scrollTo = jest.fn();
  placeForm();
  return { scroll, instance };
};
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 60)); });
const fields = () => view!.root.findAllByType(Field);
const showKeyboard = () => act(async () => { (handlers.keyboardDidShow ?? []).forEach((h) => h({ endCoordinates: KEYBOARD } as KeyboardEvent)); });

it('focusing the reps field scrolls the fields and «Anotar serie» above the keyboard, with room padded under the content', async () => {
  const { scroll, instance } = await mount(true);
  // The page has been scrolled 1000 dp to reach the form (Maestro's scrollUntilVisible).
  await act(async () => {
    scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 1000 } } } as NativeSyntheticEvent<NativeScrollEvent>);
  });

  await act(async () => { fields()[1].props.onFocus?.({}); });
  await showKeyboard();
  await settle();

  const buttonBottom = FORM.top + FORM.height;
  const delta = buttonBottom - (KEYBOARD.screenY - KEYBOARD_REVEAL_MARGIN);
  expect(instance.scrollTo).toHaveBeenCalledWith({ y: 1000 + delta, animated: true });
  // The fields' top stays under the app bar after the scroll.
  expect(FIELDS.top - delta).toBeGreaterThanOrEqual(VIEWPORT.top + KEYBOARD_REVEAL_MARGIN);
  // The keyboard covers 800 − 545 = 255 dp of the scroll area: that much room is added under the content.
  expect(view!.root.findByProps({ testID: 'keyboard-reveal-pad' }).props.style).toEqual({ height: 255 });
});

it('moving to the weight field with the keyboard up reveals the form again; hiding the keyboard removes the room', async () => {
  const { instance } = await mount(true);
  await act(async () => { fields()[1].props.onFocus?.({}); });
  await showKeyboard();
  await settle();
  instance.scrollTo.mockClear();

  await act(async () => { fields()[0].props.onFocus?.({}); });
  await settle();
  expect(instance.scrollTo).toHaveBeenCalledTimes(1);

  await act(async () => { (handlers.keyboardDidHide ?? []).forEach((h) => h({} as KeyboardEvent)); });
  expect(view!.root.findAllByProps({ testID: 'keyboard-reveal-pad' })).toHaveLength(0);
});

it('closing the keyboard with Back and tapping the still-focused field again reveals the form again; after a blur it does not', async () => {
  const { instance } = await mount(true);
  await act(async () => { fields()[1].props.onFocus?.({}); });
  await showKeyboard();
  await settle();
  const hide = () => act(async () => { (handlers.keyboardDidHide ?? []).forEach((h) => h({} as KeyboardEvent)); });
  await hide();
  instance.scrollTo.mockClear();

  // No new onFocus: Android keeps the field focused when Back only closes the keyboard.
  await showKeyboard();
  await settle();
  expect(instance.scrollTo).toHaveBeenCalledTimes(1);

  await act(async () => { fields()[1].props.onBlur?.({}); });
  await hide();
  instance.scrollTo.mockClear();
  await showKeyboard();
  await settle();
  expect(instance.scrollTo).not.toHaveBeenCalled();
});

it('`keyboardReveal={false}` is a plain ScrollView: no keyboard listener and no scroll props', async () => {
  const { scroll, instance } = await mount(false);
  expect(Keyboard.addListener).not.toHaveBeenCalled();
  expect(scroll.props.onScroll).toBeUndefined();
  expect(scroll.props.scrollEventThrottle).toBeUndefined();
  await act(async () => { fields()[1].props.onFocus?.({}); });
  await settle();
  expect(instance.scrollTo).not.toHaveBeenCalled();
  expect(view!.root.findAllByProps({ testID: 'keyboard-reveal-pad' })).toHaveLength(0);
});

// QA encargos 51/52 (Macros, Perfil, el agua de Inicio/Hoy, «Mi porción», Crear alimento): every Screen now keeps any focused
// field above the keyboard, without the field asking for it, and closing the keyboard puts the page back (no jump to the end).
describe('every field of a Screen (keyboardReveal on by default)', () => {
  const FIELD = { top: 700, height: 48 };
  const mountPlain = async () => {
    await act(async () => {
      view = create(
        <Screen>
          <Field label="Altura (pulgadas)" value="10" onChangeText={() => undefined} />
        </Screen>,
      );
    });
    const scroll = view!.root.findByType(ScrollView);
    const instance = scroll.instance as { measureInWindow: unknown; scrollTo: jest.Mock };
    instance.measureInWindow = (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, VIEWPORT.top, 360, VIEWPORT.height);
    instance.scrollTo = jest.fn();
    const input = view!.root.findByType(RNTextInput);
    (input.instance as { measureInWindow: Measure }).measureInWindow = boxMeasure(FIELD);
    return { scroll, instance, input };
  };

  it('focusing a plain field scrolls it above the keyboard; closing the keyboard scrolls back before removing the room', async () => {
    const { scroll, instance, input } = await mountPlain();
    await act(async () => {
      scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 300 } } } as NativeSyntheticEvent<NativeScrollEvent>);
    });
    await act(async () => { input.props.onFocus?.({}); });
    await showKeyboard();
    await settle();
    const delta = FIELD.top + FIELD.height - (KEYBOARD.screenY - KEYBOARD_REVEAL_MARGIN);
    expect(instance.scrollTo).toHaveBeenLastCalledWith({ y: 300 + delta, animated: true });
    expect(view!.root.findByProps({ testID: 'keyboard-reveal-pad' }).props.style).toEqual({ height: 255 });

    // The reveal's scroll arrives; the person does not scroll. Closing the keyboard goes back to 300, then the room goes.
    await act(async () => {
      scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 300 + delta } } } as NativeSyntheticEvent<NativeScrollEvent>);
    });
    await act(async () => { (handlers.keyboardDidHide ?? []).forEach((h) => h({} as KeyboardEvent)); });
    expect(instance.scrollTo).toHaveBeenLastCalledWith({ y: 300, animated: false });
    expect(view!.root.findAllByProps({ testID: 'keyboard-reveal-pad' })).toHaveLength(0);
  });

  it('when the person scrolled with the keyboard up, closing it leaves the page where they put it', async () => {
    const { scroll, instance, input } = await mountPlain();
    await act(async () => { input.props.onFocus?.({}); });
    await showKeyboard();
    await settle();
    await act(async () => {
      scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 40 } } } as NativeSyntheticEvent<NativeScrollEvent>);
    });
    instance.scrollTo.mockClear();
    await act(async () => { (handlers.keyboardDidHide ?? []).forEach((h) => h({} as KeyboardEvent)); });
    expect(instance.scrollTo).not.toHaveBeenCalled();
  });

  it('a screen whose field is not focused (one under the current screen) neither pads nor scrolls', async () => {
    const { instance } = await mountPlain();
    await showKeyboard();
    await settle();
    expect(instance.scrollTo).not.toHaveBeenCalled();
    expect(view!.root.findAllByProps({ testID: 'keyboard-reveal-pad' })).toHaveLength(0);
  });

  it('the caller\'s own focus and blur handlers still run', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    await act(async () => {
      view = create(
        <Screen>
          <Field value="" onChangeText={() => undefined} onFocus={onFocus} onBlur={onBlur} />
        </Screen>,
      );
    });
    const input = view!.root.findByType(RNTextInput);
    await act(async () => { input.props.onFocus?.({}); input.props.onBlur?.({}); });
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});
