import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Dimensions, Keyboard, type KeyboardEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View } from 'react-native';

import { keyboardOverlap, keyboardTop, revealScrollDelta } from '../lib/keyboardReveal';

type Measurable = Pick<View, 'measureInWindow'> | null | undefined;

/** What a form inside a `Screen keyboardReveal` asks for: keep `region` (from its first field to its button) above the keyboard. */
export type KeyboardRevealApi = {
  reveal: (region: RefObject<View | null>, focus?: RefObject<View | null>) => void;
  /** The form's field lost the focus: the keyboard no longer brings it up. */
  release: (region: RefObject<View | null>) => void;
};

const KeyboardRevealContext = createContext<KeyboardRevealApi | null>(null);

/** The screen's reveal, or null outside a `Screen keyboardReveal` (then a form keeps the default keyboard behaviour). */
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
 * The keyboard handling of a `Screen keyboardReveal` (src/lib/keyboardReveal.ts says why it is needed on Android): while the
 * keyboard is up, `padBottom` is how much of the scrolling area it covers (to be added under the content), and the form a
 * child asked for with `reveal` is scrolled between the top of the area and the keyboard. Does nothing when not enabled.
 */
export function useKeyboardRevealScroll(enabled: boolean) {
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const kbTop = useRef<number | null>(null);
  const pending = useRef<{ region: RefObject<View | null>; focus?: RefObject<View | null> } | null>(null);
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
    if (delta !== 0) scrollRef.current?.scrollTo({ y: Math.max(0, scrollY.current + delta), animated: true });
  }, []);

  useEffect(() => {
    alive.current = true;
    if (!enabled) return undefined;
    const show = Keyboard.addListener('keyboardDidShow', (e: KeyboardEvent) => {
      const top = keyboardTop(e.endCoordinates ?? {}, Dimensions.get('screen').height);
      kbTop.current = top;
      void measure(scrollRef.current as Measurable).then((viewport) => {
        if (!alive.current || kbTop.current !== top) return;
        if (viewport) setPadBottom(keyboardOverlap(viewport.bottom, top));
        afterLayout(() => void run());
      });
    });
    // The form stays asked for until its field loses the focus: closing the keyboard with Back leaves the field focused, and
    // tapping it again opens the keyboard without a new focus event.
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      kbTop.current = null;
      setPadBottom(0);
    });
    return () => {
      alive.current = false;
      show.remove();
      hide.remove();
    };
  }, [enabled, run]);

  const reveal = useCallback<KeyboardRevealApi['reveal']>((region, focus) => {
    pending.current = { region, focus };
    // Keyboard already up (from another field of the form): now. Otherwise when it shows (keyboardDidShow).
    if (kbTop.current !== null) afterLayout(() => void run());
  }, [run]);

  const release = useCallback<KeyboardRevealApi['release']>((region) => {
    if (pending.current?.region === region) pending.current = null;
  }, []);

  const api = useMemo<KeyboardRevealApi | null>(() => (enabled ? { reveal, release } : null), [enabled, reveal, release]);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = e.nativeEvent.contentOffset.y;
  }, []);

  return { scrollRef, api, padBottom: enabled ? padBottom : 0, onScroll };
}
