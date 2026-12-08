import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { useNavigation, usePreventRemove } from 'expo-router/react-navigation';

import { shouldConfirmLeave } from '../lib/unsavedChanges';

/**
 * Asks «¿Salir sin guardar? Perderás lo que escribiste.» («Seguir editando» / «Salir») before a dirty form is left by any
 * way out: Android's Back button, the header arrow, the iOS swipe, or a `router.back` / `replace` from a button (QA encargo
 * 51, punto 3). Built on React Navigation's usePreventRemove, so the native stack also holds the screen (no half-closed
 * screen on iOS); Android's Back goes through JavaScript in this stack (nativeBackButtonDismissalEnabled is off) and the
 * root layout's Back without history is a `replace`, so both end in the same check.
 *
 * Call it before any early return. Every way out that keeps the work (saving, deleting) calls `allowLeave()` before it
 * navigates: a ref, read when the screen is removed, so a navigation in the same tick is not held back. `blockLeave()` undoes
 * it when that work failed and the person stays on the form.
 */
export function useUnsavedChangesGuard(dirty: boolean): { allowLeave: () => void; blockLeave: () => void } {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const leaving = useRef(false);

  usePreventRemove(dirty, ({ data }) => {
    if (!shouldConfirmLeave(dirty, leaving.current)) {
      navigation.dispatch(data.action);
      return;
    }
    Alert.alert(t('unsaved.title'), t('unsaved.body'), [
      { text: t('unsaved.keepEditing'), style: 'cancel' },
      {
        text: t('unsaved.leave'),
        style: 'destructive',
        onPress: () => {
          leaving.current = true;
          navigation.dispatch(data.action);
        },
      },
    ]);
  });

  const allowLeave = useCallback(() => {
    leaving.current = true;
  }, []);
  const blockLeave = useCallback(() => {
    leaving.current = false;
  }, []);
  return { allowLeave, blockLeave };
}
