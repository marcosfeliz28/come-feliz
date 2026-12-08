import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { FEATURES } from '../config';
import { refreshAccessServices } from './accessServices';
import { refreshCredits } from './credits';
import { syncPlans } from './planSyncRunner';
import { ownsSomething, purchasesAvailable, restore } from './purchases';

/**
 * «Restaurar compras», the same `doRestore` wherever it is offered (decision of 8 Dec 2026, L3-25): Versión completa
 * (src/app/premium.tsx), the Planes tab and the product sheet of a reto or plan. It asks the store for what this account
 * bought, brings back the photo count and, with the linked account, the plans and retos (audit T6). Restoring twice never
 * adds credits nor services: the server keeps both per store transaction. The screens show it next to the line
 * «Tus retos y planes se recuperan con tu cuenta de Apple o Google» (premium.restorePlansNote).
 */
export function useRestorePurchases(): { restoring: boolean; doRestore: () => Promise<void> } {
  const { t } = useTranslation();
  const [restoring, setRestoring] = useState(false);
  const busy = useRef(false);
  const doRestore = useCallback(async () => {
    if (!purchasesAvailable()) {
      Alert.alert(t('premium.unavailable'));
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setRestoring(true);
    try {
      const restored = await restore();
      refreshCredits(true);
      if (FEATURES.plansStore) void syncPlans().then(() => refreshAccessServices());
      Alert.alert(ownsSomething(restored) ? t('premium.restored') : t('premium.nothingToRestore'));
    } catch {
      Alert.alert(t('premium.purchaseError'));
    } finally {
      busy.current = false;
      setRestoring(false);
    }
  }, [t]);
  return { restoring, doRestore };
}
