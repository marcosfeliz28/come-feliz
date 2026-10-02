import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useApp, useTier } from '../store/app';
import { initAds, refreshAdSignals } from './ads';
import { refreshCredits } from './credits';
import { useForeground } from './foreground';
import { applyReminders } from './notifications';
import { initPurchases, refreshPurchases } from './purchases';
import { hasFeature } from './tiers';

/** Background work once local data is loaded: purchases, coach code refresh, ads, reminders. */
export function useStartup(ready: boolean) {
  const { t, i18n } = useTranslation();
  const tier = useTier();

  const coachUntil = useApp((st) => st.coachUntil);

  // Purchases (one-time plans, photo packs and Coach months).
  useEffect(() => {
    if (!ready) return;
    initPurchases((state) => {
      useApp.getState().setPurchaseState(state);
    }).then((ok) => {
      if (ok) refreshCredits();
    });
  }, [ready]);

  // Coming back to the app: codes redeemed in the store, expired Coach months, new credits.
  useForeground(() => {
    if (!ready) return;
    useApp.getState().tick();
    refreshPurchases().then((state) => {
      if (state) refreshCredits();
    });
    // The tracking permission may have been changed in iOS Settings.
    refreshAdSignals();
  });

  // Re-render exactly when the Coach months run out while the app is open.
  useEffect(() => {
    if (!coachUntil) return;
    const ms = Date.parse(coachUntil) - Date.now();
    if (!Number.isFinite(ms) || ms <= 0) return;
    const id = setTimeout(() => useApp.getState().tick(), Math.min(ms + 1000, 24 * 3600 * 1000));
    return () => clearTimeout(id);
  }, [coachUntil]);

  // Ads only for the free plan.
  useEffect(() => {
    if (ready && !hasFeature(tier, 'noAds')) initAds();
  }, [ready, tier]);

  // Reminders: their texts follow the app language, and they are planned again whenever the diary
  // changes (a meal logged today drops today's reminder for it) or the app comes back to the front.
  const dataVersion = useApp((st) => st.dataVersion);
  const reminders = useApp((st) => st.reminders);
  const [foregrounds, setForegrounds] = useState(0);
  useForeground(() => setForegrounds((n) => n + 1));
  useEffect(() => {
    if (!ready) return;
    const anyEnabled = reminders.breakfast.enabled || reminders.lunch.enabled || reminders.dinner.enabled || reminders.water.enabled;
    if (!anyEnabled) return;
    // A short pause so several quick changes (a copied meal, an undo) plan once.
    const timer = setTimeout(() => {
      applyReminders(reminders, {
        breakfast: t('reminders.notif.breakfast'),
        lunch: t('reminders.notif.lunch'),
        dinner: t('reminders.notif.dinner'),
        water: t('reminders.notif.water'),
        body: t('reminders.notif.body'),
        channel: t('reminders.title'),
      }).catch((e) => console.warn('Reminders', e));
    }, 1500);
    return () => clearTimeout(timer);
  }, [ready, i18n.language, t, dataVersion, reminders, foregrounds]);
}
