import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import { useApp } from '../store/app';
import { resolveReducedMotion } from './appearance';

/** True while the phone asks for less motion ("Reduce Motion" / "Remove animations"). */
export function useSystemReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => alive && setReduced(value))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/**
 * True while motion should be reduced: the person's «Reducir movimiento» choice (Ajustes) when it is
 * on or off, the phone's setting when it is `system` (the default). The one place the app reads it.
 */
export function useReducedMotion(): boolean {
  const system = useSystemReducedMotion();
  const setting = useApp((s) => s.reduceMotion);
  return resolveReducedMotion(setting, system);
}

/** The native driver moves transforms and opacity off the JS thread; the web has none. */
export const NATIVE_DRIVER = Platform.OS !== 'web';

/** Ease-out cubic: fast start, gentle stop. */
export const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

/**
 * `target`, reached smoothly over `duration` ms each time it changes (at once when motion is
 * reduced). Runs on animation frames only while moving, so a still screen costs nothing.
 */
export function useTween(target: number, duration = 600): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(target);
  const shown = useRef(target);
  useEffect(() => {
    if (reduced) {
      shown.current = target;
      return;
    }
    const origin = shown.current;
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const t = (Date.now() - start) / duration;
      shown.current = origin + (target - origin) * easeOut(t);
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduced]);
  return reduced ? target : value;
}

/**
 * Time since `trigger` last changed, as 0 → 1 over `duration` ms (1 = settled). Stays at 1 when
 * motion is reduced and on the first render (nothing moves until something changes).
 */
export function useSettle(trigger: unknown, duration: number): number {
  const reduced = useReducedMotion();
  const [t, setT] = useState(1);
  const last = useRef(trigger);
  useEffect(() => {
    if (Object.is(last.current, trigger)) return;
    last.current = trigger;
    if (reduced) return;
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const now = Math.min(1, (Date.now() - start) / duration);
      setT(now);
      if (now < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [trigger, duration, reduced]);
  return reduced ? 1 : t;
}
