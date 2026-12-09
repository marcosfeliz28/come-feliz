import { useCallback, useRef } from 'react';
import { AccessibilityInfo, type ScrollView } from 'react-native';

import { errorScrollY } from '../lib/formErrors';

/** A field, a checkbox or a note: anything that can be measured, and focused when it is a text box. */
// Method syntax on purpose: a TextInput, a View or a Pressable host instance fits it whatever its own parameter types.
export type ErrorTarget = {
  measureLayout?(relativeTo: unknown, onSuccess: (x: number, y: number) => void, onFail?: () => void): void;
  focus?(): void;
  /** Only a text box has it: a View or a Pressable is scrolled to, never focused. */
  isFocused?(): boolean;
} | null;

type Scrollable = Pick<ScrollView, 'scrollTo'> & { getInnerViewRef?: () => unknown; getInnerViewNode?: () => unknown };

/**
 * Brings `target` into view inside `scroll`, focuses it when it is a text box, and announces `message` (QA encargo 51: the
 * error was out of view and «Guardar» seemed to do nothing). Each step is independent: a target that cannot be measured is
 * still focused, and the message is always announced.
 */
export function revealError(scroll: Scrollable | null | undefined, target: ErrorTarget | undefined, message: string, animated = true) {
  if (message) AccessibilityInfo.announceForAccessibility(message);
  if (!target) return;
  const inner = scroll?.getInnerViewRef?.() ?? scroll?.getInnerViewNode?.();
  if (scroll && inner && typeof target.measureLayout === 'function') {
    try {
      target.measureLayout(inner, (_x, y) => scroll.scrollTo({ y: errorScrollY(y), animated }), () => undefined);
    } catch {
      // Not measurable here (the web, a node not laid out yet): the focus below still brings a text box up.
    }
  }
  // The scroll is asked first, so a field that already had the focus (keyboard closed with Back) is still brought into view.
  if (typeof target.isFocused === 'function' && typeof target.focus === 'function') target.focus();
}

/**
 * For a form: `scrollRef` for its scroll view, `target(key)` as the ref of each field that can be in error, and
 * `reveal(key, message)` when saving fails. `target(key)` returns the same callback on every render.
 */
export function useFormErrorFocus<K extends string>() {
  const scrollRef = useRef<ScrollView | null>(null);
  const nodes = useRef(new Map<K, ErrorTarget>());
  const refs = useRef(new Map<K, (node: ErrorTarget) => void>());
  const target = useCallback((key: K) => {
    let ref = refs.current.get(key);
    if (!ref) {
      ref = (node: ErrorTarget) => {
        if (node) nodes.current.set(key, node);
        else nodes.current.delete(key);
      };
      refs.current.set(key, ref);
    }
    return ref;
  }, []);
  const reveal = useCallback((key: K | null, message: string, animated = true) => {
    revealError(scrollRef.current, key ? nodes.current.get(key) : undefined, message, animated);
  }, []);
  return { scrollRef, target, reveal };
}

export type FormErrorFocus<K extends string> = ReturnType<typeof useFormErrorFocus<K>>;
