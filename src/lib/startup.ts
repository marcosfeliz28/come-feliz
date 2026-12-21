import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FEATURES } from '../config';
import { kvDelete, kvGet } from '../db/repo';
import { createMacroPlanRestorer } from './macroPlanRestore';
import { MACRO_PLAN_KV } from './personalizedMacros';
import { useApp } from '../store/app';
import { useAccess } from '../store/access';
import { restorePlateDraft } from '../store/plateDraft';
import { adsConfigured, initAds, refreshAdSignals } from './ads';
import { refreshCredits } from './credits';
import { addDays, fromDateKey } from './dates';
import { useForeground } from './foreground';
import { setCheckinReminderSource } from './checkinReminderSlot';
import { checkinReminderPlan } from './checkinReminderSource';
import { applyReminders, reminderTexts } from './notifications';
import { setRetoTipSource } from './retoTips';
import { retoTipPlan } from './retoTipSource';
import { setPlanNoticeSource } from './planNotices';
import { planNoticePlan } from './planNoticeSource';
import { syncPlans } from './planSyncRunner';
import { initPurchases, refreshPurchases } from './purchases';
import { refreshAccessServices } from './accessServices';
import { getLinkedAccount, subscribeLinkedAccount } from './accountState';

// The weekly check-in reminder (point 60) is planned with the others.
setCheckinReminderSource(checkinReminderPlan);
// The running challenge's daily tip at 8:00 (retoTips.ts), planned with the others.
setRetoTipSource(retoTipPlan);
// The coach plans' local notices (planNotices.ts: 5 days before the end), planned with the others.
setPlanNoticeSource(planNoticePlan);

/** Plan sync with the server: a no-op while the plans store is off; syncPlans never throws (offline is a status). */
export function syncPlansInBackground() {
  if (!FEATURES.plansStore) return;
  // Once the services are saved, the plans and retos that are running grant what they include (src/lib/access.ts).
  void syncPlans().then(() => refreshAccessServices());
}

/** Background work once local data is loaded: purchases, coach code refresh, ads, reminders. */
export function useStartup(ready: boolean) {
  const { t, i18n } = useTranslation();
  const access = useAccess();

  const coachUntil = useApp((st) => st.coachUntil);
  const planEnd = useApp((s) => s.macroOverlay?.plan.endDate);
  const planClock = useApp((s) => s.macroOverlay ? s.clock : null);

  // The final day is included. Re-arm long waits and time zone changes on each foreground tick.
  useEffect(() => {
    if (!planEnd) return;
    const ms = fromDateKey(addDays(planEnd, 1)).getTime() - Date.now();
    const id = setTimeout(() => useApp.getState().tick(), Math.max(0, Math.min(ms, 86_400_000)));
    return () => clearTimeout(id);
  }, [planEnd, planClock]);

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
    if (!ready) return;
    void refreshAccessServices();
    syncPlansInBackground();
    // Linked, unlinked or switched account: the previous account's plans must stop granting at once.
    // The plan that fixes the macros, as My Plan left it on this phone: applied now, before the screen is opened. The dates
    // still decide (withPlanMacros), so an ended plan stops fixing them by itself.
    const restorer = createMacroPlanRestorer({
      read: () => kvGet<unknown>(MACRO_PLAN_KV),
      account: async () => (await getLinkedAccount())?.appUserId ?? null,
      hasOverlay: () => !!useApp.getState().macroOverlay,
      apply: (plan) => useApp.getState().setPreviewPlan(plan),
    });
    if (FEATURES.plansStore) void restorer.run();
    const unsubscribe = subscribeLinkedAccount(() => {
      restorer.invalidate(); // a read that began before this change must not bring the old plan back
      if (useApp.getState().macroOverlay) useApp.getState().setPreviewPlan(null);
      void kvDelete(MACRO_PLAN_KV).catch(() => undefined);
      void refreshAccessServices();
    });
    return () => {
      restorer.invalidate();
      unsubscribe();
    };
  }, [ready]);

  // «Arma tu plato»: the plate that was being put together when the app was closed.
  useEffect(() => {
    if (ready) restorePlateDraft();
  }, [ready]);

  // Coming back to the app: codes redeemed in the store, expired Coach months, new credits.
  useForeground(() => {
    if (!ready) return;
    useApp.getState().tick();
    void refreshAccessServices();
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

  // Re-render when the soonest plan or reto stops granting (its signed «valid until»), so ads and tools follow at once.
  useEffect(() => {
    if (access.nextChange === null) return;
    const ms = access.nextChange - Date.now();
    if (!Number.isFinite(ms) || ms <= 0) return;
    const id = setTimeout(() => useApp.getState().tick(), Math.min(ms + 1000, 24 * 3600 * 1000));
    return () => clearTimeout(id);
  }, [access.nextChange]);

  // Ads only while nothing bought removes them (tools, a running plan or reto, a retired tier: src/lib/access.ts), and
  // only in a build that has a banner unit id: a binary without ads never shows the consent form or the tracking prompt.
  useEffect(() => {
    if (ready && !access.noAds && adsConfigured()) initAds();
  }, [ready, access.noAds]);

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
