import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FEATURES } from '../config';
import { useApp, useTier } from '../store/app';
import { restorePlateDraft } from '../store/plateDraft';
import { initAds, refreshAdSignals } from './ads';
import { refreshCredits } from './credits';
import { useForeground } from './foreground';
import { setCheckinReminderSource } from './checkinReminderSlot';
import { checkinReminderPlan } from './checkinReminderSource';
import { applyReminders, reminderTexts } from './notifications';
import { setRetoTipSource } from './retoTips';
import { retoTipPlan } from './retoTipSource';
import { syncPlans } from './planSyncRunner';
import { initPurchases, refreshPurchases } from './purchases';
import { hasFeature } from './tiers';

// The weekly check-in reminder (point 60) is planned with the others.
setCheckinReminderSource(checkinReminderPlan);
// The running challenge's daily tip at 8:00 (retoTips.ts), planned with the others.
setRetoTipSource(retoTipPlan);

/** Plan sync with the server: a no-op while the plans store is off; syncPlans never throws (offline is a status). */
export function syncPlansInBackground() {
  if (!FEATURES.plansStore) return;
  void syncPlans();
}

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

  // «Retos y planes»: sync once at startup and again each time the app returns to the front.
  useEffect(() => {
    if (ready) syncPlansInBackground();
  }, [ready]);

  // «Arma tu plato»: the plate that was being put together when the app was closed.
  useEffect(() => {
    if (ready) restorePlateDraft();
  }, [ready]);

  // Coming back to the app: codes redeemed in the store, expired Coach months, new credits.
  useForeground(() => {
    if (!ready) return;
    useApp.getState().tick();
    syncPlansInBackground();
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
    // Planned even with every reminder off: a running fast still has its end notification.
    // A short pause so several quick changes (a copied meal, an undo) plan once.
    const timer = setTimeout(() => {
      applyReminders(reminders, reminderTexts(t)).catch((e) => console.warn('Reminders', e));
    }, 1500);
    return () => clearTimeout(timer);
  }, [ready, i18n.language, t, dataVersion, reminders, foregrounds]);
}
