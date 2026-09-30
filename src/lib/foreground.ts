import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/** Calls `onForeground` every time the app comes back to the foreground. */
export function useForeground(onForeground: () => void) {
  const callback = useRef(onForeground);
  useEffect(() => {
    callback.current = onForeground;
  });
  useEffect(() => {
    let previous = AppState.currentState;
    const sub = AppState.addEventListener('change', (next) => {
      if (previous !== 'active' && next === 'active') callback.current();
      previous = next;
    });
    return () => sub.remove();
  }, []);
}
