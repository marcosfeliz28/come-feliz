import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import { useApp } from '../store/app';
import { resolveReducedMotion } from './appearance';

/** Last answer from the phone, so screens mounted later start from it instead of `false`. */
let lastSystemAnswer: boolean | null = null;

/** True while the phone asks for less motion ("Reduce Motion" / "Remove animations"). */
export function useSystemReducedMotion(): boolean {
  return useSystemReducedMotionState() ?? false;
}

/** The phone's setting, or null until it has answered once (a first-run entrance must not start on a guess). */
export function useSystemReducedMotionState(): boolean | null {
  const [reduced, setReduced] = useState<boolean | null>(lastSystemAnswer);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        lastSystemAnswer = value;
        if (alive) setReduced(value);
      })
      .catch(() => alive && setReduced((r) => r ?? false));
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

/** Like useReducedMotion, but null while the answer depends on the phone and it has not answered yet. */
export function useReducedMotionKnown(): boolean | null {
  const system = useSystemReducedMotionState();
  const setting = useApp((s) => s.reduceMotion);
  if (setting === 'system' && system === null) return null;
  return resolveReducedMotion(setting, system ?? false);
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
