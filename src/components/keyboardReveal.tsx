import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import {
  Dimensions,
  Keyboard,
  ScrollView,
  View,
  type KeyboardEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewProps,
} from 'react-native';

import { keyboardOverlap, keyboardTop, revealScrollDelta, revealStart, scrollAfterKeyboardHide } from '../lib/keyboardReveal';

type Measurable = Pick<View, 'measureInWindow'> | null | undefined;
type Region = RefObject<Measurable>;

/**
 * What a field or a form inside a keyboard-aware scroll view (Screen, EdScreen, the welcome) asks for: keep `region` (a
 * field, or a form from its first field to its button) above the keyboard while it has the focus.
 */
export type KeyboardRevealApi = {
  reveal: (region: Region, focus?: Region) => void;
  /** The field lost the focus: the keyboard no longer brings it up. */
  release: (region: Region) => void;
};

const KeyboardRevealContext = createContext<KeyboardRevealApi | null>(null);

/** The screen's reveal, or null outside a keyboard-aware scroll view (then a field keeps the default keyboard behaviour). */
export function useKeyboardReveal(): KeyboardRevealApi | null {
  return useContext(KeyboardRevealContext);
}

export const KeyboardRevealProvider = KeyboardRevealContext.Provider;

const measure = (node: Measurable) =>
  new Promise<{ top: number; bottom: number } | null>((resolve) => {
    if (!node || typeof node.measureInWindow !== 'function') {
      resolve(null);
      return;
    }
    node.measureInWindow((_x, y, _w, h) => resolve(Number.isFinite(y) && Number.isFinite(h) ? { top: y, bottom: y + h } : null));
  });

/** Two frames: the padding is laid out (and committed) before the scroll that may need it. */
const afterLayout = (fn: () => void) => {
  if (typeof requestAnimationFrame !== 'function') {
    setTimeout(fn, 0);
    return;
  }
  requestAnimationFrame(() => requestAnimationFrame(fn));
};

/**
 * The keyboard handling of a keyboard-aware scroll view (src/lib/keyboardReveal.ts says why it is needed on Android, edge
 * to edge). Only the screen whose field has the focus acts (the screens under it in the stack stay mounted and hear the
 * same keyboard events): while the keyboard is up, `padBottom` is how much of the scrolling area it covers (added under
 * the content), and the field or form asked for with `reveal` is scrolled between the top of the area and the keyboard.
 * When the keyboard closes, the page goes back to where it was before the reveal moved it (no jump to the end), and then
 * the room is removed. Does nothing when not enabled.
 */
export function useKeyboardRevealScroll(enabled: boolean) {
  const scrollRef = useRef<ScrollView | null>(null);
  const scrollY = useRef(0);
  const kbTop = useRef<number | null>(null);
  const pending = useRef<{ region: Region; focus?: Region } | null>(null);
  /** Where the page was before the first reveal of this keyboard, and where the last reveal left it. */
  const moved = useRef<{ from: number; to: number } | null>(null);
  const alive = useRef(true);
  const [padBottom, setPadBottom] = useState(0);

  const run = useCallback(async () => {
    const target = pending.current;
    const top = kbTop.current;
    if (!target || top === null) return;
    const [viewport, region, focus] = await Promise.all([
      measure(scrollRef.current as Measurable),
      measure(target.region.current),
      measure((target.focus ?? target.region).current),
    ]);
    if (!alive.current || !viewport || !region || !focus || kbTop.current === null || pending.current !== target) return;
    const delta = revealScrollDelta({
      regionTop: region.top,
      regionBottom: region.bottom,
      focusTop: focus.top,
      focusBottom: focus.bottom,
      viewportTop: viewport.top,
      viewportBottom: viewport.bottom,
      keyboardTop: kbTop.current,
    });
    if (delta === 0) return;
    const to = Math.max(0, scrollY.current + delta);
    moved.current = { from: revealStart(moved.current, scrollY.current), to };
    scrollRef.current?.scrollTo({ y: to, animated: true });
  }, []);

  /** Room under the content for the keyboard's part of the scrolling area, then the reveal. */
  const padAndReveal = useCallback(
    (top: number) => {
      void measure(scrollRef.current as Measurable).then((viewport) => {
        if (!alive.current || kbTop.current !== top) return;
        if (viewport) setPadBottom(keyboardOverlap(viewport.bottom, top));
        afterLayout(() => void run());
      });
    },
    [run],
  );

  useEffect(() => {
    alive.current = true;
    if (!enabled) return undefined;
    const show = Keyboard.addListener('keyboardDidShow', (e: KeyboardEvent) => {
      const top = keyboardTop(e.endCoordinates ?? {}, Dimensions.get('screen').height);
      kbTop.current = top;
      // Not this screen's field: nothing to pad or scroll (and no re-render of a screen under the current one).
      if (pending.current) padAndReveal(top);
    });
    // The field stays asked for until it loses the focus: closing the keyboard with Back leaves it focused, and tapping it
    // again opens the keyboard without a new focus event.
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      kbTop.current = null;
      const back = scrollAfterKeyboardHide(moved.current, scrollY.current);
      moved.current = null;
      // Back to where the page was, before the room under the content goes (so the offset is never past the content).
      if (back !== null) {
        scrollRef.current?.scrollTo({ y: back, animated: false });
        scrollY.current = back;
      }
      setPadBottom(0);
    });
    return () => {
      alive.current = false;
      show.remove();
      hide.remove();
    };
  }, [enabled, padAndReveal]);

  const reveal = useCallback<KeyboardRevealApi['reveal']>(
    (region, focus) => {
      pending.current = { region, focus };
      // Keyboard already up (from another field): now. Otherwise when it shows (keyboardDidShow).
      if (kbTop.current !== null) padAndReveal(kbTop.current);
    },
    [padAndReveal],
  );

  const release = useCallback<KeyboardRevealApi['release']>((region) => {
    if (pending.current?.region === region) pending.current = null;
  }, []);

  const api = useMemo<KeyboardRevealApi | null>(() => (enabled ? { reveal, release } : null), [enabled, reveal, release]);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = e.nativeEvent.contentOffset.y;
  }, []);

  return { scrollRef, api, padBottom: enabled ? padBottom : 0, onScroll };
}

/** Sets every ref given (an object ref or a callback ref) to the same node. */
function assignRefs<T>(node: T | null, refs: (Ref<T> | undefined)[]) {
  for (const ref of refs) {
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: T | null }).current = node;
  }
}

/**
 * A vertical ScrollView that keeps the focused field above the keyboard (`keyboardReveal`, on by default): the scrolling
 * part of Screen, EdScreen and the welcome. Off, it is a plain ScrollView with no keyboard listener.
 */
export function KeyboardRevealScrollView({
  keyboardReveal = true,
  scrollRef: outerRef,
  children,
  ...rest
}: ScrollViewProps & { keyboardReveal?: boolean; scrollRef?: Ref<ScrollView>; children?: ReactNode }) {
  const keyboard = useKeyboardRevealScroll(keyboardReveal);
  const { scrollRef } = keyboard;
  const userOnScroll = rest.onScroll;
  const setRef = useCallback(
    (node: ScrollView | null) => {
      scrollRef.current = node;
      assignRefs(node, [outerRef]);
    },
    [scrollRef, outerRef],
  );
  const revealProps: Partial<ScrollViewProps> = keyboardReveal
    ? {
        scrollEventThrottle: rest.scrollEventThrottle ?? 16,
        onScroll: (e) => {
          keyboard.onScroll(e);
          userOnScroll?.(e);
        },
      }
    : {};
  return (
    <ScrollView keyboardShouldPersistTaps="handled" {...rest} {...revealProps} ref={keyboardReveal ? setRef : outerRef}>
      {keyboardReveal ? (
        <KeyboardRevealProvider value={keyboard.api}>
          {children}
          {/* While the keyboard is up: room under the content, so its end can be scrolled above the keyboard. */}
          {keyboard.padBottom > 0 && <View testID="keyboard-reveal-pad" accessible={false} importantForAccessibility="no-hide-descendants" style={{ height: keyboard.padBottom }} />}
        </KeyboardRevealProvider>
      ) : children}
    </ScrollView>
  );
}

/**
 * For a text field: `attach`, its own ref callback (merged with the caller's ref), and focus handlers that ask the screen to keep it above the
 * keyboard while it has the focus. Outside a keyboard-aware scroll view the handlers only call the caller's.
 */
export function useFieldReveal<T extends NonNullable<Measurable>, F, B>(outerRef: Ref<T> | undefined, onFocus?: (e: F) => void, onBlur?: (e: B) => void) {
  const reveal = useKeyboardReveal();
  const own = useRef<T | null>(null);
  const ref = useCallback(
    (node: T | null) => {
      own.current = node;
      assignRefs(node, [outerRef]);
    },
    [outerRef],
  );
  const handleFocus = useCallback(
    (e: F) => {
      reveal?.reveal(own);
      onFocus?.(e);
    },
    [reveal, onFocus],
  );
  const handleBlur = useCallback(
    (e: B) => {
      reveal?.release(own);
      onBlur?.(e);
    },
    [reveal, onBlur],
  );
  return { attach: ref, onFocus: handleFocus, onBlur: handleBlur };
}
